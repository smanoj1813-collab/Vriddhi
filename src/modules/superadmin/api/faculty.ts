// src/modules/superadmin/api/faculty.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  DocumentData,
  QueryDocumentSnapshot,
  Query,
} from "firebase/firestore";
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '@/Firebase/data';
import {
  SuperAdminApiError,
  PaginatedResult,
  Admin,
  CreateFacultyInput,
  CreateFacultyResult,
  Faculty,
  ListFacultyOptions,
  UpdateFacultyInput,
} from "../types/superAdmin";
import { docToFaculty } from './mappers';
import { stripUndefined } from './shared';
import { importFaculty } from './imports';
/** Provision one faculty account and atomically link it to the selected college. */
export async function createFaculty(input: CreateFacultyInput): Promise<CreateFacultyResult> {
  const branches = Array.from(new Set(input.branches.map((value) => value.trim()).filter(Boolean)));
  if (!input.collegeId.trim()) throw new SuperAdminApiError("Select a college");
  if (!input.facultyId.trim()) throw new SuperAdminApiError("Faculty ID is required");
  if (input.facultyId.includes("/")) throw new SuperAdminApiError("Faculty ID cannot contain /");
  if (!input.firstName.trim()) throw new SuperAdminApiError("First name is required");
  if (!/^\S+@\S+\.\S+$/.test(input.email.trim())) {
    throw new SuperAdminApiError("Enter a valid email address");
  }
  if (branches.length === 0) throw new SuperAdminApiError("Add at least one branch");
  if (branches.length > 20 || branches.some((branch) => branch.length > 100)) {
    throw new SuperAdminApiError("Use at most 20 branches, each 100 characters or fewer");
  }

  const result = await importFaculty({
    collegeId: input.collegeId.trim(),
    deliveryMode: input.deliveryMode || "temp-password",
    onExisting: "skip",
    faculty: [{
      facultyId: input.facultyId.trim(),
      firstName: input.firstName.trim(),
      lastName: input.lastName?.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim(),
      gender: input.gender?.trim(),
      branches,
      department: branches[0],
      designation: input.designation?.trim() || "Assistant Professor",
      employmentType: input.employmentType || "FULL_TIME",
      joiningDate: input.joiningDate,
      qualification: input.qualification?.trim(),
      specialization: input.specialization?.trim(),
      experienceYears: input.experienceYears || 0,
      isHOD: !!input.isHOD,
      ...(input.employmentType && input.employmentType !== 'FULL_TIME' && input.guestContract
        ? { guestContract: input.guestContract }
        : {}),
    }],
  });

  const row = result.imported[0];
  if (!row || row.status === "skipped") {
    const message = row?.status === "skipped"
      ? "A faculty account with this email already exists in the selected college"
      : result.errors[0] || "Faculty account could not be created";
    throw new SuperAdminApiError(message);
  }

  return {
    facultyId: row.docId || row.id || input.facultyId.trim(),
    uid: row.uid,
    email: row.email,
    name: row.name || `${input.firstName} ${input.lastName || ""}`.trim(),
    temporaryPassword: row.password,
    resetLink: row.resetLink,
    delivery: row.delivery,
  };
}

// ═══════════════════════════════════════════════════════════════════════
// FACULTY ↔ COLLEGE LINK REPAIR
//
// The college page lists faculty by `collegeId`; the faculty page shows the
// stored `collegeName`. When they disagree a person is visible in one place
// and missing from the other. This callable finds faculty whose label points
// at a college but whose collegeId does not (deleted/re-created college,
// duplicate college, CSV code override) and — outside dry-run — rewrites the
// profile, users/{uid}, the Auth claim and the HOD directory together.
// ═══════════════════════════════════════════════════════════════════════

export interface RelinkCandidate {
  facultyDocId: string;
  facultyId: string;
  name: string;
  email: string;
  uid: string | null;
  department: string;
  previousCollegeId: string;
  previousCollegeName: string;
  previousCollegeCode: string;
  previousCollegeExists: boolean;
  reason: "orphaned-college" | "matching-code" | "matching-name" | "explicit";
}

export interface RelinkFacultyResult {
  apiVersion: string;
  dryRun: boolean;
  collegeId: string;
  collegeName: string;
  collegeCode: string;
  scanned: number;
  candidates: RelinkCandidate[];
  relinked: number;
  claimsUpdated: number;
  usersDocsUpdated: number;
  hodDocsMoved: number;
  facultyCount: number;
  errors: string[];
}

