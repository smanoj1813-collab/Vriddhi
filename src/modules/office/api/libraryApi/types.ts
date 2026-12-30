// Library catalogue/circulation types (split from libraryApi.ts).
import type { MemberType } from '../../utils/libraryEngine';

export type TitleType = 'book' | 'journal' | 'magazine' | 'ebook' | 'ejournal' | 'database' | 'thesis' | 'media'
export const TITLE_TYPES: { id: TitleType; label: string; physical: boolean }[] = [
  { id: 'book', label: 'Book', physical: true },
  { id: 'journal', label: 'Print journal', physical: true },
  { id: 'magazine', label: 'Magazine', physical: true },
  { id: 'thesis', label: 'Thesis / project', physical: true },
  { id: 'media', label: 'CD / DVD', physical: true },
  { id: 'ebook', label: 'E-book', physical: false },
  { id: 'ejournal', label: 'E-journal', physical: false },
  { id: 'database', label: 'E-database (e.g. N-LIST, DELNET)', physical: false },
]

export interface LibraryTitle {
  id: string
  type: TitleType
  title: string
  subtitle: string
  authors: string
  isbn: string
  publisher: string
  edition: string
  year: string
  pages: number
  language: string
  category: string
  subjects: string
  callNumber: string
  location: string
  department: string
  coverUrl: string
  eUrl: string
  price: number
  totalCopies: number
  availableCopies: number
  createdAt: string
  updatedAt: string
}

export type CopyStatus = 'available' | 'issued' | 'on_hold' | 'lost' | 'damaged' | 'withdrawn' | 'missing' | 'binding'
export const COPY_STATUS_LABEL: Record<CopyStatus, string> = {
  available: 'Available',
  issued: 'Issued',
  on_hold: 'On hold',
  lost: 'Lost',
  damaged: 'Damaged',
  withdrawn: 'Withdrawn',
  missing: 'Missing',
  binding: 'At binding',
}

export interface LibraryCopy {
  id: string
  titleId: string
  titleName: string
  callNumber: string
  accessionNo: string
  status: CopyStatus
  price: number
  acquiredOn: string
  source: 'purchase' | 'donation' | 'exchange'
  vendor: string
  invoiceNo: string
  location: string
  notes: string
  currentLoanId: string
  holdForUid: string
  holdReservationId: string
  createdAt: string
}

export interface LibraryMember {
  type: MemberType
  /** students/{id} or faculty/{id} */
  id: string
  uid: string
  /** Student record id (fee account); '' for staff. */
  studentId: string
  name: string
  code: string
  department: string
  course: string
  batch: string
  email: string
}

export interface LibraryLoan {
  id: string
  copyId: string
  titleId: string
  accessionNo: string
  titleName: string
  memberType: MemberType
  memberId: string
  studentId: string
  memberUid: string
  memberName: string
  memberCode: string
  department: string
  course: string
  batch: string
  issueDate: string
  dueDate: string
  returnDate: string
  status: 'issued' | 'returned' | 'lost'
  renewals: number
  renewRequestedAt: string
  returnCondition: string
  fineAmount: number
  issuedBy: string
}

export type ReservationStatus = 'waiting' | 'ready' | 'fulfilled' | 'cancelled' | 'expired'
export interface LibraryReservation {
  id: string
  titleId: string
  titleName: string
  memberUid: string
  memberType: MemberType
  memberId: string
  studentId: string
  memberName: string
  memberCode: string
  status: ReservationStatus
  createdAt: string
  readyAt: string
  expiresAt: string
  copyId: string
  accessionNo: string
}

export type FineStatus = 'pending' | 'collected' | 'posted' | 'paid' | 'waived'
export type FineReason = 'overdue' | 'lost' | 'damaged' | 'other'
export interface LibraryFine {
  id: string
  loanId: string
  copyId: string
  titleName: string
  accessionNo: string
  memberType: MemberType
  memberId: string
  studentId: string
  memberUid: string
  memberName: string
  memberCode: string
  course: string
  batch: string
  department: string
  reason: FineReason
  days: number
  amount: number
  status: FineStatus
  paymentMode: string
  receiptNo: string
  collectedAt: string
  collectedBy: string
  feePaymentId: string
  postedAt: string
  waivedReason: string
  waivedBy: string
  note: string
  createdAt: string
}

export interface LibraryVisit {
  id: string
  memberType: MemberType
  memberId: string
  memberName: string
  memberCode: string
  department: string
  date: string
  inAt: string
  outAt: string
  purpose: string
}

export interface StockCheck {
  id: string
  name: string
  location: string
  status: 'open' | 'closed'
  scanned: string[]
  startedAt: string
  startedBy: string
  closedAt: string
  summary: { expected: number; found: number; missing: string[]; unexpected: string[]; markedMissing: boolean } | null
}

// ─── Mappers ──────────────────────────────────────────────
