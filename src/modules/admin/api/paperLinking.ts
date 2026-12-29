// Split from questionBankApi.ts (barrel) — see questionBankApi.ts for the index.
import {
  doc,
  getDoc,
  Timestamp,
  writeBatch,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import {
  db,
} from '@/Firebase/data';
import {
  Question,
} from '../../admin/types/questionBank';
import {
  Paper,
} from '../../admin/types/questionBank';
import { getQuestionById } from './questionCrud';
import { PAPERS_COLLECTION, QUESTIONS_COLLECTION } from './questionBankShared';
// ==================== PAPER LINKAGE ====================

export const linkQuestionToPaper = async (
  questionId: string,
  paperId: string
): Promise<void> => {
  const batch = writeBatch(db);

  batch.update(doc(db, QUESTIONS_COLLECTION, questionId), {
    linkedPaperIds: arrayUnion(paperId),
    updatedAt: Timestamp.now()
  });

  batch.update(doc(db, PAPERS_COLLECTION, paperId), {
    questionIds: arrayUnion(questionId),
    updatedAt: Timestamp.now()
  });

  await batch.commit();
};

export const unlinkQuestionFromPaper = async (
  questionId: string,
  paperId: string
): Promise<void> => {
  const batch = writeBatch(db);

  batch.update(doc(db, QUESTIONS_COLLECTION, questionId), {
    linkedPaperIds: arrayRemove(paperId),
    updatedAt: Timestamp.now()
  });

  batch.update(doc(db, PAPERS_COLLECTION, paperId), {
    questionIds: arrayRemove(questionId),
    updatedAt: Timestamp.now()
  });

  await batch.commit();
};

export const getLinkedPapers = async (questionId: string): Promise<Paper[]> => {
  const question = await getQuestionById(questionId);
  if (!question || !question.linkedPaperIds?.length) {
    return [];
  }

  const papers: Paper[] = [];
  const batchSize = 10;
  const ids = question.linkedPaperIds;

  for (let i = 0; i < ids.length; i += batchSize) {
    const batch = ids.slice(i, i + batchSize);
    const batchPromises = batch.map(id => getDoc(doc(db, PAPERS_COLLECTION, id)));
    const batchResults = await Promise.all(batchPromises);

    batchResults.forEach(paperDoc => {
      if (paperDoc.exists()) {
        papers.push({ id: paperDoc.id, ...paperDoc.data() } as Paper);
      }
    });
  }

  return papers;
};

export const getQuestionsByPaper = async (paperId: string): Promise<Question[]> => {
  const paperDoc = await getDoc(doc(db, PAPERS_COLLECTION, paperId));
  if (!paperDoc.exists()) return [];

  const paper = paperDoc.data() as Paper;
  if (!paper.questionIds?.length && !paper.linkedQuestionIds?.length) return [];

  const ids = paper.questionIds || paper.linkedQuestionIds || [];
  const questions: Question[] = [];
  const batchSize = 10;

  for (let i = 0; i < ids.length; i += batchSize) {
    const batch = ids.slice(i, i + batchSize);
    const batchPromises = batch.map(id => getDoc(doc(db, QUESTIONS_COLLECTION, id)));
    const batchResults = await Promise.all(batchPromises);

    batchResults.forEach(q => {
      if (q.exists()) {
        const data = q.data();
        questions.push({
          ...data,
          id: q.id,
          createdBy: data.createdBy || data.generatedBy || 'unknown',
          createdByName: data.createdByName || data.generatedByName || 'Unknown',
          status: data.status || 'active',
          text: data.text || data.questionText || data.content || '',
          type: data.type || data.questionType || 'mcq',
          marks: data.marks ?? data.marksPerQuestion ?? 1,
          tags: data.tags || data.tagList || [],
          subject: data.subject || data.course || '',
          difficulty: data.difficulty || 'medium',
        } as Question);
      }
    });
  }

  return questions;
};
