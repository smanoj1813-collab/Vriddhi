// Cross-university introduction. No institution, semester or PYQ attribution.
import type { PrepSubject, PrepTopic, UniversalQuestion } from '../prepShared'

const subjectId = 'mba-managerial-decisions'
const cases = [
  {
    key: 'constraints', title: 'Choosing a product mix under a capacity constraint',
    concepts: ['Contribution margin', 'Bottleneck hours', 'Demand limits'],
    principle: 'A scarce machine hour has an opportunity cost. Rank products by contribution per hour, not by selling price or contribution per unit. This rule assumes a single binding resource and unchanged fixed costs.',
    formula: 'Contribution per hour = (price − variable cost) ÷ hours per unit',
    task: 'A workshop has 100 machine hours. A contributes ₹600 in three hours per unit. B contributes ₹450 in 1.5 hours. Demand for B is limited to 40 units. How should the workshop allocate time?',
    steps: [
      ['Compare products', 'A earns ₹200 per hour and B earns ₹300 per hour. Give B priority even though its unit contribution is smaller.'],
      ['Respect the demand ceiling', 'Produce 40 units of B in 60 hours. The remaining 40 hours allow 13 whole units of A with one hour unused.'],
      ['Check alternatives', 'Contribution is 40 × ₹450 + 13 × ₹600 = ₹25,800. Removing one B frees only 1.5 hours, still short of a new A when combined with the spare hour. Replacing two B with one A loses ₹300.'],
    ],
    caution: 'With several binding constraints, ranking by one resource may fail. Model all constraints before recommending a mix.',
    quiz: [
      ['A product sells for ₹900, costs ₹540 in variable inputs and takes two hours. Find contribution per hour.', ['₹450', '₹180', '₹360', '₹270'], 1, 'The contribution of ₹360 is earned over two hours.'],
      ['Which change requires revisiting the single-resource ranking rule?', ['A second resource becomes scarce', 'The product name changes', 'A fixed historical cost is restated', 'The reporting font changes'], 0, 'Two binding constraints create trade-offs that one ratio cannot capture.'],
    ],
  },
  {
    key: 'investment', title: 'Evaluating an investment with discounted cash flows',
    concepts: ['Incremental cash flow', 'Discount rate', 'Net present value'],
    principle: 'Compare the cash flows that change because of an investment, expressed at the same date. A positive net present value means projected returns exceed the required return under the assumptions used.',
    formula: 'NPV = Σ [cash flow at t ÷ (1 + r)^t] − initial outlay',
    task: 'A retailer can automate dispatch for ₹1,00,000 today. Net cash savings are ₹60,500 at the end of each of two years. Assume a 10% annual discount rate and no terminal value. Should it invest?',
    steps: [
      ['Discount each saving', 'Year one is worth ₹60,500 ÷ 1.10 = ₹55,000. Year two is worth ₹60,500 ÷ 1.21 = ₹50,000.'],
      ['Calculate value added', 'Present benefits total ₹1,05,000. Subtracting the outlay leaves ₹5,000. Accept under the stated assumptions if capital is available and there are no better mutually exclusive alternatives.'],
      ['Stress-test the decision', 'If both savings fall by 10%, present benefits fall to ₹94,500 and NPV becomes −₹5,500. Validate the savings estimate before committing.'],
    ],
    caution: 'Exclude a completed, non-refundable feasibility study. Its cost does not change with the decision.',
    quiz: [
      ['At 10% annually, what is ₹12,100 due in two years worth today?', ['₹11,000', '₹12,100', '₹10,000', '₹9,000'], 2, 'Divide the future receipt by 1.10 squared.'],
      ['Which item belongs in incremental project cash flows?', ['Last year’s paid research fee', 'Unchanged head office rent', 'An arbitrary allocation of existing overhead', 'Rental income lost by using an owned building'], 3, 'Forgone rent is an opportunity cost of choosing the project.'],
    ],
  },
  {
    key: 'marketing', title: 'Customer acquisition and channel profitability',
    concepts: ['Acquisition cost', 'Customer contribution', 'Cohort comparison'],
    principle: 'A channel that generates many clicks may still destroy value. Compare acquisition cost with the contribution earned after variable fulfilment costs over a common observation period.',
    formula: 'Acquisition cost = attributable campaign spend ÷ new customers acquired',
    task: 'Channel A costs ₹30,000 and brings 150 new customers. B costs ₹24,000 and brings 80. Their respective 90-day contributions before marketing are ₹260 and ₹420 per customer. Compare performance.',
    steps: [
      ['Compute acquisition cost', 'A costs ₹200 per customer and B costs ₹300. A is cheaper to acquire through.'],
      ['Find net contribution', 'A earns (₹260 − ₹200) × 150 = ₹9,000. B earns (₹420 − ₹300) × 80 = ₹9,600. B generates more total contribution despite lower volume.'],
      ['Recommend a test', 'Increase B spending on a trial basis and track the next cohort for the same 90 days. Check whether incremental customers cost more as the audience expands.'],
    ],
    caution: 'Do not count repeat purchases as new customers or subtract acquisition spend twice.',
    quiz: [
      ['A ₹36,000 campaign attracts 120 new customers and 60 repeat buyers. Find acquisition cost.', ['₹300', '₹200', '₹600', '₹120'], 0, 'Use only new customers in the denominator: 36,000 ÷ 120.'],
      ['A customer pays ₹900 and variable fulfilment costs ₹550. Acquisition costs ₹250. Find net contribution.', ['₹350', '₹100', '₹650', '₹900'], 1, 'Subtract fulfilment and acquisition costs from the receipt.'],
    ],
  },
  {
    key: 'inventory', title: 'Inventory replenishment and service risk',
    concepts: ['Lead time', 'Safety stock', 'Inventory position'],
    principle: 'A reorder point determines when to place an order. The order quantity is a separate choice. Use inventory position to account for outstanding replenishment and backorders.',
    formula: 'Reorder point = expected lead-time demand + safety stock',
    task: 'A pharmacy sells 30 packs per day. Delivery takes four days and the safety buffer is 45 packs. There are 140 packs on hand, 40 on order and 20 backordered. Should it reorder under continuous review?',
    steps: [
      ['Set the trigger', 'Expected lead-time demand is 30 × 4 = 120 packs. Add 45 to set the reorder point at 165.'],
      ['Measure the position', 'On hand plus on order minus backorders gives 140 + 40 − 20 = 160 packs. The position is below the trigger, so place the planned replenishment order.'],
      ['Review risk', 'A fifth day of lead time adds 30 packs of expected demand. With the same buffer the trigger would rise to 195. Verify supplier reliability and expiry risk before increasing stock.'],
    ],
    caution: 'The five-pack gap below the trigger is not the order quantity. Use the agreed lot size or replenishment policy.',
    quiz: [
      ['Daily demand is 15 units, lead time six days and safety stock 20. Find the reorder point.', ['70', '90', '120', '110'], 3, 'Six days of demand equals 90. Add 20 units of safety stock.'],
      ['Which change lowers inventory position, all else equal?', ['More units on order', 'More units on hand', 'More backorders', 'Higher selling price alone'], 2, 'Backorders are commitments deducted from available and incoming stock.'],
    ],
  },
  {
    key: 'people', title: 'Assessing a staff training pilot',
    concepts: ['Performance measures', 'Comparison groups', 'Causal interpretation'],
    principle: 'A before-and-after gain may reflect seasonality, staffing or a policy change rather than training. A comparable untreated team helps estimate the change that might have occurred without the programme.',
    formula: 'Difference in differences = change in trained team − change in comparison team',
    task: 'On-time resolution in the trained team rises from 70% to 84%. Over the same period an untrained team moves from 72% to 80%. What should management report?',
    steps: [
      ['Compute each change', 'The trained team improves by 14 percentage points. The comparison team improves by 8 percentage points.'],
      ['Estimate the additional change', 'Subtract 8 from 14 to obtain 6 percentage points. This is a comparison-adjusted estimate, not a guaranteed effect.'],
      ['Assess credibility', 'Check pre-pilot trends, case difficulty, staffing changes and sample sizes. Review reopened cases as a quality safeguard before scaling the programme.'],
    ],
    caution: 'The causal interpretation relies on comparable trends without training. Different simultaneous policy changes can invalidate the comparison.',
    quiz: [
      ['A pilot team improves by 9 points and the comparison team by 4 points. What is the adjusted change?', ['13 points', '5 points', '4 points', '9 points'], 1, 'Subtract the improvement observed without the pilot.'],
      ['Which finding most threatens attribution to training?', ['Both teams used the same reporting system', 'Both were measured in June', 'Only the trained team received easier cases during the pilot', 'Both teams reported sample sizes'], 2, 'A change in case mix specific to the trained team can independently improve its outcomes.'],
    ],
  },
] as const

