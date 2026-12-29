// src/modules/superadmin/api/admins.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  collection,
  doc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
  DocumentData,
  Query,
} from "firebase/firestore";
import { httpsCallable } from 'firebase/functions';
import { auth } from '@/Firebase/config';
import { db, functions } from '@/Firebase/data';
import {
  describeIdentityError,
} from '@/shared/services/identityBackend';
import {
  SuperAdminApiError,
  PaginatedResult,
  College,
  Admin,
  AdminRole,
  CreateAdminInput,
  ListAdminsOptions,
} from "../types/superAdmin";
import { docToAdmin } from './mappers';
// ═══════════════════════════════════════════════════════════════════════
// ADMIN API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

/**
 * `createAdmin` returns the created profile plus the one-time credential facts
 * the caller has to surface. They live on the response only: nothing here is
 * written to Firestore, so a password cannot outlive the screen that showed it.
 */
export type CreateAdminResult = Admin & {
  /** Firebase Auth uid — equal to `id`; kept explicit because the profile
   *  document id and the uid are the same value only for freshly granted roles. */
  uid?: string;
  phone?: string;
  department?: string;
  temporaryPassword?: string;
  authVerified?: boolean;
  reauthenticateRequired?: boolean;
};

export async function createAdmin(input: CreateAdminInput): Promise<CreateAdminResult> {
  // Privileged accounts are created server-side via grantUserRole (Admin SDK)
  // so the Auth account is created with the correct custom CLAIMS (role +
  // collegeId). The old client REST path could not set claims, leaving a
  // created admin unable to perform any admin operation under the
  // claim-authoritative rules.
  const grant = httpsCallable<
    {
      email: string;
      name: string;
      role: string;
      collegeId: string | null;
      password?: string;
    },
    {
      success: boolean;
      uid: string;
      email: string;
      role: string;
      collegeId: string | null;
      created: boolean;
      temporaryPassword?: string;
      authVerified?: boolean;
      reauthenticateRequired?: boolean;
    }
  >(functions, "grantUserRole");

  const email = input.email.trim().toLowerCase();
  const result = await grant({
    email,
    name: input.name,
    role: input.role,
    collegeId: input.collegeId || null,
    ...(input.password ? { password: input.password } : {}),
  });

  const data = result.data;
  const now = new Date().toISOString();

  return {
    id: data.uid,
    name: input.name,
    email: data.email || email,
    role: (data.role || input.role) as Admin["role"],
    collegeId: data.collegeId || input.collegeId,
    status: "active",
    createdAt: now,
    uid: data.uid,
    // The one-time credential, surfaced to the creating superadmin only.
    ...(data.temporaryPassword ? { temporaryPassword: data.temporaryPassword } : {}),
    ...(input.phone ? { phone: input.phone } : {}),
    ...(input.department ? { department: input.department } : {}),
    ...(data.authVerified === false ? { authVerified: false } : {}),
    ...(data.reauthenticateRequired ? { reauthenticateRequired: true } : {}),
  };
}

export async function promoteToAdmin(payload: {
  uid: string;
  name: string;
  email: string;
  role: AdminRole;
  collegeId: string;
  phone?: string;
  department?: string;
}): Promise<Admin> {
  // Promotion must change the Auth custom CLAIMS (role), otherwise under the
  // claim-authoritative rules the promoted user keeps their old privileges.
  // grantUserRole rewires claims + the users/admins profile documents and
  // revokes refresh tokens so the new role takes effect on next sign-in.
  const grant = httpsCallable<
    { email: string; name: string; role: string; collegeId: string | null },
    {
      success: boolean;
      uid: string;
      email: string;
      role: string;
      collegeId: string | null;
      reauthenticateRequired: boolean;
    }
  >(functions, "grantUserRole");

  const result = await grant({
    email: payload.email.trim().toLowerCase(),
    name: payload.name,
    role: payload.role,
    collegeId: payload.collegeId || null,
  });
  const data = result.data;
  const now = new Date().toISOString();

  return {
    id: data.uid,
    uid: data.uid,
    name: payload.name,
    email: data.email || payload.email,
    role: (data.role || payload.role) as Admin["role"],
    collegeId: data.collegeId || payload.collegeId,
    status: "active",
    createdAt: now,
    updatedAt: now,
    reauthenticateRequired: data.reauthenticateRequired,
    ...(payload.phone ? { phone: payload.phone } : {}),
    ...(payload.department ? { department: payload.department } : {}),
  } as Admin;
}

