// src/shared/utils/prepMedia.ts
//
// Pure helpers for prep content media (diagrams / visual explanations).
// The Firebase Storage upload glue lives in src/shared/services/prepMediaUpload.ts;
// everything here is unit-tested in prepMedia.test.ts.
//
// The public /prep pages embed images in the topic explanation via standard
// markdown image syntax:  ![Caption](https://.../storage/...)
// The Studio "Upload image" control produces exactly that line.

export const PREP_MEDIA_PREFIX = 'prep-media';
export const PREP_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export const PREP_IMAGE_EXTS = ['png', 'jpg', 'jpeg', 'webp', 'gif'] as const;

const EXT_BY_MIME: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

/** The image extension for a file (MIME first, then file name), or null. */
export function prepImageExtension(file: { name?: string; type?: string }): string | null {
  const byMime = file.type ? EXT_BY_MIME[file.type.toLowerCase()] : undefined;
  if (byMime) return byMime;
  const m = /\.([a-z0-9]+)$/i.exec(file.name || '');
  const ext = m ? m[1].toLowerCase() : null;
  return ext && (PREP_IMAGE_EXTS as readonly string[]).includes(ext) ? ext : null;
}

/**
 * Validation shared by the upload control and the storage rules
 * (image MIME + 4 MB cap). Returns an error message, or null when fine.
 */
export function validatePrepImage(file: { name?: string; type?: string; size?: number }): string | null {
  if (!file || typeof file.size !== 'number' || file.size <= 0) {
    return 'That file looks empty.';
  }
  if (file.size > PREP_IMAGE_MAX_BYTES) {
    return `Images must be 4 MB or smaller (this one is ${(file.size / 1048576).toFixed(1)} MB).`;
  }
  if (!prepImageExtension(file)) {
    return 'Use a PNG, JPEG, WebP or GIF image.';
  }
  return null;
}

/** Storage object path for an uploaded prep image. */
export function prepMediaPathForFile(ext: string, now: number, rand: string): string {
  return `${PREP_MEDIA_PREFIX}/${now}-${rand}.${ext}`;
}

/** The markdown image line the explanation editor should receive. */
export function markdownImageLine(caption: string, url: string): string {
  const alt = (caption || '').replace(/\s+/g, ' ').trim() || 'Diagram';
  return `![${alt}](${url})`;
}

/**
 * Insert an image line into the explanation markdown at the cursor position
 * (or append at the end). Keeps the image as its own block: exactly one
 * blank line separates it from whatever is above and below, no matter what
 * the surrounding text looks like.
 */
export function insertMarkdownImage(text: string, imageLine: string, cursor: number | null): string {
  const base = (text || '').replace(/\s+$/, '');
  if (!base) return imageLine;
  const at = cursor == null ? base.length : Math.max(0, Math.min(cursor, base.length));
  const beforeRaw = base.slice(0, at);
  const after = base.slice(at);
  const before = beforeRaw
    ? beforeRaw.endsWith('\n\n')
      ? beforeRaw
      : beforeRaw.endsWith('\n')
        ? `${beforeRaw}\n`
        : `${beforeRaw}\n\n`
    : '';
  // The block below the image needs a blank line too: a single '\n' at the
  // cursor position is not enough separation.
  const afterSep = after ? (after.startsWith('\n\n') ? '' : after.startsWith('\n') ? '\n' : '\n\n') : '';
  return `${before}${imageLine}${afterSep}${after}`;
}

// Keep the inventory and student renderer on the same standalone Markdown syntax.
export const prepImageLine = /^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/

// These legacy captions point at unrelated or incomplete diagrams. Don't restore
// them by extension fallback until a subject reviewer approves a replacement.
const reviewPairs = new Set([
  'break-even-analysis.png:Time Value of Money Diagram',
  'break-even-analysis.png:Capital Budgeting Diagram',
  'org-structure.png:Inventory Management Diagram',
  'supply-demand-curve.png:Production Functions Diagram',
  'supply-demand-curve.png:Managerial Pricing Diagram',
  'financial-statements.png:Journal Ledger Trial Balance Diagram',
])

export function resolvePrepMedia(src: string, registry: Record<string, string>, caption = '') {
  if (/^https?:\/\//i.test(src)) return { status: 'external', url: src }
  if (src.startsWith('/')) return { status: 'site-path', url: src.startsWith('//') ? null : src }
  const base = src.split('/').pop() || ''
  if (Object.prototype.hasOwnProperty.call(registry, base)) return { status: 'exact', url: registry[base] }
  const webp = base.replace(/\.png$/i, '.webp')
  if (webp !== base && Object.prototype.hasOwnProperty.call(registry, webp)) {
    if (reviewPairs.has(`${base}:${caption}`)) return { status: 'review', url: null }
    return { status: 'recovered', url: registry[webp] }
  }
  return { status: 'missing', url: null }
}

import type { PrepVisual } from '../../../functions/src/prepVisual'

export function visualExplanation(
  text: string,
  visual?: PrepVisual | null,
  managedVisualVisible = visual?.status === 'approved' && (visual.images?.length || 0) > 0,
) {
  // Suppress inline Markdown only when the managed replacement is actually
  // visible. A pending/review visual must not hide a working bundled image.
  return !managedVisualVisible
    ? text
    : text.split('\n').filter(line => !prepImageLine.test(line.trimEnd())).join('\n')
}

export function visualStatus(topic: {visualLearning?: PrepVisual | null; explanationMd?: string}, registry: Record<string,string>) {
  const visual = topic.visualLearning
  if (visual) return visual.status
  const refs = (topic.explanationMd || '').split('\n').map(line => line.trimEnd().match(prepImageLine)).filter(Boolean)
  if (!refs.length) return 'unassigned'
  return refs.every(m => resolvePrepMedia(m![2],registry,m![1]).url) ? 'inline' : 'review'
}
