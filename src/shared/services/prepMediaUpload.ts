// src/shared/services/prepMediaUpload.ts
//
// Firebase Storage glue for prep content media. Superadmin-only (the storage
// rules on /prep-media enforce it server-side; the Studio button is
// superadmin-gated in the UI as well). Pure validation/path/markdown helpers
// live in src/shared/utils/prepMedia.ts and are unit-tested there.

import {
  getDownloadURL,
  ref,
  uploadBytes,
  getMetadata,
  list,
} from 'firebase/storage'
import { storage } from '@/Firebase/data'
import { validatePrepImage } from '@/shared/utils/prepMedia'

export async function prepLibraryPage(pageToken?: string) {
  const result = await list(ref(storage, 'prep-media'), {
    maxResults: 12,
    pageToken,
  })
  const items = await Promise.all(
    result.items.map(async (item) => {
      const meta = await getMetadata(item)
      return {
        name: meta.customMetadata?.title || item.name,
        src: await getDownloadURL(item),
        bytes: meta.size,
      }
    }),
  )
  return { items, next: result.nextPageToken }
}

export async function optimisePrepImage(file: File) {
  const problem = validatePrepImage(file)
  if (problem) throw new Error(problem)
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    throw new Error('Use a static PNG, JPEG or WebP.')
  const bitmap = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height))
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  try {
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable.')
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  } finally {
    bitmap.close()
  }
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.9),
  )
  if (blob?.type !== 'image/webp')
    throw new Error('WebP conversion unavailable in this browser.')
  const output =
    file.type === 'image/webp' && scale === 1 && file.size <= blob.size
      ? file
      : blob
  if (output.size > 4 * 1024 * 1024)
    throw new Error('Optimised image exceeds 4 MB.')
  const hash = await crypto.subtle.digest('SHA-256', await output.arrayBuffer())
  const id = Array.from(new Uint8Array(hash), (n) =>
    n.toString(16).padStart(2, '0'),
  ).join('')
  return {
    output,
    id,
    width: canvas.width,
    height: canvas.height,
    original: file.size,
    title: file.name.slice(0, 120),
  }
}

export async function storePrepImage(
  image: Awaited<ReturnType<typeof optimisePrepImage>>,
) {
  const target = ref(storage, `prep-media/${image.id}.webp`)
  try {
    return await getDownloadURL(target)
  } catch (error) {
    if ((error as { code?: string }).code !== 'storage/object-not-found')
      throw error
  }
  await uploadBytes(target, image.output, {
    contentType: 'image/webp',
    customMetadata: { title: image.title },
    cacheControl: 'public,max-age=31536000,immutable',
  })
  return getDownloadURL(target)
}
