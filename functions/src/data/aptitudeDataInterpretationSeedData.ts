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

const DI_BOARD_LABELS = ['Read the labels', 'Choose the values', 'Calculate the change'] as const
const DI_EXAM_TRAP = 'Use Q1 as the base, not Q4.'
const [diHeading, ...diExplanation] = originalTopic.explanationMd.split('\n')

export const DATA_INTERPRETATION_TOPIC: PrepTopic = {
  ...originalTopic,
  subjectId: DI_SUBJECT_ID,
  moduleNumber: 1,
  moduleName: 'Module 1: Data Interpretation',
  order: 1,
  explanationMd: [
    diHeading,
    '',
    `![${originalTopic.title} Diagram](qa-data-interpretation.webp)`,
    '',
    diExplanation.join('\n').trim(),
    '',
    '### Reading the board',
    `- **Panel 1 — ${DI_BOARD_LABELS[0]}**: check chart headings and units before reading values.`,
    `- **Panel 2 — ${DI_BOARD_LABELS[1]}**: select only the cells named by the question.`,
    `- **Panel 3 — ${DI_BOARD_LABELS[2]}**: compare the difference with the earlier value for percentage growth.`,
    `- **Exam trap (bottom strip)**: ${DI_EXAM_TRAP}`,
    '',
  ].join('\n'),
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
