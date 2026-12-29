// src/modules/superadmin/api/imports.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  doc,
} from "firebase/firestore";
import { httpsCallable } from 'firebase/functions';
import { functions } from '@/Firebase/data';
import {
  DEPLOY_COMMAND,
  describeIdentityError,
  identityBackendMismatch,
  type CredentialDelivery,
} from '@/shared/services/identityBackend';
import {
  IMPORT_BATCH_SIZE,
  IMPORT_BATCH_TIMEOUT_MS,
  runInBatches,
  type BatchMeta,
  type BatchedOutcome,
} from '@/shared/utils/batchedImport';
import {
  SuperAdminApiError,
  College,
  Admin,
  ImportUsersInput,
  ImportResult,
  FacultyImportPayload,
} from "../types/superAdmin";
// ═══════════════════════════════════════════════════════════════════════
// IMPORT API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

/**
 * Response shape of `bulkProvisionStaff`, shared by the mixed user import and
 * the dedicated faculty import so both stay in step with the callable.
 */
type StaffBatchData = {
  /** Present only on newer deployments; absent on the mixed-user call site. */
  total?: number;
  created: number;
  reclaimed: number;
  skipped?: number;
  failed: number;
  authVerified?: number;
  warnings?: string[];
  secretsStripped?: number;
  apiVersion?: string;
  errors: string[];
  staff: Array<{
    id: string;
    email: string;
    name: string;
    role: string;
    success: boolean;
    uid?: string;
    password?: string;
    reclaimed?: boolean;
    status?: 'created' | 'reclaimed' | 'skipped' | 'failed';
    facultyDocId?: string;
    authVerified?: boolean;
    delivery?: 'temp-password' | 'reset-link' | 'none';
    resetLink?: string;
    error?: string;
  }>;
};

/** True when a batch-runner error was marked fatal (stale/mismatched deployment). */
const isFatalBatchError = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { fatal?: unknown }).fatal === true;

/** One result row from `bulkCreateStudentAccounts`. */
type StudentBatchRow = {
  success: boolean;
  email?: string;
  name?: string;
  regNo?: string;
  uid?: string;
  studentDocId?: string;
  password?: string;
  resetLink?: string;
  reclaimed?: boolean;
  authVerified?: boolean;
  error?: string;
  delivery?: 'temp-password' | 'reset-link' | 'none';
};

/**
 * Staff rows from the mixed importer. ImportUserEntry only models
 * student/faculty, but the upload parser also produces hod/principal rows
 * (and a designation) — this view names those runtime fields honestly.
 */
interface StaffImportRow {
  name: string;
  email: string;
  phone?: string;
  department?: string;
  designation?: string;
  role: string;
}

