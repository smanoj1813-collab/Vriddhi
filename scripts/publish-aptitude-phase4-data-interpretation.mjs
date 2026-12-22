#!/usr/bin/env node
/** Scoped Phase 4 migration of Data Interpretation out of Quantitative Aptitude.
 *
 * Dry-run is the default. The --apply batch updates Quant and DI subject
 * metadata, creates/updates the existing DI topic and questions under the new
 * subject, and deletes only the old Quant topic document. Topic/question IDs
 * and question content remain stable. Seed-owned fields are refreshed; fields
 * present only in the old live topic are copied to the new topic before delete.
 */
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const QUANT_ID = 'apt-quantitative-aptitude'
const DI_ID = 'apt-data-interpretation'
const TOPIC_ID = 'qa-data-interpretation'
const argv = process.argv.slice(2)
const apply = argv.includes('--apply')
const imagesOnly = argv.includes('--images-only')
const projectIdx = argv.indexOf('--project')
const projectId = projectIdx >= 0 ? argv[projectIdx + 1] : 'vriddhi-academic'

const seed = await import(pathToFileURL(path.resolve('functions/src/data/aptitudeSeedData.ts')))
const quantSubject = seed.APTITUDE_SUBJECTS?.find((subject) => subject.id === QUANT_ID)
const diSubject = seed.APTITUDE_SUBJECTS?.find((subject) => subject.id === DI_ID)
const quantTopics = seed.SEEDED_APTITUDE_TOPICS?.[QUANT_ID] || []
const diTopics = seed.SEEDED_APTITUDE_TOPICS?.[DI_ID] || []
const topic = diTopics.find((item) => item.id === TOPIC_ID)
const questions = (seed.SEEDED_APTITUDE_QUESTIONS || []).filter((question) =>
  question.prepTags.topicIds.includes(TOPIC_ID),
)
if (!quantSubject || quantSubject.topicCount !== 41 || quantTopics.length !== 41 || quantTopics.some((item) => item.id === TOPIC_ID)) {
  console.error('Quantitative Aptitude migration source must contain exactly 41 topics and no DI topic; aborting.')
  process.exit(1)
}
if (!diSubject || diSubject.id !== DI_ID || diSubject.topicCount !== 1 || diTopics.length !== 1 || !topic || topic.subjectId !== DI_ID || topic.order !== 1) {
  console.error('Standalone Data Interpretation subject/topic is incomplete; aborting.')
  process.exit(1)
}
if (questions.length !== topic.featuredQuestionIds.length || questions.some((question) => question.prepTags.subjectId !== DI_ID)) {
  console.error('Data Interpretation questions do not match the topic featured-question IDs; aborting.')
  process.exit(1)
}

