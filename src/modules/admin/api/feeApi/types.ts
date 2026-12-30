// Fee ledger types (split from feeApi.ts).
import type { PaymentSubmissionStatus } from '../../utils/feeReference';

export type { PaymentSubmissionStatus } from '../../utils/feeReference';
export type FeeStatus = 'paid' | 'pending' | 'overdue' | 'partial' | 'waived';
export type FeeCategory = 'tuition' | 'exam' | 'university_exam' | 'eligibility' | 'library' | 'lab' | 'hostel' | 'transport' | 'misc';
export type PaymentMode = 'cash' | 'card' | 'upi' | 'netbanking' | 'cheque' | 'dd';

export interface CollectPaymentResult {
  receiptNo: string
  transactionId: string
  paidOn: string
  amount: number
  paymentMode: PaymentMode
  bankReference?: string
}
export interface CollectPaymentOptions {
  /** Operator-entered bank/UPI reference. Blank → an id is auto-generated. */
  transactionId?: string
  bankReference?: string
  /** Storage download URL of the payment screenshot (see feeProofStorage). */
  screenshotUrl?: string
  /** Actual date money changed hands (YYYY-MM-DD). Defaults to today. */
  paidOn?: string
}

/** A student's self-declared payment awaiting finance-office verification. */
export interface SubmitProofInput {
  amount: number
  paymentMode: PaymentMode
  transactionId?: string
  bankReference?: string
  screenshotUrl?: string
  paidOn?: string
  remarks?: string
}

export interface FeeStructure {
  id: string
  category: FeeCategory
  name: string
  amount: number
  course: string
  batch: string
  dueDate: string
  academicYear: string
  semester: string
  description?: string
  lateFeePerDay?: number
  createdAt?: string
  updatedAt?: string
}

export interface FeePayment {
  id: string
  studentId: string
  studentName: string
  regNo: string
  course: string
  batch: string
  structureId: string
  category: FeeCategory
  amount: number
  paidAmount: number
  status: FeeStatus
  dueDate: string
  paidDate?: string
  paymentMode?: PaymentMode
  transactionId?: string
  receiptNo?: string
  bankReference?: string
  screenshotUrl?: string
  /** Total discount applied (category / merit / management), reduces the amount owed. */
  discountTotal?: number
  /** Late-payment fine assessed, added to the amount owed. */
  lateFine?: number
  /** Materialised payable = max(0, amount − discountTotal) + lateFine. */
  netAmount?: number
  remarks?: string
  collectedBy?: string
  createdAt: string
  updatedAt: string
}

export interface FeeStudent {
  id: string
  name: string
  regNo: string
  course: string
  batch: string
  collegeId: string
}

export interface CreateFeePaymentInput {
  studentId: string
  studentName: string
  regNo: string
  course: string
  batch: string
  structureId?: string
  category: FeeCategory
  amount: number
  dueDate: string
  remarks?: string
}

export interface FeeTransaction {
  id: string
  type: 'payment' | 'waiver' | 'discount'
  amount: number
  paymentMode?: PaymentMode
  transactionId?: string
  receiptNo?: string
  /** Bank/UPI reference the operator or student supplied (distinct from the generated id). */
  bankReference?: string
  /** Storage download URL of the payment screenshot, when one was attached. */
  screenshotUrl?: string
  /** Actual date money changed hands (YYYY-MM-DD). */
  paidOn?: string
  /** recorded → pending_verification → verified | rejected (see feeReference). */
  submissionStatus?: PaymentSubmissionStatus
  /** Who filed a student-submitted proof. */
  submittedBy?: string
  verifiedBy?: string
  verifiedAt?: string
  rejectionReason?: string
  remarks?: string
  performedBy?: string
  createdAt: string
}

export interface FeeSummary {
  totalDue: number
  totalPaid: number
  totalPending: number
  totalOverdue: number
  totalWaived: number
  countPaid: number
  countPending: number
  countOverdue: number
  countPartial: number
}

export interface FeeFilters {
  course: string
  batch: string
  status: FeeStatus | 'all'
  category: FeeCategory | 'all'
  search: string
  dateFrom: string
  dateTo: string
  studentId?: string
}
