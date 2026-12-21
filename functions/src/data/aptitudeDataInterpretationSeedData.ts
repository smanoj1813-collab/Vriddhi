// Standalone Data Interpretation catalogue (Phase 4).
// Preserve the established topic and question IDs while moving them out of
// Quantitative Aptitude into their own shared placement-prep subject.
import type { PrepSubject, PrepTopic, UniversalQuestion } from '../prepShared'
import { ALL_PROGRAMS, DI_SUBJECT_ID } from './aptitudeShared'
import { QUANT_QUESTIONS_PART2, QUANT_TOPICS_PART2 } from './aptitudeQuantSeedData2'

export const DATA_INTERPRETATION_SUBJECT: PrepSubject = {
  id: DI_SUBJECT_ID,
  name: 'Data Interpretation',
  stream: 'aptitude',
  track: 'aptitude',
  programs: [...ALL_PROGRAMS],
  universityRegion: 'national',
  syllabusRef: 'Placement Aptitude — TCS NQT / Infosys / Wipro / Accenture / Capgemini pattern',
  icon: 'BarChart3',
  order: 106,
  topicCount: 1,
  status: 'published',
  description:
    'Interpret tables, bar and line charts, pie charts, and caselets using careful reading, ratios, percentages, averages, and efficient estimation.',
}

const originalTopic = QUANT_TOPICS_PART2.find((topic) => topic.id === 'qa-data-interpretation')
if (!originalTopic) throw new Error('Phase 4 source topic qa-data-interpretation is missing')

export const DATA_INTERPRETATION_TOPIC: PrepTopic = {
  ...originalTopic,
  subjectId: DI_SUBJECT_ID,
  moduleNumber: 1,
  moduleName: 'Module 1: Data Interpretation',
  order: 1,
}

export const DATA_INTERPRETATION_TOPICS: PrepTopic[] = [DATA_INTERPRETATION_TOPIC]

const originalQuestions = QUANT_QUESTIONS_PART2.filter((question) =>
  question.prepTags.topicIds.includes(DATA_INTERPRETATION_TOPIC.id),
)
if (originalQuestions.length !== DATA_INTERPRETATION_TOPIC.featuredQuestionIds.length) {
  throw new Error('Phase 4 source question set does not match the topic featured-question IDs')
}

export const DATA_INTERPRETATION_QUESTIONS: UniversalQuestion[] = originalQuestions.map((question) => ({
  ...question,
  prepTags: {
    ...question.prepTags,
    subjectId: DI_SUBJECT_ID,
  },
}))
