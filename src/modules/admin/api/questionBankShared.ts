// Split from questionBankApi.ts (barrel) — see questionBankApi.ts for the index.
import {
  type QuestionMetadata,
} from '../../admin/types/universalQuestionBank';
export const QUESTIONS_COLLECTION = 'questions';

export const PAPERS_COLLECTION = 'papers';

// Helper to strip undefined values — Firestore rejects undefined
export function cleanUndefined<T extends object>(obj: T): Partial<T> {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    if (v !== undefined) cleaned[k] = v;
  }
  return cleaned as Partial<T>;
}

// ============================================================
// UNIVERSAL QUESTION BANK API STUBS
// ============================================================
// These are placeholder implementations that bridge the
// college-specific questionBankApi to the universal system.
// Replace with real implementations when the universal backend
// is fully built.
// ============================================================

// --- helpers for universal bank consumption layer ---
export function isVisibleToCollegeGate(
  meta: QuestionMetadata,
  viewerCollegeId?: string | null,
  viewerIsSuperadmin = false,
): boolean {
  if (viewerIsSuperadmin) return true;
  const vis = (meta.visibility as string) || 'college_only';
  if (vis === 'public') return true;
  if (!viewerCollegeId) return false;
  if (vis === 'college_only') return meta.createdBy?.collegeId === viewerCollegeId;
  if (vis === 'shared_with') return (meta.sharedWith || []).includes(viewerCollegeId);
  return false;
}

export function matchesSearch(meta: QuestionMetadata, searchQuery: string): boolean {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return true;
  const tokens = q.split(/\s+/).filter(Boolean);
  // Search across denormalised fields that are always present without reading content.
  const haystack = [
    (meta as unknown as { previewText?: string }).previewText || '',
    meta.subjectId || '',
    meta.topicId || '',
    (meta as unknown as { subTopicId?: string }).subTopicId || '',
    meta.questionType || '',
    meta.difficulty || '',
    (meta.tags || []).join(' '),
    (meta as unknown as { searchKeywords?: string[] }).searchKeywords?.join(' ') ?? '',
  ]
    .join(' ')
    .toLowerCase();
  // All tokens must appear (AND). Falls back to substring for old docs without searchKeywords.
  return tokens.every((tok) => haystack.includes(tok));
}
