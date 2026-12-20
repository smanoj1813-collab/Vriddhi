#!/usr/bin/env node
/** Scoped publication of Aptitude Phase 1A (Quant topics 1–15 + Logarithms).
 *
 * WHAT THIS DOES
 * Writes ONLY these Firestore documents, from the in-repo seed source of truth:
 *   - prep_subjects/apt-quantitative-aptitude                     (existing subject)
 *   - prep_subjects/apt-quantitative-aptitude/topics/<each of the 16 topic ids>
 *     reworked: qa-number-system, qa-hcf-lcm, qa-simplification,
 *               qa-surds-indices-logs, qa-percentages, qa-profit-loss-discount,
 *               qa-ratio-proportion-partnership, qa-averages, qa-ages
 *     new     : qa-divisibility-rules, qa-approximation, qa-fractions-decimals,
 *               qa-roots, qa-partnership, qa-discount, qa-logarithms
 *   - universalQuestions/<each of the 69 Phase 1A practice MCQs>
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
 *   node --import tsx scripts/publish-aptitude-phase1a.mjs             # dry run
 *   node --import tsx scripts/publish-aptitude-phase1a.mjs --apply     # write
 */

import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const SUBJECT_ID = 'apt-quantitative-aptitude'
const TOPIC_IDS = [
  'qa-number-system',
  'qa-hcf-lcm',
  'qa-divisibility-rules',
  'qa-simplification',
  'qa-approximation',
  'qa-surds-indices-logs',
  'qa-fractions-decimals',
  'qa-roots',
  'qa-percentages',
  'qa-ratio-proportion-partnership',
  'qa-partnership',
  'qa-averages',
  'qa-ages',
  'qa-profit-loss-discount',
  'qa-discount',
  'qa-logarithms',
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
  pathToFileURL(path.resolve('functions/src/data/aptitudeQuantPhase1AQuestions.ts'))
)
const questions = qSeed.QUANT_PHASE1A_QUESTIONS
if (!Array.isArray(questions)) {
  console.error('Unexpected aptitudeQuantPhase1AQuestions exports; aborting.')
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
const writes = [
  ...topics.map((topic) => ({
    label: `topic ${topic.id}`,
    ref: db.collection('prep_subjects').doc(SUBJECT_ID).collection('topics').doc(topic.id),
    data: topic,
  })),
  ...questions.map((q) => ({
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
const writtenIds = new Set(questions.map((q) => q.id))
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
  console.log(`\nPublished ${writes.length} document(s): ${topics.length} Quant topics + ${questions.length} practice MCQs (Phase 1A).`)
  console.log('Verify at https://vriddhi-academic.web.app/prep/subject/apt-quantitative-aptitude')
}
process.exit(0)