const renderer = readFileSync('src/modules/prep/prepPublicShared.tsx', 'utf8')
const registry = {}
for (const match of renderer.matchAll(/'([a-z0-9._-]+\.webp)':\s*(\w+)/gi)) registry[match[1]] = match[2]
const { prepImageLine, resolvePrepMedia } = await import(
  pathToFileURL(path.resolve('src/shared/utils/prepMedia.ts'))
)
let imageRefsOk = true
for (const line of (topic.explanationMd || '').split('\n')) {
  const match = line.trimEnd().match(prepImageLine)
  if (!match) continue
  const [, caption, source] = match
  const result = resolvePrepMedia(source, registry, caption)
  const ok = Boolean(result.url)
  if (!ok) imageRefsOk = false
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${TOPIC_ID}: [${caption}] (${source}) → ${result.status}`)
}
if (!imageRefsOk) {
  console.error('Unresolved Data Interpretation image reference(s); nothing written.')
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
if (imagesOnly) {
  const { mergeSeededIllustration } = await import(
    pathToFileURL(path.resolve('functions/src/prepIllustrationMerge.ts'))
  )
  const imageTopicRef = db.collection('prep_subjects').doc(DI_ID).collection('topics').doc(TOPIC_ID)
  const liveTopic = await imageTopicRef.get()
  if (!liveTopic.exists) {
    console.error(`DI topic ${TOPIC_ID} is missing; apply the standalone-subject migration before publishing its illustration.`)
    process.exit(1)
  }
  const currentExplanation = liveTopic.get('explanationMd') || ''
  let mergedExplanation
  try {
    mergedExplanation = mergeSeededIllustration(currentExplanation, topic.explanationMd || '')
  } catch (error) {
    console.error(`\nCannot safely merge the DI board into the live explanation: ${error instanceof Error ? error.message : String(error)}`)
    console.error('No write was attempted. Review and reconcile the live board copy manually.')
    process.exit(1)
  }
  if (currentExplanation === mergedExplanation) {
    console.log(`\n${apply ? 'APPLY' : 'DRY RUN'} — ${projectId} — DI illustration only\n${TOPIC_ID}: explanationMd already contains the current board`)
  } else {
    console.log(`\n${apply ? 'APPLY' : 'DRY RUN'} — ${projectId} — DI illustration only\n${TOPIC_ID}: board will be merged into explanationMd; existing prose is retained`)
    if (apply) {
      await imageTopicRef.update({ explanationMd: mergedExplanation })
      console.log('DI illustration published; only explanationMd was updated. Subject, question, topic IDs, and other topic fields were unchanged.')
    } else {
      console.log('Dry run complete — nothing was written. Review the report, then rerun with --images-only --apply.')
    }
  }
  process.exit(0)
}
const quantSubjectRef = db.collection('prep_subjects').doc(QUANT_ID)
const diSubjectRef = db.collection('prep_subjects').doc(DI_ID)
const legacyTopicRef = quantSubjectRef.collection('topics').doc(TOPIC_ID)
const diTopicRef = diSubjectRef.collection('topics').doc(TOPIC_ID)

// Capture any extra Studio-authored questions linked to this topic, not just
// the three seed questions, so the move cannot strand live practice content.
const linkedQuestionSnapshot = await db.collection('universalQuestions')
  .where('prepTags.topicIds', 'array-contains', TOPIC_ID)
  .get()
const sourceById = new Map(questions.map((question) => [question.id, question]))
const questionsToMove = new Map(questions.map((question) => [question.id, question]))
for (const document of linkedQuestionSnapshot.docs) {
  const liveQuestion = document.data()
  if (liveQuestion.prepTags?.subjectId !== QUANT_ID) continue
  const base = sourceById.get(document.id) || liveQuestion
  questionsToMove.set(document.id, {
    ...base,
    prepTags: { ...base.prepTags, subjectId: DI_ID },
  })
}
const migrationQuestions = [...questionsToMove.entries()].map(([id, question]) => ({
  label: `question ${id} (subject reassignment only)`,
  ref: db.collection('universalQuestions').doc(id),
  data: question,
}))
const writes = [
  { label: 'Quantitative Aptitude subject metadata', ref: quantSubjectRef, data: quantSubject },
  { label: 'Data Interpretation subject metadata', ref: diSubjectRef, data: diSubject },
  { label: `Data Interpretation topic ${TOPIC_ID}`, ref: diTopicRef, data: topic },
  ...migrationQuestions,
]
if (writes.length + 1 > 500) {
  console.error(`Migration would exceed the Firestore batch limit (${writes.length + 1} operations); aborting.`)
  process.exit(1)
}
const legacyTopic = await legacyTopicRef.get()
const oldTopicData = legacyTopic.exists ? legacyTopic.data() : null
const topicSeedKeys = new Set(Object.keys(topic))
const preservedLegacyFields = Object.keys(oldTopicData || {}).filter((key) => !topicSeedKeys.has(key))
const migratedTopic = { ...topic }
for (const [key, value] of Object.entries(oldTopicData || {})) {
  if (!topicSeedKeys.has(key)) migratedTopic[key] = value
}
writes[2].data = migratedTopic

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
console.log(`${apply ? 'APPLY' : 'DRY RUN'} — ${projectId} — ${writes.length} merge write(s) plus one scoped legacy-topic delete\n`)
for (const write of writes) {
  const live = await write.ref.get()
  const before = live.exists ? live.data() : null
  if (!before) {
    console.log(`${write.label}: MISSING in database (will be created)`)
    continue
  }
  const { changed, added, preserved } = diff(before, write.data)
  if (!changed.length && !added.length) {
    console.log(`${write.label}: already up to date`)
    continue
  }
  console.log(`${write.label}:`)
  if (changed.length) console.log(`  changed : ${changed.join(', ')}`)
  if (added.length) console.log(`  added   : ${added.join(', ')}`)
  if (preserved.length) console.log(`  preserved (target live-only fields): ${preserved.join(', ')}`)
}
console.log(`\nLegacy Quant topic ${TOPIC_ID}: ${legacyTopic.exists ? 'exists; will be deleted after its content is copied to the DI topic' : 'not present'}`)
console.log(`Legacy topic live-only fields copied to DI topic: ${preservedLegacyFields.length ? preservedLegacyFields.join(', ') : 'none'}`)
console.log(`Linked Quant questions moved: ${migrationQuestions.length} (${migrationQuestions.map((write) => write.ref.id).join(', ')})`)
console.log(`Stable topic ID: ${TOPIC_ID}; question IDs/content are retained`)

if (!apply) {
  console.log('\nDry run complete — nothing was written. Review the report, then rerun with --apply.')
} else {
  const batch = db.batch()
  for (const write of writes) batch.set(write.ref, write.data, { merge: true })
  if (legacyTopic.exists) batch.delete(legacyTopicRef)
  await batch.commit()
  console.log(`\nPhase 4 migration complete: ${writes.length} document(s) merged; ${legacyTopic.exists ? `old Quant topic ${TOPIC_ID} removed` : 'no legacy Quant topic needed removal'}.`)
}
process.exit(0)
