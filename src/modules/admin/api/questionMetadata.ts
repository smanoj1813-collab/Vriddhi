// Split from questionBankApi.ts (barrel) — see questionBankApi.ts for the index.
import {
  collection,
  doc,
  getDoc,
  getDocs,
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
  Question,
} from '../../admin/types/questionBank';
import {
  type QuestionMetadata,
  type QuestionFilter as UniversalQuestionFilter,
  type PaginationParams,
  type PaginatedResult as UniversalPaginatedResult,
  type ReviewStatus,
  type ApiResponse,
} from '../../admin/types/universalQuestionBank';
import { isVisibleToCollegeGate, matchesSearch } from './questionBankShared';
// --- Question Metadata API ---
export const questionMetadataApi = {
  async search(
    filter: UniversalQuestionFilter,
    pagination: PaginationParams
  ): Promise<ApiResponse<UniversalPaginatedResult<QuestionMetadata>>> {
    try {
      const constraints: QueryConstraint[] = [];
      if (filter.subjectId) constraints.push(where('subjectId', '==', filter.subjectId));
      if (filter.topicId) constraints.push(where('topicId', '==', filter.topicId));
      if (filter.subTopicId) constraints.push(where('subTopicId', '==', filter.subTopicId));
      if (filter.difficulty) constraints.push(where('difficulty', '==', filter.difficulty));
      if (filter.questionType) constraints.push(where('questionType', '==', filter.questionType));
      if (filter.status) constraints.push(where('status', '==', filter.status));
      if (filter.tags?.length) constraints.push(where('tags', 'array-contains-any', filter.tags));
      // NOTE: we deliberately DO NOT add a Firestore where('createdBy.collegeId','==',collegeId)
      // filter here — that would hide public platform content (createdBy.collegeId == null) from
      // colleges. Visibility is enforced client-side via isVisibleToCollegeGate() below so public
      // + own-college + shared_with are all correctly surfaced. The legacy exact-match filter is
      // what caused the cross-tenant leak when it was absent; the gate below is what closes it.

      // searchQuery is applied client-side after fetch so old rows that lack searchKeywords still
      // match, and we avoid a required composite index on searchKeywords + every other filter.
      // If a keyword index exists Firestore will still benefit when we add it, but the fallback is
      // correct without it.

      constraints.push(orderBy('createdAt', 'desc'));
      const page = Math.max(1, pagination.page || 1);
      const lim = Math.max(1, pagination.limit || 20);
      // Firestore offset() charges for skipped docs and is not available in all SDK builds;
      // we emulate pagination by fetching page*limit and slicing. This still makes
      // \"Load more\" actually advance — the previous impl ignored page and always returned page 1.
      // The cost is page*limit reads per request, which is bounded (20–40) and well within
      // free-tier for the bank's scale.
      constraints.push(limit(page * lim));

      let snapshot;
      try {
        const q = query(collection(db, 'questionBank_meta'), ...constraints);
        snapshot = await getDocs(q);
      } catch (idxErr: unknown) {
        const msg = errorMessage(idxErr);
        const isIndex = msg.includes('requires an index') || errorCode(idxErr) === 'failed-precondition';
        if (!isIndex) throw idxErr;
        // Fallback: minimal indexed query (status only) and filter the rest in memory.
        // This keeps the UI functional while the composite index builds, at the cost of
        // reading up to 100 docs server-side and discarding non-matches.
        console.warn('[questionMetadataApi.search] composite index missing, falling back:', msg);
        const fbConstraints: QueryConstraint[] = [];
        if (filter.status) fbConstraints.push(where('status', '==', filter.status));
        fbConstraints.push(orderBy('createdAt', 'desc'));
        fbConstraints.push(limit(100));
        const fbQ = query(collection(db, 'questionBank_meta'), ...fbConstraints);
        const fbSnap = await getDocs(fbQ);
        let docs = fbSnap.docs.map((d) => ({ id: d.id, ...d.data() } as QuestionMetadata));
        // In-memory filter for the constraints we couldn't apply server-side
        docs = docs.filter((m) => {
          if (filter.subjectId && m.subjectId !== filter.subjectId) return false;
          if (filter.topicId && m.topicId !== filter.topicId) return false;
          if (filter.subTopicId && (m as unknown as { subTopicId?: string }).subTopicId !== filter.subTopicId) return false;
          if (filter.difficulty && m.difficulty !== filter.difficulty) return false;
          if (filter.questionType && m.questionType !== filter.questionType) return false;
          if (filter.tags?.length && !filter.tags.some((t) => (m.tags || []).includes(t))) return false;
          return true;
        });
        // Visibility + search gates
        const viewerId = (filter as { collegeId?: string | null }).collegeId as string | null | undefined;
        const isSuper = Boolean((filter as { viewerIsSuperadmin?: boolean }).viewerIsSuperadmin);
        docs = docs.filter((m) => isVisibleToCollegeGate(m, viewerId, isSuper));
        if (filter.searchQuery?.trim()) {
          docs = docs.filter((m) => matchesSearch(m, filter.searchQuery!));
        }
        // Manual pagination after filtering (page-scoped total — see handoff §3)
        const total = docs.length;
        const paged = docs.slice((page - 1) * lim, (page - 1) * lim + lim);
        return {
          success: true,
          data: {
            data: paged,
            page,
            limit: lim,
            total,
            totalPages: Math.ceil(total / lim) || 1,
            hasNextPage: (page * lim) < total,
            hasPrevPage: page > 1,
          },
        };
      }

      let data: QuestionMetadata[] = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as QuestionMetadata);
      });

      // Client-side visibility gate — closes the cross-tenant leak where any staff could
      // read every college's college_only/shared_with rows. Rules allow the read; this
      // gate decides what the UI actually surfaces. Superadmin bypasses it.
      const viewerId = (filter as { collegeId?: string | null }).collegeId as string | null | undefined;
      const isSuper = Boolean((filter as { viewerIsSuperadmin?: boolean }).viewerIsSuperadmin);
      const beforeGate = data.length;
      let filtered = data.filter((m) => isVisibleToCollegeGate(m, viewerId, isSuper));

      // Search gate (client-side substring so old docs without searchKeywords still work)
      if (filter.searchQuery?.trim()) {
        filtered = filtered.filter((m) => matchesSearch(m, filter.searchQuery!));
      }

      // If we filtered heavily, data may be smaller than the page size even though more
      // matching docs exist beyond the limit window. Totals are therefore page-scoped
      // (cheap gate) — the handoff calls this out explicitly. The two-query merge
      // alternative (public + own-college) would give exact totals but needs additional
      // indexes (visibility, createdAt) and (createdBy.collegeId, createdAt).
      // We fetched page*lim docs; slice to the requested page window so page 2
      // doesn't return pages 1+2 together.
      const totalFiltered = filtered.length;
      const paged = filtered.slice((page - 1) * lim, (page - 1) * lim + lim);
      const hasNextPage =
        paged.length === lim && (snapshot.size === page * lim || totalFiltered > page * lim);

      return {
        success: true,
        data: {
          data: paged,
          page,
          limit: lim,
          total: totalFiltered,
          totalPages: Math.ceil(totalFiltered / lim) || 1,
          hasNextPage,
          hasPrevPage: page > 1,
        },
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getById(id: string): Promise<ApiResponse<QuestionMetadata>> {
    try {
      const docSnap = await getDoc(doc(db, 'questionBank_meta', id));
      if (!docSnap.exists()) return { success: false, error: 'Not found' };
      return { success: true, data: { id: docSnap.id, ...docSnap.data() } as QuestionMetadata };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getByIds(ids: string[]): Promise<ApiResponse<QuestionMetadata[]>> {
    try {
      const results: QuestionMetadata[] = [];
      for (const id of ids) {
        const res = await this.getById(id);
        if (res.success && res.data) results.push(res.data);
      }
      return { success: true, data: results };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getRandomQuestionIds(
    topicId: string,
    difficulty: string,
    count: number,
    excludeIds: string[]
  ): Promise<ApiResponse<string[]>> {
    try {
      let q = query(
        collection(db, 'questionBank_meta'),
        where('topicId', '==', topicId),
        where('difficulty', '==', difficulty),
        where('status', '==', 'approved'),
        limit(count * 3)
      );
      const snapshot = await getDocs(q);
      const ids: string[] = [];
      snapshot.forEach((docSnap) => {
        if (!excludeIds.includes(docSnap.id)) ids.push(docSnap.id);
      });
      // Shuffle and take count
      const shuffled = ids.sort(() => Math.random() - 0.5).slice(0, count);
      return { success: true, data: shuffled };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async updateStatus(
    questionId: string,
    status: ReviewStatus,
    reviewerId: string
  ): Promise<ApiResponse<void>> {
    try {
      await updateDoc(doc(db, 'questionBank_meta', questionId), {
        status,
        reviewedBy: reviewerId,
        updatedAt: new Date().toISOString(),
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async incrementUsage(questionId: string, collegeId: string): Promise<ApiResponse<void>> {
    try {
      const ref = doc(db, 'questionBank_meta', questionId);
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
