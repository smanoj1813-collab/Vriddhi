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

export async function fetchLibraryMembers(): Promise<LibraryMember[]> {
  const cid = officeCollegeId()
  const [studentSnap, faculty] = await Promise.all([
    getDocs(query(collection(db, 'students'), where('collegeId', '==', cid), limit(5000))),
    fetchCollegeFaculty(cid).catch(() => []),
  ])
  const students: LibraryMember[] = studentSnap.docs
    .filter(d => str(d.data().status).toLowerCase() !== 'inactive')
    .map(d => {
      const r = d.data()
      return {
        type: 'student' as const,
        id: d.id,
        uid: str(r.userId) || str(r.uid),
        studentId: d.id,
        name: str(r.name) || `${str(r.firstName)} ${str(r.lastName)}`.trim() || 'Student',
        code: str(r.regNo) || str(r.registrationNumber) || str(r.usn) || str(r.rollNo),
        department: str(r.department),
        course: str(r.course) || str(r.department) || str(r.branch),
        batch: str(r.batch) || str(r.academicYear),
        email: str(r.email),
      }
    })
  const staff: LibraryMember[] = faculty.map(f => ({
    type: /NON[_ -]?TEACHING|STAFF/i.test(f.employmentType) ? ('staff' as const) : ('faculty' as const),
    id: f.profileId,
    uid: f.uid,
    studentId: '',
    name: f.name,
    code: f.staffCode || f.email,
    department: f.department,
    course: '',
    batch: '',
    email: f.email,
  }))
  return [...students, ...staff].sort((a, b) => a.name.localeCompare(b.name))
}

/** Exact match on ID-card code / email first, then name contains. */
export function findMembers(members: LibraryMember[], raw: string, max = 8): LibraryMember[] {
  const q = raw.trim().toLowerCase()
  if (!q) return []
  const exact = members.filter(m => m.code.toLowerCase() === q || m.email.toLowerCase() === q)
  if (exact.length) return exact
  return members
    .filter(m => `${m.name} ${m.code} ${m.email}`.toLowerCase().includes(q))
    .slice(0, max)
}

// ─── Catalogue ────────────────────────────────────────────
