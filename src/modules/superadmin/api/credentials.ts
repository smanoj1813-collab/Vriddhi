// src/modules/superadmin/api/credentials.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  collection,
  doc,
  updateDoc,
  Timestamp,
} from "firebase/firestore";
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '@/Firebase/data';
import {
  describeIdentityError,
} from '@/shared/services/identityBackend';
import {
  IMPORT_BATCH_SIZE,
  IMPORT_BATCH_TIMEOUT_MS,
  runInBatches,
  type BatchedOutcome,
} from '@/shared/utils/batchedImport';
import {
  SuperAdminApiError,
  Admin,
} from "../types/superAdmin";
/**
 * Hand a working credential to a student whose Auth account already exists.
 *
 * The students-side twin of `resetFacultyPassword`, and its absence was half of the
 * original complaint: a faculty password could at least be copied out of Firestore,
 * while a student's could not be recovered at all — the import had created the Auth
 * account and shown nobody the password. The credential is returned for one-time
 * display and is never written to Firestore; the profile flag carries no secret, it
 * only tells the app to ask for a change on next sign-in.
 */
/**
 * What a credential rotation actually changed. `email` and `uid` are read back from
 * Firebase Auth, so they name the account the new password works for — which is not
 * always the address on the profile row, and that difference is the whole story when a
 * reset "does nothing".
 */
export interface CredentialResetResult {
  temporaryPassword: string;
  email: string | null;
  uid: string;
  resetLink: string | null;
}

type ResetResponse = {
  success: boolean;
  uid: string;
  email: string | null;
  temporaryPassword: string;
  resetLink?: string | null;
};

export async function resetStudentPassword(
  studentId: string
): Promise<CredentialResetResult> {
  const resetFn = httpsCallable<
    { collection: "students"; docId: string },
    ResetResponse
  >(functions, "resetUserPassword");

  const result = await resetFn({ collection: "students", docId: studentId });
  const temp = result.data?.temporaryPassword;
  if (!temp) throw new Error("Password reset did not return a temporary password");

  try {
    await updateDoc(doc(db, "students", studentId), {
      passwordResetRequired: true,
      updatedAt: Timestamp.now(),
    });
  } catch {
    // Non-fatal: the Auth credential was already reset.
  }
  return {
    temporaryPassword: temp,
    email: result.data?.email ?? null,
    uid: result.data?.uid ?? "",
    resetLink: result.data?.resetLink ?? null,
  };
}

export async function resetFacultyPassword(facultyId: string): Promise<CredentialResetResult> {
  // Password reset must happen server-side (Admin SDK) — the client cannot
  // update a Firebase Auth password for another user. The callable resets the
  // Auth credential, revokes existing sessions and returns the one-time
  // temporary password (never persisted to Firestore).
  const resetFn = httpsCallable<
    { collection: "faculty"; docId: string },
    ResetResponse
  >(functions, "resetUserPassword");

  const result = await resetFn({ collection: "faculty", docId: facultyId });
  const temp = result.data?.temporaryPassword;
  if (!temp) throw new Error("Password reset did not return a temporary password");

  // Best-effort: flag the profile so the user can be asked to change it on
  // next login. This carries no credential — it is a UI hint only.
  try {
    await updateDoc(doc(db, "faculty", facultyId), {
      passwordResetRequired: true,
      updatedAt: Timestamp.now(),
    });
  } catch {
    // Non-fatal: the Auth credential was already reset.
  }
  return {
    temporaryPassword: temp,
    email: result.data?.email ?? null,
    uid: result.data?.uid ?? "",
    resetLink: result.data?.resetLink ?? null,
  };
}

// ═══════════════════════════════════════════════════════════════════════
// BULK CREDENTIAL REGENERATION
//
// Why this exists: every run that timed out before the batched sender
// created accounts server-side and threw the passwords away. Re-importing
// does not recover them — students have no onExisting: 'reset' option, so
// the duplicate check reports "already exists" and returns no passwords.
// The fix is to rotate the credentials in place, using the same chunked
// runner that fixed the import timeout so a large college does not hit the
// 70 s SDK deadline again.
//
// Each row calls the existing `resetUserPassword` callable (60 s server
// timeout, 540 s is not needed here because a single reset is fast) and
// returns the one-time password for CSV export. The callable itself sets
// mustChangePassword and revokes sessions; we add a best-effort
// passwordResetRequired flag on the profile doc for UI hints.
// ═══════════════════════════════════════════════════════════════════════

export interface BulkResetItem {
  id: string;
  name: string;
  email: string;
}

export interface BulkResetResult {
  id: string;
  name: string;
  email: string;
  temporaryPassword?: string;
  resetLink?: string | null;
  uid?: string;
  success: boolean;
  error?: string;
}

