// functions/src/data/aptitudeQuantPhase1A.ts
//
// Phase 1A of the 147-topic master syllabus coverage: the Quantitative
// Aptitude topics 1–15 that had no live home of their own because their
// content sat inside bundled topics. Nothing here is discarded legacy
// content — subtopic briefs, formulas and tricks moved out of
// `aptitudeQuantSeedData.ts` (Divisibility ← Number System, Fractions ←
// Simplification, Surds←Logs split, Partnership ← Ratio, Discount ←
// Profit & Loss) plus fresh briefs for Approximation, Roots and Logarithms.
//
// Every explanationMd is written against its V2 formula-pattern board
// (`quant-1a.json` in scripts/visual-boards): the "Reading the board"
// section names the three taped cards and the exam trap exactly as the
// illustration shows them, so text and diagram always teach together.

import type { PrepTopic } from '../prepShared'
import { subs, topic, QA_SUBJECT_ID } from './aptitudeShared'

const S = QA_SUBJECT_ID

const M1 = 'Module 1: Number Systems'
const M2 = 'Module 2: Percentages & Commercial Arithmetic'

const qaDivisibilityRules = topic({
  id: 'qa-divisibility-rules',
  subjectId: S,
  title: 'Divisibility Rules',
  moduleNumber: 1,
  moduleName: M1,
  order: 3,
  difficulty: 'basic',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-dr-01', 'q-qa-dr-02', 'q-qa-dr-03'],
  subtopicDetails: subs('qa-divisibility-rules', [
    [
      'Rules for 2, 3, 4, 5, 6, 8, 9, 10',
      'By 2/5/10 look at the last digit. By 4/25 the last two digits. By 8/125 the last three digits. By 3/9 the digit sum must be divisible by 3/9. By 6 the number must pass both the 2-rule and the 3-rule. These are the fastest option-eliminators in the paper.',
    ],
    [
      'Rules for 7, 11, 13',
      'By 11 the (sum of odd-place digits) − (sum of even-place digits) must be 0 or a multiple of 11. By 7: double the last digit and subtract it from the rest, repeating until small. By 13: multiply the last digit by 4 and add to the rest, repeating.',
    ],
    [
      'Grouping method for large numbers',
      'Split the number into 3-digit blocks from the right and take the alternating sum; the result keeps the same remainder on division by 7, 11 and 13. For 1001 = 7 × 11 × 13 this turns giant numbers into a single subtraction.',
    ],
    [
      'Remainders through divisibility',
      'To find a remainder quickly, subtract the nearest convenient multiple: e.g. 7285 mod 7 — 7000 is a multiple, so the remainder of 285 is the answer (285 = 7 × 40 + 5 → 5). Digit-sum and alternating-sum rules also give the remainder for 3/9 and 11 directly.',
    ],
    [
      'Applications in simplification',
      'Cancel common factors instantly while simplifying fractions; find a missing digit forced by a divisibility condition; find the least number to add or subtract so a value becomes divisible. These three question shapes repeat in every placement paper.',
    ],
  ]),
  explanationMd: `# Divisibility Rules

![Divisibility Rules Diagram](qa-divisibility-rules.webp)

The board below is the whole topic in one look: **card 1 — last-digit rules** (2, 5, 10, 4, 8), **card 2 — digit-sum rules** (3, 9, 6) and **card 3 — special rules** (7, 11, 13), with the **exam trap** strip warning that 6 needs BOTH tests and that remainder 0 still counts as divisible.

### Reading the board
- **Card 1 — Last-digit rules**: 2/5/10 read the final digit; 4 reads the final two; 8 the final three.
- **Card 2 — Digit-sum rules**: 3/9 use the digit sum; 6 = 2-rule AND 3-rule together.
- **Card 3 — Special rules**: 11 uses the alternating-sum difference; 7 and 13 use the multiply-and-subtract / multiply-and-add loop.
- **Exam trap (bottom strip)**: a number passing only one half of a two-part rule is NOT divisible — the classic 6 and 12 mistakes.

### Why it matters
Divisibility questions are really *option-elimination* questions. A student who checks rules can reject three choices in ten seconds; a student who divides longhand loses the minute. The rules also underpin simplification, HCF-LCM and remainder work.

### Core method
1. **Read the divisor** and pick the matching rule (last-digit, digit-sum, or special).
2. **Apply it mechanically** — no dividing. For 7/13 loop until the number is small.
3. **For "least to add/subtract"** find the remainder first: answer = divisor − remainder (or the remainder itself, for subtraction).

### Worked solutions
1. **Is 4,57,612 divisible by 11?** Odd-place sum = 2+6+5 = 13; even-place sum = 1+7+4 = 12; difference = 1 → not divisible by 11 (remainder 1).
2. **Least number to add to 4,576 to make it divisible by 8:** last three digits 576 ÷ 8 = 72 exactly — already divisible, so add 0. If it were 578, the answer would be 8 − 2 = 6.

### Shortcuts & error traps
- The 6-rule is two rules (2 and 3) — 54 passes both; 36 is fine; 42 fine; 33 fails the 2-rule.
- For 11 keep the SIGN of (odd − even); remainder 0 means divisible.
- 1001 = 7 × 11 × 13 — the alternating 3-digit-block sum inherits the same remainders.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): State the divisibility rule for 9 and justify it.**
*Model answer:* A number is divisible by 9 iff its digit sum is. Write N = aₙ10ⁿ + ... + a₁10 + a₀. Since 10 ≡ 1 (mod 9), every power of 10 ≡ 1, so N ≡ aₙ + ... + a₁ + a₀ (mod 9). Hence N leaves the same remainder as its digit sum, and is divisible by 9 exactly when the digit sum is. (Full marks for the statement plus the modular justification or a numerical example like 987 → 24 → 6.)

**Q2 (2 marks): Find the least number to subtract from 1234 to make it divisible by 11.**
*Model answer:* Alternating sum = (4+2) − (3+1) = 2. The remainder on dividing 1234 by 11 is 2, so subtract 2 to reach 1232 = 11 × 112.

### Past-paper note
Questions here are practice-standard and exam-pattern based (placement aptitude papers); no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-dr-1',
      label: 'Digit-sum rules (3 and 9)',
      formula: 'N mod 3 = (digit sum) mod 3;  N mod 9 = (digit sum) mod 9',
      exampleQ: 'Is 714 divisible by 3?',
      exampleA: 'Digit sum 7+1+4 = 12, and 12 ÷ 3 = 4 — yes, 714 = 3 × 238.',
    },
    {
      id: 'f-qa-dr-2',
      label: 'Alternating-sum rule (11)',
      formula: 'N mod 11 = (sum of odd-place digits − sum of even-place digits) mod 11',
      exampleQ: 'Remainder of 81236 on division by 11?',
      exampleA: '(6+2+8) − (3+1) = 16 − 4 = 12 → 12 mod 11 = 1.',
    },
    {
      id: 'f-qa-dr-3',
      label: 'Least to add / subtract',
      formula: 'to ADD: divisor − remainder;  to SUBTRACT: remainder',
      exampleQ: 'Least to add to 7846 so it is divisible by 13?',
      exampleA: '7846 = 13 × 603 + 7, so add 13 − 7 = 6 (7852 = 13 × 604).',
    },
  ],
  tricks: [
    {
      id: 't-qa-dr-1',
      title: 'Three-digit block alternating sum',
      trick: 'For divisibility (or remainder) by 7, 11 or 13 on a large number, take 3-digit blocks from the right with alternating signs and add; the small result has the same remainder.',
      whenToUse: 'Numbers with 6+ digits and divisor 7, 11 or 13 — especially 1001-family divisors.',
    },
    {
      id: 't-qa-dr-2',
      title: 'Two-part rule check',
      trick: 'Composite rules (6 = 2×3, 12 = 3×4) need every part. Tick both before marking "divisible" — exam options are built from half-checks.',
      whenToUse: 'Any divisor that is a product of co-prime rules.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-dr-1',
      step: 'Step 1: Identify the divisor family',
      detail: 'Last-digit family (2, 5, 10, 4, 8, 25, 125), digit-sum family (3, 9), composite (6, 12), or special (7, 11, 13). The family decides the rule — do not start dividing.',
      questionType: 'All divisibility MCQs',
    },
    {
      id: 'h-qa-dr-2',
      step: 'Step 2: Apply the rule mechanically',
      detail: 'Last digits, digit sums or the alternating sum only. For 7/13 use the multiply loop until the number is tiny. Write each intermediate value to avoid sign slips.',
      questionType: 'Check / remainder',
    },
    {
      id: 'h-qa-dr-3',
      step: 'Step 3: Convert remainder into the asked adjustment',
      detail: 'Least number to ADD = divisor − remainder; to SUBTRACT = remainder; to make it divisible by TWO divisors, use LCM first, then the same rule.',
      questionType: 'Least to add/subtract',
    },
  ],
})

const qaApproximation = topic({
  id: 'qa-approximation',
  subjectId: S,
  title: 'Approximation',
  moduleNumber: 1,
  moduleName: M1,
  order: 5,
  difficulty: 'basic',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-apx-01', 'q-qa-apx-02', 'q-qa-apx-03'],
  subtopicDetails: subs('qa-approximation', [
    [
      'Rounding rules',
      'Round to the nearest convenient figure (10, 100, 1%) and remember the direction: ≥ 5 rounds up, < 5 rounds down. Round ONCE per quantity — repeated rounding drifts the answer.',
    ],
    [
      'Estimating products and quotients',
      'Estimate 49.8 × 5.03 as 50 × 5 = 250 within a second. For quotients adjust one side up and the other down so the errors partly cancel instead of compounding.',
    ],
    [
      'Approximating percentage changes',
      'For small x%, a × (1 + x/100) ≈ a + a·x/100 directly. Two successive small changes x% and y% ≈ (x + y)% — exact enough for option elimination, never for the final exact answer.',
    ],
    [
      'Error bounds',
      'If each input is rounded to the nearest unit, the true value lies in a band; the worst-case error of a product/quotient is the SUM of the relative errors. Options that lie outside the band can be rejected.',
    ],
    [
      'Option elimination by approximation',
      'The real exam skill: estimate to 1–2% accuracy and pick the closest option. When options are close (within ~2%), refine with a correction term instead of rounding harder.',
    ],
  ]),
  explanationMd: `# Approximation

![Approximation Diagram](qa-approximation.webp)

The board below frames the method: **card 1 — round once** (to 1–2% figures), **card 2 — compensate** (move one input up and one down), **card 3 — match the option** (pick nearest, refine only if options cluster). The **exam trap** strip shows the classic failure: rounding BOTH inputs upward and then wondering why the estimate overshoots.

### Reading the board
- **Card 1 — Round once**: 49.8 × 5.03 becomes 50 × 5 in one move.
- **Card 2 — Compensate**: round 19.8 UP to 20 but 8.2 DOWN to 8, so the errors cancel.
- **Card 3 — Match the option**: if options are 244 / 250 / 256 / 262 the estimate 250 lands instantly; if options are 248 / 250 / 252, refine with the leftover (+0.2×5 − 0.03×50 ≈ −0.5).
- **Exam trap (bottom strip)**: never round everything in the same direction, and never round twice in one chain.

### Why it matters
Roughly one in five "simplification" questions in placement papers is really an approximation question — the options are designed so that a 2% estimate answers it in 20 seconds, while exact arithmetic wastes two minutes.

### Core method
1. Round each quantity to 1–2 significant figures, keeping track of the direction.
2. Compute the rough value mentally.
3. Compare with options. If one option is clearly closest, mark it. If two are close, add back the small leftovers you shaved off.

### Worked solutions
1. **Approximate 497 × 5.03 / 2.51.** Round to 500 × 5 / 2.5 = 1000. Leftovers: 497 is 3 below 500 (−0.6%), 5.03 +0.6%, 2.51 +0.4% → net ≈ −0.4% → ≈ 996. Nearest option wins.
2. **32% of 603.7 is closest to?** 32% of 600 = 192, plus 32% of 3.7 ≈ 1.2 → ≈ 193.

### Shortcuts & error traps
- Round-then-correct: get 90% of the answer in the rough pass, fix the last 10% only if needed.
- Percentage approximation: increase of x% on a is a + ax/100 — for x ≤ 10 the linear part alone is within 1%.
- Beware the "double rounding" trap: 4.49 → 4.5 → 5 is wrong; round once.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): Explain the error-bounding rule when two measured quantities are multiplied.**
*Model answer:* If x and y carry relative errors ε₁ and ε₂ (each ≤ half the rounding unit divided by the value), then the product xy has worst-case relative error ε₁ + ε₂, because (x(1±ε₁))(y(1±ε₂)) = xy(1 ± ε₁ ± ε₂ ± ε₁ε₂) and the cross-term is negligible. Example: 9.8 × 4.9 (rounded to nearest 0.1) has relative errors ≤ 0.5%, 1% → product error ≤ 1.5%, so 48 lies within [47.3, 48.7].

**Q2 (2 marks): Approximate 19.8 × 6.2 and justify the direction of each rounding.**
*Model answer:* Round 19.8 up to 20 (+1%) and 6.2 down to 6 (−3%) → 120; the errors partly cancel, and the true value 122.76 is within ~2%. Exact rounding both up (20 × 6.2 = 124) overshoots.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-apx-1',
      label: 'Linear percentage approximation',
      formula: 'a(1 + x/100) ≈ a + a·x/100   (exact for small x, ±x²/10000 error)',
      exampleQ: 'Approximate 2% increase on 498.',
      exampleA: '498 + 2% of 498 ≈ 498 + 10 = 508 (exact 507.96).',
    },
    {
      id: 'f-qa-apx-2',
      label: 'Error band of a product/quotient',
      formula: 'relative error(P) ≤ ε₁ + ε₂;  relative error(Q) ≤ ε₁ + ε₂',
      exampleQ: 'Worst-case error of 4.5 × 3.2 (each ±0.05)?',
      exampleA: 'ε ≤ 1.1% + 1.6% = 2.7%, so 14.4 ± 0.4 — options outside [14, 14.8] are out.',
    },
    {
      id: 'f-qa-apx-3',
      label: 'Successive small changes',
      formula: 'x% then y% ≈ (x + y)%  for small x, y',
      exampleQ: '3% up then 2% down ≈ ?',
      exampleA: '≈ 1% net change (exact 0.94%).',
    },
  ],
  tricks: [
    {
      id: 't-qa-apx-1',
      title: 'Round, then correct',
      trick: 'Do the rough calculation with rounded figures, then add back the "shaved" leftovers (difference × other factor) only when the options are close.',
      whenToUse: 'Products, quotients and percentage-of-number questions with wide option gaps.',
    },
    {
      id: 't-qa-apx-2',
      title: 'Opposite-direction rounding',
      trick: 'Round one factor up and the other down so the errors cancel instead of compounding.',
      whenToUse: 'Two-quantity products like speed × time, price × quantity.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-apx-1',
      step: 'Step 1: Scan the options first',
      detail: 'If the options differ by more than 5%, a 2% estimate answers the question. If they cluster within 2%, plan for one correction step.',
      questionType: 'All approximation MCQs',
    },
    {
      id: 'h-qa-apx-2',
      step: 'Step 2: Round to 1–2 significant figures',
      detail: 'Keep a note of each direction (up/down). Opposite-direction rounding for products; single rounding for standalone percentages.',
      questionType: 'Products, quotients, percents',
    },
    {
      id: 'h-qa-apx-3',
      step: 'Step 3: Correct or commit',
      detail: 'One option clearly closest → mark. Else add back the leftovers: each leftover ≈ (shaved amount) × (other factors).',
      questionType: 'Close options',
    },
  ],
})

