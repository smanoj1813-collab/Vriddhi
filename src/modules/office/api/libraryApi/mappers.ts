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

export const mapTitle = (id: string, r: DocumentData): LibraryTitle => ({
  id,
  type: (str(r.type) || 'book') as TitleType,
  title: str(r.title, 'Untitled'),
  subtitle: str(r.subtitle),
  authors: str(r.authors),
  isbn: str(r.isbn),
  publisher: str(r.publisher),
  edition: str(r.edition),
  year: str(r.year),
  pages: num(r.pages),
  language: str(r.language),
  category: str(r.category),
  subjects: str(r.subjects),
  callNumber: str(r.callNumber),
  location: str(r.location),
  department: str(r.department),
  coverUrl: str(r.coverUrl),
  eUrl: str(r.eUrl),
  price: num(r.price),
  totalCopies: num(r.totalCopies),
  availableCopies: num(r.availableCopies),
  createdAt: str(r.createdAt),
  updatedAt: str(r.updatedAt),
})

export const mapCopy = (id: string, r: DocumentData): LibraryCopy => ({
  id,
  titleId: str(r.titleId),
  titleName: str(r.titleName),
  callNumber: str(r.callNumber),
  accessionNo: str(r.accessionNo),
  status: (str(r.status) || 'available') as CopyStatus,
  price: num(r.price),
  acquiredOn: str(r.acquiredOn),
  source: (str(r.source) || 'purchase') as LibraryCopy['source'],
  vendor: str(r.vendor),
  invoiceNo: str(r.invoiceNo),
  location: str(r.location),
  notes: str(r.notes),
  currentLoanId: str(r.currentLoanId),
  holdForUid: str(r.holdForUid),
  holdReservationId: str(r.holdReservationId),
  createdAt: str(r.createdAt),
})

export const memberFields = (r: DocumentData) => ({
  memberType: (str(r.memberType) || 'student') as MemberType,
  memberId: str(r.memberId),
  studentId: str(r.studentId),
  memberUid: str(r.memberUid),
  memberName: str(r.memberName),
  memberCode: str(r.memberCode),
})

export const mapLoan = (id: string, r: DocumentData): LibraryLoan => ({
  id,
  copyId: str(r.copyId),
  titleId: str(r.titleId),
  accessionNo: str(r.accessionNo),
  titleName: str(r.titleName),
  ...memberFields(r),
  department: str(r.department),
  course: str(r.course),
  batch: str(r.batch),
  issueDate: str(r.issueDate),
  dueDate: str(r.dueDate),
  returnDate: str(r.returnDate),
  status: (str(r.status) || 'issued') as LibraryLoan['status'],
  renewals: num(r.renewals),
  renewRequestedAt: str(r.renewRequestedAt),
  returnCondition: str(r.returnCondition),
  fineAmount: num(r.fineAmount),
  issuedBy: str(r.issuedBy),
})

export const mapReservation = (id: string, r: DocumentData): LibraryReservation => ({
  id,
  titleId: str(r.titleId),
  titleName: str(r.titleName),
  ...memberFields(r),
  status: (str(r.status) || 'waiting') as ReservationStatus,
  createdAt: str(r.createdAt),
  readyAt: str(r.readyAt),
  expiresAt: str(r.expiresAt),
  copyId: str(r.copyId),
  accessionNo: str(r.accessionNo),
})

export const mapFine = (id: string, r: DocumentData): LibraryFine => ({
  id,
  loanId: str(r.loanId),
  copyId: str(r.copyId),
  titleName: str(r.titleName),
  accessionNo: str(r.accessionNo),
  ...memberFields(r),
  course: str(r.course),
  batch: str(r.batch),
  department: str(r.department),
  reason: (str(r.reason) || 'overdue') as FineReason,
  days: num(r.days),
  amount: num(r.amount),
  status: (str(r.status) || 'pending') as FineStatus,
  paymentMode: str(r.paymentMode),
  receiptNo: str(r.receiptNo),
  collectedAt: str(r.collectedAt),
  collectedBy: str(r.collectedBy),
  feePaymentId: str(r.feePaymentId),
  postedAt: str(r.postedAt),
  waivedReason: str(r.waivedReason),
  waivedBy: str(r.waivedBy),
  note: str(r.note),
  createdAt: str(r.createdAt),
})

export const mapVisit = (id: string, r: DocumentData): LibraryVisit => ({
  id,
  memberType: (str(r.memberType) || 'student') as MemberType,
  memberId: str(r.memberId),
  memberName: str(r.memberName),
  memberCode: str(r.memberCode),
  department: str(r.department),
  date: str(r.date),
  inAt: str(r.inAt),
  outAt: str(r.outAt),
  purpose: str(r.purpose),
})

export const mapStockCheck = (id: string, r: DocumentData): StockCheck => ({
  id,
  name: str(r.name),
  location: str(r.location),
  status: (str(r.status) || 'open') as StockCheck['status'],
  scanned: Array.isArray(r.scanned) ? r.scanned.map(String) : [],
  startedAt: str(r.startedAt),
  startedBy: str(r.startedBy),
  closedAt: str(r.closedAt),
  summary: (r.summary as StockCheck['summary']) || null,
})

export const titleSearchText = (t: Pick<LibraryTitle, 'title' | 'subtitle' | 'authors' | 'isbn' | 'publisher' | 'subjects' | 'callNumber' | 'category'>) =>
  `${t.title} ${t.subtitle} ${t.authors} ${t.isbn} ${t.publisher} ${t.subjects} ${t.callNumber} ${t.category}`.toLowerCase()

export const memberSnapshot = (m: LibraryMember) => ({
  memberType: m.type,
  memberId: m.id,
  studentId: m.type === 'student' ? m.studentId || m.id : '',
  memberUid: m.uid,
  memberName: m.name,
  memberCode: m.code,
  department: m.department,
  course: m.course,
  batch: m.batch,
})

// ─── Settings ─────────────────────────────────────────────