export const MBA_SUBJECTS: PrepSubject[] = [{
  id: subjectId, name: 'Managerial Decision Making', programs: ['mba'], stream: 'management',
  track: 'academic', degreeLevel: 'postgraduate', order: 1, icon: 'Briefcase',
  status: 'published', topicCount: cases.length,
  description: 'Five worked cases in resource allocation, investment, marketing, inventory and people management.',
}]

export const SEEDED_MBA_QUESTIONS: UniversalQuestion[] = []
export const SEEDED_MBA_TOPICS: Record<string, PrepTopic[]> = {
  [subjectId]: cases.map((c, index): PrepTopic => {
    const id = `${subjectId}-${c.key}`
    const featuredQuestionIds = c.quiz.map(([questionText, options, correctIndex, explanation], i) => {
      const qid = `q-${id}-${i + 1}`
      SEEDED_MBA_QUESTIONS.push({
        id: qid, questionText, options: [...options], correctIndex, explanation, difficulty: 'core',
        status: 'approved', prepTags: { subjectId, topicIds: [id], stream: 'management', program: 'mba' },
      })
      return qid
    })
    return {
      id, subjectId, title: c.title, order: index + 1, moduleNumber: index + 1, moduleName: c.title,
      difficulty: 'core', status: 'published', tier: 'free', generatedBy: 'curator', contentVersion: 1,
      subtopics: [...c.concepts], featuredQuestionIds,
      explanationMd: [`# ${c.title}`, c.principle, `## Case\n\n${c.task}`,
        ...c.steps.map(([step, detail]) => `### ${step}\n\n${detail}`), `**Decision check:** ${c.caution}`].join('\n\n'),
      formulas: [{ id: `${id}-rule`, label: c.title, formula: c.formula, exampleQ: c.task, exampleA: c.steps.map(s => s[1]).join(' ') }],
      tricks: [{ id: `${id}-check`, title: 'Check the assumptions', trick: c.caution, whenToUse: c.title }],
      howToSolve: c.steps.map(([step, detail], i) => ({ id: `${id}-step-${i + 1}`, step, detail, questionType: 'Case analysis' })),
    }
  }),
}