export interface BulkResetOutcome {
  results: BulkResetResult[];
  failures: import('@/shared/utils/batchedImport').BatchFailure[];
  total: number;
  succeeded: number;
  failed: number;
}

function isFatalResetError(err: unknown): boolean {
  const e = (err ?? {}) as { message?: unknown; code?: unknown; fatal?: unknown };
  const msg = String(e.message || err || '').toLowerCase();
  const code = String(e.code || '').toLowerCase();
  return (
    code.includes('permission-denied') ||
    code.includes('unauthenticated') ||
    code.includes('not-found') ||
    msg.includes('permission-denied') ||
    msg.includes('unauthenticated') ||
    msg.includes('api version') ||
    msg.includes('does not exist') ||
    msg.includes('deployment') ||
    e.fatal === true
  );
}

async function bulkResetCollection(
  collectionName: 'students' | 'faculty',
  items: BulkResetItem[],
  onProgress?: (p: import('@/shared/utils/batchedImport').BatchProgress) => void
): Promise<BulkResetOutcome> {
  if (items.length === 0) {
    return { results: [], failures: [], total: 0, succeeded: 0, failed: 0 };
  }

  console.log(
    `[BulkReset] batched sender (${collectionName}): ${items.length} row(s) in ` +
      `${Math.ceil(items.length / IMPORT_BATCH_SIZE)} batch(es) of ${IMPORT_BATCH_SIZE}, ` +
      `${IMPORT_BATCH_TIMEOUT_MS / 1000}s per batch`
  );

  const resetFn = httpsCallable<
    { collection: 'students' | 'faculty'; docId: string },
    ResetResponse
  >(functions, 'resetUserPassword', { timeout: IMPORT_BATCH_TIMEOUT_MS });

  type BatchResult = BulkResetResult[];

  let outcome: BatchedOutcome<BatchResult>;
  try {
    outcome = await runInBatches<BulkResetItem, BatchResult>({
      items,
      batchSize: IMPORT_BATCH_SIZE,
      onProgress,
      isFatal: isFatalResetError,
      run: async (batch) => {
        const batchResults: BulkResetResult[] = [];
        for (const item of batch) {
          try {
            const result = await resetFn({ collection: collectionName, docId: item.id });
            const temp = result.data?.temporaryPassword;
            if (!temp) throw new Error('Password reset did not return a temporary password');

            try {
              await updateDoc(doc(db, collectionName, item.id), {
                passwordResetRequired: true,
                updatedAt: Timestamp.now(),
              });
            } catch {
              // Non-fatal: credential already rotated.
            }

            batchResults.push({
              id: item.id,
              name: item.name,
              email: result.data?.email || item.email,
              temporaryPassword: temp,
              resetLink: result.data?.resetLink ?? null,
              uid: result.data?.uid ?? '',
              success: true,
            });
          } catch (err) {
            const message = describeIdentityError(err, 'resetUserPassword');
            if (isFatalResetError(err) || isFatalResetError({ message })) {
              throw Object.assign(new Error(message), { fatal: true });
            }
            batchResults.push({
              id: item.id,
              name: item.name,
              email: item.email,
              success: false,
              error: message,
            });
          }
        }
        return batchResults;
      },
    });
  } catch (err) {
    throw new SuperAdminApiError(describeIdentityError(err, 'resetUserPassword'));
  }

  const flat = outcome.results.flat();
  const succeeded = flat.filter((r) => r.success).length;
  const failedFromBatches = outcome.failures.reduce((acc, f) => acc + (f.toRow - f.fromRow + 1), 0);
  const failed = flat.filter((r) => !r.success).length + failedFromBatches;

  const failureRows: BulkResetResult[] = [];
  for (const failure of outcome.failures) {
    for (let i = failure.fromRow; i <= failure.toRow; i++) {
      const item = items[i - 1];
      if (!item) continue;
      failureRows.push({
        id: item.id,
        name: item.name,
        email: item.email,
        success: false,
        error: failure.message,
      });
    }
  }

  return {
    results: [...flat, ...failureRows],
    failures: outcome.failures,
    total: items.length,
    succeeded,
    failed,
  };
}

export async function bulkResetStudentPasswords(
  items: BulkResetItem[],
  onProgress?: (p: import('@/shared/utils/batchedImport').BatchProgress) => void
): Promise<BulkResetOutcome> {
  return bulkResetCollection('students', items, onProgress);
}

export async function bulkResetFacultyPasswords(
  items: BulkResetItem[],
  onProgress?: (p: import('@/shared/utils/batchedImport').BatchProgress) => void
): Promise<BulkResetOutcome> {
  return bulkResetCollection('faculty', items, onProgress);
}
