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
  titleSearchText,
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

export async function fetchTitles(cid?: string): Promise<LibraryTitle[]> {
  const snap = await getDocs(query(officeCol('libraryTitles', cid), limit(cappedLimit(20000))))
  warnIfTruncated(snap.size, 'libraryTitles');
  return snap.docs.map(d => mapTitle(d.id, d.data())).sort((a, b) => a.title.localeCompare(b.title))
}

export type TitleInput = Omit<LibraryTitle, 'id' | 'totalCopies' | 'availableCopies' | 'createdAt' | 'updatedAt'>

export async function saveTitle(input: TitleInput, id?: string): Promise<string> {
  if (!input.title.trim()) throw new Error('Title is required.')
  const data = {
    ...input,
    title: input.title.trim(),
    isbn: normalizeIsbn(input.isbn),
    price: num(input.price),
    pages: num(input.pages),
    searchText: titleSearchText(input),
    updatedAt: nowIso(),
  }
  if (id) {
    await updateDoc(officeDoc('libraryTitles', id), clean(data))
    // keep denormalised names on the copies in sync
    const copies = await getDocs(query(officeCol('libraryCopies'), where('titleId', '==', id)))
    if (!copies.empty) {
      const batch = writeBatch(db)
      copies.docs.forEach(c => batch.update(c.ref, { titleName: data.title, callNumber: data.callNumber }))
      await batch.commit()
    }
    return id
  }
  const ref = await addDoc(officeCol('libraryTitles'), clean({ ...data, totalCopies: 0, availableCopies: 0, createdAt: nowIso(), createdBy: actor().name }))
  return ref.id
}

export async function deleteTitle(id: string): Promise<void> {
  const copies = await getDocs(query(officeCol('libraryCopies'), where('titleId', '==', id), limit(1)))
  if (!copies.empty) throw new Error('Withdraw or delete its copies first — the accession register must stay complete.')
  await deleteDoc(officeDoc('libraryTitles', id))
}

// ─── Copies / accession register ─────────────────────────
export async function fetchCopies(titleId?: string): Promise<LibraryCopy[]> {
  const constraints: QueryConstraint[] = titleId ? [where('titleId', '==', titleId)] : [limit(cappedLimit(50000))]
  const snap = await getDocs(query(officeCol('libraryCopies'), ...constraints))
  return snap.docs.map(d => mapCopy(d.id, d.data())).sort((a, b) => a.accessionNo.localeCompare(b.accessionNo, undefined, { numeric: true }))
}

export async function findCopyByAccession(accessionNo: string): Promise<LibraryCopy | null> {
  const acc = accessionNo.trim().toUpperCase()
  if (!acc) return null
  const snap = await getDocs(query(officeCol('libraryCopies'), where('accessionNo', '==', acc), limit(1)))
  return snap.empty ? null : mapCopy(snap.docs[0].id, snap.docs[0].data())
}

export interface AddCopiesInput {
  count: number
  price: number
  acquiredOn: string
  source: LibraryCopy['source']
  vendor: string
  invoiceNo: string
  location: string
  /** Manual accession numbers (migration); otherwise auto-numbered. */
  manualAccessions?: string[]
}

export async function addCopies(title: LibraryTitle, input: AddCopiesInput, settings: LibrarySettings): Promise<string[]> {
  const manual = (input.manualAccessions || []).map(a => a.trim().toUpperCase()).filter(Boolean)
  const count = manual.length || Math.max(1, Math.min(500, Math.floor(input.count)))
  let accessions = manual
  if (!manual.length) {
    const first = await nextCounter('libraryAccession', count)
    accessions = Array.from({ length: count }, (_, i) => formatAccession(settings.accessionPrefix, first + i, settings.accessionPadding))
  } else {
    // refuse duplicates of existing accession numbers
    for (const acc of manual) {
      if (await findCopyByAccession(acc)) throw new Error(`Accession ${acc} already exists.`)
    }
  }
  const batch = writeBatch(db)
  const createdAt = nowIso()
  for (const acc of accessions) {
    batch.set(doc(officeCol('libraryCopies')), clean({
      titleId: title.id,
      titleName: title.title,
      callNumber: title.callNumber,
      accessionNo: acc,
      status: 'available',
      price: num(input.price) || title.price,
      acquiredOn: input.acquiredOn || todayIso(),
      source: input.source,
      vendor: input.vendor,
      invoiceNo: input.invoiceNo,
      location: input.location || title.location,
      notes: '',
      currentLoanId: '',
      holdForUid: '',
      holdReservationId: '',
      createdAt,
      createdBy: actor().name,
    }))
  }
  batch.update(officeDoc('libraryTitles', title.id), { totalCopies: increment(accessions.length), availableCopies: increment(accessions.length), updatedAt: createdAt })
  await batch.commit()
  return accessions
}

const COUNTS_AS_AVAILABLE: CopyStatus[] = ['available']
const COUNTS_IN_STOCK: CopyStatus[] = ['available', 'issued', 'on_hold', 'binding', 'damaged', 'missing']

/** Change a copy's status by hand (binding, withdrawn, damaged…) — not for issue/return. */
export async function setCopyStatus(copy: LibraryCopy, status: CopyStatus, notes?: string): Promise<void> {
  if (copy.status === 'issued') throw new Error('Return the book before changing its status.')
  const wasAvail = COUNTS_AS_AVAILABLE.includes(copy.status)
  const isAvail = COUNTS_AS_AVAILABLE.includes(status)
  const wasStock = COUNTS_IN_STOCK.includes(copy.status)
  const isStock = COUNTS_IN_STOCK.includes(status)
  const batch = writeBatch(db)
  batch.update(officeDoc('libraryCopies', copy.id), clean({ status, notes: notes ?? copy.notes, holdForUid: '', holdReservationId: '', updatedAt: nowIso() }))
  const avail = (isAvail ? 1 : 0) - (wasAvail ? 1 : 0)
  const total = (isStock ? 1 : 0) - (wasStock ? 1 : 0)
  if (avail || total) batch.update(officeDoc('libraryTitles', copy.titleId), { availableCopies: increment(avail), totalCopies: increment(total) })
  await batch.commit()
}

export async function updateCopyDetails(id: string, patch: Partial<Pick<LibraryCopy, 'price' | 'location' | 'notes' | 'vendor' | 'invoiceNo' | 'acquiredOn'>>): Promise<void> {
  await updateDoc(officeDoc('libraryCopies', id), clean({ ...patch, updatedAt: nowIso() }))
}

// ─── Circulation ──────────────────────────────────────────
