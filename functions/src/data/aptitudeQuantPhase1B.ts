// functions/src/data/aptitudeQuantPhase1B.ts
//
// Phase 1B of the 147-topic master syllabus coverage: Quantitative Aptitude
// topics 16–27 that had no live home of their own because their content sat
// inside bundled topics. Nothing is discarded — CI content moves out of
// "Simple & Compound Interest", wages out of "Time & Work", trains out of
// "Speed, Time & Distance"; Races and Games is fresh. Every explanationMd is
// written against its V2 formula-pattern board (`quant-1b.json`): the
// "Reading the board" section names the three taped cards and the exam trap
// exactly as the illustration shows them.

import type { PrepTopic } from '../prepShared'
import { subs, topic, QA_SUBJECT_ID } from './aptitudeShared'

const S = QA_SUBJECT_ID

const M2 = 'Module 2: Percentages & Commercial Arithmetic'
const M3 = 'Module 3: Time, Speed & Work'

const qaCompoundInterest = topic({
  id: 'qa-compound-interest',
  subjectId: S,
  title: 'Compound Interest',
  moduleNumber: 2,
  moduleName: M2,
  order: 17,
  difficulty: 'core',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-ci-01', 'q-qa-ci-02', 'q-qa-ci-03'],
  subtopicDetails: subs('qa-compound-interest', [
    [
      'Compound amount — annual compounding',
      'A = P(1 + R/100)ⁿ for n years at an annual rate. Interest is computed on the previous year\'s amount, so the growth is exponential, not linear. Every CI question starts from this formula.',
    ],
    [
      'Half-yearly and quarterly compounding',
      'Half-yearly: rate halves and time doubles — A = P(1 + R/200)^(2n). Quarterly: rate quarters and time quadruples. Converting the period correctly is the whole question in most exam items.',
    ],
    [
      'Difference between CI and SI',
      'For two years the difference is P(R/100)², i.e. SI on the first year\'s interest. For three years it is P(R/100)²(3 + R/100). These shortcuts replace two full computations.',
    ],
    [
      'Effective annual rate',
      'Half-yearly compounding at nominal R% gives an effective rate of (1 + R/200)² − 1 per year, always higher than R. Compare schemes on the effective rate, never the printed one.',
    ],
    [
      'Instalments and depreciation',
      'A loan repaid in equal instalments: P = instalment × [annuity factor]. Depreciation is compound decay: value = P(1 − R/100)ⁿ — the same engine running backwards.',
    ],
  ]),
  explanationMd: `# Compound Interest

![Compound Interest Diagram](qa-compound-interest.webp)

The board below wires the whole topic: **card 1 — the compound amount** (A = P(1 + R/100)ⁿ), **card 2 — the CI − SI shortcut** (P(R/100)² for two years), **card 3 — the effective rate** for comparing compounding periods. The **exam trap** strip warns: half-yearly compounding halves the rate AND doubles the time exponent.

### Reading the board
- **Card 1 — Compound amount**: interest earns interest; the power n counts compounding periods.
- **Card 2 — CI − SI**: for two years the gap is P(R/100)² — one line instead of two full solutions.
- **Card 3 — Effective rate**: (1 + R/200)² − 1 per year for half-yearly — compare schemes on this.
- **Exam trap (bottom strip)**: "half-yearly" means rate ÷ 2 and periods × 2 together; doing only one is the classic blunder.

### Why it matters
CI is the backbone of every growth, depreciation and instalment question in campus papers — and the CI-vs-SI difference is one of the most repeated two-mark items in the entire quantitative section.

### Core method
1. Write P, R and the compounding period; convert R and n to that period.
2. Apply A = P(1 + r)ⁿ; subtract P for the interest.
3. For instalments or depreciation, run the same engine with the right sign.

### Worked solutions
1. **₹8000 at 10% for 2 years, compounded annually.** A = 8000 × 1.1² = 9680 → CI = ₹1680 (SI would be 1600; difference = 8000 × 0.01 = 80 ✓).
2. **₹5000 at 12% half-yearly for 1 year.** r = 6%, periods = 2 → A = 5000 × 1.06² = 5618 → CI = ₹618.

### Shortcuts & error traps
- CI − SI (2 years) = P(R/100)²; (3 years) = P(R/100)²(3 + R/100).
- Doubling time at compound growth ≈ 72/R years (rule of 72) — good enough for option elimination.
- A machine worth ₹P depreciating R% a year is worth P(1 − R/100)ⁿ — same formula, negative growth.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): Derive the difference between CI and SI on P at R% for two years.**
*Model answer:* SI total = 2PR/100. CI: year-1 interest PR/100; year-2 interest (P + PR/100)R/100 = PR/100 + PR²/10000. So CI = 2PR/100 + PR²/10000 and CI − SI = P(R/100)² — exactly the SI on the first year's interest. Example: P = 8000, R = 10% → difference 8000 × 0.01 = ₹80.

**Q2 (2 marks): Find the effective annual rate when 12% is compounded half-yearly.**
*Model answer:* (1 + 0.06)² − 1 = 0.1236 = 12.36%.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-ci-1',
      label: 'Compound amount',
      formula: 'A = P(1 + R/100)ⁿ;  CI = A − P',
      exampleQ: '₹8000 at 10% for 2 years?',
      exampleA: 'A = 8000 × 1.21 = 9680 → CI = ₹1680.',
    },
    {
      id: 'f-qa-ci-2',
      label: 'CI − SI difference',
      formula: '2 yrs: P(R/100)²;  3 yrs: P(R/100)²(3 + R/100)',
      exampleQ: 'Difference on ₹5000 at 4% for 2 years?',
      exampleA: '5000 × (0.04)² = ₹8.',
    },
    {
      id: 'f-qa-ci-3',
      label: 'Half-yearly compounding',
      formula: 'A = P(1 + R/200)^(2n)',
      exampleQ: '₹10000 at 20% for 1 year, half-yearly?',
      exampleA: 'A = 10000 × 1.1² = 12100 → CI = ₹2100 (vs 2000 annual).',
    },
  ],
  tricks: [
    {
      id: 't-qa-ci-1',
      title: 'Effective-rate table',
      trick: 'Half-yearly at 20% = 21% effective; at 10% = 10.25%. Memorise a few pairs and compare schemes instantly.',
      whenToUse: '"Which scheme is better" comparison MCQs.',
    },
    {
      id: 't-qa-ci-2',
      title: 'Rule of 72',
      trick: 'Doubling time in years ≈ 72/R at compound growth. At 8% money doubles in about 9 years.',
      whenToUse: 'Estimation questions about time to double or grow.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-ci-1',
      step: 'Step 1: Fix the compounding period',
      detail: 'Annual, half-yearly or quarterly — rewrite R per period and n as the number of periods before touching the formula.',
      questionType: 'All CI MCQs',
    },
    {
      id: 'h-qa-ci-2',
      step: 'Step 2: Compute the amount, then the interest',
      detail: 'A = P(1 + r)ⁿ first; interest is A − P. For CI-vs-SI questions use the difference shortcut instead.',
      questionType: 'Amount / interest / difference',
    },
    {
      id: 'h-qa-ci-3',
      step: 'Step 3: For instalments, discount each payment',
      detail: 'Every instalment is discounted back at the same rate; the sum of discounted instalments equals the principal.',
      questionType: 'Instalments / depreciation',
    },
  ],
})

const qaWorkWages = topic({
  id: 'qa-work-wages',
  subjectId: S,
  title: 'Work and Wages',
  moduleNumber: 3,
  moduleName: M3,
  order: 21,
  difficulty: 'core',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-ww-01', 'q-qa-ww-02', 'q-qa-ww-03'],
  subtopicDetails: subs('qa-work-wages', [
    [
      'Wages in the ratio of work done',
      'Wages always divide in the ratio of WORK DONE — not in the ratio of days attended unless the work per day is equal. Two men working together share the wage by their contribution to the finished job.',
    ],
    [
      'Wages with unequal days',
      'When workers join for different numbers of days, the share ratio is (work per day × days) for each person. Convert everyone to work-units first, then divide the wage.',
    ],
    [
      'Alternate-day and shift work',
      'For alternating schedules, compute the work completed per cycle (two days here) and read off which cycle finishes the job — the last worker\'s wage covers only the days actually worked.',
    ],
    [
      'A leaves midway — wage settlement',
      'The departing worker earns only for the days worked; the remainder splits between the others by their work ratio. "A leaves with permission" classics use exactly this rule.',
    ],
    [
      'Bonus and efficiency-based shares',
      'When efficiency differs, wages divide by efficiency × time. A bonus proportional to output follows the same ratio — the wage engine is always total-to-share conversion.',
    ],
  ]),
  explanationMd: `# Work and Wages

![Work and Wages Diagram](qa-work-wages.webp)

The board below is the wage engine: **card 1 — wages follow work done** (share = work ratio), **card 2 — the wage unit** (total wage ÷ total work = pay per work-unit), **card 3 — leaves midway** (days actually worked only). The **exam trap** strip warns: attendance is not contribution — wages split by work, not by presence.

### Reading the board
- **Card 1 — Work ratio**: convert each worker to work-units (rate × days) and split the wage by those units.
- **Card 2 — Wage unit**: total wage ÷ total work gives a per-unit rate that answers every share question in one multiply.
- **Card 3 — Midway exit**: the leaver's share covers only days worked; the rest divides among those who stayed.
- **Exam trap (bottom strip)**: wages follow WORK done — equal days ≠ equal shares when rates differ.

### Why it matters
Wage questions are Time-and-Wear arithmetic with a money wrapper. Once the work ratio is built, the split is one division — examiners test whether you compute work first or naively divide by headcount.

### Core method
1. Build each person's work-units: rate × days worked.
2. Wage share = (my units / total units) × total wage.
3. For midway exits, settle the leaver first, then split the rest.

### Worked solutions
1. **A does a job in 12 days, B in 18; they finish together for ₹1400.** Work ratio 3 : 2 (LCM 36 → rates 3 and 2) → A gets ₹840, B ₹560.
2. **A works 4 days then leaves; B finishes the remaining work alone (B alone needs 18 days total for the job; A needs 12).** A does 4/12 = 1/3; B does 2/3 → split 1400 in 1 : 2 → A ₹466.67, B ₹933.33.

### Shortcuts & error traps
- Total wage ÷ total work = wage per work-unit; every question then becomes one multiply.
- "Leaves with permission" → the leaver still earns for days worked (classic question family).
- If two workers' day-ratios are given with equal wage, their work rates are in the inverse day ratio.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): A can finish a job in 10 days and B in 15 days. They work together and the total wage is ₹2500. Find each share and justify the ratio.**
*Model answer:* Total work = LCM(10, 15) = 30 units. A's rate = 3 units/day, B's = 2 units/day. Together they create 5 units per day; the split is by contribution 3 : 2. A gets 3/5 × 2500 = ₹1500, B gets ₹1000. Marks for the LCM setup, the ratio and both shares.

**Q2 (2 marks): A works 3 days and leaves; B alone finishes in 12 more days. If B alone needs 15 days for the whole job, what fraction did A complete?**
*Model answer:* B does 12/15 = 4/5 of the job → A completed 1/5.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-ww-1',
      label: 'Wage share',
      formula: 'share = (my work / total work) × total wage',
      exampleQ: 'A : B work 3 : 2, wage ₹1400?',
      exampleA: 'A gets 3/5 × 1400 = ₹840.',
    },
    {
      id: 'f-qa-ww-2',
      label: 'Work-unit method',
      formula: 'work-units = rate × days;  wage/unit = total wage ÷ Σ units',
      exampleQ: 'Rates 3 and 2 for 4 days each, wage ₹2000?',
      exampleA: 'Units 12 and 8 → per-unit ₹100 → ₹1200 and ₹800.',
    },
    {
      id: 'f-qa-ww-3',
      label: 'Leaves midway',
      formula: 'leaver share = rate × days worked; rest splits by remaining work',
      exampleQ: 'A works 4 of 12 days then leaves?',
      exampleA: 'A earns for 1/3 of the work; the other 2/3 splits among the rest.',
    },
  ],
  tricks: [
    {
      id: 't-qa-ww-1',
      title: 'Convert to work-units first',
      trick: 'Before any ratio, write each worker as (units per day × days). Every wage question reduces to one division once units exist.',
      whenToUse: 'All wage distribution problems.',
    },
    {
      id: 't-qa-ww-2',
      title: 'Permission clause',
      trick: '"Leaves with permission" means the leaver is still paid for days worked; "asked to leave" means forfeited. Read the clause before splitting.',
      whenToUse: 'Midway-exit word problems.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-ww-1',
      step: 'Step 1: Build work-units for everyone',
      detail: 'Rate from days-alone data (LCM total work), then rate × days each person worked.',
      questionType: 'All wage MCQs',
    },
    {
      id: 'h-qa-ww-2',
      step: 'Step 2: Settle exits first',
      detail: 'Anyone leaving mid-job takes pay for their units; the remaining wage divides among the rest.',
      questionType: 'Leaves midway',
    },
    {
      id: 'h-qa-ww-3',
      step: 'Step 3: Split and verify',
      detail: 'Shares must sum to the total wage — the fastest check in the paper.',
      questionType: 'All',
    },
  ],
})

