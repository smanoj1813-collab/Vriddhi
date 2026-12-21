#!/usr/bin/env node
/** Scoped publication of Aptitude Phase 1D (Quant topics 37–41 of the master
 * syllabus): Geometry and Mensuration 2D are split from their legacy bundles,
 * with new Mensuration 3D, Coordinate Geometry, and Trigonometry topics.
 *
 * WHAT THIS DOES
 * Writes ONLY these Firestore documents, from the in-repo seed source of truth:
 *   - prep_subjects/apt-quantitative-aptitude                     (existing subject)
 *   - prep_subjects/apt-quantitative-aptitude/topics/<the 5 Phase 1D topics plus the reordered DI tail>
 *     reworked: Geometry and Mensuration 2D receive split-topic explanations; DI moves to order 42
 *     new     : Mensuration 3D, Coordinate Geometry, and Trigonometry
 *   - universalQuestions/<24 new Phase 1D MCQs plus 3 legacy questions retagged to their split topics>
 *
 * Nothing else is touched: other subjects, other programmes, existing questions
 * and every Studio-managed field absent from the seed (e.g. `visualLearning`)
 * are preserved. This is deliberately NOT a bundle re-seed.
 *
 * SAFETY MODEL
 *   - Dry run by default: prints a field-level change report and writes nothing.
 *   - --apply performs the writes with { merge: true }.
 *   - Every explanationMd image reference is checked against the bundled
 *     illustration registry before anything is written; a broken reference
 *     aborts the run.
 *
 * AUTH
 *   $env:GOOGLE_APPLICATION_CREDENTIALS="C:\path\to\vriddhi-serviceAccount.json"
 *
 * USAGE (from the repository root)
 *   node --import tsx scripts/publish-aptitude-phase1d.mjs             # dry run
 *   node --import tsx scripts/publish-aptitude-phase1d.mjs --apply     # write
 */

import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SUBJECT_ID = 'apt-quantitative-aptitude'
const TOPIC_IDS = [
  'qa-geometry-trigonometry',
  'qa-mensuration',
  'qa-mensuration-3d',
  'qa-coordinate-geometry',
  'qa-trigonometry',
  'qa-data-interpretation',
]

const argv = process.argv.slice(2)
const apply = argv.includes('--apply')
const projectIdx = argv.indexOf('--project')
const projectId = projectIdx >= 0 ? argv[projectIdx + 1] : 'vriddhi-academic'

// ── Seed source of truth (TypeScript, imported under `node --import tsx`) ────
const seed = await import(pathToFileURL(path.resolve('functions/src/data/aptitudeSeedData.ts')))
const topicsBySubject = seed.SEEDED_APTITUDE_TOPICS
if (!topicsBySubject) {
  console.error('Unexpected aptitudeSeedData exports; aborting.')
  process.exit(1)
}
const qSeed = await import(
  pathToFileURL(path.resolve('functions/src/data/aptitudeQuantPhase1DQuestions.ts'))
)
const questions = qSeed.QUANT_PHASE1D_QUESTIONS
if (!Array.isArray(questions)) {
  console.error('Unexpected aptitudeQuantPhase1DQuestions exports; aborting.')
  process.exit(1)
}
// Retag the three legacy geometry/mensuration questions for their split topics
// without changing IDs or question content. They need scoped writes too; changing
// only the local seed would leave production pointing them at the old bundle.
const migratedQuestionIds = new Set([
  'q-qa-geo-01',
  'q-qa-men-02',
  'q-qa-mensuration-apply',
])
const migratedQuestions = (seed.SEEDED_APTITUDE_QUESTIONS || []).filter((q) => migratedQuestionIds.has(q.id))
if (migratedQuestions.length !== migratedQuestionIds.size) {
  console.error('A legacy geometry/mensuration question is missing from the seed; aborting.')
  process.exit(1)
}
const questionsToWrite = [...questions, ...migratedQuestions]
if (new Set(questionsToWrite.map((q) => q.id)).size !== questionsToWrite.length) {
  console.error('Duplicate Phase 1D question IDs; aborting.')
  process.exit(1)
}
const sharedTopics = topicsBySubject[SUBJECT_ID] || []
const topics = TOPIC_IDS.map((id) => {
  const topic = sharedTopics.find((t) => t.id === id)
  if (!topic) {
    console.error(`Seed topic ${id} not found; aborting.`)
    process.exit(1)
  }
  return topic
})

