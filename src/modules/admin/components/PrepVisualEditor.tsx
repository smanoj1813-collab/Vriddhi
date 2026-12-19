import React, { useState } from 'react'
import {
  visualProblem,
  type PrepVisual,
} from '../../../../functions/src/prepVisual'
import {
  PREP_IMAGE_URLS,
  resolvePrepImageSrc,
} from '../../prep/prepPublicShared'
import { PrepFigure } from '../../prep/PrepFigure'
import {
  optimisePrepImage,
  prepLibraryPage,
  storePrepImage,
} from '@/shared/services/prepMediaUpload'
import { prepImageLine } from '@/shared/utils/prepMedia'

const control =
  'rounded-lg border border-slate-300 px-3 py-2 bg-white text-slate-800 disabled:opacity-50'
const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`
export function PrepVisualEditor({
  value,
  text,
  onChange,
}: {
  value?: PrepVisual | null
  text: string
  onChange: (v: PrepVisual | null) => void
}) {
  const [slot, setSlot] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [library, setLibrary] =
    useState<Awaited<ReturnType<typeof prepLibraryPage>>>()
  const [pending, setPending] =
    useState<Awaited<ReturnType<typeof optimisePrepImage>>>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const images = value?.images || []
  const reason = value?.reason || ''
  const refs = text
    .split('\n')
    .map((line) => line.trimEnd().match(prepImageLine))
    .filter(Boolean)
  function update(next: PrepVisual['images'], why = reason) {
    onChange({
      status: 'review',
      images: next,
      reason: next.length === 2 ? why : '',
    })
  }
  function select(src: string, name: string) {
    if (slot === null) return
    const next = [...images]
    next[slot] = {
      src,
      alt: name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
      caption: '',
    }
    update(next)
    setSlot(null)
    setPending(undefined)
    setError('')
  }
  async function run(task: () => Promise<void>) {
    setBusy(true)
    setError('')
    try {
      await task()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  const items = [
    ...Object.entries(PREP_IMAGE_URLS).map(([name, url]) => ({
      name,
      url,
      src: name,
      bytes: 0,
    })),
    ...(library?.items || []).map((item) => ({ ...item, url: item.src })),
  ]
  const issue = visualProblem(value)
  return (
    <fieldset
      disabled={busy}
      className="space-y-3 rounded-xl border border-teal-300 p-4 text-sm"
    >
      <legend className="font-semibold">
        Visual learning · {value?.status || 'Original explanation'}
      </legend>
      <p>
        Use one illustration when helpful. Save the topic to apply changes. Only
        approved visuals appear after the explanation. Uploads are public.
      </p>
      {refs.length > 0 && (
        <p>
          Inline references:{' '}
          {refs.map((r) => r![2].split('?')[0].split('/').pop()).join(', ')}. A
          managed setting hides these without editing the text.
        </p>
      )}
      {images.map((img, i) => (
        <div key={i} className="space-y-2 border-t py-3">
          <strong>
            {i ? 'Additional illustration' : 'Primary illustration'}
          </strong>
          <PrepFigure
            key={img.src}
            src={resolvePrepImageSrc(img.src) || img.src}
            alt={img.alt}
            caption={img.caption}
          />
          {(['alt', 'caption'] as const).map((field) => (
            <label key={field} className="block">
              {field === 'alt' ? 'Image description (required)' : 'Caption'}
              <input
                className={control + ' w-full'}
                maxLength={field === 'alt' ? 300 : 240}
                value={img[field]}
                onChange={(e) =>
                  update(
                    images.map((a, j) =>
                      j === i ? { ...a, [field]: e.target.value } : a,
                    ),
                  )
                }
              />
            </label>
          ))}
          <button type="button" className={control} onClick={() => setSlot(i)}>
            Replace
          </button>{' '}
          <button
            type="button"
            className={control}
            onClick={() => {
              update(images.filter((_, j) => i !== j))
              setSlot(null)
            }}
          >
            Remove
          </button>
        </div>
      ))}
      {images.length === 2 && (
        <label className="block">
          Why is another image necessary?
          <input
            className={control + ' w-full'}
            maxLength={240}
            value={reason}
            onChange={(e) => update(images, e.target.value)}
          />
        </label>
      )}
      <div className="flex flex-wrap gap-2">
        {images.length < 2 && (
          <button
            type="button"
            className={control}
            onClick={() => setSlot(images.length)}
          >
            {images.length
              ? 'Add exceptional second image'
              : 'Choose or upload image'}
          </button>
        )}
        <button
          type="button"
          className={control}
          onClick={() => {
            setSlot(null)
            onChange({ status: 'not-required', images: [], reason: '' })
          }}
        >
          Not required
        </button>
        {value && (
          <button
            type="button"
            className={control}
            onClick={() => {
              setSlot(null)
              onChange(null)
            }}
          >
            Restore original Markdown
          </button>
        )}
      </div>
      {slot !== null && (
        <section className="space-y-2 rounded-lg bg-slate-100 p-3 text-slate-900">
          <div className="flex justify-between">
            <strong>Shared library</strong>
            <button
              type="button"
              onClick={() => {
                setSlot(null)
                setPending(undefined)
              }}
            >
              Cancel
            </button>
          </div>
          <input
            className={control + ' w-full'}
            placeholder="Find an illustration by name"
            aria-label="Search loaded images"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-auto">
            {items
              .filter((a) => a.name.toLowerCase().includes(query.toLowerCase()))
              .map((a) => (
                <button
                  className="bg-white rounded p-2 text-xs break-words"
                  type="button"
                  key={a.src}
                  onClick={() => select(a.src, a.name)}
                >
                  <img
                    className="h-24 w-full object-contain"
                    loading="lazy"
                    src={a.url}
                    alt=""
                  />
                  {a.name} {a.bytes ? kb(a.bytes) : ''}
                </button>
              ))}
          </div>
          {(!library || library.next) && (
            <button
              type="button"
              className={control}
              onClick={() =>
                run(async () => {
                  const page = await prepLibraryPage(library?.next)
                  setLibrary({
                    ...page,
                    items: [...page.items, ...(library?.items || [])],
                  })
                })
              }
            >
              {library ? 'More uploads' : 'Load shared uploads'}
            </button>
          )}
          <label className="block">
            Optimise a static PNG, JPEG or WebP (up to 4 MB)
            <input
              className="block w-full"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                setPending(undefined)
                if (file)
                  void run(async () =>
                    setPending(await optimisePrepImage(file)),
                  )
              }}
            />
          </label>
          {pending && (
            <p>
              {pending.width} × {pending.height} · {kb(pending.original)} →{' '}
              {kb(pending.output.size)}{' '}
              {pending.output.size > 150 * 1024 ? 'Above 150 KB target. ' : ''}
              <button
                type="button"
                className={control}
                onClick={() =>
                  run(async () =>
                    select(await storePrepImage(pending), pending.title),
                  )
                }
              >
                Upload or reuse WebP
              </button>
            </p>
          )}
        </section>
      )}
      {busy && <p>Processing…</p>}
      {(error || issue) && <p role="alert">{error || issue}</p>}
      {!!images.length && value && (
        <label className="block">
          <input
            type="checkbox"
            disabled={!!issue}
            checked={value.status === 'approved'}
            onChange={(e) =>
              onChange({
                ...value,
                status: e.target.checked ? 'approved' : 'review',
              })
            }
          />{' '}
          Reviewed for academic accuracy and approved for students
        </label>
      )}
    </fieldset>
  )
}
