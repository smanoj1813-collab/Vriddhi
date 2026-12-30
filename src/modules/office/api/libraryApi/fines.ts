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
import { waiveFee } from '@/modules/admin/api/feeApi';

export async function fetchFines(status?: FineStatus | 'open'): Promise<LibraryFine[]> {
  const constraints: QueryConstraint[] =
    status === 'open' ? [where('status', 'in', ['pending', 'posted'])] : status ? [where('status', '==', status)] : []
  const snap = await getDocs(query(officeCol('libraryFines'), ...constraints, limit(cappedLimit(20000))))
  warnIfTruncated(snap.size, 'libraryFines');
  return snap.docs.map(d => mapFine(d.id, d.data())).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function fetchUnpaidFineTotal(memberId: string): Promise<number> {
  const snap = await getDocs(query(officeCol('libraryFines'), where('memberId', '==', memberId), limit(300)))
  return snap.docs.map(d => mapFine(d.id, d.data())).filter(f => f.status === 'pending' || f.status === 'posted').reduce((s, f) => s + f.amount, 0)
}

export async function addManualFine(member: LibraryMember, input: { reason: FineReason; amount: number; note: string; titleName?: string; accessionNo?: string }): Promise<void> {
  if (!(num(input.amount) > 0)) throw new Error('Enter an amount.')
  await addDoc(officeCol('libraryFines'), clean({
    loanId: '',
    copyId: '',
    titleName: input.titleName || '',
    accessionNo: input.accessionNo || '',
    ...memberSnapshot(member),
    reason: input.reason,
    days: 0,
    amount: num(input.amount),
    status: 'pending',
    note: input.note,
    createdAt: nowIso(),
    createdBy: actor().name,
  }))
}

/** Collect at the library counter; issues a library receipt number. */
export async function collectFineAtDesk(fine: LibraryFine, paymentMode: string, settings: LibrarySettings): Promise<string> {
  if (fine.status !== 'pending') throw new Error('Only pending fines can be collected at the desk.')
  const seq = await nextCounter('libraryReceipt')
  const receiptNo = formatDocNo(settings.receiptPrefix || 'LIB', seq)
  const by = actor()
  await updateDoc(officeDoc('libraryFines', fine.id), {
    status: 'collected',
    paymentMode,
    receiptNo,
    collectedAt: nowIso(),
    collectedBy: by.name,
    collectedByUid: by.uid,
    updatedAt: nowIso(),
  })
  return receiptNo
}

/**
 * Post a student's fine to their fee account (category "library") so the
 * accounts team collects it with other dues and the student sees it in the
 * Fee Portal. Staff/faculty fines stay on the library desk.
 */
export async function postFineToFeeAccount(fine: LibraryFine, dueInDays = 15): Promise<string> {
  if (fine.status !== 'pending') throw new Error('Only pending fines can be posted.')
  if (fine.memberType !== 'student' || !fine.studentId) throw new Error('Only student fines can go to the fee account.')
  const reason = fine.reason === 'overdue' ? `Overdue ${fine.days} day(s)` : fine.reason === 'lost' ? 'Lost book' : fine.reason === 'damaged' ? 'Damaged book' : 'Library charge'
  const ref = await addDoc(collection(db, 'colleges', officeCollegeId(), 'feePayments'), {
    studentId: fine.studentId,
    studentName: fine.memberName,
    regNo: fine.memberCode,
    course: fine.course,
    batch: fine.batch,
    category: 'library',
    remarks: `Library fine — ${reason}${fine.titleName ? `: ${fine.titleName}` : ''}${fine.accessionNo ? ` (${fine.accessionNo})` : ''}`,
    amount: fine.amount,
    dueDate: addDays(todayIso(), dueInDays),
    structureId: '',
    paidAmount: 0,
    status: 'pending',
    libraryFineId: fine.id,
    collegeId: officeCollegeId(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  await updateDoc(officeDoc('libraryFines', fine.id), { status: 'posted', feePaymentId: ref.id, postedAt: nowIso(), postedBy: actor().name, updatedAt: nowIso() })
  return ref.id
}

/** Finance only (rules): write off a fine with a reason. */
export async function waiveFine(fine: LibraryFine, reason: string): Promise<void> {
  if (!reason.trim()) throw new Error('A reason is required to waive a fine.')
  if (fine.status === 'collected' || fine.status === 'paid') throw new Error('This fine is already paid.')
  const by = actor()
  await updateDoc(officeDoc('libraryFines', fine.id), { status: 'waived', waivedReason: reason.trim(), waivedBy: by.name, waivedAt: nowIso(), updatedAt: nowIso() })
  if (fine.feePaymentId) {
    // cancel the fee-account due as well (finance may write feePayments)
    await waiveFee(fine.feePaymentId, `Library fine waived: ${reason.trim()}`).catch(() => undefined)
  }
}

/**
 * Accounts: mark posted fines paid once their fee-account due is fully
 * settled. Returns the number of fines updated.
 */
export async function syncPostedFines(fines: LibraryFine[]): Promise<number> {
  let n = 0
  for (const f of fines.filter(x => x.status === 'posted' && x.feePaymentId)) {
    try {
      const snap = await getDoc(doc(db, 'colleges', officeCollegeId(), 'feePayments', f.feePaymentId))
      if (!snap.exists()) continue
      const d = snap.data()
      if (d.status === 'waived') {
        await updateDoc(officeDoc('libraryFines', f.id), { status: 'waived', waivedReason: str(d.remarks) || 'Waived on fee account', waivedBy: 'Accounts', updatedAt: nowIso() })
        n++
      } else if (d.status === 'paid' || num(d.paidAmount) >= num(d.amount)) {
        await updateDoc(officeDoc('libraryFines', f.id), { status: 'paid', receiptNo: str(d.receiptNo), collectedAt: nowIso(), updatedAt: nowIso() })
        n++
      }
    } catch {
      // operations cannot read the fee ledger — skipped silently
    }
  }
  return n
}

// ─── Gate register ────────────────────────────────────────