export async function importUsers(input: ImportUsersInput): Promise<ImportResult> {
  // Separate students from other roles: students are provisioned by
  // bulkCreateStudentAccounts, staff by bulkProvisionStaff. Both run in the
  // Admin SDK so an Auth account, the custom claims, the users/{uid} lookup doc
  // and the profile document are written together and then VERIFIED.
  const students = input.users.filter(u => u.role === 'student');
  const nonStudents = input.users.filter(u => u.role !== 'student');

  const imported: ImportResult["imported"] = [];
  const errors: string[] = [];
  const warnings: string[] = [];
  const failedStudents: NonNullable<ImportResult["failedStudents"]> = [];
  let studentCount = 0;
  let facultyCount = 0;
  let skipped = 0;
  let authVerified = 0;

  if (!input.collegeId) {
    throw new SuperAdminApiError("A college must be selected before importing users.");
  }

  // ── Students: use Cloud Function (creates Auth + Firestore) ──────────────
  //
  // Rows go up in batches. One `httpsCallable` request cannot be held open for
  // the minutes a full-size upload takes: the Firebase JS SDK abandons it
  // after 70 s (`FirebaseError: deadline-exceeded`) while the Cloud Function
  // carries on server-side, so the accounts are created but the response —
  // counts and every generated one-time password — is thrown away. Batching
  // keeps each request inside the deadline, makes progress visible, and means
  // one bad batch no longer costs the credentials already issued.
  if (students.length > 0) {
    type StudentBatchData = {
      success: boolean; total: number; created: number; reclaimed: number; failed: number;
      authVerified?: number; errors: string[]; students: StudentBatchRow[]; warnings?: string[]; apiVersion?: string;
    };

    const payloads = students.map(s => ({
      regNo: s.regNo || '',
      name: s.name,
      email: s.email,
      phone: s.phone,
      department: s.department || '',
      batch: s.batch || '',
      division: s.division || '',
      semester: s.semester || 1,
      dob: s.dob || '',
      gender: s.gender || '',
      address: s.address || '',
      apaarId: s.apaarId || '',
      mentorId: s.mentor || '',
    }));

    // Marker: proves the batched sender is the code actually running. If an
    // import fails without this line in the console, the deployed bundle is
    // stale and is still sending every row in a single 70 s-capped request.
    console.log(
      `[ImportUsers] batched sender: ${payloads.length} row(s) in ` +
      `${Math.ceil(payloads.length / IMPORT_BATCH_SIZE)} batch(es) of ${IMPORT_BATCH_SIZE}, ` +
      `${IMPORT_BATCH_TIMEOUT_MS / 1000}s per batch`
    );

    let outcome: BatchedOutcome<{ data: StudentBatchData; meta: BatchMeta }>;
    try {
      outcome = await runInBatches({
        items: payloads,
        batchSize: IMPORT_BATCH_SIZE,
        onProgress: input.onProgress,
        // A stale or missing deployment answers the same way for every batch,
        // so one verdict is enough. Report it as a hard error instead of
        // grinding through the upload and blaming every row.
        isFatal: isFatalBatchError,
        run: async (batch, meta) => {
          const bulkCreateFn = httpsCallable<
            {
              collegeId: string;
              students: typeof payloads;
              deliveryMode?: CredentialDelivery;
              /** Platform access (accessProducts/{id}) applied to every row. */
              productId?: string;
              accessStart?: string;
            },
            StudentBatchData
            // The explicit deadline is the whole point of batching: the SDK's
            // default is 70 s, which any real upload exceeds.
          >(functions, 'bulkCreateStudentAccounts', { timeout: IMPORT_BATCH_TIMEOUT_MS });

          const result = await bulkCreateFn({
            collegeId: input.collegeId,
            deliveryMode: input.deliveryMode,
            ...(input.productId ? { productId: input.productId, accessStart: input.accessStart } : {}),
            students: batch,
          });

          // Hard gate: if the deployed function predates the Auth-verification
          // contract, STOP and say so. Reporting "0 failures" against a stale
          // backend is what made this look like a rules problem for days.
          const mismatch = identityBackendMismatch(result.data, 'bulkCreateStudentAccounts');
          if (mismatch) throw Object.assign(new Error(mismatch.message), { fatal: true });

          return { data: result.data, meta };
        },
      });
    } catch (cfErr: unknown) {
      console.error('[ImportUsers] Cloud Function error:', cfErr);
      throw new SuperAdminApiError(describeIdentityError(cfErr, 'bulkCreateStudentAccounts'));
    }

    // Totals that only mean something once every batch has reported.
    let total = 0;
    let created = 0;
    let reclaimed = 0;
    let batchFailed = 0;
    let verified = 0;
    let stalledBatches = 0;

    for (const { data } of outcome.results) {
      total += data.total || 0;
      created += data.created || 0;
      reclaimed += data.reclaimed || 0;
      batchFailed += data.failed || 0;
      if (typeof data.authVerified === 'number') verified += data.authVerified;

      // The callable reports each failed row twice — once in `students` (with
      // success:false) and once in `errors`. Use `students` as the single
      // source of truth so the failed count isn't doubled.
      for (const student of data.students || []) {
        if (student.success) {
          if (student.authVerified) authVerified++;
          else warnings.push(`${student.email}: created but the Firebase Auth account could not be verified`);
          imported.push({
            id: student.uid || student.studentDocId || '',
            email: student.email || '',
            password: student.password,
            resetLink: student.resetLink,
            name: student.name,
            role: 'student',
            uid: student.uid,
            docId: student.studentDocId,
            status: student.reclaimed ? 'reclaimed' : 'created',
            authVerified: student.authVerified !== false,
            delivery: student.delivery,
          });
          studentCount++;
        } else {
          const reason = student.error || 'Unknown error';
          const name = String(student.name || '');
          const emailAddr = String(student.email || '');
          const regNo = String(student.regNo || '');
          failedStudents.push({ name, email: emailAddr, regNo, reason });
          errors.push(
            `${[name, emailAddr, regNo].filter(Boolean).join(' | ') || 'Row'} — ${reason}`
          );
        }
      }

      if (data.warnings?.length) warnings.push(...data.warnings);

      // Nothing created and nothing reported as failed means the batch never
      // ran at all (region/permissions/quota). Counted per batch, reported
      // once below, so a 12-batch import does not repeat it 12 times.
      if (data.total > 0 && data.created + data.reclaimed === 0 && data.failed === 0) {
        stalledBatches++;
      }
    }

    // Whole batches that never reached the backend. Identified by position
    // because the backend never saw enough to name them.
    for (const failure of outcome.failures) {
      errors.push(`Rows ${failure.fromRow}–${failure.toRow} — ${failure.message}`);
    }

    const batchTotal = outcome.results.length + outcome.failures.length;
    if (stalledBatches > 0) {
      errors.push(
        `${stalledBatches} of ${batchTotal} batch(es) reported no created and no failed rows — ` +
        `the Cloud Function did not process them. Verify the deployment: ${DEPLOY_COMMAND}`
      );
    }
    if (verified < created + reclaimed) {
      warnings.push(
        `${created + reclaimed - verified} student(s) have a profile but no verified Auth account. ` +
        'Run Superadmin → Access Control → Identity repair to close the gap.'
      );
    }

    console.log('[ImportUsers] Cloud Function result:', {
      total,
      created,
      reclaimed,
      authVerified: verified,
      failed: batchFailed,
      batches: batchTotal,
      failedBatches: outcome.failures.length,
    });
  }

  // ── Non-students (faculty / HOD / principal / admin): provision through the
  //    Admin SDK callable so an Auth account orphaned by a college reset is
  //    reclaimed (password reset + claims) instead of failing or being silently
  //    re-used with a stale password. The callable also writes the profile,
  //    the users/{uid} lookup doc and increments the college faculty counter.
  //
  //    Batched for the same reason as the students: provisioning is one row at
  //    a time server-side, so a single request outlives the SDK's 70 s default
  //    deadline and the credentials it already minted are lost with it.
  if (nonStudents.length > 0) {
    const payloads = nonStudents.map((u) => {
      const row = u as StaffImportRow;
      return {
        name: row.name,
        email: row.email,
        phone: row.phone,
        department: row.department || "",
        designation: row.designation,
        role: row.role,
        isHOD: row.role === "hod",
        isPrincipal: row.role === "principal",
      };
    });

    console.log(
      `[ImportUsers] batched sender (staff): ${payloads.length} row(s) in ` +
      `${Math.ceil(payloads.length / IMPORT_BATCH_SIZE)} batch(es) of ${IMPORT_BATCH_SIZE}`
    );

    let outcome: BatchedOutcome<{ data: StaffBatchData; meta: BatchMeta }>;
    try {
      outcome = await runInBatches({
        items: payloads,
        batchSize: IMPORT_BATCH_SIZE,
        onProgress: input.onProgress,
        isFatal: isFatalBatchError,
        run: async (batch, meta) => {
          const bulkProvision = httpsCallable<
            { collegeId: string; staff: typeof payloads; deliveryMode?: CredentialDelivery; onExisting?: 'skip' | 'reset' },
            StaffBatchData
          >(functions, "bulkProvisionStaff", { timeout: IMPORT_BATCH_TIMEOUT_MS });

          const staffResult = await bulkProvision({
            collegeId: input.collegeId,
            deliveryMode: input.deliveryMode,
            onExisting: input.onExisting || 'skip',
            staff: batch,
          });

          // A stale deployment must not look like per-row failures.
          const mismatch = identityBackendMismatch(staffResult.data, 'bulkProvisionStaff');
          if (mismatch) throw Object.assign(new Error(mismatch.message), { fatal: true });

          return { data: staffResult.data, meta };
        },
      });
    } catch (staffErr: unknown) {
      console.error("[ImportUsers] Staff provisioning error:", staffErr);
      throw new SuperAdminApiError(describeIdentityError(staffErr, 'bulkProvisionStaff'));
    }

    let reclaimedTotal = 0;

    for (const { data } of outcome.results) {
      for (const member of data.staff || []) {
        if (member.success) {
          if (member.authVerified) authVerified++;
          if (member.status === 'skipped') skipped++;
          imported.push({
            id: member.id || member.uid || "",
            email: member.email,
            password: member.password,
            resetLink: member.resetLink,
            name: member.name,
            role: member.role,
            uid: member.uid,
            docId: member.facultyDocId || member.id,
            status: member.status || (member.reclaimed ? 'reclaimed' : 'created'),
            authVerified: member.authVerified !== false,
            delivery: member.delivery,
            error: member.error,
          });
          facultyCount++;
        } else {
          errors.push(`${member.name || member.email} — ${member.error || "Unknown error"}`);
        }
      }

      if (data.warnings?.length) warnings.push(...data.warnings);
      reclaimedTotal += data.reclaimed || 0;
    }

    // Whole batches that never reached the backend; named by position.
    for (const failure of outcome.failures) {
      errors.push(`Rows ${failure.fromRow}–${failure.toRow} — ${failure.message}`);
    }

    if (reclaimedTotal > 0) {
      warnings.push(`${reclaimedTotal} existing account(s) were reclaimed and their password was reset`);
    }
  }

  // College aggregate counts are maintained server-side by the callables.

  return {
    success: imported.length - skipped,
    skipped,
    failed: errors.length,
    errors,
    warnings,
    authVerified,
    imported,
    failedStudents,
    // Same rows under the generic name, so the export UI does not have to
    // know whether it is dealing with students or staff.
    failedRows: failedStudents,
  };
}

