import { workshops } from '../src/data/appliedStudies.ts'
import { mysoreLead, reviewErrors, reviewedCurricula, type CurriculumReview } from '../src/prepCurriculum.ts'
// functions/test/prepCatalog.test.ts
//
// Data-integrity tests for regional legacy catalogues and the new universal
// student-first Prep supplement.
//
// These run the real `validatePrepCatalog()` from src/prepShared.ts against the
// exported seed data, so a referential break (orphan topic, missing featured
// question, unknown subject tag, short explanation, …) fails before release.
//
// Covered programs: M.Com, B.Sc and BA are held to the full completeness
// contract (5 modules per subject, 3 questions per module, zero integrity
// errors). The pre-existing BBA seed file is a partial catalogue — 20 subjects
// with 1-3 topics each and no `degreeLevel` — so it is asserted against the
// weaker structural contract it actually satisfies, and is documented as such.

import { forProgram, programCatalogue, validPlacements } from '../src/prepPlacement.ts'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import {
  validatePrepCatalog,
  PREP_PROGRAM_CATALOG,
  PREP_PROGRAM_CODES,
  PREP_SEED_CODES,
  getPrepProgramsForLevel,
  resolveSeedPrograms,
  chunkArray,
  type PrepCatalogBundle,
  type PrepSubject,
  type PrepTopic,
  type UniversalQuestion,
} from '../src/prepShared.ts'

import { BBA_SUBJECTS, SEEDED_BBA_TOPICS, SEEDED_UNIVERSAL_QUESTIONS } from '../src/data/bbaSeedData.ts'
import { MCOM_SUBJECTS, SEEDED_MCOM_TOPICS, SEEDED_MCOM_QUESTIONS } from '../src/data/mcomSeedData.ts'
import { BSC_SUBJECTS, SEEDED_BSC_TOPICS, SEEDED_BSC_QUESTIONS } from '../src/data/bscSeedData.ts'
import { BA_SUBJECTS, SEEDED_BA_TOPICS, SEEDED_BA_QUESTIONS } from '../src/data/baSeedData.ts'
import { MBA_SUBJECTS, SEEDED_MBA_TOPICS, SEEDED_MBA_QUESTIONS } from '../src/data/mbaSeedData.ts'
import { BCA_SUBJECTS, SEEDED_BCA_TOPICS, SEEDED_BCA_QUESTIONS } from '../src/data/bcaSeedData.ts'
import { BCOM_SUBJECTS, SEEDED_BCOM_TOPICS, SEEDED_BCOM_QUESTIONS } from '../src/data/bcomSeedData.ts'
import { APTITUDE_SUBJECTS, SEEDED_APTITUDE_TOPICS, SEEDED_APTITUDE_QUESTIONS } from '../src/data/aptitudeSeedData.ts'
import { VERBAL_SUBJECT, VERBAL_TOPICS } from '../src/data/aptitudeVerbalSeedData.ts'
import {
  DATA_INTERPRETATION_SUBJECT,
  DATA_INTERPRETATION_TOPIC,
  DATA_INTERPRETATION_TOPICS,
  DATA_INTERPRETATION_QUESTIONS,
} from '../src/data/aptitudeDataInterpretationSeedData.ts'
import {
  UNIVERSAL_ACADEMIC_BUNDLE,
  universalAcademicSupplementFor,
} from '../src/data/universalAcademicSupplement.ts'

const quantPhase1dBoards = JSON.parse(readFileSync(new URL('../../scripts/visual-boards/quant-1d.json', import.meta.url), 'utf8')) as Array<{
  topicId: string; cards: [string, string, string][]; example: [string, string, string, string]
}>
const phase2LrBoards = JSON.parse(readFileSync(new URL('../../scripts/visual-boards/phase2-lr.json', import.meta.url), 'utf8')) as Array<{
  topicId: string; title: string; layout: string; nodes: [string, string, string, string][]; example: [string, string, string, string]
}>
const phase3VerbalBoards = JSON.parse(readFileSync(new URL('../../scripts/visual-boards/phase3-verbal.json', import.meta.url), 'utf8')) as Array<{
  topicId: string; title: string; layout: string; nodes: [string, string, string, string][]; example: [string, string, string, string]
}>
const phase4DiBoards = JSON.parse(readFileSync(new URL('../../scripts/visual-boards/phase4-di.json', import.meta.url), 'utf8')) as Array<{
  topicId: string; title: string; layout: string; nodes: [string, string, string, string][]; example: [string, string, string, string]
}>

interface ProgramFixture {
  programCode: string
  degreeLevel: 'undergraduate' | 'postgraduate'
  expectedSubjects: number
  expectedQuestions: number
  subjects: PrepSubject[]
  topics: Record<string, PrepTopic[]>
  questions: UniversalQuestion[]
}

/** Programs authored to the full 5-module completeness contract. */
const COMPLETE_FIXTURES: ProgramFixture[] = [
  {
    programCode: 'mcom',
    degreeLevel: 'postgraduate',
    expectedSubjects: 8,
    expectedQuestions: 120,
    subjects: MCOM_SUBJECTS,
    topics: SEEDED_MCOM_TOPICS,
    questions: SEEDED_MCOM_QUESTIONS,
  },
  {
    programCode: 'bsc',
    degreeLevel: 'undergraduate',
    expectedSubjects: 12,
    expectedQuestions: 180,
    subjects: BSC_SUBJECTS,
    topics: SEEDED_BSC_TOPICS,
    questions: SEEDED_BSC_QUESTIONS,
  },
  {
    programCode: 'ba',
    degreeLevel: 'undergraduate',
    expectedSubjects: 12,
    expectedQuestions: 180,
    subjects: BA_SUBJECTS,
    topics: SEEDED_BA_TOPICS,
    questions: SEEDED_BA_QUESTIONS,
  },
]

/**
 * The original BBA seed file predates the completeness contract. It is checked
 * for referential soundness only, and its partial shape is pinned here so that
 * an accidental regression is still caught.
 */
const LEGACY_BBA: ProgramFixture = {
  programCode: 'bba',
  degreeLevel: 'undergraduate',
  expectedSubjects: 20,
  expectedQuestions: SEEDED_UNIVERSAL_QUESTIONS.length,
  subjects: BBA_SUBJECTS,
  topics: SEEDED_BBA_TOPICS,
  questions: SEEDED_UNIVERSAL_QUESTIONS,
}

function flattenTopics(topics: Record<string, PrepTopic[]>): PrepTopic[] {
  return Object.values(topics).flat()
}

function bundleFor(f: ProgramFixture): PrepCatalogBundle {
  return {
    programCode: f.programCode,
    subjects: f.subjects,
    topics: f.topics,
    questions: f.questions,
  }
}

