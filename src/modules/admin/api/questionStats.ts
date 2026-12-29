// Split from questionBankApi.ts (barrel) — see questionBankApi.ts for the index.
import {
  collection,
  doc,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import {
  db,
} from '@/Firebase/data';
import {
  type QuestionBankStats as UniversalStats,
  type TopicStats,
  type ApiResponse,
  type DifficultyCount,
} from '../../admin/types/universalQuestionBank';
import { QUESTIONS_COLLECTION } from './questionBankShared';
// ==================== STATISTICS & ANALYTICS ====================

export const getQuestionStats = async (collegeId: string) => {
  const q = query(
    collection(db, QUESTIONS_COLLECTION),
    where('collegeId', '==', collegeId)
  );

  const snapshot = await getDocs(q);

  const stats = {
    total: 0,
    bySubject: {} as Record<string, number>,
    byDifficulty: {} as Record<string, number>,
    byType: {} as Record<string, number>,
    byBatch: {} as Record<string, number>,
    byBranch: {} as Record<string, number>,
    pyqCount: 0,
    linkedCount: 0,
    unusedCount: 0
  };

  snapshot.forEach((doc) => {
    const q = doc.data();
    stats.total++;

    const subject = q.subject || q.course || 'Unknown';
    const type = q.type || q.questionType || 'unknown';
    const difficulty = q.difficulty || 'medium';
    const batch = q.batch || 'Unspecified';
    const branch = q.branch || 'Unspecified';

    stats.bySubject[subject] = (stats.bySubject[subject] || 0) + 1;
    stats.byDifficulty[difficulty] = (stats.byDifficulty[difficulty] || 0) + 1;
    stats.byType[type] = (stats.byType[type] || 0) + 1;
    stats.byBatch[batch] = (stats.byBatch[batch] || 0) + 1;
    stats.byBranch[branch] = (stats.byBranch[branch] || 0) + 1;

    if (q.isPYQ) stats.pyqCount++;
    if ((q.linkedPaperIds || []).length > 0) stats.linkedCount++;
    if ((q.usageCount || 0) === 0) stats.unusedCount++;
  });

  return stats;
};

// --- Stats API ---
export const statsApi = {
  async getQuestionBankStats(): Promise<ApiResponse<UniversalStats>> {
    try {
      const metaSnap = await getDocs(collection(db, 'questionBank_meta'));
      const papersSnap = await getDocs(collection(db, 'papers_universal'));
      const templatesSnap = await getDocs(collection(db, 'paperTemplates'));
      const reviewsSnap = await getDocs(
        query(collection(db, 'questionReviews'), where('status', '==', 'pending'))
      );

      const bySubject: Record<string, number> = {};
      const byDifficulty: DifficultyCount = { easy: 0, medium: 0, hard: 0 };
      const byType: Record<string, number> = {};
      const byStatus: Record<string, number> = {};
      const colleges = new Set<string>();
      const contributors = new Set<string>();

      metaSnap.forEach((docSnap) => {
        const d = docSnap.data();
        bySubject[d.subjectId || 'Unknown'] = (bySubject[d.subjectId || 'Unknown'] || 0) + 1;
        if (d.difficulty) byDifficulty[d.difficulty as keyof DifficultyCount]++;
        byType[d.questionType || 'unknown'] = (byType[d.questionType || 'unknown'] || 0) + 1;
        byStatus[d.status || 'unknown'] = (byStatus[d.status || 'unknown'] || 0) + 1;
        if (d.createdBy?.collegeId) colleges.add(d.createdBy.collegeId);
        if (d.createdBy?.userId) contributors.add(d.createdBy.userId);
      });

      return {
        success: true,
        data: {
          totalQuestions: metaSnap.size,
          totalPapers: papersSnap.size,
          totalTemplates: templatesSnap.size,
          bySubject,
          byDifficulty,
          byType,
          byStatus,
          pendingReviews: reviewsSnap.size,
          totalColleges: colleges.size,
          totalContributors: contributors.size,
        },
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },

  async getTopicStats(topicId: string): Promise<ApiResponse<TopicStats>> {
    try {
      const q = query(
        collection(db, 'questionBank_meta'),
        where('topicId', '==', topicId)
      );
      const snapshot = await getDocs(q);

      const byDifficulty: DifficultyCount = { easy: 0, medium: 0, hard: 0 };
      const byType: Record<string, number> = {};
      const byStatus: Record<string, number> = {};
      let totalUsage = 0;
      let qualitySum = 0;

      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (d.difficulty) byDifficulty[d.difficulty as keyof DifficultyCount]++;
        byType[d.questionType || 'unknown'] = (byType[d.questionType || 'unknown'] || 0) + 1;
        byStatus[d.status || 'unknown'] = (byStatus[d.status || 'unknown'] || 0) + 1;
        totalUsage += d.usageCount || 0;
        qualitySum += d.qualityRating || 0;
      });

      return {
        success: true,
        data: {
          topicId,
          totalQuestions: snapshot.size,
          byDifficulty,
          byType,
          byStatus,
          averageQuality: snapshot.size > 0 ? qualitySum / snapshot.size : 0,
          totalUsage,
        },
      };
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  },
};
