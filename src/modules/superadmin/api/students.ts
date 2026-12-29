// src/modules/superadmin/api/students.ts
// Split from superAdminApi.ts (barrel) — see superAdminApi.ts for the index.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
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
import { filterStudentRows } from '@/shared/utils/studentFilters';
import {
  describeIdentityError,
} from '@/shared/services/identityBackend';
import {
  SuperAdminApiError,
  PaginatedResult,
  Admin,
  Student,
  ListStudentsOptions,
  UpdateStudentInput,
  BulkStudentAcademicUpdateInput,
  BulkStudentAcademicUpdateResult,
} from "../types/superAdmin";
import { docToStudent } from './mappers';
import { stripUndefined } from './shared';
// ═══════════════════════════════════════════════════════════════════════
// STUDENT API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

export async function listStudents(options: ListStudentsOptions = {}): Promise<PaginatedResult<Student>> {
  try {
    let q: Query<DocumentData>;
    if (options.collegeId) {
      q = query(collection(db, "students"), where("collegeId", "==", options.collegeId));
    } else {
      q = query(collection(db, "students"), orderBy("createdAt", "desc"));
    }

    // `batch` is NOT a server-side where() below: the same batch is recorded as
    // "2027", 2027 and " 2027 " by different importers, and exact-match would
    // hide the variants before the normalised filter could reconcile them.
    if (options.status && options.status !== "all") {
      q = query(q, where("status", "==", options.status));
    }

    const [snapshot, collegesSnap] = await Promise.all([
      getDocs(q),
      getDocs(collection(db, "colleges")),
    ]);
    let items = snapshot.docs.map(docToStudent);

    if (options.collegeId) {
      items = items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const collegeMap: Record<string, { name: string; code: string }> = {};
    collegesSnap.docs.forEach(d => {
      const data = d.data();
      collegeMap[d.id] = { name: data.name || "", code: data.code || "" };
    });

    items = items.map(s => ({
      ...s,
      collegeName: s.collegeName || collegeMap[s.collegeId]?.name || s.collegeId || "—",
    }));

    // The string-shaped cohort fields (`search`, `batch`, `branch`, `section`,
    // legacy `division`) cannot be matched with Firestore `where()` — importers
    // disagree on "BBA" vs "B.B.A", "2027" vs 2027, "A" vs "Div A" — so they
    // are applied here over the loaded rows with the same normalisers the
    // attendance roster uses. Previously `search` and `division` were accepted
    // by this API and silently ignored (the search box did nothing).
    items = filterStudentRows(items, {
      search: options.search,
      batch: options.batch,
      branch: options.branch,
      section: options.section ?? options.division,
    });

    const total = items.length;
    const hasMore = false;

    return { items, data: items, total, hasMore };
  } catch (error) {
    console.error("Error fetching students:", error);
    return { items: [], data: [], total: 0, hasMore: false };
  }
}

export async function getStudentByIdSuperAdmin(studentId: string): Promise<Student | null> {
  try {
    const docRef = doc(db, "students", studentId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return docToStudent(docSnap as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    console.error("Error fetching student:", error);
    return null;
  }
}

export async function updateStudentSuperAdmin(studentId: string, updates: UpdateStudentInput): Promise<Student> {
  try {
    const docRef = doc(db, "students", studentId);
    const branch = updates.branch ?? updates.department;
    const normalizedUpdates = {
      ...stripUndefined(updates),
      ...(branch !== undefined
        ? { branch: String(branch).trim(), department: String(branch).trim() }
        : {}),
      updatedAt: Timestamp.now(),
    };
    await updateDoc(docRef, normalizedUpdates);

    const updated = await getDoc(docRef);
    if (!updated.exists()) throw new SuperAdminApiError("Student not found after update");
    return docToStudent(updated as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    throw new SuperAdminApiError(error instanceof Error ? error.message : "Failed to update student");
  }
}

/**
 * Changes the cohort fields for a selected set of students. This goes through
 * an Admin SDK callable because every student has up to three representations
 * (`students`, `users`, and the college mirror) that must stay in sync.
 */
export async function bulkUpdateStudentAcademicFields(
  input: BulkStudentAcademicUpdateInput
): Promise<BulkStudentAcademicUpdateResult> {
  const studentIds = Array.from(new Set(input.studentIds.map((id) => id.trim()).filter(Boolean)));
  const batch = input.batch === undefined ? undefined : input.batch.trim();
  const branch = input.branch === undefined ? undefined : input.branch.trim();
  const semester = input.semester === undefined ? undefined : Number(input.semester);

  if (studentIds.length === 0) throw new SuperAdminApiError("Select at least one student");
  if (studentIds.length > 500) throw new SuperAdminApiError("Update at most 500 students at a time");
  if (batch === undefined && branch === undefined && semester === undefined) {
    throw new SuperAdminApiError("Choose a batch, branch and/or semester to update");
  }
  if (batch !== undefined && !batch) throw new SuperAdminApiError("Batch cannot be empty");
  if (branch !== undefined && !branch) throw new SuperAdminApiError("Branch cannot be empty");
  if (semester !== undefined && (!Number.isInteger(semester) || semester < 1 || semester > 12)) {
    throw new SuperAdminApiError("Semester must be a whole number between 1 and 12");
  }

  try {
    const updateAcademicFields = httpsCallable<
      BulkStudentAcademicUpdateInput,
      BulkStudentAcademicUpdateResult
    >(functions, "bulkUpdateStudentAcademicFields", { timeout: 120_000 });
    const result = await updateAcademicFields({ studentIds, batch, branch, semester });
    return result.data;
  } catch (error) {
    throw new SuperAdminApiError(
      describeIdentityError(error, "bulkUpdateStudentAcademicFields")
    );
  }
}
