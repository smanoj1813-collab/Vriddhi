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

export async function fetchVisits(from: string, to: string): Promise<LibraryVisit[]> {
  const snap = await getDocs(query(officeCol('libraryVisits'), where('date', '>=', from), where('date', '<=', to), limit(cappedLimit(50000))))
  return snap.docs.map(d => mapVisit(d.id, d.data())).sort((a, b) => b.inAt.localeCompare(a.inAt))
}

/** Scan toggles: first scan of the day checks in, the next checks out. */
export async function toggleVisit(member: LibraryMember, openVisits: LibraryVisit[], purpose = 'Reading'): Promise<'in' | 'out'> {
  const open = openVisits.find(v => v.memberId === member.id && !v.outAt)
  if (open) {
    await updateDoc(officeDoc('libraryVisits', open.id), { outAt: nowIso() })
    return 'out'
  }
  await addDoc(officeCol('libraryVisits'), clean({
    memberType: member.type,
    memberId: member.id,
    memberName: member.name,
    memberCode: member.code,
    department: member.department || member.course,
    date: todayIso(),
    inAt: nowIso(),
    outAt: '',
    purpose,
  }))
  return 'in'
}

// ─── Stock verification ──────────────────────────────────