const qaFractionsDecimals = topic({
  id: 'qa-fractions-decimals',
  subjectId: S,
  title: 'Fractions and Decimals',
  moduleNumber: 1,
  moduleName: M1,
  order: 7,
  difficulty: 'basic',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-fr-01', 'q-qa-fr-02', 'q-qa-fr-03'],
  subtopicDetails: subs('qa-fractions-decimals', [
    [
      'Types, conversions and comparisons',
      'Proper, improper and mixed fractions; decimals that terminate (denominator 2ᵐ5ⁿ after reduction) or recur. Compare fractions by cross-multiplication, never by eye — 5/8 vs 7/12 is decided by 5×12 vs 7×8.',
    ],
    [
      'Operations on fractions and decimals',
      'Add/subtract with the LCM of denominators; multiply straight across and cancel first; divide by flipping the second fraction. Decimals: align the decimal point, then operate as integers.',
    ],
    [
      'Recurring decimals',
      '0.27̅ (27 repeating) = 27/99 = 3/11. Rule: numerator = full repeating block minus the non-repeating part; denominator = as many 9s as repeating digits followed by as many 0s as non-repeating digits.',
    ],
    [
      'Fraction–percentage equivalence',
      'Know the family 1/2 = 50%, 1/3 = 33.33%, 1/8 = 12.5%, 1/6 = 16.66% cold. Converting to percentages turns fraction comparisons and word problems into familiar territory.',
    ],
    [
      'Word problems with fractions',
      'A fraction of a quantity, successive fractional changes (1/3 consumed then 1/4 of the rest), and sharing in fractional parts. Always decide the BASE of each fraction before computing.',
    ],
  ]),
  explanationMd: `# Fractions and Decimals

![Fractions and Decimals Diagram](qa-fractions-decimals.webp)

The board below is the operating manual: **card 1 — compare by cross-multiplication**, **card 2 — recurring decimal to fraction** (9s then 0s rule), **card 3 — convert to percentages** to unlock familiar arithmetic. The **exam trap** strip flags the base-change trap: "1/3 of the remainder" is not "1/3 of the whole".

### Reading the board
- **Card 1 — Compare by cross-multiplication**: 5/8 vs 7/12 → 60 vs 56 → 5/8 is bigger.
- **Card 2 — Recurring decimal to fraction**: 0.27̅ = 27/99; 0.416̅ = (416−4)/990 = 5/12.
- **Card 3 — Convert to percentages**: 3/8 = 37.5% — instantly comparable with 38% or 0.37.
- **Exam trap (bottom strip)**: every fraction needs its BASE named first; "half of the remainder" ≠ "half of the total".

### Why it matters
Fractions and decimals are the grammar of percentages, profit-loss, mixtures and data interpretation. Weak fraction sense forces slow calculation everywhere else; strong fraction sense converts half the paper into mental math.

### Core method
1. **Compare** with cross-multiplication (or decimal conversion for stubborn cases).
2. **Operate**: LCM for ±, straight multiply with cancel-first, flip for ÷.
3. **Convert recurring decimals** with the 9s-and-0s rule before operating.

### Worked solutions
1. **Express 0.4166... (6 recurring) as a fraction.** Repeating digit = 6 (one 9), non-repeating "41" (two 0s) → denominator 900; numerator = 416 − 41 = 375 → 375/900 = 5/12.
2. **Arrange 5/8, 7/12, 0.58 in increasing order.** 5/8 = 0.625, 7/12 ≈ 0.583 → order: 0.58 < 7/12 < 5/8.

### Shortcuts & error traps
- Use percentages as the common language: 1/8 = 12.5% beats 0.125 in comparisons.
- Cancel BEFORE multiplying crosswise — smaller numbers, fewer slips.
- Recurring decimals: count 9s = repeating digits, 0s = non-repeating digits; nothing else.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): Convert 0.4166... (6 recurring) to a fraction and explain the 9s-and-0s rule.**
*Model answer:* Rule: numerator = (all digits after the decimal point as written) − (the non-repeating part); denominator = one 9 per repeating digit followed by one 0 per non-repeating digit. Here one digit repeats (6) and two do not (41), so 416 − 41 = 375 over 900 = 5/12. Verification: 5 ÷ 12 = 0.4166....

**Q2 (2 marks): In a class 3/8 of 240 students failed. How many passed, and what percent is that?**
*Model answer:* Failed = 3/8 × 240 = 90; passed = 150 = 62.5% of 240.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-fr-1',
      label: 'Recurring decimal to fraction',
      formula: '0.a̅b̅ = (ab)/99;  0.xab̅ = (xab − x)/990',
      exampleQ: '0.27̅ as a fraction?',
      exampleA: '27/99 = 3/11.',
    },
    {
      id: 'f-qa-fr-2',
      label: 'Comparing two fractions',
      formula: 'a/b vs c/d  →  compare ad and bc',
      exampleQ: 'Which is larger: 5/8 or 7/12?',
      exampleA: '5×12 = 60 > 7×8 = 56, so 5/8 is larger.',
    },
    {
      id: 'f-qa-fr-3',
      label: 'Fraction of a quantity',
      formula: '(a/b) of N = N × a / b  (cancel first)',
      exampleQ: '2/7 of 343?',
      exampleA: '343 ÷ 7 = 49, × 2 = 98.',
    },
  ],
  tricks: [
    {
      id: 't-qa-fr-1',
      title: 'Percentages instead of fractions',
      trick: 'Convert stubborn fractions to percentages (1/6 = 16.66%, 1/8 = 12.5%) — comparison and successive-change questions become one-line.',
      whenToUse: 'Comparisons, successive changes, "which is largest" MCQs.',
    },
    {
      id: 't-qa-fr-2',
      title: 'Denominator-friendly rounding',
      trick: 'Multiply by the nearest denominator-friendly value then correct: 3.98/8 ≈ 4/8 − 0.02/8 = 0.5 − 0.0025.',
      whenToUse: 'Decimal division with ugly numbers and wide options.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-fr-1',
      step: 'Step 1: Fix the base and the type',
      detail: 'Is the fraction of a whole, of a remainder, or a share of a ratio? Write the base next to every fraction before computing.',
      questionType: 'Word problems',
    },
    {
      id: 'h-qa-fr-2',
      step: 'Step 2: Normalise the representation',
      detail: 'All-fractions (LCM), all-decimals, or all-percentages — pick ONE language per problem and convert everything into it.',
      questionType: 'Operations and comparisons',
    },
    {
      id: 'h-qa-fr-3',
      step: 'Step 3: Cancel, then compute, then sanity-check',
      detail: 'Cancel common factors first; finish with a rough size check (a fraction of a number must lie between sensible bounds).',
      questionType: 'All',
    },
  ],
})

const qaRoots = topic({
  id: 'qa-roots',
  subjectId: S,
  title: 'Square Roots and Cube Roots',
  moduleNumber: 1,
  moduleName: M1,
  order: 8,
  difficulty: 'basic',
  examFrequency: 'moderate',
  featuredQuestionIds: ['q-qa-rt-01', 'q-qa-rt-02', 'q-qa-rt-03'],
  subtopicDetails: subs('qa-roots', [
    [
      'Squares, cubes and common values',
      'Memorise squares 1–30, cubes 1–15 and the handful that appear constantly (32² = 1024, 15³ = 3375, 17³ = 4913, 34³ = 39304). Instant recall is the whole shortcut.',
    ],
    [
      'Square root by prime factorisation',
      'Write the number as prime powers and halve each exponent: 1764 = 2² × 3² × 7² → √1764 = 2 × 3 × 7 = 42. Works whenever the number is a perfect square.',
    ],
    [
      'Long-division method',
      'Pair digits from the right in twos; at each step bring down the next pair and find the largest digit d with (20×current + d) × d ≤ remainder. The only reliable method for non-perfect squares without a calculator.',
    ],
    [
      'Cube roots',
      'For perfect cubes use prime factorisation with exponents ÷ 3. Know the unit-digit map: a cube ending in 3 comes from a root ending in 7 (7³ = 343). Last-digit inference plus magnitude bounds answers most MCQs.',
    ],
    [
      'Roots of decimals and fractions',
      '√(a/b) = √a/√b and √(0.09) = 0.3 — decimals must have an even number of decimal places to root cleanly. Convert to fraction form first when the decimal is recurring or ugly.',
    ],
  ]),
  explanationMd: `# Square Roots and Cube Roots

![Square Roots and Cube Roots Diagram](qa-roots.webp)

The board below compresses the technique: **card 1 — factorise and halve exponents** (perfect squares), **card 2 — the long-division ladder** (non-perfect squares), **card 3 — end-digit and size-bounds for cubes**. The **exam trap** strip warns about decimals: √0.09 = 0.3, NOT 0.03 — the decimal places must halve.

### Reading the board
- **Card 1 — Factorise and halve**: 1764 = 2² × 3² × 7² → 42. Every exponent is halved.
- **Card 2 — Long-division ladder**: digit-pairs come down two at a time; the trial divisor doubles each round.
- **Card 3 — End digit + bounds for cubes**: a cube ending 3 ⇒ root ends 7; then bound between 10³ and 20³ to pin the value.
- **Exam trap (bottom strip)**: decimals and fraction roots — halve the decimal places; √0.0009 = 0.03.

### Why it matters
Root questions are cheap marks IF the squares/cubes are memorised and the end-digit trick is known. They also feed mensuration (√ of areas), time-speed-distance (√-type ratios) and number-system questions.

### Core method
1. Perfect square/cube → prime factorisation, halve/third the exponents.
2. Non-perfect → long-division ladder, or option bounds (√2000 lies between 44² = 1936 and 45² = 2025).
3. Decimals → fix decimal places first; fractions → root top and bottom separately.

### Worked solutions
1. **√39304 (cube root).** Ends in 4 → root ends in 4 (4³ = 64). 30³ = 27000, 40³ = 64000 → 34. Check 34³ = 39304 ✓.
2. **√(7/4) + √(16/49).** = √7/2 + 4/7 — leave as (√7)/2 + 4/7 unless options demand decimals (≈ 1.32 + 0.57 = 1.89).

### Shortcuts & error traps
- End-digit inference: roots of squares ending 6 end in 4 or 6 — disambiguate with size bounds.
- 32² = 1024, 45² = 2025 — two values that appear constantly; know them cold.
- √(a² + b²) ≠ a + b — the most common reflex error in mensuration.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): Find √1764 by prime factorisation and explain why halving exponents works.**
*Model answer:* 1764 = 2² × 3² × 7². Since √(a²) = a and roots multiply, √1764 = 2^(2/2) × 3^(2/2) × 7^(2/2) = 2 × 3 × 7 = 42. Halving each exponent works because √(pᵏ) = p^(k/2) and every factor of a perfect square appears in pairs.

**Q2 (2 marks): Between which consecutive integers does √2000 lie?**
*Model answer:* 44² = 1936 and 45² = 2025, so 44 < √2000 < 45.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-rt-1',
      label: 'Root of a product / quotient',
      formula: '√(ab) = √a × √b;  √(a/b) = √a / √b',
      exampleQ: '√(18 × 50)?',
      exampleA: '√900 = 30 (or 3√2 × 5√2 = 30).',
    },
    {
      id: 'f-qa-rt-2',
      label: 'Perfect power via factorisation',
      formula: 'N = p^a q^b ... → √N = p^(a/2) q^(b/2);  ∛N = p^(a/3) q^(b/3)',
      exampleQ: '∛9261?',
      exampleA: '9261 = 3³ × 7³ → 3 × 7 = 21.',
    },
    {
      id: 'f-qa-rt-3',
      label: 'Decimal-root rule',
      formula: '√(0.abcd) needs an even count of decimal places: halve them',
      exampleQ: '√0.0009?',
      exampleA: '0.0009 → 4 decimal places → root has 2: 0.03.',
    },
  ],
  tricks: [
    {
      id: 't-qa-rt-1',
      title: 'End-digit inference for cubes',
      trick: 'Cube endings map 1→1, 2→8, 3→7, 4→4, 5→5, 6→6, 7→3, 8→2, 9→9. Read the last digit of the cube, then confirm with magnitude bounds.',
      whenToUse: '"Cube root of a 5–6 digit perfect cube" MCQs.',
    },
    {
      id: 't-qa-rt-2',
      title: 'Bound between known squares',
      trick: 'For √N with N between two memorised squares, the answer is between those roots — enough to pick the option without computing.',
      whenToUse: 'Non-perfect square roots with wide options.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-rt-1',
      step: 'Step 1: Decide perfect or not',
      detail: 'Look at the last digit (square endings are 0,1,4,5,6,9) and quick divisibility. Perfect → factorise; else → bounds or ladder.',
      questionType: 'All root MCQs',
    },
    {
      id: 'h-qa-rt-2',
      step: 'Step 2: Factorise or bound',
      detail: 'Halve/third exponents for perfect powers; for non-perfects bracket with known squares (40², 45², 50² are anchors).',
      questionType: 'Perfect / non-perfect',
    },
    {
      id: 'h-qa-rt-3',
      step: 'Step 3: Handle decimals last',
      detail: 'Fix decimal places first (halve for square roots, third for cubes), then apply the same method to the digits.',
      questionType: 'Decimal / fraction roots',
    },
  ],
})