describe('validatePrepCatalog over the new Karnataka catalogues', () => {
  for (const fixture of COMPLETE_FIXTURES) {
    it(`${fixture.programCode}: reports zero integrity errors`, () => {
      const report = validatePrepCatalog(bundleFor(fixture))
      const messages = report.issues
        .filter((i) => i.level === 'error')
        .map((i) => `${i.code}: ${i.message}`)
      assert.deepEqual(messages, [], `${fixture.programCode} integrity errors:\n${messages.join('\n')}`)
      assert.equal(report.valid, true)
      assert.equal(report.errorCount, 0)
    })
  }
})

describe('module counts', () => {
  for (const fixture of COMPLETE_FIXTURES) {
    it(`${fixture.programCode}: has the expected subject count`, () => {
      assert.equal(fixture.subjects.length, fixture.expectedSubjects)
    })

    it(`${fixture.programCode}: every subject has exactly five modules`, () => {
      for (const subject of fixture.subjects) {
        const topics = fixture.topics[subject.id] ?? []
        assert.equal(topics.length, 5, `${subject.id} has ${topics.length} topics, expected 5`)
      }
    })

    it(`${fixture.programCode}: module numbers run 1..5 in order within each subject`, () => {
      for (const subject of fixture.subjects) {
        const topics = fixture.topics[subject.id] ?? []
        assert.deepEqual(
          topics.map((t) => t.moduleNumber),
          [1, 2, 3, 4, 5],
          `${subject.id} module numbers out of order`
        )
        assert.deepEqual(
          topics.map((t) => t.order),
          [1, 2, 3, 4, 5],
          `${subject.id} topic order out of sequence`
        )
      }
    })

    it(`${fixture.programCode}: total topic count is five per subject`, () => {
      const report = validatePrepCatalog(bundleFor(fixture))
      assert.equal(report.topicCount, fixture.subjects.length * 5)
      assert.equal(report.subjectCount, fixture.expectedSubjects)
    })
  }
})

describe('question mapping', () => {
  for (const fixture of COMPLETE_FIXTURES) {
    const topics = flattenTopics(fixture.topics)
    const questionIds = new Set(fixture.questions.map((q) => q.id))
    const topicIds = new Set(topics.map((t) => t.id))
    const subjectIds = new Set(fixture.subjects.map((s) => s.id))

    it(`${fixture.programCode}: question ids are unique`, () => {
      assert.equal(questionIds.size, fixture.questions.length)
    })

    it(`${fixture.programCode}: has the expected questions per module`, () => {
      assert.equal(fixture.questions.length, topics.length * 3)
      assert.equal(fixture.questions.length, fixture.expectedQuestions)
    })

    it(`${fixture.programCode}: every featured question id resolves to a real question`, () => {
      for (const topic of topics) {
        assert.equal(topic.featuredQuestionIds.length, 3, `${topic.id} incorrect practice count`)
        for (const qid of topic.featuredQuestionIds) {
          assert.ok(questionIds.has(qid), `${topic.id} features unknown question "${qid}"`)
        }
      }
    })

    it(`${fixture.programCode}: every question tags a known subject and topic`, () => {
      for (const q of fixture.questions) {
        assert.ok(subjectIds.has(q.prepTags.subjectId), `${q.id} tags unknown subject "${q.prepTags.subjectId}"`)
        for (const tid of q.prepTags.topicIds) {
          assert.ok(topicIds.has(tid), `${q.id} tags unknown topic "${tid}"`)
        }
      }
    })

    it(`${fixture.programCode}: every question is reachable from the topic that features it`, () => {
      const featured = new Set<string>()
      for (const topic of topics) {
        for (const qid of topic.featuredQuestionIds) featured.add(qid)
      }
      for (const q of fixture.questions) {
        assert.ok(featured.has(q.id), `${q.id} is not featured by any topic`)
      }
      assert.equal(featured.size, fixture.questions.length)
    })

    it(`${fixture.programCode}: questions are approved and carry at least two options`, () => {
      for (const q of fixture.questions) {
        assert.equal(q.status, 'approved', `${q.id} is not approved`)
        assert.ok(q.options.length >= 2, `${q.id} has fewer than two options`)
        assert.ok(
          q.correctIndex >= 0 && q.correctIndex < q.options.length,
          `${q.id} has an out-of-range correctIndex`
        )
      }
    })
  }
})

describe('subject metadata', () => {
  for (const fixture of COMPLETE_FIXTURES) {
    it(`${fixture.programCode}: every subject declares the matching degree level`, () => {
      for (const subject of fixture.subjects) {
        assert.equal(subject.degreeLevel, fixture.degreeLevel, `${subject.id} has the wrong degreeLevel`)
      }
    })

    it(`${fixture.programCode}: every subject lists its own program code`, () => {
      for (const subject of fixture.subjects) {
        assert.ok(
          subject.programs.includes(fixture.programCode),
          `${subject.id} does not list program "${fixture.programCode}"`
        )
      }
    })
  }

  it('new Karnataka programs exist in PREP_PROGRAM_CATALOG with the right level', () => {
    const byCode = new Map(PREP_PROGRAM_CATALOG.map((p) => [p.code, p]))
    for (const code of ['ba', 'bsc', 'mcom']) {
      assert.ok(byCode.has(code), `PREP_PROGRAM_CATALOG is missing "${code}"`)
    }
    assert.equal(byCode.get('mcom')!.degreeLevel, 'postgraduate')
    assert.equal(byCode.get('bsc')!.degreeLevel, 'undergraduate')
    assert.equal(byCode.get('ba')!.degreeLevel, 'undergraduate')
  })

  it('getPrepProgramsForLevel splits the catalog by degree level', () => {
    const ug = getPrepProgramsForLevel('undergraduate').map((p) => p.code)
    const pg = getPrepProgramsForLevel('postgraduate').map((p) => p.code)
    const all = getPrepProgramsForLevel('all').map((p) => p.code)

    assert.ok(ug.includes('ba') && ug.includes('bsc') && ug.includes('bba'))
    assert.ok(pg.includes('mcom') && pg.includes('mba'))
    assert.ok(!ug.includes('mcom') && !pg.includes('ba'))
    assert.equal(all.length, PREP_PROGRAM_CATALOG.length)
    assert.equal(all.length, ug.length + pg.length)
  })
})

