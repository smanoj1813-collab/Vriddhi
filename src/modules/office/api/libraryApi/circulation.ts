import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/Firebase/data';
import {
  actor,
  clean,
  formatDocNo,
  nextCounter,
  nowIso,
  num,
  officeCol,
  officeCollegeId,
  officeDoc,
  str,
  todayIso,
} from '../officeDb';
import {
  addDays,
  computeDueDate,
  computeOverdueFine,
  formatAccession,
  normalizeIsbn,
  normalizeLibrarySettings,
  renewedDueDate,
  type LibrarySettings,
  type MemberType,
} from '../../utils/libraryEngine';
import { cappedLimit, warnIfTruncated } from '@/shared/utils/firestoreLimits';
import { fetchCollegeFaculty } from '@/modules/admin/api/facultyDirectoryApi';
import type {
  CopyStatus,
  FineReason,
  FineStatus,
  LibraryCopy,
  LibraryFine,
  LibraryLoan,
  LibraryMember,
  LibraryReservation,
  LibraryTitle,
  LibraryVisit,
  ReservationStatus,
  StockCheck,
  TitleType,
} from './types';
import { COPY_STATUS_LABEL, TITLE_TYPES } from './types';
import {
  mapCopy,
  memberFields,
  memberSnapshot,
  mapFine,
  mapLoan,
  mapReservation,
  mapStockCheck,
  mapTitle,
  mapVisit,
} from './mappers';

export async function fetchActiveLoans(): Promise<LibraryLoan[]> {
  const snap = await getDocs(query(officeCol('libraryLoans'), where('status', '==', 'issued'), limit(cappedLimit(20000))))
  warnIfTruncated(snap.size, 'libraryLoans(status==issued)');
  return snap.docs.map(d => mapLoan(d.id, d.data())).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
}

export async function fetchLoansForMember(memberId: string): Promise<LibraryLoan[]> {
  const snap = await getDocs(query(officeCol('libraryLoans'), where('memberId', '==', memberId), limit(500)))
  return snap.docs.map(d => mapLoan(d.id, d.data())).sort((a, b) => b.issueDate.localeCompare(a.issueDate))
}

export async function fetchLoansBetween(from: string, to: string): Promise<LibraryLoan[]> {
  const snap = await getDocs(query(officeCol('libraryLoans'), where('issueDate', '>=', from), where('issueDate', '<=', to), limit(cappedLimit(50000))))
  return snap.docs.map(d => mapLoan(d.id, d.data()))
}

/**
 * Issue a copy. Limits/fines are checked by the caller with canIssue();
 * this transaction guarantees the copy is really free (or held for this
 * member) so two desks can never lend the same volume.
 */
