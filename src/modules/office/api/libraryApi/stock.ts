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
import { setCopyStatus } from './catalogue';

export async function fetchStockChecks(): Promise<StockCheck[]> {
  const snap = await getDocs(query(officeCol('libraryStockChecks'), orderBy('startedAt', 'desc'), limit(50)))
  return snap.docs.map(d => mapStockCheck(d.id, d.data()))
}

export async function startStockCheck(name: string, location: string): Promise<string> {
  const ref = await addDoc(officeCol('libraryStockChecks'), clean({ name: name.trim() || `Stock verification ${todayIso()}`, location, status: 'open', scanned: [], startedAt: nowIso(), startedBy: actor().name, closedAt: '', summary: null }))
  return ref.id
}

export async function recordStockScan(checkId: string, accessionNos: string[]): Promise<void> {
  const list = accessionNos.map(a => a.trim().toUpperCase()).filter(Boolean)
  if (!list.length) return
  await updateDoc(officeDoc('libraryStockChecks', checkId), { scanned: arrayUnion(...list) })
}

/** Items expected on the shelf: not issued/lost/withdrawn and (optionally) in the location. */
export function stockExpectation(copies: LibraryCopy[], location: string): LibraryCopy[] {
  return copies.filter(c => ['available', 'on_hold', 'missing', 'damaged'].includes(c.status) && (!location || c.location === location))
}

export async function closeStockCheck(check: StockCheck, copies: LibraryCopy[], markMissing: boolean): Promise<StockCheck['summary']> {
  const expected = stockExpectation(copies, check.location)
  const scanned = new Set(check.scanned)
  const knownAcc = new Set(copies.map(c => c.accessionNo))
  const missing = expected.filter(c => !scanned.has(c.accessionNo))
  const summary = {
    expected: expected.length,
    found: expected.length - missing.length,
    missing: missing.map(c => c.accessionNo),
    unexpected: check.scanned.filter(a => !knownAcc.has(a)),
    markedMissing: markMissing,
  }
  if (markMissing) {
    for (const c of missing) if (c.status !== 'missing') await setCopyStatus(c, 'missing', `Not found in ${check.name}`)
    // found items previously flagged missing come back to the shelf
    for (const c of expected) if (c.status === 'missing' && scanned.has(c.accessionNo)) await setCopyStatus(c, 'available', `Found in ${check.name}`)
  }
  await updateDoc(officeDoc('libraryStockChecks', check.id), clean({ status: 'closed', closedAt: nowIso(), summary }))
  return summary
}

// ─── ISBN lookup (Open Library, Google Books fallback) ───