describe('legacy BBA catalogue (partial, pre-dates the completeness contract)', () => {
  const topics = flattenTopics(LEGACY_BBA.topics)
  const questionIds = new Set(LEGACY_BBA.questions.map((q) => q.id))
  const topicIds = new Set(topics.map((t) => t.id))
  const subjectIds = new Set(LEGACY_BBA.subjects.map((s) => s.id))

  it('pins the known partial shape so silent drift is caught', () => {
    assert.equal(LEGACY_BBA.subjects.length, 20)
    assert.equal(topics.length, 100)
    assert.equal(LEGACY_BBA.questions.length, 200)
  })

  it('has unique subject, topic and question ids', () => {
    assert.equal(subjectIds.size, LEGACY_BBA.subjects.length)
    assert.equal(topicIds.size, topics.length)
    assert.equal(questionIds.size, LEGACY_BBA.questions.length)
  })

  it('keeps every topic under its declared subject bucket', () => {
    for (const [subjectId, list] of Object.entries(LEGACY_BBA.topics)) {
      assert.ok(subjectIds.has(subjectId), `unknown subject bucket "${subjectId}"`)
      for (const topic of list) {
        assert.equal(topic.subjectId, subjectId, `${topic.id} is filed under the wrong subject`)
      }
    }
  })

  it('tags every question with a known subject and topic', () => {
    for (const q of LEGACY_BBA.questions) {
      assert.ok(subjectIds.has(q.prepTags.subjectId), `${q.id} tags unknown subject`)
      for (const tid of q.prepTags.topicIds) {
        assert.ok(topicIds.has(tid), `${q.id} tags unknown topic "${tid}"`)
      }
    }
  })

  it('keeps questions well-formed', () => {
    for (const q of LEGACY_BBA.questions) {
      assert.ok(q.questionText.trim().length > 0, `${q.id} has no text`)
      assert.ok(q.options.length >= 2, `${q.id} has fewer than two options`)
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `${q.id} correctIndex out of range`)
    }
  })
})

describe('derived B.Com catalogue (bcom-tagged slice of the UG bundles)', () => {
  const topics = flattenTopics(SEEDED_BCOM_TOPICS)
  const questionIds = new Set(SEEDED_BCOM_QUESTIONS.map((q) => q.id))
  const topicIds = new Set(topics.map((t) => t.id))
  const subjectIds = new Set(BCOM_SUBJECTS.map((s) => s.id))

  it('actually derives content (not an empty placeholder)', () => {
    assert.ok(BCOM_SUBJECTS.length >= 10, `expected a real B.Com catalogue, got ${BCOM_SUBJECTS.length} subjects`)
    assert.ok(topics.length >= 20, `expected topics, got ${topics.length}`)
    assert.ok(SEEDED_BCOM_QUESTIONS.length >= 20, `expected questions, got ${SEEDED_BCOM_QUESTIONS.length}`)
  })

  it('every subject is bcom-tagged, from a real source bundle, and uniquely ordered', () => {
    const seenOrders = new Set<number>()
    for (const subject of BCOM_SUBJECTS) {
      assert.ok(subject.programs.includes('bcom'), `${subject.id} is not tagged for bcom`)
      assert.ok(
        BBA_SUBJECTS.some((s) => s.id === subject.id)
          || BA_SUBJECTS.some((s) => s.id === subject.id)
          || BSC_SUBJECTS.some((s) => s.id === subject.id),
        `${subject.id} is not part of any source bundle`
      )
      assert.ok(!seenOrders.has(subject.order), `duplicate order ${subject.order}`)
      seenOrders.add(subject.order)
    }
    // 1..N with no gaps
    assert.deepEqual([...seenOrders].sort((a, b) => a - b), BCOM_SUBJECTS.map((_, i) => i + 1))
  })

  it('writes byte-identical subject documents to the source bundle (no seed-order conflict)', () => {
    for (const subject of BCOM_SUBJECTS) {
      const source =
        BBA_SUBJECTS.find((s) => s.id === subject.id)
        ?? BA_SUBJECTS.find((s) => s.id === subject.id)
        ?? BSC_SUBJECTS.find((s) => s.id === subject.id)
      assert.ok(source, `${subject.id} missing from sources`)
      // `order` is the ONE field the derivation may renumber; everything the
      // seeder writes besides it must match the source bundle exactly.
      const { order: _derivedOrder, ...derivedRest } = subject
      const { order: _sourceOrder, ...sourceRest } = source
      assert.deepEqual(derivedRest, sourceRest, `${subject.id} diverges from its source subject document`)
    }
  })

  it('has unique subject, topic and question ids', () => {
    assert.equal(subjectIds.size, BCOM_SUBJECTS.length)
    assert.equal(topicIds.size, topics.length)
    assert.equal(questionIds.size, SEEDED_BCOM_QUESTIONS.length)
  })

  it('files every topic bucket under a derived subject', () => {
    for (const [subjectId, list] of Object.entries(SEEDED_BCOM_TOPICS)) {
      assert.ok(subjectIds.has(subjectId), `unknown subject bucket "${subjectId}"`)
      for (const topic of list) {
        assert.equal(topic.subjectId, subjectId, `${topic.id} is filed under the wrong subject`)
      }
    }
  })

  it('tags every question with a derived subject and a real topic', () => {
    for (const q of SEEDED_BCOM_QUESTIONS) {
      assert.ok(subjectIds.has(q.prepTags.subjectId), `${q.id} tags unknown subject`)
      for (const tid of q.prepTags.topicIds) {
        assert.ok(topicIds.has(tid), `${q.id} tags unknown topic "${tid}"`)
      }
    }
  })

  it('introduces no integrity errors beyond the sources\' documented quirks', () => {
    const report = validatePrepCatalog({
      programCode: 'bcom',
      subjects: BCOM_SUBJECTS,
      topics: SEEDED_BCOM_TOPICS,
      questions: SEEDED_BCOM_QUESTIONS,
    })
    const errors = report.issues.filter((i) => i.level === 'error')

    // Referential breaks are never acceptable in a derived bundle: every
    // error that could point at a missing/orphaned subject, topic or
    // question is one the derivation would have caused.
    const referentialCodes = new Set([
      'ORPHAN_TOPIC_BUCKET',
      'TOPIC_SUBJECT_MISMATCH',
      'SUBJECT_NO_TOPICS',
      'QUESTION_UNKNOWN_SUBJECT',
      'QUESTION_UNKNOWN_TOPIC',
      'DUPLICATE_SUBJECT_ID',
      'DUPLICATE_TOPIC_ID',
      'DUPLICATE_QUESTION_ID',
    ])
    const referential = errors.filter((i) => referentialCodes.has(i.code))
    assert.deepEqual(
      referential.map((i) => `${i.code}: ${i.message}`),
      [],
      'derived B.Com bundle must not contain referential integrity errors',
    )

    // The only tolerable residue is the legacy BBA bundle's documented
    // partial-catalog shape (topicCount 5 vs 1-3 authored topics, one
    // dangling featured id) — and even that must be present verbatim in a
    // source bundle, i.e. inherited, not invented.
    for (const issue of errors) {
      assert.ok(
        issue.code === 'TOPIC_COUNT_MISMATCH' || issue.code === 'FEATURED_QUESTION_MISSING',
        `unexpected error code in derived bundle: ${issue.code}`,
      )
      const inSource = [LEGACY_BBA, ...COMPLETE_FIXTURES].some((fixture) =>
        validatePrepCatalog(bundleFor(fixture)).issues.some(
          (s) => s.code === issue.code && s.message === issue.message,
        ),
      )
      assert.ok(inSource, `error not inherited from a source bundle: ${issue.message}`)
    }
  })
})