export async function relinkFacultyToCollege(input: {
  collegeId: string;
  facultyDocIds?: string[];
  dryRun?: boolean;
}): Promise<RelinkFacultyResult> {
  try {
    const fn = httpsCallable<
      { collegeId: string; facultyDocIds?: string[]; dryRun: boolean },
      RelinkFacultyResult
    >(functions, "relinkFacultyToCollege");
    const result = await fn({
      collegeId: input.collegeId,
      ...(input.facultyDocIds?.length ? { facultyDocIds: input.facultyDocIds } : {}),
      dryRun: input.dryRun !== false,
    });
    return result.data;
  } catch (error) {
    throw new SuperAdminApiError(
      error instanceof Error ? error.message : "Failed to relink faculty"
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════
// FACULTY API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

export async function listFaculty(options: ListFacultyOptions = {}): Promise<PaginatedResult<Faculty>> {
  try {
    let q: Query<DocumentData>;
    if (options.collegeId) {
      q = query(collection(db, "faculty"), where("collegeId", "==", options.collegeId));
    } else {
      q = query(collection(db, "faculty"), orderBy("createdAt", "desc"));
    }

    if (options.status && options.status !== "all") {
      q = query(q, where("status", "==", options.status));
    }

    const [snapshot, collegesSnap] = await Promise.all([
      getDocs(q),
      getDocs(collection(db, "colleges")),
    ]);
    let items = snapshot.docs.map(docToFaculty);

    const collegeMap: Record<string, { name: string; code: string }> = {};
    collegesSnap.docs.forEach(d => {
      const data = d.data();
      collegeMap[d.id] = { name: data.name || "", code: data.code || "" };
    });

    items = items.map(f => ({
      ...f,
      collegeName: f.collegeName || collegeMap[f.collegeId]?.name || f.collegeId || "—",
    }));

    if (options.collegeId) {
      items = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    if (options.department) items = items.filter(f => f.branches.includes(options.department!));
    if (options.search) {
      const searchLower = options.search.toLowerCase();
      items = items.filter(f =>
        f.firstName.toLowerCase().includes(searchLower) ||
        f.lastName.toLowerCase().includes(searchLower) ||
        f.email.toLowerCase().includes(searchLower) ||
        f.branches.some((branch) => branch.toLowerCase().includes(searchLower)) ||
        f.designation.toLowerCase().includes(searchLower) ||
        f.facultyId.toLowerCase().includes(searchLower)
      );
    }
    return { items, data: items, total: items.length, hasMore: false };
  } catch (error) {
    console.error("Error fetching faculty:", error);
    return { items: [], data: [], total: 0, hasMore: false };
  }
}

export async function getFacultyById(facultyId: string): Promise<Faculty | null> {
  try {
    const docSnap = await getDoc(doc(db, "faculty", facultyId));
    if (!docSnap.exists()) return null;
    return docToFaculty(docSnap as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    console.error("Error fetching faculty:", error);
    return null;
  }
}

export async function updateFaculty(facultyId: string, updates: UpdateFacultyInput): Promise<Faculty> {
  try {
    const docRef = doc(db, "faculty", facultyId);
    const directUpdates: UpdateFacultyInput = { ...updates };
    const requestedBranches = updates.branches
      ?? (updates.department !== undefined ? [updates.department] : undefined);

    // Branches also live on users/{uid} and (for HODs) hods/{college_branch}.
    // A callable updates all of those Admin-SDK-side; a client-only update would
    // leave the faculty login scoped to the old primary branch.
    let normalizedBranches: string[] | undefined;
    if (requestedBranches !== undefined) {
      normalizedBranches = Array.from(new Set(requestedBranches.map((value) => value.trim()).filter(Boolean)));
      if (normalizedBranches.length === 0) throw new SuperAdminApiError("Add at least one branch");
      delete directUpdates.branches;
      delete directUpdates.department;
    }

    if (Object.keys(stripUndefined(directUpdates)).length > 0) {
      await updateDoc(docRef, { ...stripUndefined(directUpdates), updatedAt: Timestamp.now() });
    }
    if (normalizedBranches) {
      const syncBranches = httpsCallable<
        { facultyId: string; branches: string[] },
        { success: boolean; branches: string[]; department: string }
      >(functions, "updateFacultyBranches");
      await syncBranches({ facultyId, branches: normalizedBranches });
    }
    const updated = await getDoc(docRef);
    if (!updated.exists()) throw new SuperAdminApiError("Faculty not found after update");
    return docToFaculty(updated as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    if (error instanceof SuperAdminApiError) throw error;
    throw new SuperAdminApiError(error instanceof Error ? error.message : "Failed to update faculty");
  }
}

export async function deleteFaculty(facultyId: string): Promise<void> {
  try {
    const facultySnap = await getDoc(doc(db, "faculty", facultyId));
    if (facultySnap.exists()) {
      const collegeId = facultySnap.data().collegeId;
      await deleteDoc(doc(db, "faculty", facultyId));
      if (collegeId) {
        const collegeSnap = await getDoc(doc(db, "colleges", collegeId));
        if (collegeSnap.exists()) {
          await updateDoc(doc(db, "colleges", collegeId), {
            facultyCount: Math.max(0, (collegeSnap.data().facultyCount || 0) - 1),
            updatedAt: Timestamp.now(),
          });
        }
      }
    }
  } catch (error) {
    throw new SuperAdminApiError(error instanceof Error ? error.message : "Failed to delete faculty");
  }
}

export async function toggleFacultyStatus(facultyId: string, status: "active" | "inactive"): Promise<void> {
  await updateDoc(doc(db, "faculty", facultyId), { status, updatedAt: Timestamp.now() });
}