export async function listAdmins(options: ListAdminsOptions = {}): Promise<PaginatedResult<Admin>> {
  try {
    let q: Query<DocumentData>;
    if (options.collegeId) {
      q = query(collection(db, "admins"), where("collegeId", "==", options.collegeId));
    } else {
      q = query(collection(db, "admins"), orderBy("createdAt", "desc"));
    }

    if (options.status && options.status !== "all") {
      q = query(q, where("status", "==", options.status));
    }

    const snapshot = await getDocs(q);
    let items = snapshot.docs.map(docToAdmin);

    if (options.collegeId) {
      items = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // College office teams (accounts / operations) have no profile collection;
    // their identity lives in users/{uid} (written by grantUserRole).
    try {
      const officeSnap = await getDocs(query(collection(db, "users"), where("role", "in", ["accounts", "operations"])));
      const office = officeSnap.docs
        .map(d => {
          const r = d.data();
          const ts = r.createdAt as { toDate?: () => Date } | string | undefined;
          return {
            id: d.id,
            name: r.name || r.email || "",
            email: r.email || "",
            role: r.role as Admin["role"],
            collegeId: r.collegeId || "",
            status: r.status === "inactive" ? "inactive" : "active",
            createdAt: typeof ts === "string" ? ts : ts?.toDate ? ts.toDate().toISOString() : "",
          } as Admin;
        })
        .filter(a => (!options.collegeId || a.collegeId === options.collegeId) && (!options.status || options.status === "all" || a.status === options.status));
      items = [...items, ...office].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    } catch (officeErr) {
      console.warn("Office staff could not be listed:", officeErr);
    }
    if (options.role) items = items.filter(a => a.role === options.role);

    const collegesSnap = await getDocs(collection(db, "colleges"));
    const collegeMap: Record<string, string> = {};
    collegesSnap.docs.forEach(d => {
      const data = d.data();
      collegeMap[d.id] = data.name || "";
    });

    items = items.map(admin => ({
      ...admin,
      collegeName: admin.collegeName || collegeMap[admin.collegeId] || admin.collegeId,
    }));

    const total = items.length;
    const hasMore = false;

    return { items, data: items, total, hasMore };
  } catch (error) {
    console.error("Error fetching admins:", error);
    return { items: [], data: [], total: 0, hasMore: false };
  }
}

export async function updateAdminStatus(adminId: string, status: "active" | "inactive", role?: string): Promise<void> {
  if (role === "accounts" || role === "operations") {
    // Office staff: disable / re-enable sign-in in Firebase Auth (and the roster).
    const call = httpsCallable<{ action: string; uid: string }, { ok: boolean }>(functions, "manageOfficeStaff");
    await call({ action: status === "inactive" ? "deactivate" : "reactivate", uid: adminId });
    return;
  }
  await updateDoc(doc(db, "admins", adminId), { status, updatedAt: Timestamp.now() });
}

/**
 * Rotate an office-staff credential (accounts / operations) server-side.
 *
 * `manageOfficeStaff({ action: 'resetPassword' })` sets a fresh random
 * password in Firebase Auth, flags the account `mustChangePassword` and
 * returns the temporary password EXACTLY ONCE — it is never persisted
 * anywhere. The caller must show it immediately with a copy affordance.
 *
 * Why this exists: office staff created through the grant flow sign in with a
 * generated one-time password. If that password is lost there was previously
 * no UI path to reissue it (the bulk credential reset page only lists students
 * and faculty), which left the account locked out with `auth/invalid-credential`
 * despite a perfectly healthy identity.
 */
export async function resetOfficeStaffPassword(
  uid: string
): Promise<{ ok: boolean; uid: string; temporaryPassword: string }> {
  const call = httpsCallable<
    { action: string; uid: string },
    { ok: boolean; uid: string; temporaryPassword: string }
  >(functions, "manageOfficeStaff");

  let result;
  try {
    result = await call({ action: "resetPassword", uid });
  } catch (error) {
    throw new SuperAdminApiError(describeIdentityError(error, "manageOfficeStaff"));
  }

  const temporaryPassword = result.data?.temporaryPassword;
  if (!temporaryPassword) {
    throw new SuperAdminApiError("Password reset did not return a temporary password");
  }
  return { ok: true, uid, temporaryPassword };
}
