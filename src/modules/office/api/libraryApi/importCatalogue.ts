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
import { fetchTitles, saveTitle, fetchCopies, addCopies, type TitleInput } from './catalogue';

export interface CatalogueImportRow {
  title: string
  authors?: string
  isbn?: string
  publisher?: string
  edition?: string
  year?: string
  category?: string
  callNumber?: string
  location?: string
  price?: string | number
  accessionNo?: string
  type?: string
  department?: string
  subjects?: string
  acquiredOn?: string
}

/**
 * Rows with the same ISBN (or same title+author when ISBN is missing) become
 * one title; every row with an accession number becomes a copy. Rows without
 * accession numbers get one auto-numbered copy each.
 */
export async function importCatalogue(rows: CatalogueImportRow[], settings: LibrarySettings, onProgress?: (done: number, total: number) => void): Promise<{ titles: number; copies: number; skipped: number }> {
  const existingTitles = await fetchTitles()
  const existingCopies = await fetchCopies()
  const accSeen = new Set(existingCopies.map(c => c.accessionNo))
  const keyOf = (isbn: string, title: string, authors: string) => (isbn ? `i:${isbn}` : `t:${title.trim().toLowerCase()}|${authors.trim().toLowerCase()}`)
  const titleByKey = new Map(existingTitles.map(t => [keyOf(t.isbn, t.title, t.authors), t]))

  let titlesCreated = 0
  let copiesCreated = 0
  let skipped = 0
  const valid = rows.filter(r => str(r.title).trim())
  skipped += rows.length - valid.length

  for (let i = 0; i < valid.length; i++) {
    const r = valid[i]
    const isbn = normalizeIsbn(str(r.isbn))
    const key = keyOf(isbn, str(r.title), str(r.authors))
    let title = titleByKey.get(key)
    if (!title) {
      const type = (TITLE_TYPES.find(t => t.id === str(r.type).toLowerCase())?.id || 'book') as TitleType
      const input: TitleInput = {
        type, title: str(r.title).trim(), subtitle: '', authors: str(r.authors), isbn, publisher: str(r.publisher),
        edition: str(r.edition), year: str(r.year), pages: 0, language: '', category: str(r.category), subjects: str(r.subjects),
        callNumber: str(r.callNumber), location: str(r.location), department: str(r.department), coverUrl: '', eUrl: '', price: num(r.price),
      }
      const id = await saveTitle(input)
      title = { ...input, id, totalCopies: 0, availableCopies: 0, createdAt: nowIso(), updatedAt: nowIso() }
      titleByKey.set(key, title)
      titlesCreated++
    }
    const physical = TITLE_TYPES.find(t => t.id === title!.type)?.physical !== false
    if (physical) {
      const acc = str(r.accessionNo).trim().toUpperCase()
      if (acc && accSeen.has(acc)) {
        skipped++
      } else {
        await addCopies(title, {
          count: 1, price: num(r.price), acquiredOn: str(r.acquiredOn), source: 'purchase', vendor: '', invoiceNo: '', location: str(r.location),
          manualAccessions: acc ? [acc] : undefined,
        }, settings)
        if (acc) accSeen.add(acc)
        copiesCreated++
      }
    }
    onProgress?.(i + 1, valid.length)
  }
  return { titles: titlesCreated, copies: copiesCreated, skipped }
}