const qaTrains = topic({
  id: 'qa-trains',
  subjectId: S,
  title: 'Problems on Trains',
  moduleNumber: 3,
  moduleName: M3,
  order: 23,
  difficulty: 'core',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-tn-01', 'q-qa-tn-02', 'q-qa-tn-03'],
  subtopicDetails: subs('qa-trains', [
    [
      'Train crossing a pole or a standing man',
      'The train covers its own length: time = length / speed. A pole, a man or a signal post has zero width — the crossing distance is exactly the train\'s length.',
    ],
    [
      'Train crossing a platform, bridge or tunnel',
      'The train covers (its length + platform length). The extra length is the whole twist of the question — forgetting it is the most common error.',
    ],
    [
      'Two trains — opposite and same direction',
      'Opposite directions: relative speed = v₁ + v₂ and the crossing distance is the sum of lengths. Same direction: relative speed = v₁ − v₂.',
    ],
    [
      'Train and a moving man',
      'Running in the same direction subtracts the man\'s speed; running towards the train adds it. The crossing time changes accordingly — often asked as a ratio.',
    ],
    [
      'Relative speed from crossing times',
      'Given crossing times of the same train against two objects, set up length = time × relative speed twice and divide the equations to eliminate the length.',
    ],
  ]),
  explanationMd: `# Problems on Trains

![Problems on Trains Diagram](qa-trains.webp)

The board below is the complete crossing toolkit: **card 1 — pole/man** (distance = train length), **card 2 — platform/bridge** (distance = train + platform), **card 3 — two trains** (lengths add; speeds add or subtract). The **exam trap** strip warns: same direction means speeds SUBTRACT.

### Reading the board
- **Card 1 — Pole or man**: t = L/v — the train just clears its own length.
- **Card 2 — Platform**: t = (L + P)/v — never forget the platform's length.
- **Card 3 — Two trains**: (L₁ + L₂) at v₁ + v₂ (opposite) or v₁ − v₂ (same).
- **Exam trap (bottom strip)**: same direction = subtract speeds; a running man changes the relative speed too.

### Why it matters
Train questions are pure relative-speed arithmetic with one twist: the crossing distance counts lengths. Nearly every campus paper carries one — solvable in three lines once the distance is named correctly.

### Core method
1. Name the crossing distance: own length, or sum of lengths.
2. Pick the relative speed: add (opposite) or subtract (same direction).
3. Time = distance ÷ speed — after converting km/h to m/s (× 5/18).

### Worked solutions
1. **A 180 m train at 54 km/h crosses a pole.** Speed = 15 m/s → time = 180/15 = 12 s.
2. **Two trains, 120 m and 180 m, at 42 and 30 km/h opposite.** Relative 72 km/h = 20 m/s; distance 300 m → 15 s.

### Shortcuts & error traps
- km/h → m/s: multiply by 5/18. Mixing units is the costliest slip in the topic.
- "Crosses a man running at x m/s" — replace the train speed with the relative speed.
- A train crossing two poles 300 m apart in 30 s travels 300 m + own length? No — pole-to-pole is pure 300 m; only platforms add length.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): A 240 m train at 72 km/h crosses a 360 m platform. Find the time, and explain why the lengths add.**
*Model answer:* 72 km/h = 20 m/s. The train is crossing when its last carriage clears the far end of the platform, so the distance covered = 240 + 360 = 600 m. Time = 600/20 = 30 s. The lengths add because the engine must travel the platform AND the full train length beyond it.

**Q2 (2 marks): Two trains of 150 m each run towards each other at 36 and 54 km/h. When do they cross?**
*Model answer:* Relative speed 90 km/h = 25 m/s; distance 300 m → 12 s.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-tn-1',
      label: 'Crossing a pole / platform',
      formula: 't = L/v;  t = (L + P)/v',
      exampleQ: '180 m train at 15 m/s over a 120 m platform?',
      exampleA: 't = 300/15 = 20 s.',
    },
    {
      id: 'f-qa-tn-2',
      label: 'Two trains crossing',
      formula: 't = (L₁ + L₂) / (v₁ ± v₂)',
      exampleQ: '120 m + 180 m trains, 20 m/s opposite?',
      exampleA: '300/20 = 15 s.',
    },
    {
      id: 'f-qa-tn-3',
      label: 'Unit conversion',
      formula: 'km/h × 5/18 = m/s',
      exampleQ: '72 km/h in m/s?',
      exampleA: '72 × 5/18 = 20 m/s.',
    },
  ],
  tricks: [
    {
      id: 't-qa-tn-1',
      title: 'Lengths add, speeds decide',
      trick: 'Crossing distance always includes every length involved; the direction decides + or − between speeds. Write both lines before computing.',
      whenToUse: 'Every crossing problem with two bodies.',
    },
    {
      id: 't-qa-tn-2',
      title: 'Running man ratios',
      trick: 'Time with a running man : time against = (v − u) : (v + u) inverted — the length cancels, so ratios come straight from speeds.',
      whenToUse: '"Compare the crossing times" MCQs.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-tn-1',
      step: 'Step 1: Convert speeds to m/s',
      detail: '× 5/18 first, once, for every speed in the problem. Lengths are in metres already.',
      questionType: 'All train MCQs',
    },
    {
      id: 'h-qa-tn-2',
      step: 'Step 2: Write the crossing distance',
      detail: 'Own length for poles/men; sum of lengths for platforms and oncoming trains.',
      questionType: 'Crossing distance',
    },
    {
      id: 'h-qa-tn-3',
      step: 'Step 3: Combine and divide',
      detail: 'Relative speed = sum (opposite) or difference (same direction); time = distance ÷ speed.',
      questionType: 'All',
    },
  ],
})

const qaRacesGames = topic({
  id: 'qa-races-games',
  subjectId: S,
  title: 'Races and Games',
  moduleNumber: 3,
  moduleName: M3,
  order: 25,
  difficulty: 'core',
  examFrequency: 'moderate',
  featuredQuestionIds: ['q-qa-rg-01', 'q-qa-rg-02', 'q-qa-rg-03'],
  subtopicDetails: subs('qa-races-games', [
    [
      'A beats B by x metres',
      'In a 100 m race, "A beats B by 10 m" means when A finishes 100 m, B has covered 90. Convert the margin to a time via the winner\'s speed before comparing.',
    ],
    [
      'Dead heat and time-ratio form',
      'If A gives B a start and they tie, their speed ratio equals the distance ratio. Time taken for the same distance is inversely proportional to speed — the base of every race conversion.',
    ],
    [
      'Games of points',
      'In tennis-style scoring, a game to n points where you must win by two: model the states (deuce, advantage) or use the direct formula for reaching n first. Badminton "best of three" uses combinations of game wins.',
    ],
    [
      'Circular track races',
      'Runners meet when the faster gains a full lap: meeting time = track length / (speed difference). "How often do they meet at the start" uses the LCM of lap times.',
    ],
    [
      'Start advantages — A gives B a start',
      'A start of x metres shortens B\'s distance; a start of t seconds shortens B\'s time. Convert one into the other with B\'s speed before applying ratios.',
    ],
  ]),
  explanationMd: `# Races and Games

![Races and Games Diagram](qa-races-games.webp)

The board below compresses the race engine: **card 1 — margins in metres** (winner finishes; the loser is x behind), **card 2 — convert margin to time** (via the winner's speed), **card 3 — circular tracks** (meet when the faster gains a lap). The **exam trap** strip warns: a margin in metres is not a margin in time — always convert before comparing.

### Reading the board
- **Card 1 — Margin**: "beats by 10 m in 100 m" means B ran 90 when A ran 100.
- **Card 2 — Convert first**: margin ÷ winner's speed = time gap; that is the comparable quantity.
- **Card 3 — Circular**: meet time = track length ÷ speed difference; start-line reunions use LCM of lap times.
- **Exam trap (bottom strip)**: metres ≠ seconds; convert margins to time (or to distance for one common speed) before any ratio.

### Why it matters
Race questions look exotic but reduce to speed-ratio arithmetic. They appear as two-mark warm-ups in placement papers and as part of "time-speed-distance" sets — cheap marks with the margin conversion in hand.

### Core method
1. Translate the margin: who ran what distance when the winner finished.
2. Build the speed ratio from the distances covered in equal time.
3. Apply to the asked quantity — time gaps, start lengths or meeting counts.

### Worked solutions
1. **In a 200 m race A beats B by 20 m. Speed ratio A : B?** Equal time: A 200, B 180 → 10 : 9.
2. **On a 400 m track P (8 m/s) and Q (6 m/s) start together.** Meet when P gains 400 m: 400/2 = 200 s; at the start line again after LCM(50, 66.6̄)… simpler: lap times 50 s and 66.67 s → reunite at the start after 200 s (4 laps vs 3 laps).

### Shortcuts & error traps
- Margin to ratio: speeds = winner distance : loser distance in equal time.
- "A can give B 20 m in 100" → speeds 100 : 80 = 5 : 4.
- Points games with "win by 2" — count deuce states; direct formulas miss the tie-break states.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): In a 100 m race A beats B by 10 m and beats C by 25 m. By how much does B beat C over 100 m?**
*Model answer:* In A's 100 m of time, B runs 90 and C runs 75 — so B : C = 90 : 75 = 6 : 5. When B runs 100, C runs 100 × 5/6 = 83.33 → B beats C by 16⅔ m. Marks for the equal-time frame and the conversion.

**Q2 (2 marks): Two runners on a 500 m track at 7 m/s and 5 m/s. How long until the faster is one lap ahead?**
*Model answer:* 500 / (7 − 5) = 250 s.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-rg-1',
      label: 'Margin to speed ratio',
      formula: 'speeds = distance winner : distance loser (equal time)',
      exampleQ: 'A beats B by 10 m in 100 m?',
      exampleA: 'A : B = 100 : 90 = 10 : 9.',
    },
    {
      id: 'f-qa-rg-2',
      label: 'Circular meeting time',
      formula: 't = track length / (faster − slower)',
      exampleQ: '500 m track, 7 m/s vs 5 m/s?',
      exampleA: '500/2 = 250 s to one lap ahead.',
    },
    {
      id: 'f-qa-rg-3',
      label: 'Start advantage conversion',
      formula: 'x metres start = x / B\'s speed seconds of time start',
      exampleQ: 'B runs 5 m/s and gets a 20 m start?',
      exampleA: '20/5 = 4 s of time advantage.',
    },
  ],
  tricks: [
    {
      id: 't-qa-rg-1',
      title: 'One equal-time frame',
      trick: 'Put every racer on the same clock: "when A finished, B had run X". All ratios come from that single frame.',
      whenToUse: 'Every "beats by" question.',
    },
    {
      id: 't-qa-rg-2',
      title: 'Starts convert',
      trick: 'Translate metre starts to second starts (or vice versa) with the receiver\'s speed before computing — mixing the two is the standard trap.',
      whenToUse: '"A gives B a start" problems.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-rg-1',
      step: 'Step 1: Fix the finish frame',
      detail: 'Write who covered what distance in the time the winner covered the full race.',
      questionType: 'Margin problems',
    },
    {
      id: 'h-qa-rg-2',
      step: 'Step 2: Build ratios or times',
      detail: 'Speed ratios from equal-time distances; time gaps from margins ÷ speed.',
      questionType: 'Ratios and gaps',
    },
    {
      id: 'h-qa-rg-3',
      step: 'Step 3: Answer in the asked unit',
      detail: 'Convert back to metres or seconds as the question asks — options are designed around the unit trap.',
      questionType: 'All',
    },
  ],
})

export const QUANT_PHASE1B_TOPICS: PrepTopic[] = [
  qaCompoundInterest,
  qaWorkWages,
  qaTrains,
  qaRacesGames,
]