const qaPartnership = topic({
  id: 'qa-partnership',
  subjectId: S,
  title: 'Partnership',
  moduleNumber: 2,
  moduleName: M2,
  order: 11,
  difficulty: 'core',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-pt-01', 'q-qa-pt-02', 'q-qa-pt-03'],
  subtopicDetails: subs('qa-partnership', [
    [
      'Simple partnership',
      'When capitals run for the SAME period, profit divides in the capital ratio. A : B invests 3 : 5 → profit 3 : 5. This is pure ratio arithmetic.',
    ],
    [
      'Compound partnership',
      'When capitals run for DIFFERENT durations, compare capital × time ("money-months"). 40000 for 6 months = 240000 money-months, which shares profit against 30000 for 8 months = 240000 equally.',
    ],
    [
      'Sleeping and active partners',
      'A sleeping partner invests capital only; the active partner invests capital AND labour, which may earn a salary or commission before the profit ratio applies. Deduct the salary first, then split the remainder by capital ratio.',
    ],
    [
      'Profit sharing with changing capitals',
      'When a partner adds or withdraws capital mid-year, compute each partner\'s money-months piece by piece: Σ (capital × months held), then share in that ratio.',
    ],
    [
      'Admission or withdrawal during the year',
      'New partner joins (or one exits) at month k: everyone\'s money-months must be recomputed from day one. The timeline method from Time & Work applies here unchanged.',
    ],
  ]),
  explanationMd: `# Partnership

![Partnership Diagram](qa-partnership.webp)

The board below turns partnership into ratio arithmetic: **card 1 — simple: share by capital**, **card 2 — compound: share by capital × time (money-months)**, **card 3 — changing capitals: build the money-months timeline first**. The **exam trap** strip shows the failure mode: mixing units (comparing capital directly when durations differ).

### Reading the board
- **Card 1 — Simple partnership**: same duration → profit ratio = capital ratio.
- **Card 2 — Money-months**: capital × months held; the profit ratio is the money-months ratio.
- **Card 3 — Timeline first**: mid-year changes are summed piece-wise (₹8000 × 4 + ₹12000 × 8 months).
- **Exam trap (bottom strip)**: never compare capitals when the durations differ — convert to money-months first.

### Why it matters
Partnership is one of the fastest 2-mark conversions in commercial arithmetic: recognise simple vs compound, build one ratio, done. The same money-months idea powers wages and work-share questions.

### Core method
1. Decide **simple** (equal durations) or **compound** (unequal).
2. Build each partner's **money-months** (capital × months; add pieces if capital changed).
3. Share the profit in that ratio; deduct any salary/commission BEFORE splitting.

### Worked solutions
1. **A invests ₹40000 for 6 months, B ₹30000 for 8 months; profit ₹27000.** Money-months = 240000 : 240000 = 1 : 1 → each gets ₹13500.
2. **A invests ₹8000, after 4 months adds ₹4000 more; B invests ₹12000 for the year. Profit ₹45600?** A: 8000×4 + 12000×8 = 128000; B: 12000×12 = 144000; ratio 8 : 9 → A ₹21600, B ₹24000.

### Shortcuts & error traps
- "Money-months" — write units explicitly; almost every wrong answer comes from mixing ₹ and months.
- Salary to an active partner comes OUT of profit before the ratio split.
- If the ratio sum doesn't divide the profit, check units (months vs years) first.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): Distinguish simple and compound partnership with an example of each.**
*Model answer:* In simple partnership capital runs for equal durations, so profit ∝ capital: A ₹25000 and B ₹15000 for one year → 5 : 3. In compound partnership durations differ, so profit ∝ capital × time: A ₹25000 for 8 months = 200000 money-months vs B ₹15000 for 12 months = 180000 → 10 : 9. Marks for the definition, the ratio setup and one numeric split each.

**Q2 (2 marks): A and B invest in the ratio 3 : 5; A receives ₹12000 profit. Find the total profit.**
*Model answer:* Shares 3 : 5 — 3 parts = 12000 → 1 part = 4000 → total 8 parts = ₹32000.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-pt-1',
      label: 'Simple partnership share',
      formula: 'Profit share ∝ capital  (equal durations)',
      exampleQ: 'A ₹50000, B ₹30000, profit ₹24000?',
      exampleA: '5 : 3 → A ₹15000, B ₹9000.',
    },
    {
      id: 'f-qa-pt-2',
      label: 'Compound partnership share',
      formula: 'Profit share ∝ capital × months  (money-months)',
      exampleQ: 'A ₹6000 for 9 months, B ₹9000 for 6 months?',
      exampleA: '54000 : 54000 = 1 : 1 — equal shares.',
    },
    {
      id: 'f-qa-pt-3',
      label: 'Changing capitals',
      formula: 'money-months = Σ (capital_i × months_i) per partner',
      exampleQ: 'A: ₹10000 × 4 + ₹16000 × 8?',
      exampleA: '40000 + 128000 = 168000 money-months.',
    },
  ],
  tricks: [
    {
      id: 't-qa-pt-1',
      title: 'Write money-months as units',
      trick: 'Append "₹-months" to every number while setting up. Unit checking catches the classic error of comparing capitals across unequal times.',
      whenToUse: 'Every compound partnership or mid-year change problem.',
    },
    {
      id: 't-qa-pt-2',
      title: 'Salary before split',
      trick: 'Subtract any active-partner salary/commission from the profit FIRST, then apply the capital ratio to the remainder.',
      whenToUse: 'Sleeping/active partner wording.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-pt-1',
      step: 'Step 1: Classify simple vs compound',
      detail: 'Same investment duration for all → capital ratio. Different durations or mid-year changes → money-months.',
      questionType: 'All partnership MCQs',
    },
    {
      id: 'h-qa-pt-2',
      step: 'Step 2: Build the money-months table',
      detail: 'One row per partner, one block per capital change: capital × months held, then sum.',
      questionType: 'Changing capitals / withdrawal',
    },
    {
      id: 'h-qa-pt-3',
      step: 'Step 3: Split the correct pot',
      detail: 'Deduct salaries first; split the remainder in the ratio; if a share is given, scale 1 part = share ÷ parts.',
      questionType: 'Profit split / find total',
    },
  ],
})

const qaDiscount = topic({
  id: 'qa-discount',
  subjectId: S,
  title: 'Discount',
  moduleNumber: 2,
  moduleName: M2,
  order: 15,
  difficulty: 'core',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-ds-01', 'q-qa-ds-02', 'q-qa-ds-03'],
  subtopicDetails: subs('qa-discount', [
    [
      'Successive discounts',
      'Two discounts d₁% then d₂% act like a SINGLE discount of (d₁ + d₂ − d₁d₂/100)%. 20% + 10% = 28%, never 30%. The discount always beats the naive sum.',
    ],
    [
      'Equivalent single discount',
      'Convert any chain of discounts to one figure for comparison questions: 3 successive 10% = 27.1%. Comparing "30% flat vs 20%+10%" becomes one subtraction.',
    ],
    [
      'Marked price, selling price and cost price links',
      'SP = MP × (1 − d/100). With profit: MP = CP × (1 + profit%) / (1 − d%). Three-anchor problems (CP, MP, SP) are solved by writing both links and eliminating MP.',
    ],
    [
      'Profit computed with discount',
      'Profit% is on CP even when discount is on MP. The trap: computing profit on MP or discount on CP. Fix the anchor (CP = 100) and everything follows.',
    ],
    [
      'Discount with overheads',
      'When transportation/overheads add to CP, add them BEFORE computing profit%: effective CP = purchase + overheads. Discount still applies to MP only.',
    ],
  ]),
  explanationMd: `# Discount

![Discount Diagram](qa-discount.webp)

The board below wires the topic together: **card 1 — SP = MP (1 − d/100)**, **card 2 — successive discounts combine as a + b − ab/100**, **card 3 — profit% stays anchored on CP**. The **exam trap** strip shows the classic error: adding discounts (20% + 10% = 30%) instead of compounding them (28%).

### Reading the board
- **Card 1 — The link**: SP = MP × (1 − d/100) — every question starts here.
- **Card 2 — Combine**: successive d₁, d₂ → d₁ + d₂ − d₁d₂/100 single equivalent.
- **Card 3 — Anchor**: discount is on MP, profit is on CP — name the anchor before computing.
- **Exam trap (bottom strip)**: 20% then 10% is 28% off, not 30%; and profit% ≠ discount%.

### Why it matters
Discount is half of every "marked price" question in campus papers. The same two formulas (the link and the combine rule) answer the entire topic — recognising which one the question needs is the skill being tested.

### Core method
1. Write the chain: CP → (profit) → MP → (discount) → SP.
2. One discount → use the link. A chain of discounts → combine first.
3. Anchor everything on CP = 100 when percentages of profit are asked.

### Worked solutions
1. **MP ₹2500, two discounts 20% and 10%.** Single discount 28% → SP = 2500 × 0.72 = ₹1800.
2. **CP ₹1200, wants 15% profit after 20% discount — required MP?** SP needed = 1200 × 1.15 = 1380 = MP × 0.8 → MP = ₹1725.

### Shortcuts & error traps
- Discount pairs worth memorising: 20+10 = 28, 10+10 = 19, 25+20 = 40, 20+20 = 36.
- "Buy 2 get 1 free" on 3 items = 33.3% discount; "buy 3 get 1 free" = 25%.
- Never compute profit on MP or discount on CP — the anchor misplacement kills the answer.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): Two successive discounts of 20% and 10% are offered. Find the equivalent single discount and show why it is not 30%.**
*Model answer:* Take MP = 100. After 20% → 80; after 10% of 80 → 72. Single discount = 100 − 72 = 28%. Algebraically 20 + 10 − (20×10)/100 = 28. It is not 30% because the second discount applies to the ALREADY-REDUCED price, so the 10% saves 8, not 10.

**Q2 (2 marks): A shopkeeper marks goods 40% above cost and gives 25% discount. Find his profit percent.**
*Model answer:* CP = 100 → MP = 140 → SP = 140 × 0.75 = 105 → profit 5%.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-ds-1',
      label: 'Discount link',
      formula: 'SP = MP × (1 − d/100)',
      exampleQ: 'MP ₹800 at 15% discount?',
      exampleA: 'SP = 800 × 0.85 = ₹680.',
    },
    {
      id: 'f-qa-ds-2',
      label: 'Equivalent single discount',
      formula: 'a%, b%  →  a + b − ab/100  (all in %)',
      exampleQ: 'Successive 25% and 20%?',
      exampleA: '25 + 20 − 5 = 40% single discount.',
    },
    {
      id: 'f-qa-ds-3',
      label: 'Required marked price',
      formula: 'MP = CP × (1 + p/100) / (1 − d/100)',
      exampleQ: 'CP ₹500, 10% profit, 20% discount → MP?',
      exampleA: '500 × 1.1 / 0.8 = ₹687.50.',
    },
  ],
  tricks: [
    {
      id: 't-qa-ds-1',
      title: 'Discount pair table',
      trick: 'Memorise the pairs: 20+10=28, 10+10=19, 25+20=40, 20+20=36, 30+10=37. Instant answers to "equivalent discount" MCQs.',
      whenToUse: 'Equivalent-discount comparison questions.',
    },
    {
      id: 't-qa-ds-2',
      title: 'Free-item offers as discounts',
      trick: '"Buy n get k free" = k/(n+k) discount. Buy 2 get 1 → 33.3%; buy 3 get 1 → 25%.',
      whenToUse: 'Offer-comparison word problems.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-ds-1',
      step: 'Step 1: Draw the chain CP → MP → SP',
      detail: 'Write what is known at each anchor. Discount always acts on MP; profit always on CP.',
      questionType: 'All discount MCQs',
    },
    {
      id: 'h-qa-ds-2',
      step: 'Step 2: Collapse discount chains',
      detail: 'Two or more successive discounts combine with a + b − ab/100 before touching the price.',
      questionType: 'Successive discounts',
    },
    {
      id: 'h-qa-ds-3',
      step: 'Step 3: Anchor on CP = 100',
      detail: 'For profit-percent questions set CP = 100, push through MP and SP, and read the profit straight off.',
      questionType: 'Profit with discount',
    },
  ],
})