// ═══════════════════════════════════════════════════════════════════════
// FACULTY IMPORT API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

export async function importFaculty(payload: FacultyImportPayload): Promise<ImportResult> {
  // Staff provisioning runs through the Admin SDK callable so that an Auth
  // account orphaned by a college reset is RECLAIMED (password reset + claims
  // re-issued) instead of either failing with "email already exists" or being
  // silently re-used with a stale password. The callable writes the faculty
  // profile, the users/{uid} lookup doc, the HOD doc and the college counter.
  //
  // Rows go up in batches. Provisioning is one row at a time server-side, so a
  // single request outlives the Firebase JS SDK's 70 s default deadline
  // (`FirebaseError: deadline-exceeded`) while the function keeps running
  // server-side — the accounts get created and the response carrying every
  // generated password is discarded. See `shared/utils/batchedImport.ts`.

  const staffPayloads = payload.faculty.map((f) => ({
    facultyId: f.facultyId,
    firstName: f.firstName,
    lastName: f.lastName,
    email: f.email,
    phone: f.phone,
    gender: f.gender,
    collegeName: f.collegeName,
    collegeCode: f.collegeCode,
    department: f.department || f.branches?.[0],
    branches: f.branches,
    designation: f.designation,
    employmentType: f.employmentType,
    joiningDate: f.joiningDate,
    qualification: f.qualification,
    specialization: f.specialization,
    subjectsUG: f.subjectsUG,
    subjectsPG: f.subjectsPG,
    experienceYears: f.experienceYears,
    guestContract: f.guestContract || undefined,
    isHOD: f.isHOD,
  }));

  // Marker: proves the batched sender is the code actually running.
  console.log(
    `[ImportFaculty] batched sender: ${staffPayloads.length} row(s) in ` +
    `${Math.ceil(staffPayloads.length / IMPORT_BATCH_SIZE)} batch(es) of ${IMPORT_BATCH_SIZE}, ` +
    `${IMPORT_BATCH_TIMEOUT_MS / 1000}s per batch`
  );

  let outcome: BatchedOutcome<{ data: StaffBatchData; meta: BatchMeta }>;
  try {
    outcome = await runInBatches({
      items: staffPayloads,
      batchSize: IMPORT_BATCH_SIZE,
      onProgress: payload.onProgress,
      isFatal: isFatalBatchError,
      run: async (batch, meta) => {
        const bulkProvision = httpsCallable<
          { collegeId: string; staff: typeof staffPayloads; deliveryMode?: CredentialDelivery; onExisting?: 'skip' | 'reset' },
          StaffBatchData
        >(functions, "bulkProvisionStaff", { timeout: IMPORT_BATCH_TIMEOUT_MS });

        const result = await bulkProvision({
          collegeId: payload.collegeId,
          deliveryMode: payload.deliveryMode,
          onExisting: payload.onExisting || 'skip',
          staff: batch,
        });

        // A stale or missing deployment must never look like per-row failures.
        const mismatch = identityBackendMismatch(result.data, 'bulkProvisionStaff');
        if (mismatch) throw Object.assign(new Error(mismatch.message), { fatal: true });

        return { data: result.data, meta };
      },
    });
  } catch (err: unknown) {
    // A missing/stale callable must never look like an empty-but-successful
    // import: that is exactly how faculty ended up with profiles and no login.
    throw new SuperAdminApiError(describeIdentityError(err, 'bulkProvisionStaff'));
  }

  const imported: ImportResult["imported"] = [];
  const errors: string[] = [];
  const warnings: string[] = [];
  const failedRows: NonNullable<ImportResult["failedRows"]> = [];
  let skipped = 0;
  let authVerified = 0;

  // Totals that only mean something once every batch has reported.
  let total = 0;
  let created = 0;
  let reclaimed = 0;
  let failed = 0;
  let verified = 0;
  let secretsStripped = 0;
  let stalledBatches = 0;

  for (const { data } of outcome.results) {
    total += data.total || 0;
    created += data.created || 0;
    reclaimed += data.reclaimed || 0;
    failed += data.failed || 0;
    secretsStripped += data.secretsStripped || 0;
    if (typeof data.authVerified === 'number') verified += data.authVerified;

    // `staff` is the single source of truth (each failed row is also mirrored
    // in `errors`, so we do not append those separately to avoid double-counting).
    for (const member of data.staff || []) {
      if (member.success) {
        if (member.authVerified) authVerified++;
        if (member.status === 'skipped') skipped++;
        imported.push({
          id: member.id || member.uid || "",
          email: member.email,
          password: member.password,
          resetLink: member.resetLink,
          name: member.name,
          role: member.role,
          uid: member.uid,
          docId: member.facultyDocId || member.id,
          status: member.status || (member.reclaimed ? 'reclaimed' : 'created'),
          authVerified: member.authVerified !== false,
          delivery: member.delivery,
          error: member.error,
        });
      } else {
        const reason = member.error || "Unknown error";
        errors.push(`${member.name || member.email} — ${reason}`);
        failedRows.push({ name: member.name, email: member.email, reason });
      }
    }

    if (data.warnings?.length) warnings.push(...data.warnings);

    if ((data.total || 0) > 0 && data.created + data.reclaimed === 0 && data.failed === 0 && skipped === 0) {
      stalledBatches++;
    }
  }

  // Whole batches that never reached the backend; named by position.
  for (const failure of outcome.failures) {
    errors.push(`Rows ${failure.fromRow}–${failure.toRow} — ${failure.message}`);
  }

  const batchTotal = outcome.results.length + outcome.failures.length;
  if (reclaimed > 0) {
    warnings.push(`${reclaimed} existing account(s) were reclaimed and their password was reset`);
  }
  if (secretsStripped > 0) {
    warnings.push(`${secretsStripped} plaintext password field(s) were deleted from profile documents`);
  }
  if (verified < created + reclaimed) {
    warnings.push(
      `${created + reclaimed - verified} staff row(s) lack a verified Auth account — run Access Control → Identity repair`
    );
  }
  if (stalledBatches > 0) {
    errors.push(
      `No rows were created, skipped or failed in ${stalledBatches} of ${batchTotal} batch(es) — ` +
      `the Cloud Function did not process them. Verify the deployment: ${DEPLOY_COMMAND}`
    );
  }

  console.log('[ImportFaculty] Cloud Function result:', {
    total,
    created,
    reclaimed,
    authVerified: verified,
    failed,
    batches: batchTotal,
    failedBatches: outcome.failures.length,
  });

  return {
    success: imported.length - skipped,
    skipped,
    failed,
    imported,
    errors,
    warnings,
    authVerified,
    failedRows,
  };
}
