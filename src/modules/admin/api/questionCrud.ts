// Split from questionBankApi.ts (barrel) — see questionBankApi.ts for the index.
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  writeBatch,
  arrayRemove,
} from 'firebase/firestore';
import {
  db,
} from '@/Firebase/data';
import {
  DEFAULT_BATCHES,
  DEFAULT_PROGRAMS,
  DEFAULT_ACADEMIC_YEARS,
  withoutTechBranches,
} from '@/shared/constants/academicPrograms';
import {
  Question,
  QuestionFilters,
  PaginatedResult,
  BulkImportResult,
} from '../../admin/types/questionBank';
import { fetchPlatformPyqQuestions } from './platformPyqApi';
import { PAPERS_COLLECTION, QUESTIONS_COLLECTION, cleanUndefined } from './questionBankShared';
// ==================== BATCH / BRANCH SUPPORT ====================

export interface BatchBranchConfig {
  batches: string[];
  branches: string[];
  academicYears: string[];
}

export const getBatchBranchConfig = async (collegeId: string): Promise<BatchBranchConfig> => {
  const configDoc = await getDoc(doc(db, 'colleges', collegeId, 'config', 'batchBranch'));
  if (configDoc.exists()) {
    const cfg = configDoc.data() as BatchBranchConfig;
    // Legacy colleges may still have engineering branch codes stored — strip them.
    const branches = withoutTechBranches(cfg.branches);
    return {
      batches: cfg.batches?.length ? cfg.batches : DEFAULT_BATCHES,
      branches: branches.length ? branches : DEFAULT_PROGRAMS,
      academicYears: cfg.academicYears?.length ? cfg.academicYears : DEFAULT_ACADEMIC_YEARS,
    };
  }
  return {
    batches: [...DEFAULT_BATCHES],
    branches: [...DEFAULT_PROGRAMS],
    academicYears: [...DEFAULT_ACADEMIC_YEARS],
  };
};

// ==================== ENHANCED QUESTION FETCHING ====================

