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

export interface IsbnLookupResult {
  title: string
  subtitle: string
  authors: string
  publisher: string
  year: string
  pages: number
  subjects: string
  coverUrl: string
}

export async function lookupIsbn(raw: string): Promise<IsbnLookupResult | null> {
  const isbn = normalizeIsbn(raw)
  if (isbn.length !== 10 && isbn.length !== 13) return null
  try {
    const res = await fetch(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`)
    if (res.ok) {
      const json = (await res.json()) as Record<string, unknown>
      const b = json[`ISBN:${isbn}`] as Record<string, unknown> | undefined
      if (b) {
        return {
          title: str(b.title),
          subtitle: str(b.subtitle),
          authors: (Array.isArray(b.authors) ? b.authors : []).map((a: unknown) => String((a as { name?: unknown })?.name ?? '')).join(', '),
          publisher: (Array.isArray(b.publishers) ? b.publishers : []).map((p: unknown) => String((p as { name?: unknown })?.name ?? '')).join(', '),
          year: (str(b.publish_date).match(/\d{4}/) || [''])[0],
          pages: num(b.number_of_pages),
          subjects: (Array.isArray(b.subjects) ? b.subjects : []).slice(0, 6).map((s: unknown) => String((s as { name?: unknown })?.name ?? '')).join(', '),
          coverUrl: str((b.cover as { medium?: unknown } | undefined)?.medium),
        }
      }
    }
  } catch {
    /* fall through to Google Books */
  }
  try {
    const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`)
    if (!res.ok) return null
    const json = (await res.json()) as Record<string, unknown>
    const first = (Array.isArray(json.items) ? json.items : [])[0] as { volumeInfo?: Record<string, unknown> } | undefined
    const v = first?.volumeInfo
    if (!v) return null
    return {
      title: str(v.title),
      subtitle: str(v.subtitle),
      authors: (Array.isArray(v.authors) ? v.authors : []).join(', '),
      publisher: str(v.publisher),
      year: (str(v.publishedDate).match(/\d{4}/) || [''])[0],
      pages: num(v.pageCount),
      subjects: (Array.isArray(v.categories) ? v.categories : []).join(', '),
      coverUrl: str((v.imageLinks as { thumbnail?: unknown } | undefined)?.thumbnail).replace('http://', 'https://'),
    }
  } catch {
    return null
  }
}

// ─── Bulk catalogue import (migration from other software) ─
