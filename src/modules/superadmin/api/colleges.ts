// src/modules/superadmin/api/colleges.ts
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
  limit,
  Timestamp,
  writeBatch,
  DocumentData,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { httpsCallable } from 'firebase/functions';
import { db, functions } from '@/Firebase/data';
import {
  SuperAdminApiError,
  PaginatedResult,
  College,
  CreateCollegeInput,
  ListCollegesOptions,
} from "../types/superAdmin";
import { docToCollege } from './mappers';
import { stripUndefined } from './shared';
// ═══════════════════════════════════════════════════════════════════════
// COLLEGE API — REAL FIREBASE
// ═══════════════════════════════════════════════════════════════════════

export async function createCollege(input: CreateCollegeInput): Promise<College> {
  const { schemeSelection, expectedConfigurationRevision: _revision, ...details } = input;
  const fn = httpsCallable<Record<string, unknown>, { collegeId: string }>(functions, 'saveCollegeWithSchemes');
  const result = await fn({ details: stripUndefined(details), ...(schemeSelection ? { selection: schemeSelection } : {}) });
  const snap = await getDoc(doc(db, 'colleges', result.data.collegeId));
  if (!snap.exists()) throw new SuperAdminApiError('College was saved but could not be reloaded. Refresh the college list before retrying.');
  return docToCollege(snap as QueryDocumentSnapshot<DocumentData>);
}

export async function listColleges(options: ListCollegesOptions = {}): Promise<PaginatedResult<College>> {
  try {
    let q = query(collection(db, "colleges"), orderBy("createdAt", "desc"));

    if (options.limit) {
      q = query(q, limit(options.limit));
    } else {
      q = query(q, limit(100));
    }

    const snapshot = await getDocs(q);
    let items = snapshot.docs.map(docToCollege);

    if (options.status && options.status !== "all") {
      items = items.filter(c => {
        const docStatus = c.status;
        if (!docStatus && options.status === "active") return true;
        return docStatus === options.status;
      });
    }

    if (options.search) {
      const searchLower = options.search.toLowerCase();
      items = items.filter(c =>
        c.name.toLowerCase().includes(searchLower) ||
        c.code.toLowerCase().includes(searchLower)
      );
    }

    const total = items.length;
    const hasMore = snapshot.docs.length === (options.limit || 100);
    const lastDoc = snapshot.docs[snapshot.docs.length - 1];

    return { items, data: items, total, hasMore, lastDoc };
  } catch (error) {
    console.error("Error fetching colleges:", error);
    return { items: [], data: [], total: 0, hasMore: false };
  }
}

