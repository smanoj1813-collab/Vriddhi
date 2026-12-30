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

export async function fetchFeeStudents(scopeCollegeId?: string | null): Promise<FeeStudent[]> {
  const collegeId = getCollegeId(scopeCollegeId)
  const snap = await getDocs(query(collection(db, 'students'), where('collegeId', '==', collegeId), limit(MAX_READS)))
  return snap.docs
    .map(d => {
      const raw = d.data() as Record<string, unknown>
      return {
        id: d.id,
        name: String(raw.name || 'Unnamed student'),
        regNo: String(raw.regNo || raw.registrationNumber || raw.usn || ''),
        course: String(raw.course || raw.department || raw.branch || ''),
        batch: String(raw.batch || raw.academicYear || ''),
        collegeId: String(raw.collegeId || collegeId),
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function fetchFeePayments(
  filters?: Partial<FeeFilters>,
  collegeId?: string | null
): Promise<FeePayment[]> {
  const constraints = filters?.studentId
    ? [where('studentId', '==', filters.studentId), limit(MAX_READS)]
    : [limit(MAX_READS)]
  const snap = await getDocs(query(collegeRef('feePayments', collegeId), ...constraints))

  let payments = snap.docs.map(d => mapPayment(d.id, d.data() as Record<string, unknown>))
  if (filters?.course && filters.course !== 'all') payments = payments.filter(p => p.course === filters.course)
  if (filters?.batch && filters.batch !== 'all') payments = payments.filter(p => p.batch === filters.batch)
  if (filters?.category && filters.category !== 'all') payments = payments.filter(p => p.category === filters.category)
  if (filters?.status && filters.status !== 'all') payments = payments.filter(p => p.status === filters.status)
  if (filters?.search) {
    const search = filters.search.toLowerCase().trim()
    payments = payments.filter(p => `${p.studentName} ${p.regNo} ${p.category} ${p.receiptNo || ''}`.toLowerCase().includes(search))
  }
  if (filters?.dateFrom) payments = payments.filter(p => p.dueDate >= filters.dateFrom!)
  if (filters?.dateTo) payments = payments.filter(p => p.dueDate <= filters.dateTo!)

  return payments.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
}

export async function fetchFeeTransactions(paymentId: string): Promise<FeeTransaction[]> {
  const snap = await getDocs(query(collection(collegeDocRef(`feePayments/${paymentId}`), 'transactions'), limit(100)))
  return snap.docs
    .map(d => {
      const raw = d.data() as Record<string, unknown>
      return {
        id: d.id,
        type: (raw.type || 'payment') as FeeTransaction['type'],
        amount: numeric(raw.amount),
        paymentMode: raw.paymentMode as PaymentMode | undefined,
        transactionId: raw.transactionId ? String(raw.transactionId) : undefined,
        receiptNo: raw.receiptNo ? String(raw.receiptNo) : undefined,
        bankReference: raw.bankReference ? String(raw.bankReference) : undefined,
        screenshotUrl: raw.screenshotUrl ? String(raw.screenshotUrl) : undefined,
        paidOn: raw.paidOn ? asString(raw.paidOn).slice(0, 10) : undefined,
        submissionStatus: raw.submissionStatus as PaymentSubmissionStatus | undefined,
        submittedBy: raw.submittedBy ? String(raw.submittedBy) : undefined,
        verifiedBy: raw.verifiedBy ? String(raw.verifiedBy) : undefined,
        verifiedAt: raw.verifiedAt ? asString(raw.verifiedAt) : undefined,
        rejectionReason: raw.rejectionReason ? String(raw.rejectionReason) : undefined,
        remarks: raw.remarks ? String(raw.remarks) : undefined,
        performedBy: raw.performedBy ? String(raw.performedBy) : undefined,
        createdAt: asString(raw.createdAt),
      }
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

// ─── Mutations ──────────────────────────────────────────

export async function createFeePayment(input: CreateFeePaymentInput): Promise<FeePayment | null> {
  const amount = numeric(input.amount)
  if (!input.studentId || !input.studentName || amount <= 0 || !input.dueDate) {
    throw new Error('Student, amount and due date are required.')
  }

  const dueDate = input.dueDate.slice(0, 10)
  const docRef = await addDoc(collegeRef('feePayments'), {
    studentId: input.studentId,
    studentName: input.studentName,
    regNo: input.regNo,
    course: input.course,
    batch: input.batch,
    category: input.category,
    ...(input.remarks ? { remarks: input.remarks } : {}),
    amount,
    dueDate,
    structureId: input.structureId || '',
    paidAmount: 0,
    status: dueDate < today() ? 'overdue' : 'pending',
    collegeId: getCollegeId(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  return {
    id: docRef.id,
    ...input,
    amount,
    dueDate,
    structureId: input.structureId || '',
    paidAmount: 0,
    status: dueDate < today() ? 'overdue' : 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export async function collectPayment(
  paymentId: string,
  amount: number,
  mode: PaymentMode,
  remarks?: string,
  options?: CollectPaymentOptions,
): Promise<CollectPaymentResult> {
  const paymentRef = collegeDocRef(`feePayments/${paymentId}`)
  const requestedAmount = numeric(amount)
  if (requestedAmount <= 0) throw new Error('Payment amount must be greater than zero.')

  const transactionId = normalizeReference(options?.transactionId) || suggestTransactionId()
  const receiptNo = nextReceiptNo()
  const actor = auth.currentUser?.displayName || auth.currentUser?.email || 'College finance office'
  const paidOn = (options?.paidOn || today()).slice(0, 10)
  const bankReference = normalizeReference(options?.bankReference) || undefined
  const screenshotUrl = options?.screenshotUrl || undefined

  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(paymentRef)
    if (!snapshot.exists()) throw new Error('This fee record no longer exists.')
    const payment = snapshot.data() as Record<string, unknown>
    const netOwed = Math.max(0, numeric(payment.amount) - numeric(payment.discountTotal))
    const remaining = Math.max(0, netOwed - numeric(payment.paidAmount))
    if (payment.status === 'waived') throw new Error('A waived fee cannot receive a payment.')
    if (requestedAmount > remaining) throw new Error(`Payment exceeds the remaining balance of ₹${remaining.toLocaleString('en-IN')}.`)

    const { paidAmount: newPaidAmount, status: newStatus } = creditLedger(
      { amount: netOwed, paidAmount: payment.paidAmount, dueDate: payment.dueDate },
      requestedAmount,
      today(),
    )
    const transactionRef = doc(collection(paymentRef, 'transactions'))

    transaction.update(paymentRef, {
      paidAmount: newPaidAmount,
      status: newStatus,
      paidDate: paidOn,
      paymentMode: mode,
      transactionId,
      receiptNo,
      collectedBy: actor,
      ...(bankReference ? { bankReference } : {}),
      ...(screenshotUrl ? { screenshotUrl } : {}),
      ...(remarks ? { remarks } : {}),
      updatedAt: serverTimestamp(),
    })
    transaction.set(transactionRef, {
      type: 'payment',
      amount: requestedAmount,
      paymentMode: mode,
      transactionId,
      receiptNo,
      bankReference: bankReference || '',
      ...(screenshotUrl ? { screenshotUrl } : {}),
      paidOn,
      submissionStatus: 'recorded',
      remarks: remarks || '',
      performedBy: actor,
      createdAt: serverTimestamp(),
    })
  })

  return { receiptNo, transactionId, paidOn, amount: requestedAmount, paymentMode: mode, bankReference }
}

/**
 * A student files their own payment proof (transaction id + screenshot). This
 * records a `pending_verification` transaction but does NOT credit the ledger —
 * the balance only moves when an admin approves it via verifyPaymentProof.
 */
export async function submitPaymentProof(paymentId: string, input: SubmitProofInput): Promise<boolean> {
  const paymentRef = collegeDocRef(`feePayments/${paymentId}`)
  const requestedAmount = numeric(input.amount)
  if (requestedAmount <= 0) throw new Error('Payment amount must be greater than zero.')

  const snapshot = await getDoc(paymentRef)
  if (!snapshot.exists()) throw new Error('This fee record no longer exists.')
  const payment = snapshot.data() as Record<string, unknown>
  if (payment.status === 'waived') throw new Error('A waived fee cannot receive a payment.')
  const remaining = Math.max(0, numeric(payment.amount) - numeric(payment.paidAmount))
  if (requestedAmount > remaining) {
    throw new Error(`Amount exceeds the remaining balance of ₹${remaining.toLocaleString('en-IN')}.`)
  }

  const actor = auth.currentUser?.displayName || auth.currentUser?.email || 'Student'
  const paidOn = (input.paidOn || today()).slice(0, 10)
  const bankReference = normalizeReference(input.bankReference) || undefined
  const screenshotUrl = input.screenshotUrl || undefined
  const transactionRef = doc(collection(paymentRef, 'transactions'))

  await setDoc(transactionRef, {
    type: 'payment',
    amount: requestedAmount,
    paymentMode: input.paymentMode,
    transactionId: normalizeReference(input.transactionId) || suggestTransactionId(),
    bankReference: bankReference || '',
    ...(screenshotUrl ? { screenshotUrl } : {}),
    paidOn,
    submissionStatus: 'pending_verification',
    submittedBy: actor,
    remarks: input.remarks || '',
    performedBy: actor,
    createdAt: serverTimestamp(),
  })
  return true
}

/**
 * Finance-office review of a student-submitted proof. `approve` credits the
 * ledger (same math as collectPayment) and stamps a receipt; `reject` leaves the
 * balance untouched. Guarded against double-reviewing the same submission.
 */
export async function verifyPaymentProof(
  paymentId: string,
  transactionId: string,
  decision: 'approve' | 'reject',
  reason?: string,
): Promise<boolean> {
  const collegeId = getCollegeId()
  const paymentRef = collegeDocRef(`feePayments/${paymentId}`, collegeId)
  const transactionRef = doc(db, 'colleges', collegeId, 'feePayments', paymentId, 'transactions', transactionId)
  const actor = auth.currentUser?.displayName || auth.currentUser?.email || 'College finance office'

  await runTransaction(db, async transaction => {
    const paymentSnap = await transaction.get(paymentRef)
    if (!paymentSnap.exists()) throw new Error('This fee record no longer exists.')
    const txnSnap = await transaction.get(transactionRef)
    if (!txnSnap.exists()) throw new Error('This payment submission no longer exists.')
    const txn = txnSnap.data() as Record<string, unknown>
    if (txn.submissionStatus && txn.submissionStatus !== 'pending_verification') {
      throw new Error('This submission has already been reviewed.')
    }

    if (decision === 'reject') {
      transaction.update(transactionRef, {
        submissionStatus: 'rejected',
        verifiedBy: actor,
        verifiedAt: serverTimestamp(),
        rejectionReason: (reason || '').trim() || 'Rejected by the finance office',
      })
      return
    }

    const payment = paymentSnap.data() as Record<string, unknown>
    if (payment.status === 'waived') throw new Error('A waived fee cannot receive a payment.')
    const amount = numeric(txn.amount)
    const netOwed = Math.max(0, numeric(payment.amount) - numeric(payment.discountTotal))
    const remaining = Math.max(0, netOwed - numeric(payment.paidAmount))
    if (amount > remaining) {
      throw new Error(`Amount exceeds the remaining balance of ₹${remaining.toLocaleString('en-IN')}.`)
    }
    const { paidAmount, status } = creditLedger(
      { amount: netOwed, paidAmount: payment.paidAmount, dueDate: payment.dueDate },
      amount,
      today(),
    )
    const receiptNo = nextReceiptNo()

    transaction.update(paymentRef, {
      paidAmount,
      status,
      paidDate: String(txn.paidOn || today()).slice(0, 10),
      paymentMode: txn.paymentMode as PaymentMode | undefined,
      transactionId: txn.transactionId ? String(txn.transactionId) : '',
      ...(txn.bankReference ? { bankReference: String(txn.bankReference) } : {}),
      ...(txn.screenshotUrl ? { screenshotUrl: String(txn.screenshotUrl) } : {}),
      receiptNo,
      collectedBy: actor,
      updatedAt: serverTimestamp(),
    })
    transaction.update(transactionRef, {
      submissionStatus: 'verified',
      verifiedBy: actor,
      verifiedAt: serverTimestamp(),
      receiptNo,
    })
  })
  return true
}

export async function waiveFee(paymentId: string, remarks: string): Promise<boolean> {
  const paymentRef = collegeDocRef(`feePayments/${paymentId}`)
  const actor = auth.currentUser?.displayName || auth.currentUser?.email || 'College finance office'

  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(paymentRef)
    if (!snapshot.exists()) throw new Error('This fee record no longer exists.')
    const payment = snapshot.data() as Record<string, unknown>
    if (payment.status === 'paid') throw new Error('A fully paid fee cannot be waived.')
    const remaining = Math.max(0, numeric(payment.amount) - numeric(payment.paidAmount))
    const transactionRef = doc(collection(paymentRef, 'transactions'))
    transaction.update(paymentRef, {
      status: 'waived',
      remarks: remarks.trim() || 'Fee waived by administration',
      waivedAmount: remaining,
      waivedAt: serverTimestamp(),
      waivedBy: actor,
      updatedAt: serverTimestamp(),
    })
    transaction.set(transactionRef, {
      type: 'waiver',
      amount: remaining,
      remarks: remarks.trim() || 'Fee waived by administration',
      performedBy: actor,
      createdAt: serverTimestamp(),
    })
  })
  return true
}

export interface ApplyDiscountInput {
  amount: number
  /** Human label of the rule, e.g. "SC concession" or "Merit 90%+". */
  label?: string
  remarks?: string
}

/**
 * Apply a discount to a fee (category / merit / management / custom). Records an
 * auditable `discount` transaction and increases `discountTotal` (capped at the
 * gross amount). Never touches paidAmount.
 */
export async function applyDiscount(paymentId: string, input: ApplyDiscountInput): Promise<boolean> {
  const paymentRef = collegeDocRef(`feePayments/${paymentId}`)
  const amount = numeric(input.amount)
  if (amount <= 0) throw new Error('Discount amount must be greater than zero.')
  const actor = auth.currentUser?.displayName || auth.currentUser?.email || 'College finance office'

  await runTransaction(db, async transaction => {
    const snapshot = await transaction.get(paymentRef)
    if (!snapshot.exists()) throw new Error('This fee record no longer exists.')
    const payment = snapshot.data() as Record<string, unknown>
    const gross = numeric(payment.amount)
    const existing = numeric(payment.discountTotal)
    const newDiscount = Math.min(existing + amount, gross)
    const applied = Math.round((newDiscount - existing) * 100) / 100
    if (applied <= 0) throw new Error('This fee is already fully discounted.')
    const transactionRef = doc(collection(paymentRef, 'transactions'))
    transaction.update(paymentRef, {
      discountTotal: newDiscount,
      netAmount: Math.max(0, gross - newDiscount) + numeric(payment.lateFine),
      updatedAt: serverTimestamp(),
    })
    transaction.set(transactionRef, {
      type: 'discount',
      amount: applied,
      remarks: input.label
        ? `${input.label}${input.remarks ? ` — ${input.remarks}` : ''}`
        : (input.remarks || 'Discount applied'),
      performedBy: actor,
      createdAt: serverTimestamp(),
    })
  })
  return true
}

export function calculateSummary(payments: FeePayment[]): FeeSummary {
  const outstanding = (p: FeePayment) => Math.max(0, p.amount - p.paidAmount)
  return {
    totalDue: payments.reduce((sum, p) => sum + p.amount, 0),
    totalPaid: payments.reduce((sum, p) => sum + p.paidAmount, 0),
    totalPending: payments.filter(p => p.status === 'pending' || p.status === 'partial').reduce((sum, p) => sum + outstanding(p), 0),
    totalOverdue: payments.filter(p => p.status === 'overdue').reduce((sum, p) => sum + outstanding(p), 0),
    totalWaived: payments.filter(p => p.status === 'waived').reduce((sum, p) => sum + outstanding(p), 0),
    countPaid: payments.filter(p => p.status === 'paid').length,
    countPending: payments.filter(p => p.status === 'pending').length,
    countOverdue: payments.filter(p => p.status === 'overdue').length,
    countPartial: payments.filter(p => p.status === 'partial').length,
  }
}

export function getCourseWiseSummary(payments: FeePayment[]) {
  return Array.from(new Set(payments.map(p => p.course))).map(course => {
    const rows = payments.filter(p => p.course === course)
    return {
      course,
      totalDue: rows.reduce((sum, p) => sum + p.amount, 0),
      totalPaid: rows.reduce((sum, p) => sum + p.paidAmount, 0),
      totalPending: rows.filter(p => p.status !== 'paid' && p.status !== 'waived').reduce((sum, p) => sum + Math.max(0, p.amount - p.paidAmount), 0),
      studentCount: new Set(rows.map(p => p.studentId)).size,
    }
  })
}

export function getCategoryWiseSummary(payments: FeePayment[]) {
  const categories: FeeCategory[] = ['tuition', 'exam', 'university_exam', 'eligibility', 'library', 'lab', 'hostel', 'transport', 'misc']
  return categories.map(category => {
    const rows = payments.filter(p => p.category === category)
    return {
      category,
      totalDue: rows.reduce((sum, p) => sum + p.amount, 0),
      totalPaid: rows.reduce((sum, p) => sum + p.paidAmount, 0),
      count: rows.length,
    }
  }).filter(c => c.count > 0)
}

// ─── Challan Types (Karnataka University - BCU/BNU) ───────────────────────

export function getMonthlyCollection(payments: FeePayment[]) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthMap: Record<string, number> = {}
  payments.forEach(p => {
    if (p.paidDate) {
      const month = new Date(`${p.paidDate}T12:00:00`).toLocaleString('en-US', { month: 'short' })
      monthMap[month] = (monthMap[month] || 0) + p.paidAmount
    }
  })
  return months.map(month => ({ month, collected: monthMap[month] || 0, target: 0 }))
}

export function getOverduePayments(payments: FeePayment[]): FeePayment[] {
  return payments.filter(p => p.status === 'overdue')
}

export function getOutstandingAmount(payment: FeePayment): number {
  return Math.max(0, payment.amount - payment.paidAmount)
}