const qaLogarithms = topic({
  id: 'qa-logarithms',
  subjectId: S,
  title: 'Logarithms',
  moduleNumber: 8,
  moduleName: 'Module 8: Advanced Quantitative Tools',
  order: 31,
  difficulty: 'core',
  examFrequency: 'moderate',
  featuredQuestionIds: ['q-qa-lg-01', 'q-qa-lg-02', 'q-qa-lg-03'],
  subtopicDetails: subs('qa-logarithms', [
    [
      'Laws of logarithms',
      'log(ab) = log a + log b; log(a/b) = log a − log b; log(aⁿ) = n log a; logₐa = 1; logₐ1 = 0. Every log question collapses into these five facts.',
    ],
    [
      'Characteristic, mantissa and number of digits',
      'log₁₀N = characteristic + mantissa (decimal part). The characteristic of N is (digits − 1); the mantissa comes from the digits alone. Number of digits in N = floor(log₁₀N) + 1 — the classic "how many digits in 2⁵⁰" question.',
    ],
    [
      'Change of base',
      'log_ba = log_c a / log_c b. Everything can be rebuilt from log 2 = 0.301 and log 3 = 0.4771 — that is the standard toolkit for campus papers.',
    ],
    [
      'Log equations',
      'Solve log-equations by rewriting in index form: log₂(x) = 5 → x = 32. If logs of the same base are equal, the arguments are equal — but check the domain (arguments must be positive).',
    ],
    [
      'Comparing magnitudes using logs',
      'To compare 2⁵⁰ and 3³², compare 50 log 2 = 15.05 with 32 log 3 = 15.27 — so 3³² is larger. Logs turn power comparisons into multiplication.',
    ],
  ]),
  explanationMd: `# Logarithms

![Logarithms Diagram](qa-logarithms.webp)

The board below gives the complete toolkit: **card 1 — the log laws** (sum/diff/power), **card 2 — digits via characteristic** (floor(log₁₀N) + 1), **card 3 — rebuild from log 2 and log 3** (change of base). The **exam trap** strip warns: the argument of a log must be positive — an algebraic solution with x ≤ 0 is not a solution.

### Reading the board
- **Card 1 — Log laws**: products add, quotients subtract, powers drop down.
- **Card 2 — Digits**: number of digits in N = ⌊log₁₀N⌋ + 1; characteristic = digits − 1.
- **Card 3 — Rebuild**: logₐb = log b / log a; with log 2 = 0.301 and log 3 = 0.4771 nearly everything evaluates.
- **Exam trap (bottom strip)**: domain first — log of zero or a negative number is undefined; reject extraneous roots.

### Why it matters
Logarithms turn huge exponent comparisons (2⁵⁰ vs 3³²) into one multiplication, and digit-count questions appear in almost every second placement paper. The topic is small but the marks-per-minute ratio is excellent.

### Core method
1. Rewrite the expression with the laws until it is a linear combination of log 2 and log 3.
2. For digit questions compute log₁₀N and apply ⌊x⌋ + 1.
3. For equations, switch to index form and check the domain.

### Worked solutions
1. **Number of digits in 2⁵⁰.** 50 × 0.301 = 15.05 → ⌊15.05⌋ + 1 = 16 digits.
2. **Solve log₃(2x − 1) = 2.** 2x − 1 = 9 → x = 5 (domain ok since 9 > 0).

### Shortcuts & error traps
- Memorise log 2 = 0.3010, log 3 = 0.4771 — every campus log value is built from these.
- Characteristic negative for numbers < 1 (e.g. 0.002 has characteristic −3) — do not "borrow" the negative sign into the mantissa.
- log(a + b) ≠ log a + log b — the most attempted illegal move in the paper.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): State the laws of logarithms and use them to expand log(12a²/b³).**
*Model answer:* Laws: log(ab) = log a + log b; log(a/b) = log a − log b; log(aⁿ) = n log a. Then log(12a²/b³) = log 12 + 2 log a − 3 log b = 2 log 2 + log 3 + 2 log a − 3 log b. With log 2 = 0.301, log 3 = 0.477 the numeric part is 1.079.

**Q2 (2 marks): How many digits are there in 3⁴⁰?**
*Model answer:* 40 × 0.4771 = 19.084 → ⌊19.084⌋ + 1 = 20 digits.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-lg-1',
      label: 'Log laws',
      formula: 'log(ab) = log a + log b;  log(a/b) = log a − log b;  log(aⁿ) = n log a',
      exampleQ: 'log(1000/100)?',
      exampleA: 'log 1000 − log 100 = 3 − 2 = 1.',
    },
    {
      id: 'f-qa-lg-2',
      label: 'Number of digits',
      formula: 'digits(N) = ⌊log₁₀N⌋ + 1',
      exampleQ: 'Digits in 2⁵⁰?',
      exampleA: '50 × 0.301 = 15.05 → 16 digits.',
    },
    {
      id: 'f-qa-lg-3',
      label: 'Change of base',
      formula: 'log_ba = log a / log b',
      exampleQ: 'log₂8?',
      exampleA: 'log 8 / log 2 = 3 log 2 / log 2 = 3.',
    },
  ],
  tricks: [
    {
      id: 't-qa-lg-1',
      title: 'Two-value toolkit',
      trick: 'Rebuild everything from log 2 = 0.301 and log 3 = 0.4771: log 4 = 0.602, log 5 = 1 − 0.301, log 6 = 0.778, log 8 = 0.903, log 12 = 1.079.',
      whenToUse: 'Any numeric log evaluation or digit count.',
    },
    {
      id: 't-qa-lg-2',
      title: 'Power comparison by logs',
      trick: 'To compare aᵐ and bⁿ compare m·log a and n·log b — one multiplication each.',
      whenToUse: '"Which is largest: 2⁵⁰, 3³², 5²⁰..." MCQs.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-lg-1',
      step: 'Step 1: Expand with the laws',
      detail: 'Break the argument into primes; every factor adds a term, powers multiply it.',
      questionType: 'Evaluation / expansion',
    },
    {
      id: 'h-qa-lg-2',
      step: 'Step 2: Substitute the toolkit values',
      detail: 'Use log 2 = 0.301, log 3 = 0.4771; keep 3 decimals; note whether the question wants the value or only a comparison.',
      questionType: 'Numeric log MCQs',
    },
    {
      id: 'h-qa-lg-3',
      step: 'Step 3: For equations, convert and check',
      detail: 'Rewrite log form as index form; solve; verify the argument is positive before marking.',
      questionType: 'Log equations',
    },
  ],
})

export const QUANT_PHASE1A_TOPICS: PrepTopic[] = [
  qaDivisibilityRules,
  qaApproximation,
  qaFractionsDecimals,
  qaRoots,
  qaPartnership,
  qaDiscount,
  qaLogarithms,
]
