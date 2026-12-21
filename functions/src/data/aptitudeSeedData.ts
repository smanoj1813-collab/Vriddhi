// functions/src/data/aptitudeSeedData.ts
//
// Aggregates the placement catalogues (Quantitative Aptitude,
// Logical Reasoning, Verbal Ability, Soft Skills and Interview Prep) into one seed bundle. The bundle is
// registered under the seed code 'aptitude' (see routes/prep.ts) rather than
// under a program code because every UG and PG program shares the same
// subjects — seeding it once populates it for all of them.

import { careerSubjects, careerTopics, careerQuestions } from './careerSkills'
import type { PrepSubject, PrepTopic, UniversalQuestion } from '../prepShared'
import { QUANT_SUBJECT, QUANT_TOPICS, QUANT_QUESTIONS } from './aptitudeQuantSeedData'
import { QUANT_PHASE1A_TOPICS } from './aptitudeQuantPhase1A'
import { QUANT_PHASE1A_QUESTIONS } from './aptitudeQuantPhase1AQuestions'
import { QUANT_PHASE1B_TOPICS } from './aptitudeQuantPhase1B'
import { QUANT_PHASE1B_QUESTIONS } from './aptitudeQuantPhase1BQuestions'
import { QUANT_PHASE1C_TOPICS } from './aptitudeQuantPhase1C'
import { QUANT_PHASE1C_QUESTIONS } from './aptitudeQuantPhase1CQuestions'
import { QUANT_PHASE1D_TOPICS } from './aptitudeQuantPhase1D'
import { QUANT_PHASE1D_QUESTIONS } from './aptitudeQuantPhase1DQuestions'
import { REASONING_SUBJECT, REASONING_TOPICS, REASONING_QUESTIONS } from './aptitudeReasoningSeedData'
import { VERBAL_SUBJECT, VERBAL_TOPICS, VERBAL_QUESTIONS } from './aptitudeVerbalSeedData'
import {
  DATA_INTERPRETATION_SUBJECT,
  DATA_INTERPRETATION_TOPICS,
  DATA_INTERPRETATION_QUESTIONS,
} from './aptitudeDataInterpretationSeedData'

export const APTITUDE_SUBJECTS: PrepSubject[] = [
  QUANT_SUBJECT,
  REASONING_SUBJECT,
  VERBAL_SUBJECT,
  ...careerSubjects,
  DATA_INTERPRETATION_SUBJECT,
]

// Master-syllabus display order for the Quant catalogue (topics 1–15 of the
// 147-topic master list, then the remaining topics in master order through
// topic 35 — Logarithms keeps its early-created id at master position 35).
// `order` fields in the seed match these positions 1:1 — later phases
// renumber as topics split.
const QUANT_TOPIC_SEQUENCE = [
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
  'qa-simple-compound-interest',
  'qa-compound-interest',
  'qa-mixtures-alligation',
  'qa-time-work',
  'qa-pipes-cisterns',
  'qa-work-wages',
  'qa-speed-time-distance',
  'qa-trains',
  'qa-boats-streams',
  'qa-races-games',
  'qa-clocks',
  'qa-calendars',
  'qa-permutations-combinations',
  'qa-probability',
  'qa-set-theory',
  'qa-logarithms',
  'qa-algebra',
  'qa-linear-quadratic-equations',
  'qa-quadratic-equations',
  'qa-inequalities',
  'qa-progressions',
  'qa-geometry-trigonometry',
  'qa-mensuration',
  'qa-mensuration-3d',
  'qa-coordinate-geometry',
  'qa-trigonometry',
]

// New Phase 1C records intentionally override the matching legacy IDs while
// retaining unmodified seed topics. Map-based de-duplication prevents multiple
// documents for the same topic from entering the sorted catalogue.
const quantTopicById = new Map(
  [...QUANT_TOPICS, ...QUANT_PHASE1A_TOPICS, ...QUANT_PHASE1B_TOPICS, ...QUANT_PHASE1C_TOPICS, ...QUANT_PHASE1D_TOPICS]
    .map((topic) => [topic.id, topic] as const),
)
const quantTopics: PrepTopic[] = [...quantTopicById.values()]
  .filter((topic) => topic.id !== 'qa-data-interpretation')
  .map((topic) => ({ topic, rank: QUANT_TOPIC_SEQUENCE.indexOf(topic.id) }))
  .sort((a, b) => a.rank - b.rank)
  .map(({ topic }) => topic)

export const SEEDED_APTITUDE_TOPICS: Record<string, PrepTopic[]> = {
  [QUANT_SUBJECT.id]: quantTopics,
  [REASONING_SUBJECT.id]: REASONING_TOPICS,
  [VERBAL_SUBJECT.id]: VERBAL_TOPICS,
  [DATA_INTERPRETATION_SUBJECT.id]: DATA_INTERPRETATION_TOPICS,
  ...careerTopics,
}

const quantQuestionSources = [
  ...QUANT_QUESTIONS,
  ...QUANT_PHASE1A_QUESTIONS,
  ...QUANT_PHASE1B_QUESTIONS,
  ...QUANT_PHASE1C_QUESTIONS,
  ...QUANT_PHASE1D_QUESTIONS,
]

export const SEEDED_APTITUDE_QUESTIONS: UniversalQuestion[] = [
  ...quantQuestionSources.filter((question) => !question.prepTags.topicIds.includes('qa-data-interpretation')),
  ...DATA_INTERPRETATION_QUESTIONS,
  ...REASONING_QUESTIONS,
  ...VERBAL_QUESTIONS,
  ...careerQuestions,
]
