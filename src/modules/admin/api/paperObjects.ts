// Split from questionBankApi.ts (barrel) — see questionBankApi.ts for the index.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  type QueryConstraint,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import { errorCode, errorMessage } from '@/shared/utils/errors';
import {
  db,
} from '@/Firebase/data';
import {
  Paper,
} from '../../admin/types/questionBank';
import {
  type PaginationParams,
  type PaginatedResult as UniversalPaginatedResult,
  type Paper as UniversalPaper,
  type PaperFilter,
  type PaperTemplate,
  type ApiResponse,
} from '../../admin/types/universalQuestionBank';
// --- Paper API ---
export const paperApi = {
  async create(paper: UniversalPaper): Promise<ApiResponse<{ id: string }>> {
    try {
      const docRef = await addDoc(collection(db, 'papers_universal'), {
        ...paper,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      return { success: true, data: { id: docRef.id } };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getById(id: string): Promise<ApiResponse<UniversalPaper>> {
    try {
      const docSnap = await getDoc(doc(db, 'papers_universal', id));
      if (!docSnap.exists()) return { success: false, error: 'Not found' };
      return { success: true, data: { id: docSnap.id, ...docSnap.data() } as UniversalPaper };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async search(
    filter: PaperFilter,
    pagination: PaginationParams
  ): Promise<ApiResponse<UniversalPaginatedResult<UniversalPaper>>> {
    try {
      const constraints: QueryConstraint[] = [];
      if (filter.subjectId) constraints.push(where('subjectId', '==', filter.subjectId));
      if (filter.topicId) constraints.push(where('topicIds', 'array-contains', filter.topicId));
      if (filter.createdBy) constraints.push(where('createdBy.userId', '==', filter.createdBy));
      if (filter.collegeId) constraints.push(where('createdBy.collegeId', '==', filter.collegeId));
      if (filter.visibility) constraints.push(where('visibility', '==', filter.visibility));
      if (filter.status) constraints.push(where('status', '==', filter.status));

      constraints.push(orderBy('createdAt', 'desc'));
      constraints.push(limit(pagination.limit));

      const q = query(collection(db, 'papers_universal'), ...constraints);
      const snapshot = await getDocs(q);

      const data: UniversalPaper[] = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as UniversalPaper);
      });

      return {
        success: true,
        data: {
          data,
          page: pagination.page,
          limit: pagination.limit,
          total: data.length,
          totalPages: Math.ceil(data.length / pagination.limit) || 1,
          hasNextPage: data.length === pagination.limit,
          hasPrevPage: pagination.page > 1,
        },
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },
};

// --- Paper Template API ---
export const paperTemplateApi = {
  async getAll(): Promise<ApiResponse<PaperTemplate[]>> {
    try {
      const q = query(collection(db, 'paperTemplates'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const data: PaperTemplate[] = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as PaperTemplate);
      });
      return { success: true, data };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getById(id: string): Promise<ApiResponse<PaperTemplate>> {
    try {
      const docSnap = await getDoc(doc(db, 'paperTemplates', id));
      if (!docSnap.exists()) return { success: false, error: 'Not found' };
      return { success: true, data: { id: docSnap.id, ...docSnap.data() } as PaperTemplate };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async incrementUsage(templateId: string): Promise<ApiResponse<void>> {
    try {
      const ref = doc(db, 'paperTemplates', templateId);
      const snap = await getDoc(ref);
      if (!snap.exists()) return { success: false, error: 'Not found' };
      const current = snap.data();
      await updateDoc(ref, {
        usageCount: (current.usageCount || 0) + 1,
        updatedAt: new Date().toISOString(),
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },
};