describe('shared placement catalogue', () => {
  const bundle: PrepCatalogBundle = {
    programCode: 'aptitude',
    subjects: APTITUDE_SUBJECTS,
    topics: SEEDED_APTITUDE_TOPICS,
    questions: SEEDED_APTITUDE_QUESTIONS,
  }
  const topics = flattenTopics(SEEDED_APTITUDE_TOPICS)
  const workshops = new Set(['apt-soft-skills', 'apt-interview-prep'])

  it('reports zero integrity errors', () => {
    const report = validatePrepCatalog(bundle)
    const messages = report.issues
      .filter((i) => i.level === 'error')
      .map((i) => `${i.code}: ${i.message}`)
    assert.deepEqual(messages, [], `aptitude integrity errors:\n${messages.join('\n')}`)
    assert.equal(report.valid, true)
  })

  it('ships six placement subjects on the aptitude track for every program', () => {
    assert.deepEqual(
      APTITUDE_SUBJECTS.map((s) => s.id),
      ['apt-quantitative-aptitude', 'apt-logical-reasoning', 'apt-verbal-ability', 'apt-soft-skills', 'apt-interview-prep', 'apt-data-interpretation'],
    )
    for (const subject of APTITUDE_SUBJECTS) {
      assert.equal(subject.track, 'aptitude', `${subject.id} is not on the aptitude track`)
      assert.equal(subject.stream === 'aptitude' || subject.stream === 'communication', true)
      assert.deepEqual([...subject.programs].sort(), [...PREP_PROGRAM_CODES].sort(), `${subject.id} must list every program`)
      assert.equal(subject.topicCount, (SEEDED_APTITUDE_TOPICS[subject.id] ?? []).length)
    }
  })

  it('every topic is grouped into a named module and ordered sequentially per subject', () => {
    for (const subject of APTITUDE_SUBJECTS) {
      const list = SEEDED_APTITUDE_TOPICS[subject.id] ?? []
      const minimumTopics = subject.id === 'apt-data-interpretation' ? 1 : 12
      assert.ok(list.length >= minimumTopics, `${subject.id} has only ${list.length} topics`)
      assert.deepEqual(list.map((t) => t.order), list.map((_, i) => i + 1), `${subject.id} order out of sequence`)
      for (const t of list) {
        assert.ok(t.moduleNumber >= 1, `${t.id} missing moduleNumber`)
        assert.ok(t.moduleName && t.moduleName.length > 5, `${t.id} missing moduleName`)
        // Module numbers must never decrease as order increases.
      }
      for (let i = 1; i < list.length; i++) {
        assert.ok(list[i].moduleNumber >= list[i - 1].moduleNumber, `${list[i].id} module number regresses`)
      }
    }
  })

  it('every topic has sub-topics with briefs, and the legacy title list mirrors them', () => {
    for (const t of topics) {
      const details = t.subtopicDetails ?? []
      assert.ok(details.length >= 4, `${t.id} has only ${details.length} sub-topics`)
      assert.deepEqual(t.subtopics, details.map((d) => d.title), `${t.id} subtopics/subtopicDetails drift`)
      const ids = new Set<string>()
      for (const d of details) {
        assert.ok(d.id && !ids.has(d.id), `${t.id} duplicate sub-topic id ${d.id}`)
        ids.add(d.id)
        assert.ok(d.title.trim().length >= 3, `${t.id}/${d.id} empty title`)
        assert.ok(d.briefMd.trim().length >= 80, `${t.id}/${d.id} brief too short (${d.briefMd.length} chars)`)
      }
    }
  })

  it('every topic ships explanation, formulas, tricks, how-to-solve and an audience', () => {
    for (const t of topics) {
      assert.ok(t.explanationMd.length >= 800, `${t.id} explanation is thin`)
      assert.ok(t.formulas.length >= 1, `${t.id} has no formulas`)
      assert.ok(t.tricks.length >= 1, `${t.id} has no tricks`)
      assert.ok(t.howToSolve.length >= 2, `${t.id} has fewer than two how-to-solve steps`)
      assert.ok(Array.isArray(t.audience) && t.audience.length >= 1, `${t.id} has no audience`)
      if (workshops.has(t.subjectId)) {
        // Role-play exercises are not claims about recruitment test frequency.
        assert.equal(t.examFrequency, undefined)
        assert.ok(t.explanationMd.includes('## Example response') && t.explanationMd.includes('## Rehearsal'))
      } else {
        assert.ok(['very_high', 'high', 'moderate'].includes(t.examFrequency as string), `${t.id} bad examFrequency`)
      }
      assert.equal(t.status, 'published')
    }
  })

  it('every topic has at least two approved practice questions that resolve back to it', () => {
    const byTopic = new Map<string, number>()
    const ids = new Set<string>()
    for (const q of SEEDED_APTITUDE_QUESTIONS) {
      assert.ok(!ids.has(q.id), `duplicate question id ${q.id}`)
      ids.add(q.id)
      assert.equal(q.status, 'approved')
      assert.equal(q.prepTags.stream, 'aptitude')
      assert.ok(q.options.length >= 2 && q.correctIndex >= 0 && q.correctIndex < q.options.length, `${q.id} bad options`)
      assert.ok(q.explanation.trim().length >= 20, `${q.id} explanation too short`)
      for (const tid of q.prepTags.topicIds) byTopic.set(tid, (byTopic.get(tid) ?? 0) + 1)
    }
    for (const t of topics) {
      assert.ok((byTopic.get(t.id) ?? 0) >= 2, `${t.id} has ${byTopic.get(t.id) ?? 0} questions`)
      for (const fid of t.featuredQuestionIds) assert.ok(ids.has(fid), `${t.id} features unknown question ${fid}`)
    }
  })

  it('links three core questions or two workshop checks to each placement topic', () => {
    const byId = new Map(SEEDED_APTITUDE_QUESTIONS.map(q => [q.id, q]))
    for (const t of topics) {
      const expected = workshops.has(t.subjectId) ? 2 : 3
      assert.equal(new Set(t.featuredQuestionIds).size, expected, t.id)
      for (const id of t.featuredQuestionIds) {
        const question = byId.get(id)
        assert.equal(question?.prepTags.subjectId, t.subjectId)
        assert.ok(question?.prepTags.topicIds.includes(t.id))
        if (workshops.has(t.subjectId)) assert.equal(question.pyqTag, undefined)
      }
    }
  })

  it('does not collide with any academic catalogue ids', () => {
    const academicSubjectIds = new Set(
      [...MCOM_SUBJECTS, ...BSC_SUBJECTS, ...BA_SUBJECTS, ...BCOM_SUBJECTS, ...BBA_SUBJECTS].map((s) => s.id),
    )
    const academicQuestionIds = new Set(
      [...SEEDED_MCOM_QUESTIONS, ...SEEDED_BSC_QUESTIONS, ...SEEDED_BA_QUESTIONS, ...SEEDED_BCOM_QUESTIONS, ...SEEDED_UNIVERSAL_QUESTIONS].map((q) => q.id),
    )
    for (const s of APTITUDE_SUBJECTS) assert.ok(!academicSubjectIds.has(s.id), `subject id collision ${s.id}`)
    for (const q of SEEDED_APTITUDE_QUESTIONS) assert.ok(!academicQuestionIds.has(q.id), `question id collision ${q.id}`)
  })
})