// ── Every image reference must resolve through the bundled registry ─────────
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
  console.error('\nUnresolved image reference(s) — fix the registry or the seed before publishing. Nothing written.')
  process.exit(1)
}

// ── Firebase Admin, resolved from the functions workspace ───────────────────
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('\nGOOGLE_APPLICATION_CREDENTIALS is not set.')
  console.error('Point it at your service-account JSON (see restore-superadmin docs), then rerun.')
  process.exit(1)
}
const require = createRequire(path.resolve('functions/package.json'))
let admin
try {
  admin = require('firebase-admin')
} catch {
  console.error('firebase-admin not installed — run: npm --prefix functions install')
  process.exit(1)
}
admin.initializeApp({ credential: admin.credential.applicationDefault(), projectId })
const db = admin.firestore()

// ── Stage the exact writes ──────────────────────────────────────────────────
const quantSubject = (seed.APTITUDE_SUBJECTS || []).find((subject) => subject.id === SUBJECT_ID)
if (!quantSubject || quantSubject.topicCount !== 42) {
  console.error('Quant subject metadata is missing or topicCount is not 42; aborting.')
  process.exit(1)
}
const writes = [
  { label: 'Quant subject metadata', ref: db.collection('prep_subjects').doc(SUBJECT_ID), data: quantSubject },
  ...topics.map((topic) => ({
    label: `topic ${topic.id}`,
    ref: db.collection('prep_subjects').doc(SUBJECT_ID).collection('topics').doc(topic.id),
    data: topic,
  })),
  ...questionsToWrite.map((q) => ({
    label: `question ${q.id}`,
    ref: db.collection('universalQuestions').doc(q.id),
    data: q,
  })),
]

// ── Dry-run report: field-level diff against the live documents ─────────────
const diff = (before, after) => {
  const changed = []
  const added = []
  const preserved = []
  for (const key of Object.keys(after)) {
    if (!(key in before)) added.push(key)
    else if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) changed.push(key)
  }
  for (const key of Object.keys(before)) {
    if (!(key in after)) preserved.push(key)
  }
  return { changed, added, preserved }
}

console.log(`\n${apply ? 'APPLY' : 'DRY RUN'} — ${projectId} — ${writes.length} document(s) in scope\n`)
let changedCount = 0
for (const w of writes) {
  const live = await w.ref.get()
  const before = live.exists ? live.data() : null
  if (!before) {
    console.log(`${w.label}: MISSING in database (will be created)`)
    changedCount++
    continue
  }
  const { changed, added, preserved } = diff(before, w.data)
  if (!changed.length && !added.length) {
    console.log(`${w.label}: already up to date`)
  } else {
    changedCount++
    console.log(`${w.label}:`)
    if (changed.length) console.log(`  changed : ${changed.join(', ')}`)
    if (added.length) console.log(`  added   : ${added.join(', ')}`)
    if (preserved.length) console.log(`  preserved (live-only fields): ${preserved.join(', ')}`)
    if (w.data.subtopicDetails) {
      console.log(`  briefs  : ${w.data.subtopicDetails.length} subtopic briefs, order ${w.data.order}`)
    }
  }
}

// Referential sanity for featured questions (written above in the same run).
const questionIds = [...new Set(topics.flatMap((t) => t.featuredQuestionIds || []))]
const writtenIds = new Set(questionsToWrite.map((q) => q.id))
const questionDocs = questionIds.length
  ? await db.getAll(...questionIds.map((id) => db.collection('universalQuestions').doc(id)))
  : []
const missingQuestions = questionDocs
  .filter((d) => !d.exists && !writtenIds.has(d.id))
  .map((d) => d.id)
console.log(
  `\nfeatured questions referenced: ${questionIds.length}; missing in database: ${missingQuestions.length ? missingQuestions.join(', ') : 'none'}`,
)

if (!apply) {
  console.log('\nDry run complete — nothing was written. Review the report above, then run with --apply.')
} else {
  const batch = db.batch()
  for (const w of writes) batch.set(w.ref, w.data, { merge: true })
  await batch.commit()
  console.log(`\nPublished ${writes.length} document(s): ${topics.length} Quant topics + ${questions.length} new practice MCQs + ${migratedQuestions.length} retagged legacy geometry/mensuration questions (Phase 1D).`)
  console.log('Verify at https://vriddhi-academic.web.app/prep/subject/apt-quantitative-aptitude')
}
process.exit(0)
