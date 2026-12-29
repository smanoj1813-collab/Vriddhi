// Split from questionBankApi.ts (barrel) — see questionBankApi.ts for the index.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  type QueryConstraint,
  query,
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
  QuestionFilters,
} from '../../admin/types/questionBank';
import {
  isPlatformPyqMeta,
  mapPlatformMetaToQuestion,
  platformPyqExamName,
  platformPyqExamYear,
  type PlatformPyqMeta,
} from '../utils/platformPyq';
import { QUESTIONS_COLLECTION } from './questionBankShared';
/**
 * Platform-pool PYQ rows (questionBank_meta, written by the paper import
 * pipeline / seeder) surfaced read-only inside the college PYQ tab.
 * Uses a single-field `tags array-contains` query (no composite index);
 * status and exam facets are filtered in memory so pending drafts stay out.
 */
async function loadPlatformPyqMetas(): Promise<PlatformPyqMeta[]> {
  const snapshot = await getDocs(
    query(collection(db, 'questionBank_meta'), where('tags', 'array-contains', 'pyq'), limit(200))
  );
  const metas = snapshot.docs.map((snap) => {
    const data = snap.data() as Record<string, unknown>;
    return { id: snap.id, ...(data as object) } as PlatformPyqMeta;
  });
  return metas.filter((meta) => isPlatformPyqMeta(meta));
}

export async function fetchPlatformPyqQuestions(filters: QuestionFilters): Promise<Question[]> {
  const approved = await loadPlatformPyqMetas();
  const filtered = approved.filter((meta) => {
    if (filters.examYear && platformPyqExamYear(meta) !== String(filters.examYear)) return false;
    if (filters.examName && platformPyqExamName(meta) !== filters.examName) return false;
    if (filters.subject && (meta.subjectName || meta.subjectId) !== filters.subject) return false;
    return true;
  });
  const rows = filtered.slice(0, 50);
  const texts = await Promise.all(
    rows.map(async (meta) => {
      try {
        const snap = await getDoc(doc(db, 'questionBank_content', meta.id));
        if (!snap.exists()) return '';
        const data = snap.data() as Record<string, unknown>;
        return String(data.questionText ?? data.text ?? '');
      } catch {
        return '';
      }
    })
  );
  return rows.map((meta, i) => mapPlatformMetaToQuestion(meta, texts[i] || undefined));
}

// ==================== PYQ SPECIFIC ====================

export const getPYQQuestions = async (
  collegeId: string,
  filters: { examYear?: string; examName?: string; subject?: string } = {}
): Promise<Question[]> => {
  const constraints: QueryConstraint[] = [
    where('collegeId', '==', collegeId),
    where('isPYQ', '==', true),
    orderBy('examYear', 'desc')
  ];

  if (filters.examYear) {
    constraints.push(where('examYear', '==', filters.examYear));
  }
  if (filters.examName) {
    constraints.push(where('examName', '==', filters.examName));
  }
  if (filters.subject) {
    constraints.push(where('subject', '==', filters.subject));
  }

  const q = query(collection(db, QUESTIONS_COLLECTION), ...constraints);
  const snapshot = await getDocs(q);

  const questions: Question[] = [];
  snapshot.forEach((doc) => {
    const data = doc.data();
    questions.push({
      ...data,
      id: doc.id,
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
  });

  return questions;
};

export const getPYQExamYears = async (collegeId: string): Promise<string[]> => {
  const q = query(
    collection(db, QUESTIONS_COLLECTION),
    where('collegeId', '==', collegeId),
    where('isPYQ', '==', true)
  );

  const snapshot = await getDocs(q);
  const years = new Set<string>();

  snapshot.forEach((doc) => {
    const data = doc.data();
    if (data.examYear) years.add(data.examYear);
  });

  // Include years from imported/seeded platform PYQs (best effort).
  try {
    (await loadPlatformPyqMetas()).forEach((meta) => {
      const year = platformPyqExamYear(meta);
      if (year) years.add(year);
    });
  } catch (bridgeErr) {
    console.warn('[getPYQExamYears] Platform PYQ bridge failed:', bridgeErr);
  }

  return Array.from(years).sort().reverse();
};

export const getPYQExamNames = async (collegeId: string, examYear?: string): Promise<string[]> => {
  const constraints: QueryConstraint[] = [
    where('collegeId', '==', collegeId),
    where('isPYQ', '==', true)
  ];

  if (examYear) {
    constraints.push(where('examYear', '==', examYear));
  }

  const q = query(collection(db, QUESTIONS_COLLECTION), ...constraints);
  const snapshot = await getDocs(q);
  const names = new Set<string>();

  snapshot.forEach((doc) => {
    const data = doc.data();
    if (data.examName) names.add(data.examName);
  });

  // Include exam names from imported/seeded platform PYQs (best effort).
  try {
    (await loadPlatformPyqMetas()).forEach((meta) => {
      if (examYear && platformPyqExamYear(meta) !== String(examYear)) return;
      names.add(platformPyqExamName(meta));
    });
  } catch (bridgeErr) {
    console.warn('[getPYQExamNames] Platform PYQ bridge failed:', bridgeErr);
  }

  return Array.from(names).sort();
};