describe('universal academic supplement', () => {
  it('validates as a complete curriculum-independent pack for all Prep programs', () => {
    const report = validatePrepCatalog({
      programCode: 'universal',
      ...UNIVERSAL_ACADEMIC_BUNDLE,
    })
    assert.equal(report.valid, true, report.issues.map((issue) => issue.message).join('\n'))
    assert.equal(report.subjectCount, 5)
    assert.equal(report.topicCount, 14)
    assert.equal(report.questionCount, 14)
    assert.ok(UNIVERSAL_ACADEMIC_BUNDLE.subjects.every((subject) => !subject.syllabusRef && !subject.universityRegion))
  })

  it('is included when seeding each requested UG/commerce program', () => {
    const fixtures = [
      { code: 'bba', subjects: BBA_SUBJECTS, topics: SEEDED_BBA_TOPICS, questions: SEEDED_UNIVERSAL_QUESTIONS },
      { code: 'bcom', subjects: BCOM_SUBJECTS, topics: SEEDED_BCOM_TOPICS, questions: SEEDED_BCOM_QUESTIONS },
      { code: 'bsc', subjects: BSC_SUBJECTS, topics: SEEDED_BSC_TOPICS, questions: SEEDED_BSC_QUESTIONS },
      { code: 'ba', subjects: BA_SUBJECTS, topics: SEEDED_BA_TOPICS, questions: SEEDED_BA_QUESTIONS },
    ]
    for (const fixture of fixtures) {
      const supplement = universalAcademicSupplementFor(fixture.code)
      assert.ok(supplement.subjects.some((subject) => subject.id === 'universal-study-toolkit'), `${fixture.code} includes the shared toolkit`)
      const baseline = validatePrepCatalog({
        programCode: fixture.code,
        subjects: fixture.subjects,
        topics: fixture.topics,
        questions: fixture.questions,
      })
      const report = validatePrepCatalog({
        programCode: fixture.code,
        subjects: [...fixture.subjects, ...supplement.subjects],
        topics: { ...fixture.topics, ...supplement.topics },
        questions: [...fixture.questions, ...supplement.questions],
      })
      // Some legacy BBA rows carry documented completeness quirks. The new
      // supplement must validate on its own and must not add any new errors.
      assert.equal(report.errorCount, baseline.errorCount, `${fixture.code}: ${report.issues.map((issue) => issue.message).join('; ')}`)
    }
  })
})

describe('resolveSeedPrograms (master seeder selection)', () => {
  it('defaults to every program when nothing is supplied', () => {
    for (const input of [undefined, null, '', 'all', 'ALL']) {
      const r = resolveSeedPrograms(input)
      assert.equal(r.all, true, `expected all=true for ${JSON.stringify(input)}`)
      assert.deepEqual(r.programs, PREP_SEED_CODES)
      assert.deepEqual(r.errors, [])
    }
  })

  it('resolves a comma-separated list and trims / lowercases it', () => {
    const r = resolveSeedPrograms(' BA , mcom ')
    assert.equal(r.all, false)
    assert.deepEqual(r.programs, ['ba', 'mcom'])
    assert.deepEqual(r.errors, [])
  })

  it('resolves an array of codes', () => {
    const r = resolveSeedPrograms(['bsc', 'ba'])
    assert.deepEqual(r.programs, ['bsc', 'ba'])
    assert.equal(r.errors.length, 0)
  })

  it('de-duplicates repeated codes', () => {
    const r = resolveSeedPrograms('ba,ba,BA')
    assert.deepEqual(r.programs, ['ba'])
  })

  it('preserves request order so the operator controls seeding sequence', () => {
    assert.deepEqual(resolveSeedPrograms(['mcom', 'bba']).programs, ['mcom', 'bba'])
    assert.deepEqual(resolveSeedPrograms('mcom,bba').programs, ['mcom', 'bba'])
    // Reversing the request reverses the result.
    assert.deepEqual(resolveSeedPrograms('bba,mcom').programs, ['bba', 'mcom'])
  })

  it('reports unknown codes instead of silently dropping them', () => {
    const r = resolveSeedPrograms('ba,phd')
    assert.deepEqual(r.programs, ['ba'])
    assert.equal(r.errors.length, 1)
    assert.match(r.errors[0], /phd/)
  })

  it('rejects a non-string, non-array payload', () => {
    const r = resolveSeedPrograms(42)
    assert.equal(r.all, false)
    assert.deepEqual(r.programs, [])
    assert.equal(r.errors.length, 1)
  })

  it('escalates to all when the token "all" appears inside a list', () => {
    const r = resolveSeedPrograms('ba,all')
    assert.equal(r.all, true)
    assert.deepEqual(r.programs, PREP_SEED_CODES)
  })

  it('accepts shared tracks alongside program codes', () => {
    const r = resolveSeedPrograms('aptitude,bba,universal')
    assert.deepEqual(r.programs, ['aptitude', 'bba', 'universal'])
    assert.deepEqual(r.errors, [])
    // PREP_SEED_CODES is a superset of the program codes.
    for (const code of PREP_PROGRAM_CODES) assert.ok(PREP_SEED_CODES.includes(code))
    assert.ok(PREP_SEED_CODES.includes('aptitude'))
    assert.ok(PREP_SEED_CODES.includes('universal'))
  })
})

describe('chunkArray (Firestore batch splitting)', () => {
  it('returns an empty list for empty or non-array input', () => {
    assert.deepEqual(chunkArray([], 400), [])
    assert.deepEqual(chunkArray(undefined as any, 400), [])
  })

  it('splits into chunks no larger than the limit', () => {
    const items = Array.from({ length: 900 }, (_, i) => i)
    const chunks = chunkArray(items, 400)
    assert.deepEqual(chunks.map((c) => c.length), [400, 400, 100])
    assert.deepEqual(chunks.flat(), items)
  })

  it('never produces a chunk exceeding Firestore 500-write ceiling', () => {
    const chunks = chunkArray(Array.from({ length: 466 }, (_, i) => i), 400)
    for (const c of chunks) assert.ok(c.length <= 500)
  })

  it('keeps a single chunk when the input already fits', () => {
    assert.deepEqual(chunkArray([1, 2, 3], 400), [[1, 2, 3]])
  })

  it('falls back to width 1 for a non-positive size', () => {
    assert.deepEqual(chunkArray([1, 2], 0), [[1], [2]])
  })
})