export async function getCollegeById(collegeId: string): Promise<College | null> {
  try {
    const docRef = doc(db, "colleges", collegeId);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return docToCollege(docSnap as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    console.error("Error fetching college:", error);
    return null;
  }
}

export async function getCollegeDetailWithCounts(collegeId: string): Promise<College | null> {
  try {
    const college = await getCollegeById(collegeId);
    if (!college) return null;

    const [studentsSnap, facultySnap, adminsSnap] = await Promise.all([
      getDocs(query(collection(db, "students"), where("collegeId", "==", collegeId))),
      getDocs(query(collection(db, "faculty"), where("collegeId", "==", collegeId))),
      getDocs(query(collection(db, "admins"), where("collegeId", "==", collegeId))),
    ]);

    return {
      ...college,
      studentCount: studentsSnap.size,
      facultyCount: facultySnap.size,
      adminCount: adminsSnap.size,
      currentStudents: studentsSnap.size,
      currentFaculty: facultySnap.size,
    };
  } catch (error) {
    console.error("Error fetching college detail with counts:", error);
    return getCollegeById(collegeId);
  }
}

export async function updateCollege(collegeId: string, updates: Partial<College>): Promise<College> {
  try {
    const { schemeSelection, expectedConfigurationRevision, schemeConfigurationRevision: _configRevision, primarySchemePackId: _primaryId, ...details } = updates;
    if (schemeSelection !== undefined) {
      const fn = httpsCallable<Record<string, unknown>, { collegeId: string }>(functions, 'saveCollegeWithSchemes');
      await fn({ collegeId, details: stripUndefined(details), selection: schemeSelection, expectedConfigurationRevision });
      const snap = await getDoc(doc(db, 'colleges', collegeId));
      if (!snap.exists()) throw new SuperAdminApiError('College not found after update');
      return docToCollege(snap as QueryDocumentSnapshot<DocumentData>);
    }
    const docRef = doc(db, "colleges", collegeId);
    const updateData = {
      ...stripUndefined(details),
      updatedAt: Timestamp.now(),
    };
    await updateDoc(docRef, updateData);

    const updated = await getDoc(docRef);
    if (!updated.exists()) throw new SuperAdminApiError("College not found after update");
    return docToCollege(updated as QueryDocumentSnapshot<DocumentData>);
  } catch (error) {
    throw new SuperAdminApiError(error instanceof Error ? error.message : "Failed to update college");
  }
}

export async function deleteCollege(collegeId: string): Promise<void> {
  try {
    // A bare deleteDoc left every student/faculty/admin pointing at a college
    // id that no longer existed. Re-creating the college (new auto-id) then
    // produced the "faculty says Vriddhi Demo College, college page shows no
    // faculty" split. Refuse while people are still linked; the operator must
    // reset the college data first (Danger Zone) or relink the people.
    const [studentsSnap, facultySnap, adminsSnap] = await Promise.all([
      getDocs(query(collection(db, "students"), where("collegeId", "==", collegeId), limit(1))),
      getDocs(query(collection(db, "faculty"), where("collegeId", "==", collegeId), limit(1))),
      getDocs(query(collection(db, "admins"), where("collegeId", "==", collegeId), limit(1))),
    ]);
    const linked: string[] = [];
    if (!studentsSnap.empty) linked.push("students");
    if (!facultySnap.empty) linked.push("faculty");
    if (!adminsSnap.empty) linked.push("admins");
    if (linked.length) {
      throw new SuperAdminApiError(
        `This college still has ${linked.join(", ")} linked to it. Use "Reset College Data" on the college page first, ` +
        `otherwise those people become orphans that no college page can list.`
      );
    }
    await deleteDoc(doc(db, "colleges", collegeId));
  } catch (error) {
    if (error instanceof SuperAdminApiError) throw error;
    throw new SuperAdminApiError(error instanceof Error ? error.message : "Failed to delete college");
  }
}

export async function bulkUpdateCollegeStatus(
  collegeIds: string[],
  status: "active" | "inactive" | "suspended"
): Promise<void> {
  const batch = writeBatch(db);
  collegeIds.forEach(id => {
    const ref = doc(db, "colleges", id);
    batch.update(ref, { status, updatedAt: Timestamp.now() });
  });
  await batch.commit();
}

// ═══════════════════════════════════════════════════════════════════════
// COLLEGE RESET API
//
// Delegated to the `resetCollegeData` Cloud Function so the reset can also
// remove data the client cannot touch safely: `users/{uid}` lookup docs,
// Firebase Auth accounts, hods, curriculum, curriculumFacultyMappings,
// weeklySchedules, college-scoped syllabusExtracts and the
// colleges/{collegeId} subcollections. The old client-side version only
// cleared top-level students/faculty/admins and left orphans behind.
// ═══════════════════════════════════════════════════════════════════════

export interface ResetCollegeDataResult {
  success: boolean;
  collegeId: string;
  totalDeleted: number;
  authUsersDeleted: number;
  deleted: Record<string, number>;
  errors: string[];
}

export async function resetCollegeData(
  collegeId: string,
  deleteAuthUsers = false
): Promise<ResetCollegeDataResult> {
  try {
    const resetFn = httpsCallable<
      { collegeId: string; deleteAuthUsers?: boolean },
      ResetCollegeDataResult
    >(functions, "resetCollegeData");

    // Auth accounts are NOT deleted unless the operator explicitly opts in:
    // deleting Firebase logins is the one irreversible action a reset can take,
    // and a re-import recreates them, so the default keeps them intact.
    const result = await resetFn({ collegeId, deleteAuthUsers });
    return result.data;
  } catch (error) {
    console.error("Error resetting college data:", error);
    throw new SuperAdminApiError(
      error instanceof Error ? error.message : "Failed to reset college data"
    );
  }
}
