import type { PrepCatalogBundle, PrepStream, PrepTopic } from '../prepShared'

// Original supplementary workshops. No implied paper codes, university or PYQ tags.
type Check = [prompt: string, options: [string, string, string, string], answer: number, why: string]
type Lesson = [key: string, title: string, rule: string, task: string, working: string, check: string, first: Check, second: Check]
export const workshops: Record<string, PrepCatalogBundle> = {}

function workshop(program: string, slug: string, name: string, stream: PrepStream, lessons: Lesson[]) {
  const bundle = workshops[program] ?? (workshops[program] = { programCode: program, subjects: [], topics: {}, questions: [] })
  const subjectId = `${program}-workshop-${slug}`
  bundle.subjects.push({ id: subjectId, name, stream, programs: [program], track: 'academic',
    degreeLevel: ['mba','mca','mcom'].includes(program) ? 'postgraduate' : 'undergraduate',
    programPlacements: { [program]: null }, icon: 'BookOpen', order: 50 + bundle.subjects.length,
    topicCount: lessons.length, status: 'published', description: lessons.map(l => l[1]).join(' · ') })
  bundle.topics[subjectId] = lessons.map(([key,title,rule,task,working,check,...quiz], index): PrepTopic => {
    const id = `${subjectId}-${key}`
    const featuredQuestionIds = quiz.map(([questionText,options,correctIndex,explanation], i) => {
      const qid = `q-${id}-${i+1}`
      bundle.questions.push({ id: qid, questionText, options, correctIndex, explanation, difficulty: 'core',
        status: 'approved', prepTags: { subjectId, topicIds: [id], stream, program } })
      return qid
    })
    const steps = [['Choose a principle',rule], ['Work through the case',working], ['Test the conclusion',check]]
    return { id, subjectId, title, moduleNumber: index+1, moduleName: title, order: index+1,
      status: 'published', tier: 'free', difficulty: 'core', generatedBy: 'curator', contentVersion: 1,
      featuredQuestionIds, subtopics: [title, task],
      explanationMd: `# ${title}\n\n${rule}\n\n## Try it\n\n${task}\n\n## Worked solution\n\n${working}\n\n**Review:** ${check}`,
      formulas: [{ id: `${id}-rule`, label: title, formula: rule, exampleQ: task, exampleA: working }],
      tricks: [{ id: `${id}-check`, title: 'Check your conclusion', trick: check, whenToUse: title }],
      howToSolve: steps.map(([step,detail],i) => ({ id: `${id}-${i}`, step, detail, questionType: task })) }
  })
}

