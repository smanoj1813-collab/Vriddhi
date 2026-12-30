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

export const MAX_READS = 500

// Receipt numbering prefix — configurable per college (Finance Settings →
// Receipts & letterhead). Pages that record payments call setReceiptPrefix()
// once the branding doc loads; the default keeps historic RCP-YYYY-NNNNNN.
let receiptPrefix = 'RCP'

export function setReceiptPrefix(prefix: string | undefined | null): void {
  const clean = String(prefix || '').trim().toUpperCase().replace(/[^A-Z0-9/-]/g, '')
  receiptPrefix = clean || 'RCP'
}

export function nextReceiptNo(): string {
  return `${receiptPrefix}-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`
}

/** What collectPayment hands back so the UI can offer the receipt immediately. */

export function getCollegeId(explicit?: string | null): string {
  // Callers that already know their tenant (a student page resolving the
  // college from its own profile) pass it in; everyone else falls back to the
  // key AuthContext persists from the verified token claim.
  const id = (explicit && explicit.trim()) || localStorage.getItem('vriddhi_college_id')
  if (!id) {
    throw new Error(
      'This sign-in carries no college to scope fee queries to. Sign out and back in so the token is refreshed; if it persists, ask an administrator to link this profile to a college.'
    )
  }
  return id
}

export function collegeRef(path: string, collegeId?: string | null) {
  return collection(db, 'colleges', getCollegeId(collegeId), path)
}

export function collegeDocRef(path: string, collegeId?: string | null) {
  return doc(db, 'colleges', getCollegeId(collegeId), path)
}

export function asString(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate?: unknown }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString()
  }
  return value == null ? '' : String(value)
}

export function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export function numeric(value: unknown): number {
  const number = Number(value)
  return Number.isFinite(number) ? number : 0
}

// ─── Types ──────────────────────────────────────────────


/** Re-exported so the admin UI and student portal share one submission lifecycle. */

/** Extra proof/details an operator (or a verifying admin) attaches to a payment. */

export function mapPayment(id: string, raw: Record<string, unknown>): FeePayment {
  const amount = numeric(raw.amount)
  const paidAmount = Math.min(Math.max(numeric(raw.paidAmount), 0), amount)
  const storedStatus = (raw.status || 'pending') as FeeStatus
  const dueDate = asString(raw.dueDate).slice(0, 10)
  const derivedStatus: FeeStatus =
    storedStatus === 'waived' || storedStatus === 'paid'
      ? storedStatus
      : paidAmount >= amount && amount > 0
        ? 'paid'
        : dueDate && dueDate < today()
          ? 'overdue'
          : paidAmount > 0
            ? 'partial'
            : 'pending'

  return {
    id,
    studentId: String(raw.studentId || ''),
    studentName: String(raw.studentName || 'Unknown student'),
    regNo: String(raw.regNo || ''),
    course: String(raw.course || ''),
    batch: String(raw.batch || ''),
    structureId: String(raw.structureId || ''),
    category: (raw.category || 'misc') as FeeCategory,
    amount,
    paidAmount,
    status: derivedStatus,
    dueDate,
    paidDate: raw.paidDate ? asString(raw.paidDate).slice(0, 10) : undefined,
    paymentMode: raw.paymentMode as PaymentMode | undefined,
    transactionId: raw.transactionId ? String(raw.transactionId) : undefined,
    receiptNo: raw.receiptNo ? String(raw.receiptNo) : undefined,
    bankReference: raw.bankReference ? String(raw.bankReference) : undefined,
    screenshotUrl: raw.screenshotUrl ? String(raw.screenshotUrl) : undefined,
    discountTotal: raw.discountTotal == null ? undefined : numeric(raw.discountTotal),
    lateFine: raw.lateFine == null ? undefined : numeric(raw.lateFine),
    remarks: raw.remarks ? String(raw.remarks) : undefined,
    collectedBy: raw.collectedBy ? String(raw.collectedBy) : undefined,
    createdAt: asString(raw.createdAt),
    updatedAt: asString(raw.updatedAt),
  }
}

export function mapStructure(id: string, raw: Record<string, unknown>): FeeStructure {
  return {
    id,
    category: (raw.category || 'misc') as FeeCategory,
    name: String(raw.name || 'Fee'),
    amount: numeric(raw.amount),
    course: String(raw.course || ''),
    batch: String(raw.batch || ''),
    dueDate: asString(raw.dueDate).slice(0, 10),
    academicYear: String(raw.academicYear || ''),
    semester: String(raw.semester || ''),
    description: raw.description ? String(raw.description) : undefined,
    lateFeePerDay: raw.lateFeePerDay == null ? undefined : numeric(raw.lateFeePerDay),
    createdAt: asString(raw.createdAt),
    updatedAt: asString(raw.updatedAt),
  }
}

// ─── Reads ──────────────────────────────────────────────

/**
 * `collegeId` is the signed-in identity's college, passed in by the finance
 * desk. It is a TENANT SCOPE, not an authorisation decision: the security rules
 * still compare every document against the ID-token claim, so passing a college
 * the caller does not hold can only ever produce an empty result, never a
 * cross-tenant read. Passing it means the desk is scoped by the same verified
 * value the rules use instead of by a localStorage copy that can be stale.
 */
