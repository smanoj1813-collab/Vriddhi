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

export async function fetchLibrarySettings(cid?: string): Promise<LibrarySettings> {
  const snap = await getDoc(officeDoc('config', 'library', cid))
  return normalizeLibrarySettings(snap.exists() ? (snap.data() as Record<string, unknown>) : null)
}

export async function saveLibrarySettings(settings: LibrarySettings): Promise<void> {
  const clean_ = normalizeLibrarySettings(settings as unknown as Record<string, unknown>)
  // Full overwrite: a merge would deep-merge the policies map and keep stale keys.
  await setDoc(officeDoc('config', 'library'), clean({ ...clean_, updatedAt: nowIso(), updatedBy: actor().name }))
}

// ─── Members ──────────────────────────────────────────────
/** Everyone who can borrow: students (top-level, tenant-scoped) + faculty/staff. */