workshop('mca','databases','Advanced Databases: Transactions and Query Plans','computing',[
  ['isolation','Preventing lost updates','A read followed by an absolute write can silently discard another transaction’s change. A conditional update can detect stale state.',
    'Two sessions read balance 100 at version 7. A credits 20 and B debits 10. Trace the result if B writes last.',
    'A writes 120. B writes its stale result 90 rather than 110. Instead, each write must match version 7 and increment it atomically. After A commits, B matches no row. B rereads 120 at version 8, reapplies the debit and writes 110.',
    'Retry the operation against fresh state, not the already calculated value. Check that the debit is still allowed.',
    ['Which result preserves both changes?',['90','100','110','120'],2,'The net credit is 20 − 10 = 10.'],
    ['What does a zero-row versioned update indicate for an existing account?',['Commit succeeded','Version mismatch','Deadlock proved','Dirty read proved'],1,'The predicate no longer matches; this alone does not prove a deadlock.']],
  ['index','Designing a composite index','A sorted B-tree places equal leading keys together. Equality on the first column can narrow a range scan on the next.',
    'A report selects one customer’s orders in April. Compare indexes (customer, date) and (date, customer).',
    'With customer first, seek to that customer and April 1, then scan until May 1 exclusive. With date first, April entries for many customers interleave. Compare actual rows read and elapsed time on representative data.',
    'An index adds storage and write cost. A report for all customers may benefit more from date first.',
    ['Which leading column groups one customer’s orders?',['Amount','Date','Order number','Customer'],3,'A customer prefix keeps that customer’s keys adjacent.'],
    ['Which boundary covers April timestamps without including May?',['Before May 1','Through May 1 noon','Before April 30','Through April 30 midnight'],0,'An exclusive May 1 bound retains every instant on April 30.']],
])
workshop('mca','systems','Distributed Systems: Reliability Lab','computing',[
  ['quorum','Read and write quorum overlap','For N fixed replicas, R + W > N guarantees a read set intersects every successful write set.',
    'For five replicas, a write needs three acknowledgements. Can a two-replica read miss it?',
    'Write to A, B and C. A read from D and E misses all three. Raising R to three forces at least one shared replica because only two were outside the write set.',
    'Overlap alone does not resolve concurrent versions. A reader needs a sound version selection protocol.',
    ['For N=7, W=4, smallest R guaranteeing overlap?',['2','3','4','5'],2,'Four plus four exceeds seven; three plus four does not.'],
    ['With five replicas and W=3, how many failures can still permit a write?',['Two','Three','Four','Five'],0,'Three reachable replicas are needed, so at most two can be unavailable.']],
  ['retry','Idempotent message processing','A retry must not repeat an already committed business effect. Identify the operation, not merely its delivery attempt.',
    'A worker records a loyalty credit but crashes before acknowledging the message. How can a second delivery be safe?',
    'Give the event a stable ID. In one database transaction insert that unique ID and apply the credit only on a successful insert. Commit before acknowledging. A replay sees the existing ID, skips the credit and acknowledges.',
    'If the effect is external to the database, a local transaction alone cannot make the remote call atomic.',
    ['What must remain unchanged on replay?',['Worker ID','Event ID','Delivery timestamp','Attempt count'],1,'A stable event ID lets the worker recognise the same operation.'],
    ['Why commit the marker and credit together?',['Shorter payload','Fewer replicas','Faster clock','Avoid a marker without its credit'],3,'A crash between separate commits could suppress an unapplied credit.']],
])
workshop('mba','strategy','Competitive Strategy and Pricing','strategy',[
  ['price','Price cuts and required volume','To maintain total contribution, new units = old units × old unit contribution ÷ new unit contribution.',
    'A service sells 800 plans at ₹500 each. Variable cost is ₹300. How many plans at ₹460 preserve contribution?',
    'Current contribution is 800 × ₹200 = ₹160,000. The discounted plan contributes ₹160, so 1,000 plans are needed. The required volume lift is 200 ÷ 800 = 25%.',
    'If servicing 1,000 plans requires a new shift, add that step cost before deciding.',
    ['What if demand reaches only 900 plans?',['₹16,000 short','₹20,000 ahead','Break-even versus old contribution','₹40,000 short'],0,'900 × 160 = 144,000, below 160,000 by 16,000.'],
    ['An extra shift costs ₹8,000. How many more ₹160 contributions cover it?',['8','40','50','80'],2,'8,000 divided by 160 gives 50 additional plans.']],
  ['entry','Market entry under uncertainty','Expected monetary value weights each net payoff by its probability. Compare it with the best alternative, including not entering.',
    'Entry gains ₹12 lakh in strong demand and loses ₹6 lakh otherwise. Strong demand has probability 0.4. What is the risk-neutral decision?',
    'Expected payoff is 0.4 × 12 − 0.6 × 6 = ₹1.2 lakh. Against zero for staying out, enter on expected value. Solving 12p − 6(1−p) = 0 gives a threshold of one third.',
    'A positive expectation does not guarantee liquidity in the loss scenario.',
    ['At p = 0.25, expected payoff in lakh?',['3','1.5','0','−1.5'],3,'3 − 4.5 = −1.5 lakh.'],
    ['What is the most a risk-neutral firm pays for perfect information at p=0.4, in lakh?',['4.8','3.6','1.2','6'],1,'Enter only in strong demand for 4.8 expected; subtract 1.2 without information.']],
])
workshop('mba','analytics','Marketing Analytics and Experiments','management',[
  ['lift','Measuring campaign lift','Absolute lift is the treatment rate minus the control rate. Relative lift divides that difference by the control rate.',
    'In a randomised test 60 of 1,000 controls buy, against 75 of 1,000 treated visitors. Report both lifts.',
    'Rates are 6% and 7.5%. The difference is 1.5 percentage points. Dividing 1.5 by 6 yields 25% relative lift. The sample difference corresponds to 15 more purchases per thousand.',
    'Quantify sampling uncertainty before rolling out. Do not describe a point estimate as guaranteed growth.',
    ['What is the relative increase from 8% to 10%?',['2%','20%','25%','10%'],2,'The two-point change is one quarter of the original 8%.'],
    ['If control conversion is zero, which measure remains defined?',['Relative lift','Absolute lift','Treatment/control ratio','Percentage growth over control'],1,'Subtracting zero works, but dividing by zero does not.']],
  ['retention','Cohort retention and acquisition cost','Retention follows the original cohort; newly acquired customers do not replace lost members in its numerator.',
    'Of 200 January signups, 150 remain active in April. April also has 50 new customers. January acquisition spend was ₹40,000.',
    'April retention for January is 150 ÷ 200 = 75%. January acquisition cost was ₹200 per signup. Allocating the same spend over April survivors gives ₹266.67 per retained member, a different metric.',
    'Define active consistently and compare cohorts at the same age.',
    ['How many January customers are inactive in April?',['50','0','150','200'],0,'Subtract the 150 active members from the original 200.'],
    ['Which denominator measures January acquisition cost per signup?',['April survivors','April signups','All April users plus January signups','January signups'],3,'Acquisition spend must be matched to the cohort it acquired.']],
])
workshop('bca','testing','Programming Lab: Test Design and Debugging','computing',[
  ['bounds','Boundary-value testing','Choose inputs immediately below, on and above each inclusive boundary.',
    'A marks validator accepts integers 0 through 100. Design a small test suite and diagnose a rejection of 100.',
    'Run −1, 0, 1, 99, 100 and 101. Expect reject, accept, accept, accept, accept and reject. If only 100 fails, inspect whether the upper comparison uses < instead of <=. Retest after the change.',
    'Viva: Why add 50.5? Boundary tests alone do not establish the integer requirement.',
    ['Which pair isolates an exclusive upper-bound mistake?',['0 and 1','99 and 100','10 and 20','−2 and −1'],1,'99 and 100 should both pass; a strict less-than test rejects 100.'],
    ['Which case checks type rather than range?',['−1','101','0','12.5'],3,'12.5 is in range but is not an integer.']],
  ['trace','Tracing a loop invariant','Before iteration i, the running total should equal the sum of the first i elements.',
    'Trace a zero-based loop over [4, −1, 6] that stops at i < length − 1.',
    'Start at zero. At i=0 add 4; at i=1 subtract 1. The guard fails at i=2, so the result is 3 instead of 9. Change the guard to i < length and test empty and singleton inputs.',
    'Viva: Why not use <= length? The last valid index is length minus one.',
    ['For [7], what does the faulty loop return?',['0','1','7','8'],0,'The first condition is 0 < 0, so no addition occurs.'],
    ['What is the last valid index of a four-item array?',['1','2','3','4'],2,'Four zero-based positions run from 0 through 3.']],
])
workshop('ba','evidence','Historical Sources and Social Research','learning',[
  ['sources','Corroborating historical claims','A primary source can be direct evidence of intentions without showing actual outcomes.',
    'A municipal notice announces free evening classes. A newspaper repeats it. Can we conclude that attendance rose?',
    'Both texts establish publicity. If the newspaper copied the notice, it is not independent evidence. Compare dated attendance registers before and after launch and check whether enrolment rules changed.',
    'Missing registers are a gap in evidence, not proof of no attendance.',
    ['Which document most directly measures attendance?',['Budget proposal','Signed daily register','Campaign poster','Opening speech'],1,'Daily entries record participation rather than plans.'],
    ['Two reports reproduce the same press note. What is the limitation?',['Different fonts','Different dates','Shared origin','Both are written'],2,'Repeating one account does not provide independent corroboration.']],
  ['sample','Sampling and representation','A convenience sample can exclude groups systematically, even when many people respond.',
    'A library surveys only weekday morning visitors about evening opening. Design a better study.',
    'Workers unable to attend mornings may be missing. Sample from a list of eligible residents across work schedules, include non-users and offer multiple response times. Compare response rates by group.',
    'A larger morning-only sample reduces random variation but not time-based exclusion.',
    ['Who is easiest to overlook?',['Morning regulars','Survey staff','Morning visitors','Evening-only users'],3,'People unable to visit in the morning cannot enter the sample.'],
    ['What improves coverage?',['Include eligible non-users','Survey one morning twice','Discard evening responses','Ask only volunteers on site'],0,'Non-users can report barriers that current visitors do not face.']],
])
workshop('bsc','measurement','Experimental Science and Measurement','science',[
  ['precision','Repeatability and bias','Precision describes agreement among readings. Accuracy concerns agreement with a reference.',
    'A 100.0 g reference gives 101.1, 101.2 and 101.0 g. Estimate the offset and comment on scatter.',
    'The mean is 101.1 g and range 0.2 g. Readings cluster tightly but the mean exceeds the reference by 1.1 g. Check calibration at several masses before applying a constant correction.',
    'Repeating measurements cannot by itself remove a systematic offset.',
    ['What is the estimated bias?',['−1.1 g','0.2 g','+1.1 g','101.1 g'],2,'Mean minus reference is 101.1 − 100.0 g.'],
    ['Which step tests whether the bias changes with load?',['Round all readings','Use several reference masses','Repeat one mass forever','Change the units'],1,'Several known loads reveal whether the deviation depends on mass.']],
  ['density','Bounding density from measurement limits','For positive mass and volume, density rises with mass and falls with volume.',
    'Mass lies between 98 and 102 g and volume between 49 and 51 cm³. Bound the density.',
    'Use 98/51 for the low extreme and 102/49 for the high extreme. Rounding outward to three decimals gives 1.921 to 2.082 g/cm³. The central estimate is 100/50 = 2 g/cm³.',
    'These are conservative limits, not probabilities or a confidence interval.',
    ['Which combination gives maximum density?',['102 g, 49 cm³','98 g, 49 cm³','102 g, 51 cm³','98 g, 51 cm³'],0,'Maximise the numerator and minimise the positive denominator.'],
    ['Doubling both mass and volume does what to density?',['Doubles it','Halves it','Quadruples it','Leaves it unchanged'],3,'The common factor cancels in the ratio.']],
])
workshop('mcom','group','Group Reporting: Consolidation Adjustments','commerce',[
  ['stock','Unrealised intragroup profit','In consolidated accounts, inventory should reflect cost to the group, not profit on a transfer within it.',
    'A parent transfers goods costing ₹80,000 to its subsidiary for ₹100,000. One quarter remains unsold externally. Ignore tax.',
    'Transfer profit is ₹20,000. One quarter, ₹5,000, remains unrealised. Reduce closing inventory from ₹25,000 to ₹20,000 and reduce consolidated profit by ₹5,000 in the transfer period.',
    'A 25% markup on cost is a 20% margin on transfer price. Do not apply the markup directly to closing transfer value.',
    ['If half remains, what profit is unrealised?',['₹40,000','₹10,000','₹20,000','₹50,000'],1,'Half of the total transfer profit of ₹20,000 remains.'],
    ['When all units are sold externally, how much unrealised inventory profit remains?',['₹5,000','₹20,000','Zero','₹80,000'],2,'No inventory from the transfer remains inside the group.']],
  ['nci','Attributing post-acquisition earnings','Allocate adjusted subsidiary profit between the parent and non-controlling interests according to their economic shares.',
    'A parent owns 80% throughout the year. Subsidiary profit is ₹600,000 before an additional ₹50,000 consolidation depreciation charge. Ignore tax.',
    'Adjusted subsidiary profit is ₹550,000. Allocate ₹110,000 to NCI and ₹440,000 to the parent. The two shares reconcile to the full adjusted profit.',
    'Do not allocate 20% of the parent’s own earnings to the subsidiary’s minority shareholders.',
    ['At 75% ownership, what is the NCI percentage?',['75%','20%','100%','25%'],3,'The outside economic interest is the remaining quarter.'],
    ['Which amount is allocated in the original case?',['₹550,000','₹600,000','₹50,000','₹440,000'],0,'Additional depreciation is deducted before attribution.']],
])
workshop('bba','operations','Operations Lab: Capacity and Service Flow','operations',[
  ['flow','Identifying a bottleneck','For sequential stages with no losses, sustained throughput cannot exceed the lowest stage capacity.',
    'Intake handles 30 applications per hour, review 18 and approval 24. Demand is 25 per hour. Where should one additional reviewer work?',
    'Review limits output to 18. If another reviewer doubles review capacity to 36, approval becomes the constraint at 24. With unchanged demand the queue still grows by one application per hour overall.',
    'Improving intake alone would not increase completed applications.',
    ['What is initial maximum sustained output per hour?',['18','24','25','30'],0,'Review has the smallest capacity.'],
    ['After doubling review capacity, which stage limits throughput?',['Intake','Review','Approval','None'],2,'Approval at 24 is slower than intake at 30 and review at 36.']],
  ['little','Connecting inventory and time','Little’s law: average number in a stable system = throughput rate × average time in that system.',
    'A stable clinic completes 12 appointments an hour. Patients spend 25 minutes on average from arrival to exit. Estimate the average count inside.',
    'Convert 25 minutes to 25/60 hours. Multiply by 12 to obtain five patients, including those being served. For a waiting-room count use only time spent waiting.',
    'Use matching system boundaries and a stable observation period, not an expanding backlog.',
    ['At 12 per hour and 10 minutes waiting, average queue size?',['1','2','5','10'],1,'12 × 10/60 gives two waiting patients.'],
    ['At six completions per hour and three inside on average, mean time?',['3 minutes','6 minutes','18 minutes','30 minutes'],3,'Three divided by six is half an hour.']],
])
workshop('bcom','reconcile','Accounting Lab: Reconciliation and Cut-off','commerce',[
  ['bank','Reconciling bank timing differences','Start with one balance and explain the differences from its perspective. Record bank-only charges in the cash book first.',
    'Cash book shows a positive ₹20,000 before a ₹200 bank fee. Deposits in transit are ₹3,000 and issued cheques not presented total ₹1,500. Find the statement balance.',
    'Update the book to ₹19,800. The bank has not credited ₹3,000 but has not yet deducted ₹1,500 either. Statement balance = 19,800 − 3,000 + 1,500 = ₹18,300.',
    'Do not record the outstanding cheques a second time in the cash book.',
    ['Which item needs a new book entry?',['Outstanding cheque','Deposit already recorded','Unrecorded bank fee','Opening balance agreed'],2,'The fee is absent from the book, unlike timing differences.'],
    ['What is the adjusted book balance?',['₹19,800','₹18,300','₹20,200','₹17,000'],0,'Deduct only the ₹200 fee from ₹20,000.']],
  ['cutoff','Year-end expense cut-off','Accrual accounting recognises services when consumed, not simply when cash is paid.',
    'A ₹12,000 electricity invoice received in April covers March usage. Books close on 31 March. What entries are needed?',
    'On 31 March debit electricity expense and credit accrued expenses ₹12,000. When paid in April, debit the liability and credit bank if no reversing entry was made. March bears the expense once.',
    'Check the service period and whether an automatic reversal has already occurred.',
    ['Omitting the accrual does what to March profit?',['Reduces it ₹12,000','No effect','Doubles it','Overstates it ₹12,000'],3,'Omitted expense leaves profit too high.'],
    ['Without reversal, which account is debited on settlement?',['Electricity expense','Accrued expenses','Bank','Capital'],1,'Debit the existing liability to clear it; do not repeat the expense.']],
])
