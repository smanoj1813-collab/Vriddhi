export interface PrepIllustration {
  src: string
  alt: string
  caption: string
}
export interface PrepVisual {
  status: 'review' | 'approved' | 'not-required'
  images: PrepIllustration[]
  reason: string
}

// An explicit null restores the original Markdown. Arrays replace, not merge,
// so dropping the exceptional second illustration cannot leave stale fields.
export function visualProblem(value: unknown): string | null {
  if (value == null) return null
  const v = value as PrepVisual
  if (
    !['review', 'approved', 'not-required'].includes(v.status) ||
    !Array.isArray(v.images) ||
    typeof v.reason !== 'string' ||
    v.reason.length > 240 ||
    Object.keys(v).some((k) => !['status', 'images', 'reason'].includes(k))
  )
    return 'Invalid visual settings.'
  if (
    v.images.length > 2 ||
    (v.status === 'not-required' && v.images.length) ||
    (v.status === 'approved' && !v.images.length)
  )
    return 'Choose one primary image or mark this topic as not required.'
  if (v.images.length === 2 && !v.reason.trim())
    return 'Explain why a second image is needed.'
  for (const image of v.images) {
    if (
      !image ||
      typeof image.src !== 'string' ||
      image.src.length > 2048 ||
      !/^(?:[a-z0-9-]+\.webp|https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[\w.-]+\/o\/prep-media%2F[\w.-]+\.(?:webp|png|jpe?g|gif)\?[^\s]+)$/i.test(
        image.src,
      ) ||
      Object.keys(image).some((k) => !['src', 'alt', 'caption'].includes(k))
    )
      return 'Select a Prep library image.'
    if (
      typeof image.alt !== 'string' ||
      !image.alt.trim() ||
      image.alt.length > 300 ||
      typeof image.caption !== 'string' ||
      image.caption.length > 240
    )
      return 'Provide a short description for each image.'
  }
  if (
    new Set(v.images.map((i) => i.src.split('?')[0])).size !== v.images.length
  )
    return 'Choose distinct images.'
  return null
}

/** Keep review notes and unpublished visual references out of public topic payloads. */
export function studentVisual(value: PrepVisual, published: boolean): PrepVisual {
  if (published && value.status === 'approved' && !visualProblem(value)) {
    return { status: 'approved', images: value.images, reason: '' }
  }
  return { status: 'not-required', images: [], reason: '' }
}
