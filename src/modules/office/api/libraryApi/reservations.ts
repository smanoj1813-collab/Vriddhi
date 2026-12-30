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

export async function countWaitingReservations(titleId: string): Promise<number> {
  const q = await getDocs(query(officeCol('libraryReservations'), where('titleId', '==', titleId), where('status', '==', 'waiting'), limit(50)))
  return q.size
}

export async function declineRenewal(loanId: string): Promise<void> {
  await updateDoc(officeDoc('libraryLoans', loanId), { renewRequestedAt: '', updatedAt: nowIso() })
}

// ─── Borrower self-service (student / faculty) ───────────
/** A borrower's own loans — matched by auth uid and (students) record id. */
export async function fetchMyLoans(uid: string, studentId?: string): Promise<LibraryLoan[]> {
  const queries = [getDocs(query(officeCol('libraryLoans'), where('memberUid', '==', uid), limit(300)))]
  if (studentId) queries.push(getDocs(query(officeCol('libraryLoans'), where('studentId', '==', studentId), limit(300))))
  const results = await Promise.allSettled(queries)
  const byId = new Map<string, LibraryLoan>()
  let anyOk = false
  for (const r of results) {
    if (r.status !== 'fulfilled') continue
    anyOk = true
    r.value.docs.forEach(d => byId.set(d.id, mapLoan(d.id, d.data())))
  }
  if (!anyOk && results[0].status === 'rejected') throw results[0].reason
  return [...byId.values()].sort((a, b) => b.issueDate.localeCompare(a.issueDate))
}

export async function fetchMyFines(uid: string, studentId?: string): Promise<LibraryFine[]> {
  const queries = [getDocs(query(officeCol('libraryFines'), where('memberUid', '==', uid), limit(300)))]
  if (studentId) queries.push(getDocs(query(officeCol('libraryFines'), where('studentId', '==', studentId), limit(300))))
  const results = await Promise.allSettled(queries)
  const byId = new Map<string, LibraryFine>()
  results.forEach(r => r.status === 'fulfilled' && r.value.docs.forEach(d => byId.set(d.id, mapFine(d.id, d.data()))))
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function fetchMyReservations(uid: string, studentId?: string): Promise<LibraryReservation[]> {
  const queries = [getDocs(query(officeCol('libraryReservations'), where('memberUid', '==', uid), limit(100)))]
  if (studentId) queries.push(getDocs(query(officeCol('libraryReservations'), where('studentId', '==', studentId), limit(100))))
  const results = await Promise.allSettled(queries)
  const byId = new Map<string, LibraryReservation>()
  results.forEach(r => r.status === 'fulfilled' && r.value.docs.forEach(d => byId.set(d.id, mapReservation(d.id, d.data()))))
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function requestRenewal(loanId: string): Promise<void> {
  await updateDoc(officeDoc('libraryLoans', loanId), { renewRequestedAt: nowIso(), updatedAt: nowIso() })
}

export async function placeReservation(title: Pick<LibraryTitle, 'id' | 'title'>, member: Omit<LibraryMember, 'email'> & { email?: string }): Promise<void> {
  if (!member.uid) throw new Error('Your account is not linked yet — ask the library desk to reserve for you.')
  await addDoc(officeCol('libraryReservations'), clean({
    titleId: title.id,
    titleName: title.title,
    memberUid: member.uid,
    memberType: member.type,
    memberId: member.id,
    studentId: member.type === 'student' ? member.studentId || member.id : '',
    memberName: member.name,
    memberCode: member.code,
    status: 'waiting',
    createdAt: nowIso(),
    readyAt: '',
    expiresAt: '',
    copyId: '',
    accessionNo: '',
    updatedAt: nowIso(),
  }))
}

export async function cancelMyReservation(id: string): Promise<void> {
  await updateDoc(officeDoc('libraryReservations', id), { status: 'cancelled', updatedAt: nowIso() })
}

// ─── Reservations (desk) ─────────────────────────────────
export async function fetchOpenReservations(): Promise<LibraryReservation[]> {
  const snap = await getDocs(query(officeCol('libraryReservations'), where('status', 'in', ['waiting', 'ready']), limit(5000)))
  return snap.docs.map(d => mapReservation(d.id, d.data())).sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export async function cancelReservation(r: LibraryReservation, status: 'cancelled' | 'expired' = 'cancelled'): Promise<void> {
  const batch = writeBatch(db)
  batch.update(officeDoc('libraryReservations', r.id), { status, updatedAt: nowIso() })
  if (r.status === 'ready' && r.copyId) {
    // release the held copy back to the shelf
    batch.update(officeDoc('libraryCopies', r.copyId), { status: 'available', holdForUid: '', holdReservationId: '', updatedAt: nowIso() })
    batch.update(officeDoc('libraryTitles', r.titleId), { availableCopies: increment(1) })
  }
  await batch.commit()
}

/** Expire holds whose pickup window has passed. Returns how many were released. */
export async function expireStaleHolds(reservations: LibraryReservation[]): Promise<number> {
  const today = todayIso()
  const stale = reservations.filter(r => r.status === 'ready' && r.expiresAt && r.expiresAt < today)
  for (const r of stale) await cancelReservation(r, 'expired')
  return stale.length
}

/** Desk places a hold for a member (works for accounts that are not linked yet). */
export async function reserveForMember(title: LibraryTitle, member: LibraryMember): Promise<void> {
  await addDoc(officeCol('libraryReservations'), clean({
    titleId: title.id,
    titleName: title.title,
    ...memberSnapshot(member),
    status: 'waiting',
    createdAt: nowIso(),
    readyAt: '',
    expiresAt: '',
    copyId: '',
    accessionNo: '',
    updatedAt: nowIso(),
  }))
}

// ─── Fines (shared by Operations and Accounts) ───────────
