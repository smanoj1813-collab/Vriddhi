#!/usr/bin/env node
/** Scoped Logical Reasoning Phase 2 publisher.
 *
 * Writes ONLY the existing Logical Reasoning subject document and its 18
 * existing topic documents. Topic IDs, question documents, and question text
 * are not changed. All writes are merge writes so Studio-only fields survive.
 *
 * Dry-run is the default. Set GOOGLE_APPLICATION_CREDENTIALS for the intended
 * Firebase project, inspect the field-level report, then pass --apply to write.
 */
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SUBJECT_ID = 'apt-logical-reasoning'
const EXPECTED_TOPIC_COUNT = 18
const argv = process.argv.slice(2)
const apply = argv.includes('--apply')
const projectIdx = argv.indexOf('--project')
const projectId = projectIdx >= 0 ? argv[projectIdx + 1] : 'vriddhi-academic'

const seed = await import(pathToFileURL(path.resolve('functions/src/data/aptitudeSeedData.ts')))
const subject = (seed.APTITUDE_SUBJECTS || []).find((s) => s.id === SUBJECT_ID)
const topics = seed.SEEDED_APTITUDE_TOPICS?.[SUBJECT_ID] || []
if (!subject || subject.topicCount !== EXPECTED_TOPIC_COUNT || topics.length !== EXPECTED_TOPIC_COUNT) {
  console.error('Logical Reasoning subject/topic count mismatch; aborting.')
  process.exit(1)
}
if (topics.some((topic, index) => topic.order !== index + 1)) {
  console.error('Logical Reasoning topic ordering is not continuous 1–18; aborting.')
  process.exit(1)
}

const renderer = readFileSync('src/modules/prep/prepPublicShared.tsx', 'utf8')
const registry = {}
for (const m of renderer.matchAll(/'([a-z0-9._-]+\.webp)':\s*(\w+)/gi)) registry[m[1]] = m[2]
const { prepImageLine, resolvePrepMedia } = await import(
  pathToFileURL(path.resolve('src/shared/utils/prepMedia.ts'))
)
let refsOk = true
for (const topic of topics) {
  for (const line of (topic.explanationMd || '').split('\n')) {
    const match = line.trimEnd().match(prepImageLine)
    if (!match) continue
    const [, caption, src] = match
    const resolved = resolvePrepMedia(src, registry, caption)
    const ok = Boolean(resolved.url)
    if (!ok) refsOk = false
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${topic.id}: [${caption}] (${src}) → ${resolved.status}`)
  }
}
if (!refsOk) {
  console.error('Unresolved image reference(s); nothing written.')
  process.exit(1)
}

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('\nGOOGLE_APPLICATION_CREDENTIALS is not set; no database access attempted.')
  process.exit(1)
}
const require = createRequire(path.resolve('functions/package.json'))
let admin
try {
  admin = require('firebase-admin')
} catch {
  console.error('firebase-admin is not installed; run npm --prefix functions ci')
  process.exit(1)
}
admin.initializeApp({ credential: admin.credential.applicationDefault(), projectId })
const db = admin.firestore()
const { mergeSeededIllustration } = await import(
  pathToFileURL(path.resolve('functions/src/prepIllustrationMerge.ts'))
)

const writes = [
  { label: 'Logical Reasoning subject metadata', ref: db.collection('prep_subjects').doc(SUBJECT_ID), data: subject },
  ...topics.map((topic) => ({
    label: `topic ${topic.id}`,
    ref: db.collection('prep_subjects').doc(SUBJECT_ID).collection('topics').doc(topic.id),
    data: topic,
  })),
]
const featuredIds = [...new Set(topics.flatMap((topic) => topic.featuredQuestionIds || []))]
const featuredDocs = featuredIds.length
  ? await db.getAll(...featuredIds.map((id) => db.collection('universalQuestions').doc(id)))
  : []
const missingFeatured = featuredDocs.filter((doc) => !doc.exists).map((doc) => doc.id)
if (missingFeatured.length) {
  console.error(`Missing featured question documents: ${missingFeatured.join(', ')}; nothing written.`)
  process.exit(1)
}
const diff = (before, after) => {
  const changed = []
  const added = []
  const preserved = []
  for (const key of Object.keys(after)) {
    if (!(key in before)) added.push(key)
    else if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) changed.push(key)
  }
  for (const key of Object.keys(before)) if (!(key in after)) preserved.push(key)
  return { changed, added, preserved }
}

console.log(`\n${apply ? 'APPLY' : 'DRY RUN'} — ${projectId} — ${writes.length} candidate document(s); unchanged documents will be skipped\n`)
const pendingWrites = []
for (const write of writes) {
  const live = await write.ref.get()
  const before = live.exists ? live.data() : null
  if (!before) {
    console.log(`${write.label}: MISSING in database (will be created)`)
    pendingWrites.push(write)
    continue
  }

  let nextData = write.data
  if (write.label.startsWith('topic ')) {
    nextData = {
      ...write.data,
      explanationMd: mergeSeededIllustration(before.explanationMd || '', write.data.explanationMd || ''),
    }
  }
  const { changed, added, preserved } = diff(before, nextData)
  if (!changed.length && !added.length) {
    console.log(`${write.label}: already up to date`)
    continue
  }
  console.log(`${write.label}:`)
  if (changed.length) console.log(`  changed : ${changed.join(', ')}`)
  if (added.length) console.log(`  added   : ${added.join(', ')}`)
  if (preserved.length) console.log(`  preserved (live-only fields): ${preserved.join(', ')}`)
  const changedKeys = [...changed, ...added]
  pendingWrites.push({ ...write, data: Object.fromEntries(changedKeys.map((key) => [key, nextData[key]])) })
}

if (!apply) {
  console.log('\nDry run complete — nothing was written. Review the report, then rerun with --apply.')
} else {
  if (pendingWrites.length) {
    const batch = db.batch()
    for (const write of pendingWrites) batch.set(write.ref, write.data, { merge: true })
    await batch.commit()
  }
  console.log(`\nPublished ${pendingWrites.length} changed Logical Reasoning document(s) (Phase 2); no-op documents were skipped.`)
}
process.exit(0)