describe('BCA study material', () => {
  it('validates the Studio bundle with the shared study supplement', () => {
    const supplement = universalAcademicSupplementFor('bca')
    const report = validatePrepCatalog({
      programCode: 'bca',
      subjects: [...BCA_SUBJECTS, ...supplement.subjects],
      topics: { ...SEEDED_BCA_TOPICS, ...supplement.topics },
      questions: [...SEEDED_BCA_QUESTIONS, ...supplement.questions],
    })
    assert.equal(report.valid, true, report.issues.map(issue => issue.message).join('\n'))
    assert.equal(BCA_SUBJECTS.length, 14)
    assert.ok(BCA_SUBJECTS.every(s => s.programs.includes('bca') && !s.syllabusRef))
  })

  it('includes the complete bank and practice for each added lesson', () => {
    const topics = flattenTopics(SEEDED_BCA_TOPICS)
    assert.equal(topics.length, 70)
    for (const subject of BCA_SUBJECTS) {
      const modules = SEEDED_BCA_TOPICS[subject.id]
      assert.equal(subject.topicCount, 5, subject.id)
      assert.deepEqual(modules.map(t => t.moduleNumber), [1, 2, 3, 4, 5], subject.id)
      assert.equal(new Set(modules.map(t => t.title)).size, 5, subject.id)
      assert.ok(modules.every(t => t.formulas[0]?.exampleA && t.howToSolve[0]?.detail && t.tricks[0]?.trick))
    }
    assert.equal(topics.reduce((n, t) => n + (t.subtopicDetails?.length ?? 0), 0), 48)
    assert.equal(SEEDED_BCA_QUESTIONS.length, 252)
    for (const t of topics) {
      const linked = SEEDED_BCA_QUESTIONS.filter(q => q.prepTags.topicIds.includes(t.id))
      assert.equal(linked.length, t.subtopicDetails ? 9 : 2, t.id)
      assert.ok(linked.every(q => !q.pyqTag && q.options[q.correctIndex] && q.explanation.trim()))
    }
  })
})

describe('MBA decision cases', () => {
  it('seeds postgraduate cases with the shared learning material', () => {
    const supplement = universalAcademicSupplementFor('mba')
    const report = validatePrepCatalog({
      programCode: 'mba',
      subjects: [...MBA_SUBJECTS, ...supplement.subjects],
      topics: { ...SEEDED_MBA_TOPICS, ...supplement.topics },
      questions: [...SEEDED_MBA_QUESTIONS, ...supplement.questions],
    })
    assert.equal(report.valid, true, report.issues.map(issue => issue.message).join('\n'))
    assert.equal(MBA_SUBJECTS[0].degreeLevel, 'postgraduate')
    const topics = flattenTopics(SEEDED_MBA_TOPICS)
    assert.equal(topics.length, 5)
    assert.equal(SEEDED_MBA_QUESTIONS.length, 10)
    for (const topic of topics) {
      assert.equal(topic.howToSolve.length, 3)
      assert.equal(topic.featuredQuestionIds.length, 2)
      for (const id of topic.featuredQuestionIds) {
        const q = SEEDED_MBA_QUESTIONS.find(question => question.id === id)
        assert.ok(q && !q.pyqTag && q.prepTags.topicIds.includes(topic.id) && q.explanation.trim())
      }
    }
  })
})

describe('BA and B.Sc foundation packs', () => {
  for (const fixture of COMPLETE_FIXTURES.filter(f => ['ba', 'bsc'].includes(f.programCode))) {
    it(`${fixture.programCode}: adds four standalone courses without changing regional mappings`, () => {
      const additions = fixture.subjects.filter(s => s.id.startsWith(`${fixture.programCode}-foundation-`))
      assert.deepEqual(additions.map(s => s.order), [9, 10, 11, 12])
      for (const subject of additions) {
        assert.deepEqual(subject.programs, [fixture.programCode])
        assert.ok(!subject.semester && !subject.syllabusRef && !subject.universityRegion)
        for (const topic of fixture.topics[subject.id]) {
          assert.equal(topic.subtopics?.length, 3)
          assert.ok(topic.formulas[0].exampleA && topic.tricks[0].trick)
          for (const id of topic.featuredQuestionIds) {
            const question = fixture.questions.find(q => q.id === id)
            assert.ok(question && !question.pyqTag && question.explanation.trim())
            assert.equal(question.prepTags.subjectId, subject.id)
            assert.deepEqual(question.prepTags.topicIds, [topic.id])
            assert.equal(new Set(question.options).size, 4)
          }
        }
      }
    })
  }
})


describe('Programme-specific academic placement', () => {
  const all = [...BBA_SUBJECTS, ...BA_SUBJECTS, ...BSC_SUBJECTS, ...BCOM_SUBJECTS,
    ...MCOM_SUBJECTS, ...MBA_SUBJECTS, ...BCA_SUBJECTS, ...UNIVERSAL_ACADEMIC_BUNDLE.subjects]

  for (const { code, degreeLevel } of PREP_PROGRAM_CATALOG) {
    it(`${code}: preserves IDs once and only displays in-range semesters`, () => {
      const rows = programCatalogue(all, code)
      const ids = new Set(all.filter(s => s.programs.includes(code)).map(s => s.id))
      assert.ok(ids.size)
      assert.deepEqual(rows.map(s => s.id), [...ids])
      assert.deepEqual(programCatalogue(rows, code), rows)
      for (const row of rows) {
        assert.equal(row.degreeLevel, degreeLevel)
        if (row.semester) {
          assert.ok(row.semester <= (degreeLevel === 'postgraduate' ? 4 : 6))
          assert.equal(row.yearGroup?.startsWith('pg-'), degreeLevel === 'postgraduate')
        }
      }
    })
  }

  it('keeps the derived B.Com sequence independent of source semester edits', () => {
    for (const s of BCOM_SUBJECTS) {
      assert.equal(forProgram({ ...s, semester: 99 }, 'bcom').semester, s.semester)
    }
  })

  it('does not move BBA, M.Com or B.Sc metadata into MBA or MCA', () => {
    for (const code of ['mba', 'mca']) {
      const shared = programCatalogue([...BBA_SUBJECTS, ...MCOM_SUBJECTS, ...BSC_SUBJECTS], code)
      assert.ok(shared.length)
      for (const s of shared) {
        assert.equal(s.semester, undefined)
        assert.equal(s.yearGroup, undefined)
        assert.equal(s.syllabusRef, undefined)
      }
    }
  })

  it('rejects unknown, contradictory and out-of-range Studio mappings', () => {
    assert.ok(validPlacements({ mba: { semester: 4 }, bba: null }, ['bba', 'mba']))
    for (const map of [{ bba: null }, { mba: { semester: 5 } }, { mba: { semester: 1.5 } },
      { mba: { semester: 1, yearGroup: 'pg-second-year' } }, { mba: {} }]) {
      assert.equal(validPlacements(map, ['mba']), false)
    }
  })

  it('honours overrides, explicit supplementary placement and invalid semester fallback without mutation', () => {
    const s: PrepSubject = { ...BBA_SUBJECTS[0], programs: ['bba', 'mba', 'mca'], semester: 6,
      programPlacements: { bba: null, mba: { semester: 3 }, mca: { semester: 5 } } }
    assert.equal(forProgram(s, 'bba').semester, undefined)
    assert.equal(forProgram(s, 'mba').yearGroup, 'pg-second-year')
    assert.equal(forProgram(s, 'mca').semester, undefined)
    assert.equal(s.semester, 6)
    assert.equal(forProgram(APTITUDE_SUBJECTS[0], 'mba'), APTITUDE_SUBJECTS[0])
  })
})