export const getQuestions = async (
  collegeId: string,
  filters: QuestionFilters = {},
  pageSize: number = 20,
  lastDoc?: any
): Promise<PaginatedResult<Question>> => {
  const constraints: any[] = [
    where('collegeId', '==', collegeId),
  ];

  if (filters.subject?.trim()) {
    constraints.push(where('subject', '==', filters.subject.trim()));
  }
  if (filters.difficulty) {
    constraints.push(where('difficulty', '==', filters.difficulty));
  }
  if (filters.type) {
    constraints.push(where('type', '==', filters.type));
  }
  if (filters.unit?.trim()) {
    constraints.push(where('unit', '==', filters.unit.trim()));
  }
  if (filters.batch?.trim()) {
    constraints.push(where('batch', '==', filters.batch.trim()));
  }
  if (filters.branch?.trim()) {
    constraints.push(where('branch', '==', filters.branch.trim()));
  }
  if (filters.status?.trim()) {
    constraints.push(where('status', '==', filters.status.trim()));
  }
  if (filters.isPYQ !== undefined) {
    constraints.push(where('isPYQ', '==', filters.isPYQ));
  }
  if (filters.examYear?.trim()) {
    constraints.push(where('examYear', '==', filters.examYear.trim()));
  }
  if (filters.examName?.trim()) {
    constraints.push(where('examName', '==', filters.examName.trim()));
  }
  if (filters.createdBy?.trim()) {
    constraints.push(where('createdBy', '==', filters.createdBy.trim()));
  }
  if (filters.tag?.trim() || filters.tags?.length) {
    const tagValue = filters.tag?.trim() || filters.tags![0];
    constraints.push(where('tags', 'array-contains', tagValue));
  }

  const searchTerm = (filters.searchQuery || filters.search || '').trim().toLowerCase();
  if (searchTerm) {
    constraints.push(where('searchKeywords', 'array-contains', searchTerm));
  }

  constraints.push(orderBy('createdAt', 'desc'));

  if (lastDoc) {
    constraints.push(startAfter(lastDoc));
  }
  constraints.push(limit(pageSize));

  let snapshot;
  try {
    const q = query(collection(db, QUESTIONS_COLLECTION), ...constraints);
    snapshot = await getDocs(q);
  } catch (err: any) {
    if (err?.message?.includes('requires an index') || err?.code === 'failed-precondition') {
      console.warn('[getQuestions] Index missing/building, falling back to simple collegeId query:', err.message);
      const fallbackQ = query(collection(db, QUESTIONS_COLLECTION), where('collegeId', '==', collegeId), limit(100));
      snapshot = await getDocs(fallbackQ);
      let filteredDocs = snapshot.docs.filter(docSnap => {
        const data = docSnap.data() as any;
        if (filters.subject?.trim() && data.subject !== filters.subject.trim()) return false;
        if (filters.difficulty && data.difficulty !== filters.difficulty) return false;
        if (filters.type && data.type !== filters.type) return false;
        if (filters.batch?.trim() && data.batch !== filters.batch.trim()) return false;
        if (filters.branch?.trim() && data.branch !== filters.branch.trim()) return false;
        if (filters.status?.trim() && data.status !== filters.status.trim()) return false;
        if (filters.createdBy?.trim() && data.createdBy !== filters.createdBy.trim()) return false;
        if (filters.isPYQ !== undefined && data.isPYQ !== filters.isPYQ) return false;
        const searchTerm = (filters.searchQuery || filters.search || '').trim().toLowerCase();
        if (searchTerm) {
          const keywords = (data.searchKeywords || []).map((k: string) => k.toLowerCase());
          const text = (data.text || '').toLowerCase();
          if (!keywords.includes(searchTerm) && !text.includes(searchTerm)) return false;
        }
        return true;
      });
      filteredDocs = filteredDocs.sort((a, b) => {
        const aData = a.data() as any;
        const bData = b.data() as any;
        const aTime = aData.createdAt?.toDate?.()?.getTime() || new Date(aData.createdAt).getTime() || 0;
        const bTime = bData.createdAt?.toDate?.()?.getTime() || new Date(bData.createdAt).getTime() || 0;
        return bTime - aTime;
      });
      const paged = filteredDocs.slice(0, pageSize);
      const questions: Question[] = paged.map(docSnap => {
        const data = docSnap.data();
        return {
          ...data,
          id: docSnap.id,
          createdBy: (data as any).createdBy || (data as any).generatedBy || (data as any).facultyId || 'unknown',
          createdByName: (data as any).createdByName || (data as any).generatedByName || (data as any).facultyName || 'Unknown',
          status: (data as any).status || 'active',
          text: (data as any).text || (data as any).questionText || (data as any).content || '',
          type: (data as any).type || (data as any).questionType || 'mcq',
          marks: (data as any).marks ?? (data as any).marksPerQuestion ?? 1,
          tags: (data as any).tags || (data as any).tagList || [],
          subject: (data as any).subject || (data as any).course || '',
          difficulty: (data as any).difficulty || 'medium',
        } as Question;
      });
      return {
        data: questions,
        total: filteredDocs.length,
        page: 1,
        limit: pageSize,
        totalPages: Math.ceil(filteredDocs.length / pageSize) || 1,
        lastDoc: paged[paged.length - 1] || null,
        hasMore: filteredDocs.length > pageSize
      };
    }
    throw err;
  }

  const questions: Question[] = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    const normalized = {
      ...data,
      id: docSnap.id,
      createdBy: data.createdBy || data.generatedBy || data.facultyId || 'unknown',
      createdByName: data.createdByName || data.generatedByName || data.facultyName || 'Unknown',
      status: data.status || 'active',
      text: data.text || data.questionText || data.content || '',
      type: data.type || data.questionType || 'mcq',
      marks: data.marks ?? data.marksPerQuestion ?? 1,
      tags: data.tags || data.tagList || [],
      subject: data.subject || data.course || '',
      difficulty: data.difficulty || 'medium',
    };
    questions.push(normalized as Question);
  });

  // PYQ tab bridge: platform-pool questions (imported papers / seeded bank) are
  // NOT in the college `questions` collection — merge them in read-only so the
  // "PYQ Questions" tab shows every previous-year question. First page only.
  let data = questions;
  if (filters.isPYQ === true && !lastDoc) {
    try {
      const platformRows = await fetchPlatformPyqQuestions(filters);
      const seen = new Set(questions.map((question) => question.id));
      data = [...platformRows.filter((row) => !seen.has(row.id)), ...questions];
    } catch (bridgeErr) {
      console.warn('[getQuestions] Platform PYQ bridge failed (college rows still returned):', bridgeErr);
    }
  }

  return {
    data,
    total: questions.length,
    page: 1,
    limit: pageSize,
    totalPages: Math.ceil(questions.length / pageSize) || 1,
    lastDoc: snapshot.docs[snapshot.docs.length - 1] || null,
    hasMore: snapshot.docs.length === pageSize
  };
};

