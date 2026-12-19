import type { PrepStream, PrepSubject, PrepTopic, UniversalQuestion } from '../prepShared'

type Question = [text: string, options: [string, string, string, string], answer: number, rationale: string]
type Unit = {
  key: string
  title: string
  concepts: string[]
  principle: string
  prompt: string
  solution: string
  caution: string
  practice: Question[]
}
type Course = { key: string; name: string; stream: PrepStream; units: Unit[] }

// General undergraduate study packs are deliberately independent of regional
// semester mappings. Keep the existing subject order and document IDs intact.
export function undergraduatePack(program: 'ba' | 'bsc', courses: Course[]) {
  const subjects: PrepSubject[] = []
  const topics: Record<string, PrepTopic[]> = {}
  const questions: UniversalQuestion[] = []
  for (const course of courses) {
    const subjectId = `${program}-foundation-${course.key}`
    subjects.push({
      id: subjectId, name: course.name, stream: course.stream, programs: [program],
      track: 'academic', degreeLevel: 'undergraduate', status: 'published',
      icon: program === 'ba' ? 'BookOpen' : 'FlaskConical', order: 9 + subjects.length,
      topicCount: course.units.length, description: course.units.map(unit => unit.title).join(' · '),
    })
    topics[subjectId] = course.units.map((unit, index): PrepTopic => {
      const id = `${subjectId}-${unit.key}`
      const featuredQuestionIds = unit.practice.map(([questionText, options, correctIndex, explanation], i) => {
        const questionId = `q-${id}-${i + 1}`
        questions.push({
          id: questionId, questionText, options, correctIndex, explanation, status: 'approved', difficulty: 'core',
          prepTags: { subjectId, topicIds: [id], stream: course.stream, program },
        })
        return questionId
      })
      return {
        id, subjectId, title: unit.title, moduleNumber: index + 1, moduleName: unit.title, order: index + 1,
        status: 'published', tier: 'free', difficulty: 'core', generatedBy: 'curator', contentVersion: 1,
        featuredQuestionIds, subtopics: unit.concepts,
        explanationMd: [`# ${unit.title}`, unit.principle, `## Application\n\n${unit.prompt}`,
          `## Worked answer\n\n${unit.solution}`, `**Check your reasoning:** ${unit.caution}`].join('\n\n'),
        formulas: [{ id: `${id}-principle`, label: 'Key principle', formula: unit.principle, exampleQ: unit.prompt, exampleA: unit.solution }],
        tricks: [{ id: `${id}-check`, title: 'Common pitfall', whenToUse: unit.title, trick: unit.caution }],
        howToSolve: [{ id: `${id}-apply`, step: unit.prompt, detail: unit.solution, questionType: 'Application' }],
      }
    })
  }
  return { subjects, topics, questions }
}