describe('Supplementary workshops', () => {
  const ids = new Set<string>()
  for (const program of PREP_PROGRAM_CODES) {
    it(`${program}: seedable without invented paper, semester or PYQ labels`, () => {
      const pack = workshops[program]
      const supplement = universalAcademicSupplementFor(program)
      const report = validatePrepCatalog({programCode: program,
        subjects: [...pack.subjects, ...supplement.subjects], topics: {...pack.topics, ...supplement.topics},
        questions: [...pack.questions, ...supplement.questions]})
      assert.ok(report.valid, JSON.stringify(report.issues))
      assert.ok(pack.subjects.length > 0)
      for (const s of pack.subjects) {
        assert.equal(forProgram(s, program).semester, undefined)
        assert.deepEqual(s.programs, [program])
        assert.ok(!s.syllabusRef && s.topicCount >= 2)
        for (const topic of pack.topics[s.id]) {
          assert.equal(topic.featuredQuestionIds.length, 2)
          assert.equal(topic.howToSolve.length, 3)
        }
      }
      for (const q of pack.questions) {
        assert.ok(!q.pyqTag && q.status === 'approved' && q.options.length === 4)
        assert.ok(!ids.has(q.id))
        ids.add(q.id)
      }
    })
  }
})

it('keeps Phase 1D order, illustrations, and board-reading copy in sync', () => {
  const quantId = 'apt-quantitative-aptitude'
  const quantTopics = SEEDED_APTITUDE_TOPICS[quantId]
  const topicIds = [
    'qa-geometry-trigonometry', 'qa-mensuration', 'qa-mensuration-3d',
    'qa-coordinate-geometry', 'qa-trigonometry',
  ]
  assert.deepEqual(quantTopics.filter(t => topicIds.includes(t.id)).map(t => t.order), [37, 38, 39, 40, 41])
  assert.equal(quantTopics.length, 41)
  assert.equal(quantTopics.find(t => t.id === 'qa-data-interpretation'), undefined)
  assert.equal(quantPhase1dBoards.length, topicIds.length)
  const renderer = readFileSync(new URL('../../src/modules/prep/prepPublicShared.tsx', import.meta.url), 'utf8')
  const questions = new Map(SEEDED_APTITUDE_QUESTIONS.map(q => [q.id, q]))
  for (const board of quantPhase1dBoards) {
    const topic = quantTopics.find(t => t.id === board.topicId)
    assert.ok(topic, `missing topic ${board.topicId}`)
    assert.equal(topic!.explanationMd.includes(`![${topic!.title} Diagram](${board.topicId}.webp)`), true)
    for (const [index, [label]] of board.cards.entries()) {
      assert.ok(topic!.explanationMd.includes(`**Card ${index + 1} — ${label}**`), `${board.topicId}: card ${index + 1} label drift`)
    }
    assert.ok(topic!.explanationMd.includes(`**Exam trap (bottom strip)**: ${board.example[3]}`), `${board.topicId}: exam-trap copy drift`)
    assert.match(renderer, new RegExp(`['\"]${board.topicId}\\.webp['\"]\\s*:`), `${board.topicId}: image missing from registry`)
  }
  assert.equal(questions.get('q-qa-geo-01')?.prepTags.topicIds.includes('qa-trigonometry'), true)
  assert.equal(questions.get('q-qa-men-02')?.prepTags.topicIds.includes('qa-mensuration-3d'), true)
  assert.equal(questions.get('q-qa-mensuration-apply')?.prepTags.topicIds.includes('qa-mensuration-3d'), true)
})

it('migrates Data Interpretation into its own subject without changing stable topic or question IDs', () => {
  const quantTopics = SEEDED_APTITUDE_TOPICS['apt-quantitative-aptitude']
  const quantSubject = APTITUDE_SUBJECTS.find(subject => subject.id === 'apt-quantitative-aptitude')
  assert.equal(quantSubject?.topicCount, 41)
  assert.equal(quantTopics.length, 41)
  assert.deepEqual(quantTopics.map(topic => topic.order), Array.from({ length: 41 }, (_, index) => index + 1))
  assert.equal(quantTopics.some(topic => topic.id === 'qa-data-interpretation'), false)

  assert.equal(DATA_INTERPRETATION_SUBJECT.id, 'apt-data-interpretation')
  assert.equal(DATA_INTERPRETATION_SUBJECT.topicCount, 1)
  assert.equal(DATA_INTERPRETATION_TOPICS.length, 1)
  assert.equal(DATA_INTERPRETATION_TOPIC.id, 'qa-data-interpretation')
  assert.equal(DATA_INTERPRETATION_TOPIC.subjectId, DATA_INTERPRETATION_SUBJECT.id)
  assert.equal(DATA_INTERPRETATION_TOPIC.order, 1)
  assert.deepEqual(DATA_INTERPRETATION_TOPIC.featuredQuestionIds, [
    'q-qa-di-01', 'q-qa-di-02', 'q-qa-data-interpretation-apply',
  ])
  assert.equal(phase4DiBoards.length, 1)
  const board = phase4DiBoards[0]
  assert.equal(board.topicId, DATA_INTERPRETATION_TOPIC.id)
  assert.equal(board.layout, 'sketch')
  assert.ok(DATA_INTERPRETATION_TOPIC.explanationMd.includes(`![${board.title} Diagram](${board.topicId}.webp)`))
  for (const [index, [label]] of board.nodes.entries()) {
    assert.ok(DATA_INTERPRETATION_TOPIC.explanationMd.includes(`**Panel ${index + 1} — ${label}**`))
  }
  assert.ok(DATA_INTERPRETATION_TOPIC.explanationMd.includes(`**Exam trap (bottom strip)**: ${board.example[3]}`))
  const renderer = readFileSync(new URL('../../src/modules/prep/prepPublicShared.tsx', import.meta.url), 'utf8')
  assert.ok(renderer.includes(`'${board.topicId}.webp':`))
  assert.ok(readFileSync(new URL('../../src/assets/prep-images/qa-data-interpretation.webp', import.meta.url)).byteLength > 0)
  assert.deepEqual(DATA_INTERPRETATION_QUESTIONS.map(question => question.id), DATA_INTERPRETATION_TOPIC.featuredQuestionIds)
  for (const question of DATA_INTERPRETATION_QUESTIONS) {
    assert.equal(question.prepTags.subjectId, DATA_INTERPRETATION_SUBJECT.id)
    assert.deepEqual(question.prepTags.topicIds, [DATA_INTERPRETATION_TOPIC.id])
    assert.equal(SEEDED_APTITUDE_QUESTIONS.filter(item => item.id === question.id).length, 1)
  }
})