export const getAllQuestions = async (
  collegeId: string,
  pageSize: number = 100
): Promise<Question[]> => {
  try {
    const q = query(
      collection(db, QUESTIONS_COLLECTION),
      where('collegeId', '==', collegeId),
      orderBy('createdAt', 'desc'),
      limit(pageSize)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        ...data,
        id: docSnap.id,
        createdBy: data.createdBy || data.generatedBy || 'unknown',
        createdByName: data.createdByName || data.generatedByName || 'Unknown',
        status: data.status || 'active',
        text: data.text || data.questionText || data.content || '',
        type: data.type || data.questionType || 'mcq',
        marks: data.marks ?? data.marksPerQuestion ?? 1,
        tags: data.tags || data.tagList || [],
        subject: data.subject || data.course || '',
        difficulty: data.difficulty || 'medium',
      } as Question;
    });
  } catch (err: any) {
    if (err?.message?.includes('requires an index') || err?.code === 'failed-precondition') {
      console.warn('[getAllQuestions] Index missing, fallback');
      const fallbackQ = query(collection(db, QUESTIONS_COLLECTION), where('collegeId', '==', collegeId), limit(pageSize));
      const snapshot = await getDocs(fallbackQ);
      return snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          ...data,
          id: docSnap.id,
          createdBy: data.createdBy || data.generatedBy || 'unknown',
          createdByName: data.createdByName || data.generatedByName || 'Unknown',
          status: data.status || 'active',
          text: data.text || data.questionText || data.content || '',
          type: data.type || data.questionType || 'mcq',
          marks: data.marks ?? data.marksPerQuestion ?? 1,
          tags: data.tags || data.tagList || [],
          subject: data.subject || data.course || '',
          difficulty: data.difficulty || 'medium',
        } as Question;
      });
    }
    throw err;
  }
};

export const getQuestionById = async (questionId: string): Promise<Question | null> => {
  const docRef = doc(db, QUESTIONS_COLLECTION, questionId);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      ...data,
      id: docSnap.id,
      createdBy: data.createdBy || data.generatedBy || 'unknown',
      createdByName: data.createdByName || data.generatedByName || 'Unknown',
      status: data.status || 'active',
      text: data.text || data.questionText || data.content || '',
      type: data.type || data.questionType || 'mcq',
      marks: data.marks ?? data.marksPerQuestion ?? 1,
      tags: data.tags || data.tagList || [],
      subject: data.subject || data.course || '',
      difficulty: data.difficulty || 'medium',
    } as Question;
  }
  return null;
};

// ==================== CRUD OPERATIONS ====================

export const createQuestion = async (
  collegeId: string,
  questionData: Omit<Question, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'linkedPaperIds' | 'collegeId'>
): Promise<Question> => {
  const now = Timestamp.now();

  const searchKeywords = [
    questionData.text?.toLowerCase(),
    questionData.subject?.toLowerCase(),
    questionData.topic?.toLowerCase(),
    questionData.chapter?.toLowerCase(),
    ...(questionData.tags?.map((t: string) => t.toLowerCase()) || [])
  ].filter(Boolean);

  const cleanedData = cleanUndefined(questionData as any);
  const docRef = await addDoc(collection(db, QUESTIONS_COLLECTION), {
    ...cleanedData,
    collegeId,
    searchKeywords,
    usageCount: 0,
    linkedPaperIds: [],
    createdAt: now,
    updatedAt: now
  });

  return {
    id: docRef.id,
    ...questionData,
    collegeId,
    usageCount: 0,
    linkedPaperIds: [],
    createdAt: now.toDate().toISOString(),
    updatedAt: now.toDate().toISOString()
  } as Question;
};

export const updateQuestion = async (
  questionId: string,
  updates: Partial<Question>
): Promise<void> => {
  const docRef = doc(db, QUESTIONS_COLLECTION, questionId);

  const updateData: any = { ...updates, updatedAt: Timestamp.now() };

  if (updates.text || updates.subject || updates.topic || updates.tags || updates.chapter) {
    const currentDoc = await getDoc(docRef);
    const current = currentDoc.data() as Question;
    updateData.searchKeywords = [
      (updates.text || current.text)?.toLowerCase(),
      (updates.subject || current.subject)?.toLowerCase(),
      (updates.topic || current.topic)?.toLowerCase(),
      (updates.chapter || current.chapter)?.toLowerCase(),
      ...(updates.tags || current.tags || []).map((t: string) => t.toLowerCase())
    ].filter(Boolean);
  }

  await updateDoc(docRef, updateData);
};