export async function issueCopy(args: {
  copyId: string
  member: LibraryMember
  settings: LibrarySettings
  issueDate?: string
  dueDateOverride?: string
}): Promise<LibraryLoan> {
  const { member, settings } = args
  const policy = settings.policies[member.type]
  const issueDate = args.issueDate || todayIso()
  const dueDate = args.dueDateOverride || computeDueDate(issueDate, policy.loanDays, settings)
  const loanRef = doc(officeCol('libraryLoans'))
  const copyRef = officeDoc('libraryCopies', args.copyId)
  const by = actor()

  const loan = await runTransaction(db, async tx => {
    const copySnap = await tx.get(copyRef)
    if (!copySnap.exists()) throw new Error('Copy not found.')
    const copy = mapCopy(copySnap.id, copySnap.data())
    let reservationId = ''
    if (copy.status === 'on_hold') {
      if (copy.holdForUid && copy.holdForUid !== member.uid && copy.holdForUid !== member.id) {
        throw new Error('This copy is on hold for another member’s reservation.')
      }
      reservationId = copy.holdReservationId
    } else if (copy.status !== 'available') {
      throw new Error(`Copy ${copy.accessionNo} is ${COPY_STATUS_LABEL[copy.status].toLowerCase()}.`)
    }
    const data = {
      copyId: copy.id,
      titleId: copy.titleId,
      accessionNo: copy.accessionNo,
      titleName: copy.titleName,
      ...memberSnapshot(member),
      issueDate,
      dueDate,
      returnDate: '',
      status: 'issued',
      renewals: 0,
      renewRequestedAt: '',
      returnCondition: '',
      fineAmount: 0,
      issuedBy: by.name,
      issuedByUid: by.uid,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    tx.set(loanRef, clean(data))
    tx.update(copyRef, { status: 'issued', currentLoanId: loanRef.id, holdForUid: '', holdReservationId: '', updatedAt: nowIso() })
    // an on-hold copy was already taken out of availableCopies when held
    if (copy.status === 'available') tx.update(officeDoc('libraryTitles', copy.titleId), { availableCopies: increment(-1) })
    if (reservationId) tx.update(officeDoc('libraryReservations', reservationId), { status: 'fulfilled', updatedAt: nowIso() })
    return mapLoan(loanRef.id, data)
  })
  return loan
}

export type ReturnCondition = 'ok' | 'damaged' | 'lost'

export interface ReturnResult {
  fines: LibraryFine[]
  heldFor: LibraryReservation | null
}

/**
 * Return (or declare lost) a loan. Assesses the overdue fine from the
 * college's policy, a damage/lost charge when applicable, and puts the copy
 * on hold for the next person in the reservation queue.
 */
export async function returnLoan(args: {
  loan: LibraryLoan
  settings: LibrarySettings
  condition: ReturnCondition
  /** ₹ for damaged / lost (pre-filled by the UI from policy + price). */
  extraCharge?: number
  returnDate?: string
  waiveOverdue?: boolean
  note?: string
}): Promise<ReturnResult> {
  const { loan, settings, condition } = args
  const returnDate = args.returnDate || todayIso()
  const policy = settings.policies[loan.memberType] || settings.policies.student
  const overdue = args.waiveOverdue ? { days: 0, amount: 0 } : computeOverdueFine(loan.dueDate, returnDate, policy, settings)

  // Next reservation (queries can't run inside a web transaction).
  let next: LibraryReservation | null = null
  if (condition !== 'lost') {
    const q = await getDocs(query(officeCol('libraryReservations'), where('titleId', '==', loan.titleId), where('status', '==', 'waiting'), limit(50)))
    const queue = q.docs.map(d => mapReservation(d.id, d.data())).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    next = queue[0] || null
  }

  const by = actor()
  const loanRef = officeDoc('libraryLoans', loan.id)
  const copyRef = officeDoc('libraryCopies', loan.copyId)
  const fineRows: Array<Omit<LibraryFine, 'id'>> = []
  const base = {
    loanId: loan.id,
    copyId: loan.copyId,
    titleName: loan.titleName,
    accessionNo: loan.accessionNo,
    memberType: loan.memberType,
    memberId: loan.memberId,
    studentId: loan.studentId,
    memberUid: loan.memberUid,
    memberName: loan.memberName,
    memberCode: loan.memberCode,
    course: loan.course,
    batch: loan.batch,
    department: loan.department,
    status: 'pending' as FineStatus,
    paymentMode: '',
    receiptNo: '',
    collectedAt: '',
    collectedBy: '',
    feePaymentId: '',
    postedAt: '',
    waivedReason: '',
    waivedBy: '',
    note: args.note || '',
    createdAt: nowIso(),
  }
  if (overdue.amount > 0) fineRows.push({ ...base, reason: 'overdue', days: overdue.days, amount: overdue.amount })
  const extra = Math.max(0, num(args.extraCharge))
  if (condition !== 'ok' && extra > 0) fineRows.push({ ...base, reason: condition, days: 0, amount: extra })

  const fineRefs = fineRows.map(() => doc(officeCol('libraryFines')))
  const holdUntil = addDays(returnDate, settings.reservationHoldDays)

  await runTransaction(db, async tx => {
    const loanSnap = await tx.get(loanRef)
    if (!loanSnap.exists() || loanSnap.data().status !== 'issued') throw new Error('This loan is already closed.')
    const total = fineRows.reduce((s, f) => s + f.amount, 0)
    tx.update(loanRef, clean({
      status: condition === 'lost' ? 'lost' : 'returned',
      returnDate,
      returnCondition: condition,
      fineAmount: total,
      returnedBy: by.name,
      renewRequestedAt: '',
      updatedAt: nowIso(),
    }))
    fineRows.forEach((f, i) => tx.set(fineRefs[i], clean(f)))
    const titleRef = officeDoc('libraryTitles', loan.titleId)
    if (condition === 'lost') {
      tx.update(copyRef, { status: 'lost', currentLoanId: '', updatedAt: nowIso() })
      tx.update(titleRef, { totalCopies: increment(-1) })
    } else if (next) {
      tx.update(copyRef, { status: 'on_hold', currentLoanId: '', holdForUid: next.memberUid || next.memberId, holdReservationId: next.id, updatedAt: nowIso() })
      tx.update(officeDoc('libraryReservations', next.id), { status: 'ready', readyAt: nowIso(), expiresAt: holdUntil, copyId: loan.copyId, accessionNo: loan.accessionNo, updatedAt: nowIso() })
    } else {
      tx.update(copyRef, { status: condition === 'damaged' ? 'damaged' : 'available', currentLoanId: '', updatedAt: nowIso() })
      if (condition !== 'damaged') tx.update(titleRef, { availableCopies: increment(1) })
    }
  })

  return {
    fines: fineRows.map((f, i) => ({ ...f, id: fineRefs[i].id })),
    heldFor: next ? { ...next, status: 'ready', expiresAt: holdUntil, copyId: loan.copyId, accessionNo: loan.accessionNo } : null,
  }
}

export async function renewLoan(loan: LibraryLoan, settings: LibrarySettings): Promise<string> {
  const policy = settings.policies[loan.memberType] || settings.policies.student
  const newDue = renewedDueDate(loan.dueDate, todayIso(), policy, settings)
  await updateDoc(officeDoc('libraryLoans', loan.id), { dueDate: newDue, renewals: increment(1), renewRequestedAt: '', lastRenewedAt: nowIso(), updatedAt: nowIso() })
  return newDue
}
