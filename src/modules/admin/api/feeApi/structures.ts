import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  QueryConstraint,
} from 'firebase/firestore';
import { auth } from '@/Firebase/config';
import { db } from '@/Firebase/data';
import {
  creditLedger,
  normalizeReference,
  suggestTransactionId,
  type PaymentSubmissionStatus,
} from '../../utils/feeReference';
import { feeNetPayable } from '../../utils/financeRules';
import type {
  CollectPaymentOptions,
  CollectPaymentResult,
  CreateFeePaymentInput,
  FeeCategory,
  FeeFilters,
  FeePayment,
  FeeStatus,
  FeeStudent,
  FeeStructure,
  FeeSummary,
  FeeTransaction,
  PaymentMode,
  SubmitProofInput,
} from './types';
import {
  MAX_READS,
  asString,
  collegeDocRef,
  collegeRef,
  getCollegeId,
  mapPayment,
  mapStructure,
  nextReceiptNo,
  numeric,
  today,
} from './shared';

export async function fetchFeeStructures(collegeId?: string | null): Promise<FeeStructure[]> {
  const snap = await getDocs(query(collegeRef('feeStructures', collegeId), limit(MAX_READS)))
  return snap.docs
    .map(d => mapStructure(d.id, d.data() as Record<string, unknown>))
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
}

export async function createFeeStructure(data: Omit<FeeStructure, 'id'>): Promise<FeeStructure | null> {
  const docRef = await addDoc(collegeRef('feeStructures'), {
    category: data.category,
    name: data.name,
    amount: data.amount,
    course: data.course,
    batch: data.batch,
    dueDate: data.dueDate,
    academicYear: data.academicYear,
    semester: data.semester,
    ...(data.description ? { description: data.description } : {}),
    ...(data.lateFeePerDay != null ? { lateFeePerDay: data.lateFeePerDay } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return { id: docRef.id, ...data } as FeeStructure
}

// ─── Computed helpers ───────────────────────────────────