export const deleteQuestion = async (questionId: string): Promise<void> => {
  const question = await getQuestionById(questionId);
  if (question && question.linkedPaperIds && question.linkedPaperIds.length > 0) {
    const batch = writeBatch(db);

    for (const paperId of question.linkedPaperIds || []) {
      const paperRef = doc(db, PAPERS_COLLECTION, paperId);
      batch.update(paperRef, {
        questionIds: arrayRemove(questionId),
        updatedAt: Timestamp.now()
      });
    }

    await batch.commit();
  }

  await deleteDoc(doc(db, QUESTIONS_COLLECTION, questionId));
};

// ==================== BULK IMPORT ====================

export const bulkImportQuestions = async (
  collegeId: string,
  questions: Omit<Question, 'id' | 'createdAt' | 'updatedAt' | 'usageCount' | 'linkedPaperIds' | 'collegeId'>[]
): Promise<BulkImportResult> => {
  const results: BulkImportResult = {
    total: questions.length,
    success: 0,
    failed: 0,
    errors: [],
    imported: [],
    importedIds: [],
    createdIds: []
  };

  const BATCH_SIZE = 500;
  for (let i = 0; i < questions.length; i += BATCH_SIZE) {
    const chunk = questions.slice(i, i + BATCH_SIZE);
    const batch = writeBatch(db);
    const chunkResults: string[] = [];
    const chunkErrors: { row: number; message: string; question?: string }[] = [];

    for (let j = 0; j < chunk.length; j++) {
      const questionData = chunk[j];
      const globalRow = i + j + 1;
      try {
        const searchKeywords = [
          questionData.text?.toLowerCase(),
          questionData.subject?.toLowerCase(),
          questionData.topic?.toLowerCase(),
          questionData.subTopic?.toLowerCase(),
          questionData.chapter?.toLowerCase(),
          ...(questionData.tags?.map((t: string) => t.toLowerCase()) || [])
        ].filter(Boolean);

        const docRef = doc(collection(db, QUESTIONS_COLLECTION));
        const cleanedQuestionData = cleanUndefined(questionData as any);
        batch.set(docRef, {
          ...cleanedQuestionData,
          collegeId,
          searchKeywords,
          usageCount: 0,
          linkedPaperIds: [],
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now()
        });

        chunkResults.push(docRef.id);
        results.success++;
      } catch (error: any) {
        results.failed++;
        chunkErrors.push({
          row: globalRow,
          message: error.message,
          question: questionData.text?.substring(0, 100) || 'Unknown'
        });
      }
    }

    try {
      await batch.commit();
      results.importedIds.push(...chunkResults);
      results.createdIds.push(...chunkResults);
    } catch (error: any) {
      results.failed += chunkResults.length;
      results.success -= chunkResults.length;
      chunkErrors.push({
        row: Math.floor(i / BATCH_SIZE) + 1,
        message: error.message,
        question: `Batch ${Math.floor(i / BATCH_SIZE) + 1}`
      });
    }

    results.errors.push(...chunkErrors.map(e => e.message));
  }

  return results;
};

// ==================== DUPLICATE DETECTION ====================

export const findDuplicateQuestions = async (
  collegeId: string,
  text: string,
  threshold: number = 0.85
): Promise<Question[]> => {
  const keyword = (text || '').toLowerCase().substring(0, 20);
  const q = query(
    collection(db, QUESTIONS_COLLECTION),
    where('collegeId', '==', collegeId),
    where('searchKeywords', 'array-contains', keyword),
    limit(50)
  );

  const snapshot = await getDocs(q);
  const candidates: Question[] = [];

  snapshot.forEach((doc) => {
    const data = doc.data();
    candidates.push({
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

  const textWords = new Set((text || '').toLowerCase().split(/\s+/));
  return candidates.filter(q => {
    const qWords = new Set((q.text || '').toLowerCase().split(/\s+/));
    const intersection = new Set([...textWords].filter(x => qWords.has(x)));
    const union = new Set([...textWords, ...qWords]);
    const similarity = intersection.size / union.size;
    return similarity >= threshold;
  });
};