it('keeps Phase 2 Logical Reasoning boards aligned to all 18 existing topics', () => {
  const lrTopics = SEEDED_APTITUDE_TOPICS['apt-logical-reasoning']
  const lrSubject = APTITUDE_SUBJECTS.find(s => s.id === 'apt-logical-reasoning')
  assert.equal(lrSubject?.topicCount, 18)
  assert.deepEqual(lrTopics.map(t => t.order), Array.from({ length: 18 }, (_, i) => i + 1))
  assert.equal(phase2LrBoards.length, 18)
  assert.equal(new Set(phase2LrBoards.map(b => b.topicId)).size, 18)
  const renderer = readFileSync(new URL('../../src/modules/prep/prepPublicShared.tsx', import.meta.url), 'utf8')
  for (const board of phase2LrBoards) {
    assert.equal(board.layout, 'sketch', `${board.topicId}: Phase 2 must use the approved sketch pattern`)
    const topic = lrTopics.find(t => t.id === board.topicId)
    assert.ok(topic, `missing topic ${board.topicId}`)
    assert.equal(topic!.title, board.title, `${board.topicId}: title drift`)
    assert.ok(topic!.explanationMd.includes(`![${board.title} Diagram](${board.topicId}.webp)`), `${board.topicId}: missing image`)
    for (const [index, [label]] of board.nodes.entries()) {
      assert.ok(topic!.explanationMd.includes(`**Panel ${index + 1} — ${label}**`), `${board.topicId}: panel ${index + 1} label drift`)
    }
    assert.ok(topic!.explanationMd.includes(`**Exam trap (bottom strip)**: ${board.example[3]}`), `${board.topicId}: exam-trap copy drift`)
    assert.match(renderer, new RegExp(`['\"]${board.topicId}\\.webp['\"]\\s*:`), `${board.topicId}: image missing from registry`)
  }
})

it('keeps Phase 3 Verbal boards aligned to all 14 existing topics', () => {
  assert.equal(VERBAL_SUBJECT.id, 'apt-verbal-ability')
  assert.equal(VERBAL_SUBJECT.topicCount, 14)
  assert.equal(VERBAL_TOPICS.length, 14)
  assert.equal(phase3VerbalBoards.length, 14)
  assert.equal(new Set(phase3VerbalBoards.map(board => board.topicId)).size, 14)
  const renderer = readFileSync(new URL('../../src/modules/prep/prepPublicShared.tsx', import.meta.url), 'utf8')
  for (const board of phase3VerbalBoards) {
    assert.equal(board.layout, 'sketch', `${board.topicId}: Phase 3 must use the approved sketch pattern`)
    const topic = VERBAL_TOPICS.find(item => item.id === board.topicId)
    assert.ok(topic, `missing topic ${board.topicId}`)
    assert.equal(topic!.title, board.title, `${board.topicId}: title drift`)
    assert.ok(topic!.explanationMd.includes(`![${board.title} Diagram](${board.topicId}.webp)`), `${board.topicId}: missing image`)
    for (const [index, [label]] of board.nodes.entries()) {
      assert.ok(topic!.explanationMd.includes(`**Panel ${index + 1} — ${label}**`), `${board.topicId}: panel ${index + 1} label drift`)
    }
    assert.ok(topic!.explanationMd.includes(`**Exam trap (bottom strip)**: ${board.example[3]}`), `${board.topicId}: exam-trap copy drift`)
    assert.ok(renderer.includes(`'${board.topicId}.webp':`), `${board.topicId}: image missing from registry`)
  }
})

it('ships every Logical Reasoning and Verbal illustration referenced by seed content', () => {
  const renderer = readFileSync(new URL('../../src/modules/prep/prepPublicShared.tsx', import.meta.url), 'utf8')
  const allBoardIds = [...phase2LrBoards, ...phase3VerbalBoards].map(board => board.topicId)
  for (const topicId of allBoardIds) {
    assert.ok(renderer.includes(`'${topicId}.webp':`), `${topicId}: image missing from registry`)
    assert.ok(readFileSync(new URL(`../../src/assets/prep-images/${topicId}.webp`, import.meta.url)).byteLength > 0, `${topicId}: bundled image missing`)
  }
})

it('requires scoped university evidence, not just a plausible course title', () => {
  const subject = BBA_SUBJECTS[0]
  const fixture: CurriculumReview = { university: 'University of Mysore', program: 'bba',
    admissionYear: '2024-25', scheme: 'Test only', duration: 6, authority: 'university', status: 'reviewed',
    source: 'https://uni-mysore.ac.in/fixture', courses: [{ subjectId: subject.id, semester: 1,
      paperCode: 'TEST', assessment: 'Fixture', locator: 'p. 1' }] }
  assert.deepEqual(reviewErrors(fixture, [subject]), [])
  for (const change of [{source: mysoreLead.source}, {authority: 'mirror' as const}, {status: 'partial' as const},
    {admissionYear:'2024-26'}, {program:'mca'}, {courses:[]}, {courses:[...fixture.courses,...fixture.courses]},
    {courses:[{...fixture.courses[0], semester:7}]}, {courses:[{...fixture.courses[0], locator:''}]}]) {
    assert.ok(reviewErrors({...fixture,...change}, [subject]).length)
  }
  const subjects = [...BBA_SUBJECTS, ...BA_SUBJECTS, ...BSC_SUBJECTS, ...MCOM_SUBJECTS,
    ...MBA_SUBJECTS, ...BCA_SUBJECTS, ...Object.values(workshops).flatMap(pack => pack.subjects)]
  for (const review of reviewedCurricula) assert.deepEqual(reviewErrors(review, subjects), [])
})
