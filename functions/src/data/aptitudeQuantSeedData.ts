// functions/src/data/aptitudeQuantSeedData.ts
//
// Placement Aptitude — Quantitative Aptitude (shared by every UG & PG program).
//
// Syllabus map follows the standard Indian placement-prep outline (the same
// topic list PrepInsta, IndiaBix and company papers such as TCS NQT, Infosys,
// Wipro, Accenture and Capgemini use). All explanations, briefs, tricks and
// questions here are original Vriddhi content.
//
// Structure: 1 subject > 6 modules > 24 topics > 4-6 sub-topics each (with
// briefs) + 3 MCQs per topic. Same content contract as the academic seeds.

import type { PrepSubject, PrepTopic, UniversalQuestion } from '../prepShared'
import { ALL_PROGRAMS, QA_SUBJECT_ID, mcq, subs, topic } from './aptitudeShared'
import { QUANT_QUESTIONS_PART2, QUANT_TOPICS_PART2 } from './aptitudeQuantSeedData2'

const S = QA_SUBJECT_ID

export const QUANT_SUBJECT: PrepSubject = {
  id: S,
  name: 'Quantitative Aptitude',
  stream: 'aptitude',
  track: 'aptitude',
  programs: ALL_PROGRAMS,
  universityRegion: 'national',
  syllabusRef: 'Placement Aptitude — TCS NQT / Infosys / Wipro / Accenture / Capgemini pattern',
  icon: 'Calculator',
  order: 101,
  topicCount: 35,
  status: 'published',
  description:
    'Numbers, percentages and commercial arithmetic, time-speed-work, algebra and progressions, counting and probability, geometry, clocks-calendars and data interpretation — every quant area that appears in campus placement papers, with formulas, shortcuts and step-by-step methods.',
}

// ─────────────────────────────────────────────────────────────────────────────
// MODULE 1 — NUMBER SYSTEMS
// ─────────────────────────────────────────────────────────────────────────────

const M1 = 'Module 1: Number Systems'

const qaNumberSystem = topic({
  id: 'qa-number-system',
  subjectId: S,
  title: 'Number System',
  moduleNumber: 1,
  moduleName: M1,
  order: 1,
  difficulty: 'basic',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-ns-01', 'q-qa-ns-02', 'q-qa-ns-04'],
  subtopicDetails: subs('qa-number-system', [
    [
      'Types of numbers — natural, whole, integers, rational & irrational',
      'Natural (1, 2, 3 ...), whole (adds 0), integers (add negatives), rational (p/q form) and irrational (root 2, pi). Primes have exactly two factors; 1 is neither prime nor composite and 2 is the only even prime.',
    ],
    [
      'Place value and digit problems',
      'Face value vs place value, digit-swap problems ("a two-digit number with digits reversed...") and the standard 10a + b algebra setup. Almost every digit problem collapses into one linear equation.',
    ],
    [
      'Unit digit and cyclicity',
      'Unit digits repeat in cycles: 0, 1, 5, 6 never change; 4 and 9 cycle 2; 2, 3, 7, 8 cycle 4. Divide the power by the cycle length; a remainder of 0 means the LAST position in the cycle.',
    ],
    [
      'Remainders — core ideas',
      'Dividend = Divisor x Quotient + Remainder. Remainders multiply and add: rem(a x b) = rem(rem a x rem b). When the base is (multiple +/- 1) of the divisor, big powers collapse to 1 or +/-1.',
    ],
    [
      'Number line and operations rules',
      'Signed-number rules: adding a negative moves left, subtracting a negative moves right, and (-) x (-) = +. Odd/even and sign checks catch most arithmetic slips before they cost marks.',
    ],
    [
      'Factors and sum of factors',
      'For N = a^p x b^q x c^r: number of factors = (p+1)(q+1)(r+1); sum of factors = product of (a^(k+1)-1)/(a-1) terms. Perfect squares have an odd number of factors — a favourite trick question.',
    ],
  ]),
  explanationMd: `# Number System

![Number System Diagram](qa-number-system.webp)

The board below packs the three power tools of the topic: **card 1 — factor count** ((p+1)(q+1)(r+1) on prime powers), **card 2 — cyclicity** (unit-digit cycles of length 2 and 4), **card 3 — the division algorithm** (Dividend = Divisor × Quotient + Remainder). The **exam trap** strip warns: 1 is neither prime nor composite, and in cyclicity a remainder of 0 means the LAST position of the cycle.

### Reading the board
- **Card 1 — Factor count**: write N in prime powers, add one to each exponent and multiply.
- **Card 2 — Cyclicity**: divide the power by the cycle length (4 for 2, 3, 7, 8) and read the position.
- **Card 3 — Division algorithm**: every remainder question starts from D = d × q + r.
- **Exam trap (bottom strip)**: 1 is not prime; 2 is the only even prime; remainder 0 ≠ "first in cycle".


### Why it matters
Roughly one in five quant questions in TCS NQT, Infosys and Wipro papers is a pure number-system question, and many other topics (HCF-LCM, simplification, P&C) quietly depend on it. The good news: almost every question reduces to a handful of rules you can apply in under 30 seconds.

### The number family
- **Natural** numbers start at 1; **whole** numbers add 0; **integers** add the negatives.
- **Rational** numbers can be written as p/q (q ≠ 0) — every terminating or recurring decimal is rational. **Irrational** numbers (√2, √3, π, e) never terminate or repeat.
- **Prime** numbers have exactly two factors. There are 25 primes below 100; memorise them. **Co-prime** numbers share no factor except 1 (e.g. 8 and 15).

### Three power tools
1. **Divisibility rules** let you reject options instantly. The 3/9 rule (digit sum) and the 11 rule (alternate-sum difference) are the most tested.
2. **Cyclicity** turns "unit digit of 3^47" into a 10-second job: 3 cycles as 3, 9, 7, 1; 47 ÷ 4 leaves remainder 3, so the answer is the 3rd entry, 7.
3. **Remainder algebra**: break a big number into pieces, take each remainder, then combine. Whenever the base is one more or one less than the divisor, powers collapse to 1 or ±1.

### Factor counting
Write the number in prime-power form and add one to each exponent. 72 = 2³ × 3² gives (3+1)(2+1) = 12 factors. If the question asks for *even* factors, drop the 2⁰ option: 3 × 3 = 9 even factors and therefore 3 odd ones.

### Common traps
- 1 is not prime; 2 is prime and even.
- "Divisible by 6" needs both 2 and 3 — checking just one is the classic wrong answer.
- Remainder 0 in a cyclicity problem means "last position in the cycle", not "first".`,
  formulas: [
    {
      id: 'f-qa-ns-1',
      label: 'Number of factors',
      formula: 'If N = a^p × b^q × c^r (a, b, c prime), factors of N = (p + 1)(q + 1)(r + 1)',
      exampleQ: 'How many factors does 360 have?',
      exampleA: '360 = 2³ × 3² × 5¹, so factors = (3+1)(2+1)(1+1) = 4 × 3 × 2 = 24.',
    },
    {
      id: 'f-qa-ns-2',
      label: 'Sum of first n natural numbers, squares and cubes',
      formula: 'Σn = n(n+1)/2;  Σn² = n(n+1)(2n+1)/6;  Σn³ = [n(n+1)/2]²',
      exampleQ: 'Find 1² + 2² + ... + 10².',
      exampleA: '10 × 11 × 21 / 6 = 2310 / 6 = 385.',
    },
    {
      id: 'f-qa-ns-3',
      label: 'Division algorithm',
      formula: 'Dividend = Divisor × Quotient + Remainder  (0 ≤ Remainder < Divisor)',
      exampleQ: 'A number divided by 13 gives quotient 7 and remainder 5. Find the number.',
      exampleA: '13 × 7 + 5 = 91 + 5 = 96.',
    },
  ],
  tricks: [
    {
      id: 't-qa-ns-1',
      title: 'Cyclicity cheat-sheet',
      trick: 'Unit digits: 0,1,5,6 stay the same. 4 → 4,6 and 9 → 9,1 (cycle 2). 2 → 2,4,8,6; 3 → 3,9,7,1; 7 → 7,9,3,1; 8 → 8,4,2,6 (cycle 4). Divide the exponent by the cycle length and read off the remainder position.',
      whenToUse: 'Any "unit digit of a^b" or "last digit of a product of powers" question.',
    },
    {
      id: 't-qa-ns-2',
      title: 'Plus-one / minus-one remainder collapse',
      trick: 'Rewrite the base as (divisor × k ± 1). Then a^n leaves remainder 1 if the sign is + or if n is even; it leaves (divisor − 1) if the sign is − and n is odd.',
      whenToUse: 'Remainder of a huge power such as 9^2024 ÷ 8 or 6^51 ÷ 7.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-ns-1',
      step: 'Step 1: Identify the question type',
      detail: 'Classify it as (a) divisibility/option elimination, (b) unit digit, (c) remainder, or (d) factor counting. Each has a fixed 2-3 step recipe — do not start with brute-force multiplication.',
      questionType: 'All number-system MCQs',
    },
    {
      id: 'h-qa-ns-2',
      step: 'Step 2: Prime-factorise or reduce the base',
      detail: 'Write the number as prime powers (for factors) or as a multiple of the divisor ± small number (for remainders). Most of the arithmetic disappears at this step.',
      questionType: 'Factor count / remainder',
    },
    {
      id: 'h-qa-ns-3',
      step: 'Step 3: Sanity-check with a small case',
      detail: 'Before marking, test the pattern with a tiny exponent or number (e.g. check the cycle with 3^1 to 3^4). This catches off-by-one mistakes in cyclicity and remainder positions.',
      questionType: 'Unit digit / remainder',
    },
  ],
})

const qaHcfLcm = topic({
  id: 'qa-hcf-lcm',
  subjectId: S,
  title: 'LCM and HCF',
  moduleNumber: 1,
  moduleName: M1,
  order: 2,
  difficulty: 'basic',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-hl-01', 'q-qa-hl-02', 'q-qa-hl-04'],
  subtopicDetails: subs('qa-hcf-lcm', [
    [
      'Prime factorisation method',
      'Write each number as prime powers. HCF = product of the lowest powers; LCM = product of the highest powers. The method never fails and also exposes the product rule.',
    ],
    [
      'Division (Euclid) method',
      'Repeated division: divide larger by smaller, then the divisor by the remainder, until zero — the last divisor is the HCF. Fastest route for two large numbers.',
    ],
    [
      'LCM x HCF = product of numbers',
      'For TWO numbers a and b: LCM x HCF = a x b. Use it to find a missing number or to verify a factorisation. It does NOT extend to three numbers.',
    ],
    [
      'HCF and LCM of fractions and decimals',
      'HCF of fractions = HCF of numerators / LCM of denominators; LCM of fractions = LCM of numerators / HCF of denominators. Clear decimals first by scaling up.',
    ],
    [
      'Word problems — bells, tiling, meeting again',
      '"Toll together again" and "meet again" = LCM of the periods. "Largest tile/size that measures exactly" = HCF of the dimensions. Read the keyword before computing.',
    ],
    [
      'Remainder-type HCF/LCM problems',
      'Same remainder on several divisions: the answer is the HCF of the differences. Different fixed remainders: adjust the numbers first, then take the HCF.',
    ],
  ]),
  explanationMd: `# LCM and HCF

![LCM and HCF Diagram](qa-hcf-lcm.webp)

The board below shows the three routes to every HCF/LCM answer: **card 1 — prime factorisation** (lowest powers for HCF, highest for LCM), **card 2 — the product rule** (LCM × HCF = product, for TWO numbers), **card 3 — the fraction rule** (HCF of numerators over LCM of denominators). The **exam trap** strip warns that the product rule does NOT extend to three numbers.

### Reading the board
- **Card 1 — Prime factorisation**: HCF takes lowest powers, LCM takes highest.
- **Card 2 — Product rule**: LCM × HCF = a × b — find the missing number or verify your factorisation.
- **Card 3 — Fraction rule**: HCF of fractions = HCF(num)/LCM(den); LCM of fractions = LCM(num)/HCF(den).
- **Exam trap (bottom strip)**: product rule = two numbers only; "again after" = LCM; "largest size that measures" = HCF.


### The two ideas
- **HCF (GCD)** is the largest number that divides every number in the set — think "biggest common measuring stick".
- **LCM** is the smallest number every number in the set divides into — think "first moment everything lines up again".

Every word problem is a disguise for one of these. Traffic lights blinking together, bells ringing together, runners meeting at the start line, the smallest number divisible by 8, 12 and 15 — all **LCM**. Largest square tile for a floor, longest rod to measure three lengths exactly, maximum students per equal row — all **HCF**.

### Methods
1. **Prime factorisation** — most reliable for numbers under 1000.
2. **Division method** — repeated division; ideal when factorising is slow (e.g. 1001 and 385).
3. **Product rule** — for two numbers, HCF × LCM = product of the numbers. Use it to find the missing partner in one line.

### Fractions
Placement papers love this one because students invert it: HCF of fractions uses HCF of numerators **over LCM of denominators**; LCM does the opposite.

### Remainder variants
- "Greatest number that divides 62, 132 and 237 leaving remainder 2 in each case" → HCF(60, 130, 235) = 5.
- "Least number which when divided by 6, 8, 12 leaves remainder 3" → LCM(6, 8, 12) + 3 = 27.
- "Least number which when divided by 5, 6, 7 leaves remainders 3, 4, 5" → each remainder is 2 less than the divisor, so LCM(5, 6, 7) − 2 = 208.

### Traps
- HCF can never exceed the smallest number; LCM can never be smaller than the largest number. Use this to eliminate options instantly.
- The product rule (HCF × LCM = product) works for exactly **two** numbers, not three.`,
  formulas: [
    {
      id: 'f-qa-hl-1',
      label: 'Product rule (two numbers)',
      formula: 'HCF × LCM = a × b',
      exampleQ: 'The HCF and LCM of two numbers are 12 and 72. One number is 24. Find the other.',
      exampleA: 'Other = (12 × 72) / 24 = 864 / 24 = 36.',
    },
    {
      id: 'f-qa-hl-2',
      label: 'HCF and LCM of fractions',
      formula: 'HCF = HCF(numerators) / LCM(denominators);  LCM = LCM(numerators) / HCF(denominators)',
      exampleQ: 'Find the LCM of 2/3, 4/9 and 8/15.',
      exampleA: 'LCM(2, 4, 8) = 8; HCF(3, 9, 15) = 3. LCM = 8/3.',
    },
    {
      id: 'f-qa-hl-3',
      label: 'Remainder-type shortcuts',
      formula: 'Greatest divisor with remainders r1, r2 = HCF(a − r1, b − r2);  Least number with common remainder r = LCM(a, b, c) + r',
      exampleQ: 'Find the least number which leaves remainder 5 when divided by 12, 15 and 20.',
      exampleA: 'LCM(12, 15, 20) = 60, so the number is 60 + 5 = 65.',
    },
  ],
  tricks: [
    {
      id: 't-qa-hl-1',
      title: 'Keyword → operation',
      trick: '"Together / simultaneously / smallest / minimum number divisible" → LCM. "Largest / maximum / greatest length / exactly measures" → HCF.',
      whenToUse: 'Any word problem — decide LCM vs HCF before touching the numbers.',
    },
    {
      id: 't-qa-hl-2',
      title: 'Option bounds',
      trick: 'HCF ≤ smallest number and LCM ≥ largest number. Any option that breaks this is wrong without calculation.',
      whenToUse: 'Eliminating options in a hurry.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-hl-1',
      step: 'Step 1: Translate the story into HCF or LCM',
      detail: 'Underline the keyword ("together", "largest", "exactly divisible", "leaves remainder"). Write "LCM of ..." or "HCF of ..." explicitly before computing.',
      questionType: 'Word problem',
    },
    {
      id: 'h-qa-hl-2',
      step: 'Step 2: Adjust for remainders',
      detail: 'Subtract remainders before an HCF, add the common remainder after an LCM, or subtract the common gap if (divisor − remainder) is constant.',
      questionType: 'Remainder variant',
    },
    {
      id: 'h-qa-hl-3',
      step: 'Step 3: Compute with prime factors and convert units',
      detail: 'Factorise, take lowest (HCF) or highest (LCM) powers, then convert back to the unit asked (seconds → minutes, cm → m) — unit slips are the usual last-step error.',
      questionType: 'All',
    },
  ],
})

const qaSimplification = topic({
  id: 'qa-simplification',
  subjectId: S,
  title: 'Simplification',
  moduleNumber: 1,
  moduleName: M1,
  order: 4,
  difficulty: 'basic',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-sim-01', 'q-qa-sim-02', 'q-qa-sim-04'],
  subtopicDetails: subs('qa-simplification', [
    [
      'BODMAS — order of operations',
      'Brackets, Orders (powers/roots), Division and Multiplication left to right, Addition and Subtraction left to right. Nearly every simplification error is a broken order.',
    ],
    [
      'Brackets and sign conventions',
      'Remove brackets innermost first. A minus before a bracket flips every sign inside: -(a - b) = b - a. Sign slips are the single most common error in the topic.',
    ],
    [
      'Continued fractions',
      'Simplify from the bottom up, one layer at a time, writing each intermediate value. Each level is one small division — never jump steps.',
    ],
    [
      'Digit-sum and unit-digit checks',
      'The digit sum tracks remainders on division by 3 and 9; the unit digit tracks the result mod 10. A five-second verification of any computed option.',
    ],
    [
      'Common simplification patterns',
      'Difference of squares (a^2 - b^2), (a+b)^2 and (a-b)^2 expansions, and cross-multiplication for fraction comparison — the recurring skeletons of campus simplification items.',
    ],
  ]),
  explanationMd: `# Simplification

![Simplification Diagram](qa-simplification.webp)

The board below fixes the three pillars of simplification: **card 1 — the BODMAS ladder** (brackets → orders → ÷× left-to-right → +− left-to-right), **card 2 — bracket sign rules** (minus before a bracket flips every sign), **card 3 — the digit-sum check** (verify the option in 5 seconds). The **exam trap** strip shows the classic failure: evaluating × before ÷ when ÷ stands first.

### Reading the board
- **Card 1 — BODMAS ladder**: one operation class at a time; ÷ and × strictly left to right.
- **Card 2 — Bracket signs**: −(a − b) = b − a; remove innermost brackets first.
- **Card 3 — Digit-sum check**: the digit sum tracks mod 3/9, the unit digit tracks mod 10.
- **Exam trap (bottom strip)**: ÷ and × are one tier — sequence is left to right, never "× first".


### What examiners are really testing
Speed and discipline. Simplification questions are rarely hard; they are there to see whether you can do 30 seconds of arithmetic without slipping. Most mistakes come from (a) breaking the order of operations and (b) careless decimal placement.

### Order of operations
Work **B**rackets first, then **O**rders (indices and roots), then **D**ivision/**M**ultiplication left to right, then **A**ddition/**S**ubtraction left to right. The "left to right" part matters: 20 ÷ 5 × 2 = 8, and 10 − 4 + 2 = 8.

### Fractions without fear
- Same-denominator sums are trivial; otherwise take the LCM once and add numerators.
- Comparing fractions: cross-multiply, or convert to percentages using the equivalents table.
- Mixed numbers: convert to improper before multiplying or dividing.

### Recurring decimals
Any decimal that repeats is rational, and the conversion is mechanical: the repeating block sits over 9s. A single non-repeating digit before the block adds a 0 to the denominator. Placement papers ask this directly ("express 0.4545... as a fraction") and indirectly ("which of these is irrational?").

### Approximation questions
Bank and IT papers give expressions like 24.98% of 1199 + √627 ≈ ? Round: 25% of 1200 = 300, √625 = 25, total ≈ 325. Choose the closest option — do not compute exactly.

### Algebraic identities you will use constantly
(a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b², a² − b² = (a + b)(a − b), a³ ± b³ = (a ± b)(a² ∓ ab + b²). They turn 102² or 48 × 52 into mental arithmetic.`,
  formulas: [
    {
      id: 'f-qa-sim-1',
      label: 'Recurring decimal to fraction',
      formula: '0.ab ab ab... = ab/99;  0.a bc bc... = (abc − a)/990',
      exampleQ: 'Express 0.1666... as a fraction.',
      exampleA: '0.1(6 recurring) = (16 − 1)/90 = 15/90 = 1/6.',
    },
    {
      id: 'f-qa-sim-2',
      label: 'Difference of squares',
      formula: 'a² − b² = (a + b)(a − b)',
      exampleQ: 'Evaluate 57 × 63 quickly.',
      exampleA: '57 × 63 = (60 − 3)(60 + 3) = 3600 − 9 = 3591.',
    },
    {
      id: 'f-qa-sim-3',
      label: 'Comparing fractions',
      formula: 'a/b > c/d  ⇔  a × d > b × c  (for positive denominators)',
      exampleQ: 'Which is larger: 7/9 or 11/14?',
      exampleA: '7 × 14 = 98 and 9 × 11 = 99, so 11/14 is larger.',
    },
  ],
  tricks: [
    {
      id: 't-qa-sim-1',
      title: 'Percentages instead of fractions',
      trick: 'To compare or add several fractions, convert each to a percentage using the 1/n table (1/8 = 12.5%, 3/8 = 37.5%, 5/8 = 62.5% ...). Decimals compare instantly.',
      whenToUse: 'Ordering fractions or checking which option is closest.',
    },
    {
      id: 't-qa-sim-2',
      title: 'Round, then correct',
      trick: 'For 19 × 47, compute 20 × 47 = 940 and subtract one 47: 893. For 4.98 × 6, do 5 × 6 = 30 minus 0.02 × 6 = 0.12 → 29.88.',
      whenToUse: 'Any multiplication near a round number; approximation questions.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-sim-1',
      step: 'Step 1: Rewrite the expression clearly',
      detail: 'Copy it in one line, convert mixed numbers to improper fractions and decimals like 0.25 to 1/4 where helpful. Half of all errors happen before any arithmetic starts.',
      questionType: 'Simplify / find the value of ?',
    },
    {
      id: 'h-qa-sim-2',
      step: 'Step 2: Apply BODMAS strictly, left to right within a level',
      detail: 'Resolve innermost brackets, then powers and roots, then ÷ and × as they appear, finally + and − as they appear. Write intermediate results; do not hold three numbers in your head.',
      questionType: 'Simplify',
    },
    {
      id: 'h-qa-sim-3',
      step: 'Step 3: Check the magnitude against the options',
      detail: 'Estimate the answer to one significant figure. If your exact answer is not in the same neighbourhood as the estimate, a decimal point or sign slipped.',
      questionType: 'Simplify / approximation',
    },
  ],
})

const qaSurdsIndicesLogs = topic({
  id: 'qa-surds-indices-logs',
  subjectId: S,
  title: 'Surds and Indices',
  moduleNumber: 1,
  moduleName: M1,
  order: 6,
  difficulty: 'core',
  examFrequency: 'high',
  audience: ['ug', 'pg', 'tech'],
  featuredQuestionIds: ['q-qa-sil-01', 'q-qa-sil-02', 'q-qa-sil-04'],
  subtopicDetails: subs('qa-surds-indices-logs', [
    [
      'Laws of indices',
      'a^m x a^n = a^(m+n); a^m / a^n = a^(m-n); (a^m)^n = a^(mn); a^0 = 1; a^(-n) = 1/a^n. Equalise the bases first — almost every index question collapses after that.',
    ],
    [
      'Simplifying surds',
      'Break the surd into square factors: sqrt(72) = 6 sqrt(2). Keep answers in simplest surd form unless the options are decimals.',
    ],
    [
      'Rationalisation',
      'Multiply by the conjugate: 1/(sqrt a + sqrt b) x (sqrt a - sqrt b)/(sqrt a - sqrt b). The denominator becomes a rational difference of squares.',
    ],
    [
      'Comparing surds',
      'Compare a^(1/m) and b^(1/n) by raising both to the LCM power, or compare their log values. Never compare raw radicals by eye.',
    ],
    [
      'Equations with powers and roots',
      'If a^f(x) = a^g(x) then f(x) = g(x). For root equations square both sides and RECHECK for extraneous roots introduced by squaring.',
    ],
  ]),
  explanationMd: `# Surds and Indices

![Surds and Indices Diagram](qa-surds-indices-logs.webp)

The board below compresses the toolkit: **card 1 — index laws** (add exponents for ×, subtract for ÷, multiply for a power), **card 2 — rationalise with the conjugate**, **card 3 — compare surds by equalising the powers**. The **exam trap** strip warns: (a + b)ⁿ ≠ aⁿ + bⁿ — the expansion is the whole of binomial territory.

### Reading the board
- **Card 1 — Index laws**: equalise bases first; then the exponents obey simple arithmetic.
- **Card 2 — Conjugate**: multiply 1/(√a + √b) by (√a − √b)/(√a − √b) to clear the surd.
- **Card 3 — Equalise the powers**: raise both surds to the LCM of the root orders before comparing.
- **Exam trap (bottom strip)**: (a+b)ⁿ never splits; √(a²+b²) ≠ a+b; check for extraneous roots after squaring.


### Indices
Every index question is solved by **making the bases equal**. 8^x = 32 becomes 2^(3x) = 2^5, so x = 5/3. When bases cannot be equalised, take logs. Watch the difference between (a^m)^n = a^(mn) and a^(m^n), which is a tower.

Fractional and negative powers: a^(1/2) is the square root, a^(−1) is the reciprocal. 16^(−3/4) = 1 / (16^(1/4))³ = 1/8.

### Surds
A surd is a root that stays irrational. Simplify by pulling out square factors (√72 = 6√2). To remove a surd from a denominator, multiply numerator and denominator by the **conjugate** — the same expression with the middle sign flipped. Placement questions often chain this: "find the value of 1/(√2 + 1) + 1/(√3 + √2) + ..." and every term telescopes.

To compare surds of different orders, raise them to the LCM of the orders and compare the results.

### Logarithms
A logarithm is just an exponent asked backwards: log_2 8 = 3 because 2³ = 8. Three laws (product, quotient, power) plus base change cover all MCQs. Two standard values — log 2 ≈ 0.3010, log 3 ≈ 0.4771 — generate almost every other value you need (log 5 = 1 − log 2, log 6 = log 2 + log 3).

The **number of digits** trick is a placement staple: digits in N = floor(log10 N) + 1.

### Traps
- log(a + b) is **not** log a + log b.
- log of a negative number or of zero does not exist; the base must be positive and not 1.
- a^0 = 1 for any non-zero a, but 0^0 is undefined.`,
  formulas: [
    {
      id: 'f-qa-sil-1',
      label: 'Index laws',
      formula: 'a^m × a^n = a^(m+n);  (a^m)^n = a^(mn);  a^(−n) = 1/a^n;  a^(p/q) = (q-th root of a)^p',
      exampleQ: 'Evaluate (256)^0.16 × (256)^0.09.',
      exampleA: '256^(0.16 + 0.09) = 256^0.25 = (4^4)^(1/4) = 4.',
    },
    {
      id: 'f-qa-sil-2',
      label: 'Rationalisation',
      formula: '1/(√a + √b) = (√a − √b)/(a − b)',
      exampleQ: 'Simplify 1/(√7 − √5).',
      exampleA: 'Multiply by (√7 + √5)/(√7 + √5): (√7 + √5)/(7 − 5) = (√7 + √5)/2.',
    },
    {
      id: 'f-qa-sil-3',
      label: 'Log laws and digit count',
      formula: 'log(mn) = log m + log n;  log m^n = n log m;  digits in N = floor(log10 N) + 1',
      exampleQ: 'Given log 2 = 0.301, how many digits does 2^64 have?',
      exampleA: 'log(2^64) = 64 × 0.301 = 19.26, so 2^64 has 19 + 1 = 20 digits.',
    },
  ],
  tricks: [
    {
      id: 't-qa-sil-1',
      title: 'Equalise the base first',
      trick: 'Express 4, 8, 16, 32, 64 as powers of 2; 9, 27, 81 as powers of 3; 25, 125 as powers of 5. Then compare exponents directly.',
      whenToUse: 'Solving exponential equations like 9^(x−1) = 27^(x−3).',
    },
    {
      id: 't-qa-sil-2',
      title: 'Build every log from log 2 and log 3',
      trick: 'log 4 = 2 log 2, log 5 = 1 − log 2, log 6 = log 2 + log 3, log 8 = 3 log 2, log 9 = 2 log 3, log 12 = 2 log 2 + log 3, log 15 = log 3 + 1 − log 2.',
      whenToUse: 'Any "given log 2 and log 3, find log ..." question.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-sil-1',
      step: 'Step 1: Convert everything to the same form',
      detail: 'Same base for indices, same root order for surds, same log base for logs. Do this before any simplification.',
      questionType: 'Index / surd / log equation',
    },
    {
      id: 'h-qa-sil-2',
      step: 'Step 2: Apply exactly one law per line',
      detail: 'Product, quotient or power rule — one at a time, writing each step. Combining two rules mentally is where sign and exponent errors creep in.',
      questionType: 'Simplification',
    },
    {
      id: 'h-qa-sil-3',
      step: 'Step 3: Verify by substituting back',
      detail: 'Plug your x into the original equation, or square your simplified surd to confirm it equals the original. Takes 10 seconds and catches most slips.',
      questionType: 'Equation solving',
    },
  ],
})

// ─────────────────────────────────────────────────────────────────────────────
// MODULE 2 — PERCENTAGES & COMMERCIAL ARITHMETIC
// ─────────────────────────────────────────────────────────────────────────────

const M2 = 'Module 2: Percentages & Commercial Arithmetic'

const qaPercentages = topic({
  id: 'qa-percentages',
  subjectId: S,
  title: 'Percentages',
  moduleNumber: 2,
  moduleName: M2,
  order: 9,
  difficulty: 'basic',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-pct-01', 'q-qa-pct-02', 'q-qa-pct-04'],
  subtopicDetails: subs('qa-percentages', [
    [
      'Percentage <-> fraction table',
      'Know 1/2 = 50%, 1/3 = 33.33%, 1/8 = 12.5%, 1/6 = 16.66%, 1/12 = 8.33% cold. The table turns comparison questions into one glance.',
    ],
    [
      'Successive percentage change',
      'Two changes a% and b% combine to (a + b + ab/100)%. Signs matter: +20% then -20% gives -4%.',
    ],
    [
      'Percentage increase and decrease',
      'An increase by x% followed by a decrease by x% does NOT return to the start. Work with multiplying factors (1 + x/100) and multiply them.',
    ],
    [
      'Population, production and depreciation problems',
      'Growth: P(1 + r/100)^n. Depreciation: P(1 - r/100)^n. The exponent counts periods — that is where mistakes concentrate.',
    ],
    [
      'Base-change problems',
      'A is 25% more than B implies B is 20% less than A: the base changes. Fix the base in writing before computing any percent.',
    ],
    [
      'Exam and election questions',
      'Turnout, valid votes and two-candidate shares: multiply successive percentages and keep the base chain intact ("of the valid votes", not "of the total").',
    ],
  ]),
  explanationMd: `# Percentages

![Percentages Diagram](qa-percentages.webp)

The board below wires the three core reflexes: **card 1 — the fraction↔percent table** (1/8 = 12.5% etc.), **card 2 — successive change** (a + b + ab/100), **card 3 — base change** (25% more ⇒ 20% less on the other base). The **exam trap** strip shows the famous failure: +20% then −20% is −4%, not 0.

### Reading the board
- **Card 1 — Fraction table**: convert to percentages and compare in one glance.
- **Card 2 — Successive change**: combine with a + b + ab/100 — signs included.
- **Card 3 — Base change**: write which quantity is 100 before computing.
- **Exam trap (bottom strip)**: 20% up then 20% down = ×1.2×0.8 = ×0.96 = −4%.


### The single most reusable topic
Percentages feed profit & loss, interest, data interpretation, mixtures and growth problems. Master this and a third of quant becomes arithmetic you already know.

### Think in fractions
37.5% is 3/8, 62.5% is 5/8, 83.33% is 5/6, 14.28% is 1/7. A question like "16.67% of 1080" becomes 1080/6 = 180. Placement papers pick these numbers deliberately.

### Percentage change
Always divide by the **original** value. A rise from 80 to 100 is +25%; the fall from 100 to 80 is −20%. This asymmetry is the source of the "A is 25% more than B, so B is 20% less than A" family.

### Successive changes — one formula
Two changes of a% then b% give a net change of **a + b + ab/100**. Use signs: +20 then −20 gives 20 − 20 − 4 = −4%. Three changes: apply it twice. The same formula gives the area change of a rectangle when length and breadth change, and the equivalent single discount for successive discounts.

### Expenditure problems
When price rises by x% and you want to spend the same amount, reduce consumption by x/(100 + x). Sugar up 25% → cut consumption by 25/125 = 20%. Notice this is the same "reverse percentage" idea as A vs B comparisons.

### Multiplying factor habit
Write "increase by 15%" as × 1.15 and "decrease by 30%" as × 0.70. Chains of changes become one multiplication, and reversing a change becomes a division.

### Traps
- Percentage **points** versus percent: moving from 10% to 15% is a 5-point rise but a 50% increase.
- Averages of percentages are only valid when the bases are equal.
- "Increased **to** 150%" is different from "increased **by** 150%".`,
  formulas: [
    {
      id: 'f-qa-pct-1',
      label: 'Successive percentage change',
      formula: 'Net % = a + b + (a × b)/100   (use negative values for decreases)',
      exampleQ: 'A salary rises 10% and then falls 10%. Net change?',
      exampleA: '10 − 10 + (10 × −10)/100 = −1%. A 1% decrease.',
    },
    {
      id: 'f-qa-pct-2',
      label: 'Reverse comparison',
      formula: 'If A is x% more than B, B is [x/(100 + x)] × 100 % less than A',
      exampleQ: 'Ravi earns 25% more than Sita. By what percent does Sita earn less than Ravi?',
      exampleA: '25/(100 + 25) × 100 = 25/125 × 100 = 20%.',
    },
    {
      id: 'f-qa-pct-3',
      label: 'Compound growth / depreciation',
      formula: 'Final = Initial × (1 ± r/100)^n',
      exampleQ: 'A town of 50,000 grows 4% a year. Population after 2 years?',
      exampleA: '50,000 × 1.04 × 1.04 = 50,000 × 1.0816 = 54,080.',
    },
  ],
  tricks: [
    {
      id: 't-qa-pct-1',
      title: 'Swap the percent and the number',
      trick: 'x% of y = y% of x. So 8% of 25 = 25% of 8 = 2, and 36% of 50 = 50% of 36 = 18.',
      whenToUse: 'Whenever one of the two numbers is a "nice" percentage like 25, 50 or 12.5.',
    },
    {
      id: 't-qa-pct-2',
      title: 'Multiplying factors for chains',
      trick: 'Turn each change into a factor (×1.2, ×0.85) and multiply once. To undo a 20% rise, divide by 1.2 — do not subtract 20%.',
      whenToUse: 'Population, price and salary chains; "find the original value" questions.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-pct-1',
      step: 'Step 1: Fix the base',
      detail: 'Ask "percent of what?". Write the base quantity explicitly. Nearly every wrong answer in percentages comes from dividing by the new value instead of the original.',
      questionType: 'All percentage MCQs',
    },
    {
      id: 'h-qa-pct-2',
      step: 'Step 2: Convert to a fraction or a multiplying factor',
      detail: 'Use the 1/n table for the calculation or write the change as ×(1 ± r/100). Chain factors if there are multiple changes.',
      questionType: 'Percentage of / successive change',
    },
    {
      id: 'h-qa-pct-3',
      step: 'Step 3: Assume 100 when no value is given',
      detail: 'If the question only talks in percentages, let the starting quantity be 100 (or 1000 if fractions appear). The answer will be a percentage of that, directly readable.',
      questionType: 'Comparison / expenditure',
    },
  ],
})

const qaProfitLoss = topic({
  id: 'qa-profit-loss-discount',
  subjectId: S,
  title: 'Profit and Loss',
  moduleNumber: 2,
  moduleName: M2,
  order: 14,
  difficulty: 'core',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-pl-01', 'q-qa-pl-02', 'q-qa-pl-04'],
  subtopicDetails: subs('qa-profit-loss-discount', [
    [
      'Cost price, selling price and basic formulas',
      'Profit = SP - CP; profit% = profit/CP x 100. Every percent in this topic sits on CP unless the question explicitly says otherwise.',
    ],
    [
      'Profit/loss percentages and marked price',
      'MP is the labelled price and discount acts on MP. Chain CP -> (profit%) -> MP -> (discount%) -> SP and never mix the anchors.',
    ],
    [
      'Successive transactions',
      'Two deals on one article: multiply the net factors. The classic "one at +10%, one at -10% at the same SP" always nets a 1% loss.',
    ],
    [
      'Dishonest dealer and false weights',
      'Gain% = error/(true weight - error) x 100. A dealer using a 900 g "kg" gains 100/900 = 11.11%.',
    ],
    [
      'Profit combined with discount',
      'When both appear, anchor on CP = 100 and push through MP and SP. The discount reduces SP; the profit% is read off CP at the end.',
    ],
    [
      'Selling to gain a target percent',
      'Required SP = CP x (1 + target/100). With a discount running: required MP = CP x (1 + target/100)/(1 - d/100).',
    ],
    [
      'Same SP, equal % gain and loss',
      'If two items sell at the same SP with equal +x% and -x%, the net is always a loss of (x/10)^2 %. For 10% that is exactly 1%.',
    ],
  ]),
  explanationMd: `# Profit and Loss

![Profit and Loss Diagram](qa-profit-loss-discount.webp)

The board below anchors the topic: **card 1 — profit% on CP** (never on SP), **card 2 — the same-SP trap** (equal +x% and −x% at the same selling price always nets a loss), **card 3 — false weights** (gain% = error/(true − error)). The **exam trap** strip repeats the anchor rule: discount works on MP, profit works on CP.

### Reading the board
- **Card 1 — Anchor CP**: profit = SP − CP; percents divide by CP.
- **Card 2 — Same-SP trap**: two items at equal SP with ±x% → net loss of (x/10)²%.
- **Card 3 — False weights**: 900 g "kg" → gain = 100/900 = 11.11%.
- **Exam trap (bottom strip)**: discount on MP, profit on CP — mix the anchors and the answer is gone.


### Three prices to keep separate
- **Cost price (CP)** — what the seller paid.
- **Marked price (MP)** — the label price.
- **Selling price (SP)** — what the buyer finally pays.

Profit or loss is measured against **CP**; discount is measured against **MP**. Mixing these two bases is the most common error in the topic.

### Multiplying factors again
Write every step as a factor: 25% profit → × 1.25, 10% discount → × 0.9. A dealer who marks up 50% and offers 20% off sells at CP × 1.5 × 0.8 = CP × 1.2, a 20% profit. To reverse (find CP from SP), divide.

### The classic patterns
1. **Equal gain and loss percentage at the same SP** — always a loss of (x/10)² %. Two items sold at Rs 1200 each, 20% gain and 20% loss → net 4% loss.
2. **Successive discounts** — combine with a + b − ab/100. 20% and 10% → 28%, never 30%.
3. **"CP of m articles = SP of n articles"** — profit % = (m − n)/n × 100.
4. **False weights** — gain % = error/(true weight − error) × 100.
5. **Percent on SP** — if profit is given as a percentage of SP, convert: profit 20% of SP means SP = CP × 1.25 (profit is 25% of CP).

### Reading the question
"Gains 20% on selling price" and "gains 20%" are different questions. "Marked 30% above cost" and "sold at 30% profit" are different prices. Underline which price each percentage refers to before writing anything.

### Quick estimate check
If a shopkeeper discounts more than he marked up, he must be in loss; if the discount is smaller than the markup the profit is *less* than the difference (because of the −ab/100 term). Use this to sanity-check options.`,
  formulas: [
    {
      id: 'f-qa-pl-1',
      label: 'Profit / loss percent',
      formula: 'Profit % = (SP − CP)/CP × 100;   SP = CP × (100 ± P%)/100',
      exampleQ: 'A chair bought for Rs 800 is sold at 15% profit. Find the SP.',
      exampleA: 'SP = 800 × 115/100 = Rs 920.',
    },
    {
      id: 'f-qa-pl-2',
      label: 'Successive discounts / markup then discount',
      formula: 'Single equivalent = a + b − ab/100;   SP = CP × (1 + m/100) × (1 − d/100)',
      exampleQ: 'An item is marked 60% above cost and sold at a 25% discount. Profit %?',
      exampleA: '1.6 × 0.75 = 1.2, so profit is 20%.',
    },
    {
      id: 'f-qa-pl-3',
      label: 'Equal % gain and loss at same SP',
      formula: 'Net result = loss of (x/10)² %',
      exampleQ: 'Two watches sold at Rs 1980 each, one at 10% profit, one at 10% loss. Net?',
      exampleA: 'Loss of (10/10)² = 1% on the total cost.',
    },
  ],
  tricks: [
    {
      id: 't-qa-pl-1',
      title: 'Percent of SP → percent of CP',
      trick: 'Profit of p% on SP equals profit of p/(100 − p) × 100 % on CP. Loss of l% on SP equals l/(100 + l) × 100 % on CP.',
      whenToUse: 'Questions that state the gain or loss "on the selling price".',
    },
    {
      id: 't-qa-pl-2',
      title: 'Free-item offers as discounts',
      trick: '"Buy n get k free" is a discount of k/(n + k) × 100 %. Buy 2 get 1 free = 33.3%; buy 4 get 1 free = 20%.',
      whenToUse: 'Offer comparison questions in retail-style DI sets.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-pl-1',
      step: 'Step 1: Label each price and each percentage base',
      detail: 'Write CP, MP, SP on separate lines. Next to each percentage note whether it is "of CP", "of MP" or "of SP".',
      questionType: 'All profit-loss MCQs',
    },
    {
      id: 'h-qa-pl-2',
      step: 'Step 2: Chain multiplying factors from CP to SP',
      detail: 'SP = CP × (markup factor) × (discount factor). If the question gives SP and asks CP, divide by the same factors in reverse.',
      questionType: 'Markup / discount / find CP',
    },
    {
      id: 'h-qa-pl-3',
      step: 'Step 3: Assume CP = 100 when no rupee value is given',
      detail: 'Pure-percentage questions become trivial with CP = 100 (or 100 per article). The final SP minus 100 is the profit percent directly.',
      questionType: 'Percent-only questions',
    },
  ],
})

const qaInterest = topic({
  id: 'qa-simple-compound-interest',
  subjectId: S,
  title: 'Simple Interest',
  moduleNumber: 2,
  moduleName: M2,
  order: 16,
  difficulty: 'core',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-int-01', 'q-qa-int-02', 'q-qa-int-04'],
  subtopicDetails: subs('qa-simple-compound-interest', [
    [
      'Simple interest and amount',
      'SI = P × R × T / 100 and Amount = P + SI. Interest is linear in time, so money doubles in 100/R years and triples in 200/R years. If the amount is given at two different times, the difference is pure interest for the gap.',
    ],
    [
      'Amount and total repayment',
      'Amount = P + SI is what the borrower finally pays. "A sum amounts to X in t years" means SI = X − P; dividing by the years gives the yearly interest, and the rate follows from P.',
    ],
    [
      'Partial-year periods — months and days',
      'Convert months to T/12 years and days to T/365 (ordinary year) or T/366 (leap year). 73 days at 5% on ₹20000 is 1/5 of the annual interest — the day-count basis must match the question.',
    ],
    [
      'Comparing two schemes',
      'SI scales linearly, so comparisons are pure proportion: interest for (t₁ + t₂) years splits as t₁ : t₂; a rate change scales the interest directly. Two schemes with different rates and times compare on P × R × T.',
    ],
    [
      'Reverse questions — find P, R or T',
      'If the interest (or amount) is known, any missing element follows from one line of the formula: P = SI × 100/(R × T), R = SI × 100/(P × T), T = SI × 100/(P × R).',
    ],
  ]),
  explanationMd: `# Simple Interest

![Simple Interest Diagram](qa-simple-compound-interest.webp)

The board below wires the whole topic: **card 1 — the basic formula** (SI = P × R × T / 100), **card 2 — the amount** (A = P + SI), **card 3 — time in days** (T = days/365). The **exam trap** strip warns: the rate is per annum — the time unit must match.

### Reading the board
- **Card 1 — Simple interest**: interest is earned only on the original principal; SI = P × R × T / 100.
- **Card 2 — Amount**: A = P + SI — what the borrower finally repays.
- **Card 3 — Time in days**: months → T/12, days → T/365 (or 366 in a leap year).
- **Exam trap (bottom strip)**: "rate is per annum" — match the time unit before multiplying.

### Why it matters
Simple interest is the arithmetic core of every loan, deposit and instalment problem — linear in time, so ratios and proportions do the work for you. Nearly every campus paper opens its commercial arithmetic with an SI item.

### Core method
1. Extract P, R and T in matching units (years).
2. SI = P × R × T / 100; amount = P + SI.
3. Reverse questions: solve the same formula for the missing element.

### Worked solutions
1. **₹6000 at 8% for 2.5 years.** SI = 6000 × 8 × 2.5/100 = ₹1200 → amount = ₹7200.
2. **A sum amounts to ₹11,200 in 3 years at 8%.** Interest = 1200 over 3 years → 400/year; P = 400 × 100/8 = ₹5000.

### Shortcuts & error traps
- SI doubles money in 100/R years; triples in 200/R years (linear!).
- Days basis: 365-day year unless the question says leap year.
- Interest vs amount — subtract P only when interest is asked.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): A sum of ₹5000 amounts to ₹6500 in 3 years at simple interest. Find the rate and the amount after 5 years.**
*Model answer:* SI for 3 years = 1500 → yearly interest 500 → R = 500 × 100/5000 = 10%. At 10%, 5-year SI = 500 × 5 = 2500 → amount = ₹7500. Marks for the rate extraction and the linear extension.

**Q2 (2 marks): ₹20000 at 5% for 73 days (ordinary year). Find the SI.**
*Model answer:* SI = 20000 × 5 × (73/365) / 100 = ₹200.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-int-1',
      label: 'Simple interest',
      formula: 'SI = P × R × T / 100;   Amount = P + SI',
      exampleQ: 'Find the SI on ₹6000 at 8% per annum for 2.5 years.',
      exampleA: '6000 × 8 × 2.5 / 100 = ₹1200.',
    },
    {
      id: 'f-qa-int-2',
      label: 'Reverse formulas',
      formula: 'P = SI × 100/(R × T);   R = SI × 100/(P × T);   T = SI × 100/(P × R)',
      exampleQ: 'SI ₹1000 on ₹5000 in 4 years — find the rate.',
      exampleA: 'R = 1000 × 100 / (5000 × 4) = 5%.',
    },
    {
      id: 'f-qa-int-3',
      label: 'Partial-year time',
      formula: 'months → T/12 years;   days → T/365 (366 in a leap year)',
      exampleQ: 'SI on ₹20000 at 5% for 73 days?',
      exampleA: '20000 × 5 × (1/5) / 100 = ₹200.',
    },
  ],
  tricks: [
    {
      id: 't-qa-int-1',
      title: 'Doubling and tripling',
      trick: 'SI doubles in 100/R years and triples in 200/R years — pure linear proportion, so any multiple follows.',
      whenToUse: '"In how many years will the money become k times" at SI.',
    },
    {
      id: 't-qa-int-2',
      title: 'Interest scales linearly',
      trick: 'If SI for 3 years is ₹900, then for 5 years it is 900 × 5/3 = ₹1500; a rate change scales it the same way.',
      whenToUse: 'Comparison and "same sum" questions.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-int-1',
      step: 'Step 1: Extract P, R, T in matching units',
      detail: 'Write them on one line; convert months and days to years before anything else.',
      questionType: 'All simple-interest questions',
    },
    {
      id: 'h-qa-int-2',
      step: 'Step 2: Decide interest or amount',
      detail: 'Underline what is asked. SI first, then add P only for the amount.',
      questionType: 'Computation',
    },
    {
      id: 'h-qa-int-3',
      step: 'Step 3: Reverse questions use the same formula',
      detail: 'Any missing element is one rearrangement away — or use linear proportion on the interest.',
      questionType: 'Find P / R / T',
    },
  ],
})

const qaRatio = topic({
  id: 'qa-ratio-proportion-partnership',
  subjectId: S,
  title: 'Ratio and Proportion',
  moduleNumber: 2,
  moduleName: M2,
  order: 10,
  difficulty: 'basic',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-rp-01', 'q-qa-rp-02', 'q-qa-rp-04'],
  subtopicDetails: subs('qa-ratio-proportion-partnership', [
    [
      'Ratio basics and simplification',
      'A ratio a : b is a pair; multiply or divide both sides by the same k (the k-method) to combine or scale ratios. Units must match before comparing.',
    ],
    [
      'Mean and continued proportion',
      'a, b, c in continued proportion means b^2 = ac; the mean proportional of a and b is sqrt(ab). Fourth proportional of a : b = c : x gives x = bc/a.',
    ],
    [
      'Compound ratio',
      'Compound of a : b and c : d is ac : bd. To chain A : B with B : C, equalise the middle term first, then read across.',
    ],
    [
      'Direct and inverse proportion',
      'Direct: y = kx (more gives more). Inverse: xy = k (more gives less). Decide which one a word problem is before writing k.',
    ],
    [
      'Ratio word problems — ages, mixtures, distribution',
      'Convert every share to "parts": total / sum of parts = one part. Age ratios shift with time, but the age difference stays fixed.',
    ],
  ]),
  explanationMd: `# Ratio and Proportion

![Ratio and Proportion Diagram](qa-ratio-proportion-partnership.webp)

The board below shows the three moves that solve nearly every ratio problem: **card 1 — the k-method** (a : b = ak : bk), **card 2 — the mean proportional** (√(ab)), **card 3 — componendo-dividendo** for equations in ratio form. The **exam trap** strip warns: equalise the middle term before chaining ratios.

### Reading the board
- **Card 1 — k-method**: multiply through by k so shares become real numbers.
- **Card 2 — Mean proportional**: b² = ac for continued proportion; mean = √(ab).
- **Card 3 — Componendo-dividendo**: a/b = c/d ⇒ (a+b)/(a−b) = (c+d)/(c−d).
- **Exam trap (bottom strip)**: to chain A:B with B:C, equalise B first; units must match.


### Ratio is a comparison, not a quantity
"Boys : girls = 3 : 5" tells you the shape of the split, not the numbers. The moment you write boys = 3k and girls = 5k, every sentence in the question becomes an equation in k. This **k-method** is the single technique that solves most ratio questions.

### Chaining ratios
When two ratios share a term, scale both so the shared term matches. A : B = 3 : 4 and B : C = 6 : 7 → make B = 12 → A : B : C = 9 : 12 : 14. Multiply through, never add.

### Proportion
Four numbers are in proportion when the product of extremes equals the product of means (ad = bc). The special cases — mean proportional √(ab), third proportional b²/a — appear as one-liners in Infosys and Accenture papers.

**Componendo-dividendo** is a time saver: from (x + y)/(x − y) = 7/3 you can jump straight to x/y = (7 + 3)/(7 − 3) = 5/2.

### Variation
Direct variation keeps the ratio constant; inverse variation keeps the product constant. Most work-and-time and speed questions are variation in disguise.

### Partnership
Each partner's share is proportional to **capital × time**. A invests 20,000 for 12 months and B invests 30,000 for 8 months → 240,000 : 240,000 → equal shares. When a partner joins late or withdraws early, only the months actually invested count.

### Traps
- Ratios have no units; make sure both quantities are in the same unit before comparing (km vs m, rupees vs paise).
- "Increased in the ratio 4 : 5" means multiply by 5/4.
- In partnership, a sleeping partner gets no salary but still shares profit by capital-time.`,
  formulas: [
    {
      id: 'f-qa-rp-1',
      label: 'Proportion and mean proportional',
      formula: 'a : b :: c : d  ⇔  a × d = b × c;   mean proportional of a, b = √(a × b)',
      exampleQ: 'Find the mean proportional between 9 and 16.',
      exampleA: '√(9 × 16) = √144 = 12.',
    },
    {
      id: 'f-qa-rp-2',
      label: 'Partnership profit share',
      formula: 'Share of A : Share of B = (C_A × T_A) : (C_B × T_B)',
      exampleQ: 'A puts in Rs 40,000 for a year; B puts in Rs 60,000 for 6 months. Divide a profit of Rs 21,000.',
      exampleA: '40 × 12 : 60 × 6 = 480 : 360 = 4 : 3. A gets 12,000 and B gets 9,000.',
    },
    {
      id: 'f-qa-rp-3',
      label: 'Componendo-dividendo',
      formula: 'If a/b = c/d then (a + b)/(a − b) = (c + d)/(c − d)',
      exampleQ: 'If (3x + 2y)/(3x − 2y) = 5/1, find x : y.',
      exampleA: '3x/2y = (5 + 1)/(5 − 1) = 6/4 = 3/2, so x/y = 1 → x : y = 1 : 1.',
    },
  ],
  tricks: [
    {
      id: 't-qa-rp-1',
      title: 'Make the middle term equal',
      trick: 'To merge A : B and B : C, multiply the first ratio by C-side value of B and the second by A-side value of B (i.e. cross-scale to the LCM of the two B values).',
      whenToUse: 'Three-quantity ratio questions and "find A : C".',
    },
    {
      id: 't-qa-rp-2',
      title: 'Total must be a multiple of the ratio sum',
      trick: 'If amounts are split 2 : 3 : 4, the total is a multiple of 9. Any option that fails this divisibility check is wrong.',
      whenToUse: 'Eliminating options in distribution questions.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-rp-1',
      step: 'Step 1: Write quantities as multiples of k',
      detail: 'Assign 3k, 5k, etc. Convert any absolute statement ("girls are 20 more than boys", "total is 480") into an equation and solve for k.',
      questionType: 'Ratio word problem',
    },
    {
      id: 'h-qa-rp-2',
      step: 'Step 2: Match units and time periods',
      detail: 'In partnership convert everything to months; in coin problems convert counts to value; in mixtures convert to the same unit before forming the ratio.',
      questionType: 'Partnership / coins',
    },
    {
      id: 'h-qa-rp-3',
      step: 'Step 3: Re-form the ratio in lowest terms and answer the exact question',
      detail: 'Questions often ask for one share, the difference between two shares, or the new ratio after a change. Read the last line again before marking.',
      questionType: 'All',
    },
  ],
})

const qaAverages = topic({
  id: 'qa-averages',
  subjectId: S,
  title: 'Averages',
  moduleNumber: 2,
  moduleName: M2,
  order: 12,
  difficulty: 'basic',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-avg-01', 'q-qa-avg-02', 'q-qa-avg-04'],
  subtopicDetails: subs('qa-averages', [
    [
      'Average of natural numbers and series',
      'Average of the first n naturals = (n+1)/2; of any consecutive run = (first + last)/2. The sum behind every average question is average x count.',
    ],
    [
      'Weighted average',
      'Combine groups as sum(w x)/sum(w). A class average is never the plain mean of group averages unless the group sizes match.',
    ],
    [
      'Assumed-mean method',
      'Pick a convenient middle value A; average = A + (sum of deviations)/n. It turns ugly numbers into small integers.',
    ],
    [
      'Effect of new entry or replacement',
      'Adding a value shifts the average by (value - old avg)/(n+1); a replacement moves it by (new - old)/n. These two formulas answer most average MCQs.',
    ],
    [
      'Combined average of groups',
      'Average of two groups = (n1 a1 + n2 a2)/(n1 + n2). Never average the averages directly.',
    ],
    [
      'Average speed and special cases',
      'Equal distances at speeds u and v give average speed 2uv/(u+v) — not (u+v)/2. Cricket run-rate and misread-value problems use the same sum-repair idea.',
    ],
  ]),
  explanationMd: `# Averages

![Averages Diagram](qa-averages.webp)

The board below captures the average toolkit: **card 1 — sum = average × count** (every average is a sum in disguise), **card 2 — replacement change** ((new − old)/n), **card 3 — weighted average** (Σwx/Σw). The **exam trap** strip warns: averaging two group averages directly is wrong unless the groups are equal-sized.

### Reading the board
- **Card 1 — Sum = avg × n**: convert to sums and the problem becomes arithmetic.
- **Card 2 — Replacement**: the average moves by (new − old)/n — one line.
- **Card 3 — Weighted**: combine groups as Σ(wx)/Σ(w), sizes included.
- **Exam trap (bottom strip)**: average of averages ≠ overall average; equal-distance speed = 2uv/(u+v).


### Think in totals
The average is just the total shared out equally. Every average question is faster when you switch to the **total**: find it, adjust it for whatever changed, and divide again. Writing "sum = n × average" as the first line solves half the topic.

### Sequences
Numbers in arithmetic progression have their average at the exact middle. So the average of 11 consecutive integers starting at 30 is the 6th one, 35 — no addition needed. Average of first n natural numbers is (n + 1)/2, first n evens is n + 1, first n odds is n.

### The "change in total" method
When someone joins, leaves or is replaced, only the change matters:
- New member raises average of n by d → the new member is (old average) + (n + 1) d.
- Replacement raises average of n by d → new person = person replaced + n × d.

Example: replacing a 65 kg student in a class of 30 raises the average by 0.5 kg → newcomer = 65 + 30 × 0.5 = 80 kg.

### Weighted averages
Combining groups of unequal size needs weights. The combined mean sits closer to the bigger group. The alligation cross (see Mixtures) gives the ratio of group sizes from the three averages.

### Average speed
The famous trap. Going at 60 km/h and returning at 40 km/h is **not** 50 km/h; it is 2 × 60 × 40 / 100 = 48 km/h, because more time is spent at the slower speed. Only when *times* are equal is the plain mean correct.

### Traps
- "Average of the remaining" after removing members — subtract the removed sum and the removed count.
- Ages: everyone's age increases by the same amount over time, so the average rises by exactly that amount.
- Misread-value questions only need the difference between the wrong and right value.`,
  formulas: [
    {
      id: 'f-qa-avg-1',
      label: 'Basic and weighted average',
      formula: 'Average = Sum / n;   Weighted average = (n1 a1 + n2 a2) / (n1 + n2)',
      exampleQ: '30 students average 60 marks and 20 students average 75. Class average?',
      exampleA: '(30 × 60 + 20 × 75)/50 = (1800 + 1500)/50 = 66.',
    },
    {
      id: 'f-qa-avg-2',
      label: 'Replacement change',
      formula: 'New member = Replaced member ± n × (change in average)',
      exampleQ: 'Replacing a 56 kg person in a group of 8 raises the average by 2.5 kg. Weight of the new person?',
      exampleA: '56 + 8 × 2.5 = 56 + 20 = 76 kg.',
    },
    {
      id: 'f-qa-avg-3',
      label: 'Average speed for equal distances',
      formula: 'Average speed = 2xy / (x + y)',
      exampleQ: 'A car goes to a town at 60 km/h and returns at 40 km/h. Average speed?',
      exampleA: '2 × 60 × 40 / (60 + 40) = 4800/100 = 48 km/h.',
    },
  ],
  tricks: [
    {
      id: 't-qa-avg-1',
      title: 'Assumed-mean deviation',
      trick: 'To average 87, 92, 78, 95, 83: assume 85, deviations +2, +7, −7, +10, −2 sum to +10 over 5 numbers → 85 + 2 = 87. Far faster than adding five 2-digit numbers.',
      whenToUse: 'Averaging a list of similar-sized numbers under time pressure.',
    },
    {
      id: 't-qa-avg-2',
      title: 'Innings shortcut',
      trick: 'Score in nth innings that raises the average by d → new average = score − (n − 1) d. If the average falls by d → new average = score + (n − 1) d.',
      whenToUse: 'Cricket-average questions (very common in TCS and Wipro).',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-avg-1',
      step: 'Step 1: Convert every average to a total',
      detail: 'Write sum = average × count for each group or time point mentioned. Do not manipulate averages directly.',
      questionType: 'All average questions',
    },
    {
      id: 'h-qa-avg-2',
      step: 'Step 2: Apply the change to the total',
      detail: 'Add the newcomer, subtract the leaver, or add (correct − wrong) for a misread value. Update the count as well.',
      questionType: 'Join / leave / replace / correction',
    },
    {
      id: 'h-qa-avg-3',
      step: 'Step 3: Divide by the new count and sanity-check the direction',
      detail: 'If a heavier person joined, the average must rise. If your answer moves the wrong way, a sign slipped.',
      questionType: 'All',
    },
  ],
})

const qaMixtures = topic({
  id: 'qa-mixtures-alligation',
  subjectId: S,
  title: 'Mixtures and Alligations',
  moduleNumber: 2,
  moduleName: M2,
  order: 18,
  difficulty: 'core',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-mix-01', 'q-qa-mix-02', 'q-qa-mix-04'],
  subtopicDetails: subs('qa-mixtures-alligation', [
    [
      'The alligation cross',
      'When two ingredients priced C (cheaper) and D (dearer) are mixed to obtain mean price M, quantity of cheaper : quantity of dearer = (D − M) : (M − C). Draw the cross: cheaper and dearer on the left, mean in the centre, differences diagonally.',
    ],
    [
      'Mixing two solutions of different strength',
      'Concentrations behave like prices. 20% and 50% acid mixed to get 30% → ratio (50 − 30) : (30 − 20) = 2 : 1. Always allegate on the same ingredient (both "acid %" or both "water %").',
    ],
    [
      'Weighted average in reverse',
      'Alligation is the reverse of a weighted average: given the group averages and the combined average, it returns the size ratio. Use it for classes, salaries, marks, speeds — anything with two groups and a combined mean.',
    ],
    [
      'Removal and replacement',
      'From a container with V litres of pure liquid, x litres are drawn and replaced with water n times. Pure liquid left = V × (1 − x/V)^n. The ratio of pure to total after n operations is (1 − x/V)^n.',
    ],
    [
      'Mixing to earn a profit',
      '"Mix rice at 24/kg and 30/kg to sell at 30/kg with 25% profit" → required cost price = 30/1.25 = 24/kg... then allegate at that CP. Always convert the selling price back to a cost price before using the cross.',
    ],
  ]),
  explanationMd: `# Mixtures and Alligations

![Mixtures and Alligations Diagram](qa-mixtures-alligation.webp)

### Reading the board
- **Card 1 — Alligation cross**: mean sits between; the arms give the ratio (mean − low) : (high − mean)
- **Card 2 — Replacement**: each replacement keeps P(1 − R/P) of the solute — raise it to the number of rounds
- **Card 3 — Profit mix**: for a profit target, alligate cost prices against the target
- **Exam trap (bottom strip)**: alligate the price or concentration being mixed — never the raw quantities.

### One picture solves the topic
Alligation is weighted averages drawn as a cross. Put the cheaper value top-left, the dearer top-right, the mean in the middle; subtract along the diagonals. The two results, read horizontally, give the ratio of quantities:

quantity of cheaper : quantity of dearer = (dearer − mean) : (mean − cheaper)

The intuition: the mean sits closer to whichever ingredient there is more of, so the *far* difference belongs to the *larger* quantity.

### Where it applies
Prices, concentrations, average marks of two sections, average speed across two legs, profit percentages of two batches, even the ratio of boys to girls from three averages. Whenever a question says "in what ratio should ... be mixed" or gives a combined average, reach for the cross.

### Rules for using the cross
1. All three values must refer to the **same** quantity (all costs per kg, all percentage of milk).
2. The mean must lie between the two extremes; if it does not, you have used inconsistent measures (e.g. milk % against water %).
3. If the selling price is given with a profit, convert to cost price first.

### Removal and replacement
Drawing x litres from V and topping up with water, n times, leaves V(1 − x/V)^n of the original liquid. With 40 L of milk, 4 L replaced twice → 40 × 0.9² = 32.4 L of milk. When the amount removed differs each time, multiply the individual fractions.

### Traps
- Mixing a liquid with pure water: water's concentration is 0%; with pure liquid it is 100%.
- Do not allegate quantities directly when the question gives *total* amounts; allegate the rates, then scale to the total.
- In replacement questions the total volume stays constant; only composition changes.`,
  formulas: [
    {
      id: 'f-qa-mix-1',
      label: 'Alligation rule',
      formula: 'Cheaper : Dearer = (D − M) : (M − C)',
      exampleQ: 'In what ratio should tea at Rs 200/kg be mixed with tea at Rs 260/kg to sell the blend at Rs 240/kg without profit?',
      exampleA: '(260 − 240) : (240 − 200) = 20 : 40 = 1 : 2.',
    },
    {
      id: 'f-qa-mix-2',
      label: 'Removal and replacement',
      formula: 'Quantity of original liquid left = V × (1 − x/V)^n',
      exampleQ: 'From 50 L of milk, 5 L is removed and replaced with water; this is done 3 times. How much milk remains?',
      exampleA: '50 × (1 − 0.1)³ = 50 × 0.729 = 36.45 L.',
    },
  ],
  tricks: [
    {
      id: 't-qa-mix-1',
      title: 'Allegate the profit, not just the price',
      trick: 'If two lots bought at different prices are sold at one price with an overall profit, you can allegate the two individual profit percentages against the overall profit percentage to get the quantity ratio.',
      whenToUse: 'Two-batch profit questions in Capgemini / Cognizant papers.',
    },
    {
      id: 't-qa-mix-2',
      title: 'Water as 0%',
      trick: 'Diluting with pure water is alligation between the solution strength and 0. Adding pure ingredient is alligation with 100.',
      whenToUse: '"How much water should be added to ..." questions.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-mix-1',
      step: 'Step 1: Pick one ingredient to measure and get all three values',
      detail: 'Choose "price per kg" or "percentage of milk" and express the cheaper, dearer and mean in that measure. Convert SP to CP if profit is mentioned.',
      questionType: 'Ratio of mixing',
    },
    {
      id: 'h-qa-mix-2',
      step: 'Step 2: Draw the cross and subtract diagonally',
      detail: 'Cheaper and dearer above, mean in the centre; write (dearer − mean) under the cheaper side and (mean − cheaper) under the dearer side.',
      questionType: 'Ratio of mixing',
    },
    {
      id: 'h-qa-mix-3',
      step: 'Step 3: Scale the ratio to the actual quantities asked',
      detail: 'If the total is 60 kg and the ratio is 1 : 2, the amounts are 20 kg and 40 kg. For replacement problems, apply the (1 − x/V)^n factor instead.',
      questionType: 'All',
    },
  ],
})

const qaAges = topic({
  id: 'qa-ages',
  subjectId: S,
  title: 'Problems on Ages',
  moduleNumber: 2,
  moduleName: M2,
  order: 13,
  difficulty: 'basic',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-age-01', 'q-qa-age-02', 'q-qa-age-04'],
  subtopicDetails: subs('qa-ages', [
    [
      'Present-age equations',
      'Translate sentences one clause at a time into linear equations in present ages ("father is 3 times the son" -> f = 3s) and solve the pair.',
    ],
    [
      'The age difference is constant',
      'The difference between two ages NEVER changes with time. Before/after ratio problems always sit on the same difference — anchor there.',
    ],
    [
      'Past and future framing',
      'Mark a timeline: t years ago both ages shrink by t; t years later both grow by t. Writing the frame first prevents the classic one-age slip.',
    ],
    [
      'Ages in ratio form',
      'Present ratio a : b means ages ak, bk. After t years the ratio becomes (ak + t) : (bk + t) — the shift happens inside each part.',
    ],
    [
      'Family-chain problems',
      'Mother/father/child chains: express every member through one variable and use the chain of "twice/three times" statements; a sum-of-ages statement closes the system.',
    ],
    [
      'Sum of ages of a group',
      'For a group, sum = average x n, and all pairwise age differences have fixed totals. Group questions mix the average rule with the constant-difference rule.',
    ],
  ]),
  explanationMd: `# Problems on Ages

![Problems on Ages Diagram](qa-ages.webp)

The board below is the complete method: **card 1 — the difference is constant** (age gaps never change), **card 2 — the ratio shift** (present ratio ak : bk becomes (ak+t) : (bk+t)), **card 3 — the timeline frame** (mark "t years ago/after" before writing equations). The **exam trap** strip warns: time moves BOTH ages — the classic error changes only one.

### Reading the board
- **Card 1 — Constant difference**: use it to anchor before/after ratio pairs.
- **Card 2 — Ratio shift**: the +t lands inside each part of the ratio.
- **Card 3 — Timeline**: draw the two time points and write both ages at each.
- **Exam trap (bottom strip)**: t years later both ages grow by t — never just one.


### Simple algebra, dressed up
Age problems are linear equations disguised as stories. The only skill is careful translation: choose a variable for the **present** age and shift it for the past or future.

### The one fact that unlocks most questions
**The difference between two people's ages never changes.** A father 24 years older than his son stays 24 years older forever. So "father is 3 times the son now and will be twice in 12 years" gives: 3s − s = 2(s + 12) − (s + 12) → 2s = s + 12 → s = 12.

### Ratios at two times
Set the present ages as 4k and 5k (say). Move both by the same number of years, form the new ratio, cross-multiply. Never apply the years to only one person.

### Group averages
When an average age is given for a group at a past time, the present total is the old total plus (number of people × years elapsed). If a baby was born in between, add the baby as a new member with age = years since birth.

### Option testing
Because ages are small whole numbers, plugging in the options is often faster than algebra. Start with the middle option and check both conditions; adjust up or down.

### Traps
- "Twice as old as he was 10 years ago" means x = 2(x − 10), not 2x − 10.
- "After 5 years the father's age will be ..." — remember the son also ages 5 years.
- Do not confuse "the ratio of their ages **was**" with "**will be**".`,
  formulas: [
    {
      id: 'f-qa-age-1',
      label: 'Constant difference',
      formula: 'Age_A − Age_B = constant at every point in time',
      exampleQ: 'A father is 3 times as old as his son. In 12 years he will be twice as old. Find the father\'s present age.',
      exampleA: 'Let son = s, father = 3s. 3s + 12 = 2(s + 12) → s = 12, father = 36.',
    },
    {
      id: 'f-qa-age-2',
      label: 'Ratio shift',
      formula: 'If ages are a k and b k now, after n years: (a k + n)/(b k + n) = new ratio',
      exampleQ: 'Ages of A and B are in ratio 4 : 5. After 6 years the ratio becomes 5 : 6. Find A\'s age.',
      exampleA: '(4k + 6)/(5k + 6) = 5/6 → 24k + 36 = 25k + 30 → k = 6 → A = 24.',
    },
  ],
  tricks: [
    {
      id: 't-qa-age-1',
      title: 'Difference must divide evenly',
      trick: 'If ages are in ratio a : b and the difference is D, then k = D/(b − a) must be a whole number. Use this to eliminate options fast.',
      whenToUse: 'Ratio-plus-difference questions.',
    },
    {
      id: 't-qa-age-2',
      title: 'Back-substitute the options',
      trick: 'Take an option for the son\'s age, compute the father\'s from one condition, and test the second condition. Two checks, no algebra.',
      whenToUse: 'When the algebra looks messy or under time pressure.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-age-1',
      step: 'Step 1: Set present ages as variables (or k-multiples)',
      detail: 'Use x for one person and express the other via the given relation or ratio. Avoid introducing more variables than sentences.',
      questionType: 'All age problems',
    },
    {
      id: 'h-qa-age-2',
      step: 'Step 2: Shift both ages for each time reference',
      detail: 'For "n years ago" subtract n from every person; for "n years hence" add n to every person. Then form the equation the sentence describes.',
      questionType: 'Past / future statements',
    },
    {
      id: 'h-qa-age-3',
      step: 'Step 3: Solve and answer the exact person and time asked',
      detail: 'Questions often ask for the age five years from now, or the other person\'s age. Re-read the last line before marking.',
      questionType: 'All',
    },
  ],
})

// ─────────────────────────────────────────────────────────────────────────────
// MODULE 3 — TIME, SPEED & WORK
// ─────────────────────────────────────────────────────────────────────────────

const M3 = 'Module 3: Time, Speed & Work'

const qaSpeedTimeDistance = topic({
  id: 'qa-speed-time-distance',
  subjectId: S,
  title: 'Time Speed and Distance',
  moduleNumber: 3,
  moduleName: M3,
  order: 22,
  difficulty: 'core',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-std-01', 'q-qa-std-02', 'q-qa-std-04'],
  subtopicDetails: subs('qa-speed-time-distance', [
    [
      'The core relation and unit conversion',
      'Distance = Speed × Time. km/h to m/s: multiply by 5/18; m/s to km/h: multiply by 18/5. 36 km/h = 10 m/s, 54 km/h = 15 m/s, 72 km/h = 20 m/s, 90 km/h = 25 m/s — memorise these four.',
    ],
    [
      'Proportionality shortcuts',
      'For fixed distance, speed and time are inversely proportional: speed ratio 3 : 4 means time ratio 4 : 3. "If speed increases by 25% time reduces by 20%" comes straight from percentages. Fixed time: distance ∝ speed.',
    ],
    [
      'Relative speed',
      'Same direction: subtract speeds. Opposite direction: add speeds. Time to meet or overtake = gap / relative speed. Two people walking towards each other from 60 km apart at 4 and 6 km/h meet in 6 hours.',
    ],
    [
      'Average speed and early/late problems',
      'Average speed = total distance / total time; equal distances → 2xy/(x + y). "At 10 km/h he is 6 min late; at 15 km/h he is 4 min early" → distance = (10 × 15)/(15 − 10) × (10/60) = 5 km.',
    ],
    [
      'Circular tracks and meeting points',
      'Two runners on a circular track of length L: first meeting time = L / relative speed; meeting at the start again = LCM of individual lap times. Number of distinct meeting points = difference of speeds in lowest ratio (same direction) or sum (opposite).',
    ],
    [
      'Meeting problems and round trips',
      'Two travellers starting together towards each other cover distances in the ratio of their speeds till they meet. Round trips over the same route average to the harmonic mean — never the plain mean of the two speeds.',
    ],
  ]),
  explanationMd: `# Time Speed and Distance

![Time Speed and Distance Diagram](qa-speed-time-distance.webp)

The board below is the whole topic: **card 1 — the core relation** (D = S × T), **card 2 — relative speed** (add opposite, subtract same), **card 3 — average speed** (2xy/(x + y)). The **exam trap** strip warns: km/h → m/s is × 5/18 — convert before multiplying.

### Reading the board
- **Card 1 — Core relation**: D = S × T; every question gives two and asks for the third.
- **Card 2 — Relative speed**: closing in opposite directions adds speeds; chasing subtracts them.
- **Card 3 — Average speed**: equal-distance legs use 2xy/(x + y) — the plain mean is wrong.
- **Exam trap (bottom strip)**: km/h → m/s: multiply by 5/18 before touching metres and seconds.

### Why it matters
This is the backbone of campus quantitative sections: journey, meeting and average-speed questions appear in nearly every paper, and the same engine powers trains, boats and races later in the syllabus.

### Core method
1. Convert units to one system first (km/h with km and hours, or m/s with metres and seconds).
2. Identify what is fixed — distance (inverse proportion), time (direct) or neither.
3. Two movers → relative speed and the gap to close; then D = S × T.

### Worked solutions
1. **60 km apart, walkers at 4 and 6 km/h towards each other.** Closing speed 10 km/h → 6 hours to meet.
2. **At 10 km/h a student is 6 min late; at 15 km/h, 4 min early.** Time gap = 10 min = 1/6 h; d/10 − d/15 = 1/6 → d/30 = 1/6 → distance = 5 km.

### Shortcuts & error traps
- Same distance: time ratio = reverse speed ratio — convert minutes saved into the actual distance.
- Meeting-point split: distances to the meeting point run in the speed ratio.
- Circular track: first meeting at gap/relative speed; reunite at the start on the LCM of lap times.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): Walking at 4 km/h a student is 5 minutes late; cycling at 6 km/h he is 5 minutes early. Find the distance.**
*Model answer:* Let the distance be d km. d/4 − d/6 = (5 + 5)/60 = 1/6 h → d/12 = 1/6 → d = 2 km. Marks for setting the time-gap equation and for converting 10 minutes to hours.

**Q2 (2 marks): Two buses start 300 km apart and travel towards each other at 40 km/h and 60 km/h. When do they meet?**
*Model answer:* Closing speed 100 km/h → 300/100 = 3 hours.

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-std-1',
      label: 'Basic relation and conversion',
      formula: 'D = S × T;   km/h × 5/18 = m/s',
      exampleQ: 'How long does a 150 m jogger at 54 km/h need to cover 400 m?',
      exampleA: 'Speed = 54 × 5/18 = 15 m/s. Time = 400/15 = 26.67 s.',
    },
    {
      id: 'f-qa-std-2',
      label: 'Relative speed',
      formula: 'Opposite directions: S1 + S2;   Same direction: |S1 − S2|;   Time = gap / relative speed',
      exampleQ: 'Two buses 300 km apart travel towards each other at 40 and 60 km/h. Time to meet?',
      exampleA: 'Relative = 100 km/h. Time = 300/100 = 3 hours.',
    },
    {
      id: 'f-qa-std-3',
      label: 'Early / late distance',
      formula: 'Distance = (S1 × S2) / (S2 − S1) × (t_late + t_early)   [time in hours]',
      exampleQ: 'Walking at 4 km/h a student is 5 min late; at 6 km/h he is 5 min early. Distance to school?',
      exampleA: '(4 × 6)/(6 − 4) × (10/60) = 2 km.',
    },
  ],
  tricks: [
    {
      id: 't-qa-std-1',
      title: 'Ratio flip',
      trick: 'Same distance: time ratio is the reverse of speed ratio. If speed goes from 5 to 6 (×6/5), time goes ×5/6 — a 1/6 saving. Convert the saving to the minutes given and scale up.',
      whenToUse: '"Increasing speed by x saves y minutes" questions.',
    },
    {
      id: 't-qa-std-2',
      title: 'Meeting-point distance ratio',
      trick: 'When two people start together towards each other, the distances they cover until meeting are in the ratio of their speeds. No time calculation needed for "how far from A do they meet?".',
      whenToUse: 'Two-traveller meeting questions.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-std-1',
      step: 'Step 1: Convert all units to one system',
      detail: 'Pick m/s with metres and seconds or km/h with km and hours. Do this before writing any equation.',
      questionType: 'All STD questions',
    },
    {
      id: 'h-qa-std-2',
      step: 'Step 2: Identify what is fixed — distance, speed or time',
      detail: 'Fixed distance → inverse proportion; fixed time → direct proportion. For two movers, compute relative speed and the total gap to be closed.',
      questionType: 'Comparison / relative motion',
    },
    {
      id: 'h-qa-std-3',
      step: 'Step 3: Apply D = S × T and check the magnitude',
      detail: 'A walker covering 40 km in an hour or a meeting in under a minute signals a unit error. Re-check the conversion factor.',
      questionType: 'All',
    },
  ],
})

const qaTimeWork = topic({
  id: 'qa-time-work',
  subjectId: S,
  title: 'Time and Work',
  moduleNumber: 3,
  moduleName: M3,
  order: 19,
  difficulty: 'core',
  examFrequency: 'very_high',
  featuredQuestionIds: ['q-qa-tw-01', 'q-qa-tw-02', 'q-qa-tw-04'],
  subtopicDetails: subs('qa-time-work', [
    [
      'Unitary method and the LCM method',
      'If A finishes in n days, A does 1/n of the work per day. Faster: let total work = LCM of all the "days" values, so each person\'s daily output is a whole number. A in 12 days, B in 18 days → work = 36 units, A = 3/day, B = 2/day, together 5/day → 7.2 days.',
    ],
    [
      'Combined work and leaving midway',
      'Add daily rates for people working together. If someone leaves after k days, compute the work done till then, subtract from the total, and let the rest finish it. Track units of work, not fractions of days.',
    ],
    [
      'Efficiency and ratio of times',
      '"A is twice as efficient as B" → A takes half the time. Efficiency ratio a : b means time ratio b : a. If A is 50% more efficient, time ratio is 2 : 3.',
    ],
    [
      'Men, days, hours (chain rule)',
      'M1 × D1 × H1 / W1 = M2 × D2 × H2 / W2. Work is proportional to men × days × hours. "12 men in 20 days" → 240 man-days; 8 men need 30 days.',
    ],
    [
      'Work in stages — partial completion',
      'Compute each phase separately: who works, at what rate, for how long; carry the completed units forward. The job often finishes mid-phase — answer with the exact hours or days, not the phase count.',
    ],
  ]),
  explanationMd: `# Time and Work

![Time and Work Diagram](qa-time-work.webp)

The board below is the whole engine: **card 1 — the LCM method** (total work = LCM of the days), **card 2 — combined rate** (1/a + 1/b), **card 3 — efficiency** (work = efficiency × time). The **exam trap** strip warns: more men means FEWER days — inverse proportion.

### Reading the board
- **Card 1 — LCM method**: set total work = LCM of the individual days so every rate is a whole number.
- **Card 2 — Together rate**: daily outputs add; the together-time for two is ab/(a + b).
- **Card 3 — Efficiency**: work = efficiency × time; efficiency ratios invert into time ratios.
- **Exam trap (bottom strip)**: more men ⇒ fewer days (inverse); never multiply the days.

### Why it matters
Time-and-work is the highest-frequency arithmetic topic after percentages: team composition, efficiency and chain-rule variants appear in nearly every placement paper, and the LCM method turns each one into integer bookkeeping.

### Core method
1. Set total work = LCM of the days; read off each rate per day.
2. Add rates for workers together; process phases (joins/leaves) one at a time.
3. Divide remaining units by the active rate for the final answer.

### Worked solutions
1. **A in 12 days, B in 18 days.** Work = 36 units; rates 3 and 2 → together 5/day → 36/5 = 7.2 days.
2. **A and B together in 6 days; A alone in 10 days.** B's rate = 1/6 − 1/10 = 1/15 → B alone: 15 days.

### Shortcuts & error traps
- Two workers together: ab/(a + b) days — for three, use the LCM method.
- Chain rule: M₁D₁H₁/W₁ = M₂D₂H₂/W₂ — more work means more man-days, directly.
- Alternate-day schedules: compute the 2-day cycle output, count full cycles, finish the remainder.

### Exam-style descriptive questions (with model answers)
**Q1 (4 marks): A completes a job in 10 days and B in 15 days. They work together for 3 days, then A leaves. How long does B take to finish?**
*Model answer:* Total work = 30 units; rates 3 and 2. In 3 days together: 15 units done → 15 remain. B finishes 15/2 = 7.5 days. Marks for the LCM setup, the phase split and the final division.

**Q2 (2 marks): 12 men finish a job in 24 days. How long will 36 men take?**
*Model answer:* Work = 288 man-days → 288/36 = 8 days (inverse proportion).

### Past-paper note
Questions here are practice-standard and exam-pattern based; no past-paper or university claims are made.

`,
  formulas: [
    {
      id: 'f-qa-tw-1',
      label: 'Together time (two workers)',
      formula: 'T = ab / (a + b)',
      exampleQ: 'A does a job in 12 days, B in 18 days. Working together?',
      exampleA: '12 × 18 / 30 = 7.2 days.',
    },
    {
      id: 'f-qa-tw-2',
      label: 'Chain rule',
      formula: 'M1 × D1 × H1 / W1 = M2 × D2 × H2 / W2',
      exampleQ: '12 men build a wall in 20 days. 8 men?',
      exampleA: '12 × 20 = 8 × D2 → D2 = 30 days.',
    },
    {
      id: 'f-qa-tw-3',
      label: 'Efficiency ratio',
      formula: 'Efficiency ratio a : b  ⇔  Time ratio b : a',
      exampleQ: 'A is 50% more efficient than B. Ratio of times?',
      exampleA: 'Efficiencies 3 : 2 → times 2 : 3.',
    },
  ],
  tricks: [
    {
      id: 't-qa-tw-1',
      title: 'LCM total work',
      trick: 'Set total work = LCM of the given days; every rate becomes a whole number of units per day.',
      whenToUse: 'Every "days alone" problem.',
    },
    {
      id: 't-qa-tw-2',
      title: 'Phase bookkeeping',
      trick: 'For joins and exits, write each phase as (active rate × days) and carry the remaining units forward.',
      whenToUse: 'Midway exits and staggered starts.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-tw-1',
      step: 'Step 1: Convert days to rates (LCM method)',
      detail: 'Total work = LCM of the days; each person = LCM/days units per day.',
      questionType: 'All time-work MCQs',
    },
    {
      id: 'h-qa-tw-2',
      step: 'Step 2: Process phases in order',
      detail: 'Together for k days → k × combined rate; exits and joins change the active rate for the next phase.',
      questionType: 'People leaving or joining',
    },
    {
      id: 'h-qa-tw-3',
      step: 'Step 3: Divide the remainder',
      detail: 'Remaining units ÷ active rate gives the finishing time; check it against the given options’ magnitude.',
      questionType: 'All',
    },
  ],
})

const qaPipes = topic({
  id: 'qa-pipes-cisterns',
  subjectId: S,
  title: 'Pipes and Cisterns',
  moduleNumber: 3,
  moduleName: M3,
  order: 20,
  difficulty: 'basic',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-pc-01', 'q-qa-pc-02', 'q-qa-pc-04'],
  subtopicDetails: subs('qa-pipes-cisterns', [
    [
      'Inlets as positive work, outlets as negative',
      'A filling pipe that fills in a hours contributes +1/a per hour; an emptying pipe or leak that drains in b hours contributes −1/b. Net rate = sum of all rates; time to fill = 1 / net rate. Use the LCM trick from Time & Work.',
    ],
    [
      'Leak problems',
      '"A tap fills in 6 h; with a leak it takes 8 h" → leak rate = 1/6 − 1/8 = 1/24, so the leak alone empties a full tank in 24 h. The leak\'s time is always more than the tap\'s time.',
    ],
    [
      'Pipes opened or closed midway',
      'Break into phases exactly like workers leaving. Compute the fraction filled in each phase and let the remaining pipes finish the rest. A common variant: "after how many hours should pipe B be closed so the tank fills in 18 h?" — set up units filled by A for 18 h plus B for t h = total.',
    ],
    [
      'Capacity from rate difference',
      'If an outlet drains x litres per minute and the tank fills in T minutes without it and T\' with it, capacity = x × (T × T\')/(T\' − T). Work in units first, then convert one unit to litres.',
    ],
    [
      'Alternate operation and partial fills',
      'Pipes opened alternately for one hour each form a cycle; count full cycles, then handle the remainder. A tank already 1/3 full needs only 2/3 of the total units.',
    ],
  ]),
  explanationMd: `# Pipes and Cisterns

![Pipes and Cisterns Diagram](qa-pipes-cisterns.webp)

### Reading the board
- **Card 1 — Net rate**: inlets add; outlets subtract — net = Σinlets − Σoutlets
- **Card 2 — Leak**: a leak is simply one more outlet: net = inlet − leak
- **Card 3 — Stages**: when pipes open or close mid-problem, compute each phase and carry the filled part forward
- **Exam trap (bottom strip)**: an outlet is NEGATIVE work — subtract its rate instead of adding it.

### It is Time & Work with a sign
A pipe that fills the tank is a worker doing positive work; a pipe that drains it is a worker doing negative work. Everything else — LCM units, phases, rates — carries over unchanged.

### Standard setup
Let capacity = LCM of the times given. A fills in 10 h (12 units/h with capacity 120), B fills in 15 h (8 units/h), C empties in 30 h (−4 units/h). All three open: 12 + 8 − 4 = 16 units/h → 120/16 = 7.5 h.

### Leaks
A leak is an outlet whose time you do not know. Compare the fill time with and without it: leak rate = (rate without leak) − (rate with leak). The leak then empties a full tank in 1/(leak rate) hours.

### Phases
"A and B opened together; B closed after 3 hours" — phase 1 fills (A + B) × 3 units; A finishes the remainder alone. "After how long should B be shut so the tank is full in T hours?" — let B run t hours: A × T + B × t = capacity, solve for t.

### Capacity in litres
When a rate in litres per minute is given for one pipe, first solve for that pipe's rate in units, then equate: (units per minute) ↔ (litres per minute). One proportion gives the capacity.

### Traps
- Net rate negative means the tank empties, not fills — the question might ask "how long to empty a full tank".
- "Both pipes opened, then after 2 hours the outlet is shut" — the outlet was working *against* the fill for those 2 hours.
- Check whether the tank starts empty, full, or partially filled.`,
  formulas: [
    {
      id: 'f-qa-pc-1',
      label: 'Net rate',
      formula: 'Net rate = Σ(1/inlet time) − Σ(1/outlet time);   Time to fill = 1 / net rate',
      exampleQ: 'A fills in 10 h, B in 15 h, C empties in 30 h. All open together — time to fill?',
      exampleA: '1/10 + 1/15 − 1/30 = (3 + 2 − 1)/30 = 4/30 → 30/4 = 7.5 h.',
    },
    {
      id: 'f-qa-pc-2',
      label: 'Leak time',
      formula: '1/Leak = 1/T_without − 1/T_with',
      exampleQ: 'A tap fills a tank in 6 h but with a leak it takes 8 h. How long will the leak take to empty the full tank?',
      exampleA: '1/6 − 1/8 = (4 − 3)/24 = 1/24 → 24 hours.',
    },
  ],
  tricks: [
    {
      id: 't-qa-pc-1',
      title: 'LCM capacity',
      trick: 'Set capacity = LCM of all times. Each pipe\'s rate is a whole number and the arithmetic is addition and subtraction only.',
      whenToUse: 'Every pipes question.',
    },
    {
      id: 't-qa-pc-2',
      title: 'Outlet slower than inlet ⇒ tank fills',
      trick: 'If the emptying time is longer than the filling time the net rate is positive and the tank fills; otherwise it drains. Decide the direction before computing so you answer "fill" or "empty" correctly.',
      whenToUse: 'Mixed inlet/outlet questions.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-pc-1',
      step: 'Step 1: List each pipe with a signed rate in LCM units',
      detail: 'Inlets positive, outlets and leaks negative. Note the starting level of the tank.',
      questionType: 'All pipes questions',
    },
    {
      id: 'h-qa-pc-2',
      step: 'Step 2: Build phases where the set of open pipes changes',
      detail: 'For each phase, net rate × duration = units moved. Keep a running total against the capacity.',
      questionType: 'Opened / closed midway',
    },
    {
      id: 'h-qa-pc-3',
      step: 'Step 3: Solve for the unknown and convert units',
      detail: 'Remaining units / active rate gives the final time. If litres are involved, convert one unit to litres at the end.',
      questionType: 'All',
    },
  ],
})

const qaBoats = topic({
  id: 'qa-boats-streams',
  subjectId: S,
  title: 'Boats and Streams',
  moduleNumber: 3,
  moduleName: M3,
  order: 24,
  difficulty: 'basic',
  examFrequency: 'high',
  featuredQuestionIds: ['q-qa-bs-01', 'q-qa-bs-02', 'q-qa-bs-04'],
  subtopicDetails: subs('qa-boats-streams', [
    [
      'Downstream and upstream speeds',
      'With boat speed b (still water) and stream speed s: downstream = b + s, upstream = b − s. Downstream is always the faster leg. Rowing "with the current" is downstream; "against" is upstream.',
    ],
    [
      'Recovering b and s',
      'b = (downstream + upstream)/2 and s = (downstream − upstream)/2. Given the two leg speeds, the boat and stream speeds are one line each.',
    ],
    [
      'Round trips and total time',
      'Same distance d each way: total time = d/(b + s) + d/(b − s). Given total time and the speeds, solve for d; given d and total time, form a quadratic in b or s.',
    ],
    [
      'Time ratio for the same distance',
      'If upstream time is k times downstream time, then (b + s)/(b − s) = k, so b : s = (k + 1) : (k − 1). "Takes twice as long upstream" → b : s = 3 : 1.',
    ],
    [
      'Escalators and moving walkways',
      'Same algebra: a person walking on a moving escalator has speed (person ± escalator). "Takes 60 steps going up a moving escalator and 90 going down" type questions use the identical downstream/upstream model.',
    ],
  ]),
  explanationMd: `# Boats and Streams

![Boats and Streams Diagram](qa-boats-streams.webp)

### Reading the board
- **Card 1 — Downstream**: current helps: speed = boat + stream
- **Card 2 — Upstream**: current resists: speed = boat − stream
- **Card 3 — Recover both**: boat = (down + up)/2 and stream = (down − up)/2
- **Exam trap (bottom strip)**: the round-trip average is always LESS than the still-water speed — use the harmonic form.

### Two speeds, two formulas
The current either helps or hinders:
- **Downstream** (with the current): b + s
- **Upstream** (against the current): b − s

where b is the boat's speed in still water and s is the stream's speed. Everything else is Speed-Time-Distance.

### Recovering b and s
Add and halve for the boat, subtract and halve for the stream. Downstream 12 km/h and upstream 8 km/h → b = 10, s = 2.

### Round trips
A trip out and back over distance d takes d/(b + s) + d/(b − s). At b = 10, s = 2, d = 24: 24/12 + 24/8 = 2 + 3 = 5 hours. The average speed of the round trip is (b² − s²)/b, which is always **less** than b — another instance of the average-speed trap.

### Ratios
If going upstream takes k times as long as coming downstream over the same distance, then b : s = (k + 1) : (k − 1). This lets you skip the algebra in "twice as long" or "three times as long" questions.

### Same idea, other costumes
Aeroplanes with tailwind/headwind, cyclists with wind, and people on escalators all use b ± s. Recognise the pattern and reuse the formulas.

### Traps
- "Speed of the boat" without qualification means still-water speed.
- A question giving the *time* for each leg and the *distance* wants you to find speeds first, then b and s.
- If the stream speed equals or exceeds the boat speed, upstream travel is impossible — check that options make physical sense.`,
  formulas: [
    {
      id: 'f-qa-bs-1',
      label: 'Downstream / upstream',
      formula: 'Down = b + s;   Up = b − s;   b = (Down + Up)/2;   s = (Down − Up)/2',
      exampleQ: 'A boat goes 12 km/h downstream and 8 km/h upstream. Speed of the stream?',
      exampleA: 's = (12 − 8)/2 = 2 km/h (and b = 10 km/h).',
    },
    {
      id: 'f-qa-bs-2',
      label: 'Round-trip time',
      formula: 'T = d/(b + s) + d/(b − s)',
      exampleQ: 'Boat speed 10 km/h, stream 2 km/h. Time to go 24 km downstream and return?',
      exampleA: '24/12 + 24/8 = 2 + 3 = 5 hours.',
    },
    {
      id: 'f-qa-bs-3',
      label: 'Time-ratio shortcut',
      formula: 'If Up time = k × Down time (same distance): b : s = (k + 1) : (k − 1)',
      exampleQ: 'A man rows upstream in 3 times the time he takes downstream. Ratio of boat speed to stream speed?',
      exampleA: '(3 + 1) : (3 − 1) = 4 : 2 = 2 : 1.',
    },
  ],
  tricks: [
    {
      id: 't-qa-bs-1',
      title: 'Speeds from times over equal distances',
      trick: 'Over equal distances, the ratio of speeds is the inverse of the ratio of times. Convert the time ratio to a speed ratio, then use b = (Down + Up)/2.',
      whenToUse: 'Questions that give travel times rather than speeds.',
    },
    {
      id: 't-qa-bs-2',
      title: 'Round-trip average is below still-water speed',
      trick: 'Average speed for a round trip = (b² − s²)/b < b. Any option equal to or above b is wrong.',
      whenToUse: 'Sanity-checking average-speed options.',
    },
  ],
  howToSolve: [
    {
      id: 'h-qa-bs-1',
      step: 'Step 1: Write down b, s, Down and Up — fill in what is known',
      detail: 'Two of the four determine the other two. Convert any time in minutes to hours first.',
      questionType: 'All boats questions',
    },
    {
      id: 'h-qa-bs-2',
      step: 'Step 2: Set up D = S × T for each leg',
      detail: 'Use (b + s) for downstream legs and (b − s) for upstream legs. For round trips add the two times.',
      questionType: 'Round trip / find distance',
    },
    {
      id: 'h-qa-bs-3',
      step: 'Step 3: Solve; if a quadratic appears, test the options instead',
      detail: 'Speeds are usually small integers; plugging options into the round-trip equation is quicker than the quadratic formula.',
      questionType: 'Find b or s',
    },
  ],
})

export const QUANT_TOPICS_PART1: PrepTopic[] = [
  qaNumberSystem,
  qaHcfLcm,
  qaSimplification,
  qaSurdsIndicesLogs,
  qaPercentages,
  qaProfitLoss,
  qaInterest,
  qaRatio,
  qaAverages,
  qaMixtures,
  qaAges,
  qaSpeedTimeDistance,
  qaTimeWork,
  qaPipes,
  qaBoats,
]

export const QUANT_QUESTIONS_PART1: UniversalQuestion[] = [
  // Number system
  mcq({ id: 'q-qa-ns-01', subjectId: S, topicId: 'qa-number-system', difficulty: 'basic',
    q: 'What is the unit digit of 7^95?',
    options: ['1', '3', '7', '9'], answer: 1,
    why: '7 cycles as 7, 9, 3, 1 (length 4). 95 ÷ 4 leaves remainder 3, so pick the 3rd entry: 3.' }),
  mcq({ id: 'q-qa-ns-02', subjectId: S, topicId: 'qa-number-system',
    q: 'How many positive factors does 360 have?',
    options: ['20', '22', '24', '30'], answer: 2,
    why: '360 = 2³ × 3² × 5. Number of factors = (3 + 1)(2 + 1)(1 + 1) = 24.' }),
  // HCF LCM
  mcq({ id: 'q-qa-hl-01', subjectId: S, topicId: 'qa-hcf-lcm', difficulty: 'basic',
    q: 'Three bells ring at intervals of 6, 8 and 12 seconds. If they ring together at 9:00:00 AM, when will they next ring together?',
    options: ['9:00:12 AM', '9:00:24 AM', '9:00:36 AM', '9:00:48 AM'], answer: 1,
    why: '"Together again" means LCM. LCM(6, 8, 12) = 24 seconds → 9:00:24 AM.' }),
  mcq({ id: 'q-qa-hl-02', subjectId: S, topicId: 'qa-hcf-lcm',
    q: 'The HCF and LCM of two numbers are 12 and 72. If one number is 24, the other is:',
    options: ['30', '36', '48', '60'], answer: 1,
    why: 'Product of two numbers = HCF × LCM = 864. Other number = 864 / 24 = 36.' }),
  // Simplification
  mcq({ id: 'q-qa-sim-01', subjectId: S, topicId: 'qa-simplification', difficulty: 'basic',
    q: 'Express 0.363636... as a fraction in lowest terms.',
    options: ['4/11', '9/25', '36/100', '11/30'], answer: 0,
    why: 'A two-digit repeating block sits over 99: 36/99 = 4/11.' }),
  mcq({ id: 'q-qa-sim-02', subjectId: S, topicId: 'qa-simplification', difficulty: 'basic',
    q: 'Evaluate 8 ÷ 2 × (2 + 2).',
    options: ['1', '4', '16', '8'], answer: 2,
    why: 'Brackets first: 8 ÷ 2 × 4. Division and multiplication have equal priority, left to right: 4 × 4 = 16.' }),
  // Surds indices logs
  mcq({ id: 'q-qa-sil-01', subjectId: S, topicId: 'qa-surds-indices-logs',
    q: 'The value of (256)^0.16 × (256)^0.09 is:',
    options: ['2', '4', '8', '16'], answer: 1,
    why: 'Add the exponents: 256^0.25 = fourth root of 256 = 4.' }),
  mcq({ id: 'q-qa-sil-02', subjectId: S, topicId: 'qa-surds-indices-logs',
    q: 'If log10 2 = 0.301, then log10 8 equals:',
    options: ['0.602', '0.903', '1.204', '0.699'], answer: 1,
    why: 'log 8 = log 2³ = 3 × 0.301 = 0.903.' }),
  // Percentages
  mcq({ id: 'q-qa-pct-01', subjectId: S, topicId: 'qa-percentages',
    q: 'The price of sugar rises by 25%. By what percent must a family cut its consumption to keep expenditure unchanged?',
    options: ['20%', '25%', '30%', '15%'], answer: 0,
    why: 'Reduction = 25/(100 + 25) × 100 = 20%.' }),
  mcq({ id: 'q-qa-pct-02', subjectId: S, topicId: 'qa-percentages', difficulty: 'basic',
    q: 'A town\'s population of 20,000 increases by 10% in the first year and decreases by 10% in the second. Population at the end of two years?',
    options: ['20,000', '19,800', '20,200', '19,600'], answer: 1,
    why: '20,000 × 1.1 × 0.9 = 19,800. Net change is −1% (10 − 10 − 1).' }),
  // Profit loss
  mcq({ id: 'q-qa-pl-01', subjectId: S, topicId: 'qa-profit-loss-discount', difficulty: 'basic',
    q: 'Successive discounts of 20% and 10% are equivalent to a single discount of:',
    options: ['30%', '28%', '25%', '32%'], answer: 1,
    why: 'a + b − ab/100 = 20 + 10 − 2 = 28%.' }),
  mcq({ id: 'q-qa-pl-02', subjectId: S, topicId: 'qa-profit-loss-discount',
    q: 'Two articles are sold at Rs 1200 each, one at 20% profit and the other at 20% loss. Overall result?',
    options: ['No profit, no loss', '4% profit', '4% loss', '2% loss'], answer: 2,
    why: 'Equal percent gain and loss at the same SP always gives a loss of (x/10)² % = 4%.' }),
  // Interest
  mcq({ id: 'q-qa-int-01', subjectId: S, topicId: 'qa-simple-compound-interest', difficulty: 'basic',
    q: 'Compound interest on Rs 10,000 at 10% per annum for 2 years is:',
    options: ['Rs 2000', 'Rs 2100', 'Rs 2200', 'Rs 2050'], answer: 1,
    why: 'Amount = 10,000 × 1.21 = 12,100. CI = 2100.' }),
  mcq({ id: 'q-qa-int-02', subjectId: S, topicId: 'qa-simple-compound-interest',
    q: 'The difference between compound and simple interest on a sum for 2 years at 5% per annum is Rs 25. The sum is:',
    options: ['Rs 5000', 'Rs 8000', 'Rs 10,000', 'Rs 12,000'], answer: 2,
    why: 'CI − SI (2 years) = P (R/100)² → P × 0.0025 = 25 → P = 10,000.' }),
  // Ratio
  mcq({ id: 'q-qa-rp-01', subjectId: S, topicId: 'qa-ratio-proportion-partnership',
    q: 'A invests Rs 20,000 for 12 months and B invests Rs 30,000 for 8 months. From a profit of Rs 9000, A\'s share is:',
    options: ['Rs 4500', 'Rs 5000', 'Rs 6000', 'Rs 3600'], answer: 0,
    why: 'Capital × time: 240,000 : 240,000 = 1 : 1. A gets half, Rs 4500.' }),
  mcq({ id: 'q-qa-rp-02', subjectId: S, topicId: 'qa-ratio-proportion-partnership', difficulty: 'basic',
    q: 'The mean proportional between 4 and 25 is:',
    options: ['10', '14.5', '12', '20'], answer: 0,
    why: 'Mean proportional between a and b is √(ab): √(4 × 25) = √100 = 10.' }),
  // Averages
  mcq({ id: 'q-qa-avg-01', subjectId: S, topicId: 'qa-averages', difficulty: 'basic',
    q: 'The average of 5 numbers is 20. When a sixth number is added the average becomes 22. The sixth number is:',
    options: ['30', '32', '34', '28'], answer: 1,
    why: 'New total 6 × 22 = 132; old total 5 × 20 = 100; sixth = 32.' }),
  mcq({ id: 'q-qa-avg-02', subjectId: S, topicId: 'qa-averages',
    q: 'A man drives to a town at 60 km/h and returns by the same road at 40 km/h. His average speed for the whole journey is:',
    options: ['50 km/h', '48 km/h', '45 km/h', '52 km/h'], answer: 1,
    why: 'Equal distances: 2 × 60 × 40 / (60 + 40) = 48 km/h.' }),
  // Mixtures
  mcq({ id: 'q-qa-mix-01', subjectId: S, topicId: 'qa-mixtures-alligation',
    q: 'In what ratio must rice at Rs 20/kg be mixed with rice at Rs 30/kg so that the mixture costs Rs 24/kg?',
    options: ['3 : 2', '2 : 3', '1 : 2', '4 : 3'], answer: 0,
    why: 'Cheaper : dearer = (30 − 24) : (24 − 20) = 6 : 4 = 3 : 2.' }),
  mcq({ id: 'q-qa-mix-02', subjectId: S, topicId: 'qa-mixtures-alligation',
    q: 'A vessel holds 40 L of milk. 4 L is drawn out and replaced with water, and this is done twice. Milk remaining?',
    options: ['32 L', '32.4 L', '33 L', '36 L'], answer: 1,
    why: '40 × (1 − 4/40)² = 40 × 0.81 = 32.4 L.' }),
  // Ages
  mcq({ id: 'q-qa-age-01', subjectId: S, topicId: 'qa-ages', difficulty: 'basic',
    q: 'A father is three times as old as his son. In 12 years he will be twice as old. The father\'s present age is:',
    options: ['30', '36', '40', '42'], answer: 1,
    why: '3s + 12 = 2(s + 12) → s = 12 → father = 36.' }),
  mcq({ id: 'q-qa-age-02', subjectId: S, topicId: 'qa-ages',
    q: 'The ages of A and B are in the ratio 4 : 5. Six years from now the ratio will be 5 : 6. A\'s present age is:',
    options: ['20', '24', '30', '28'], answer: 1,
    why: '(4k + 6)/(5k + 6) = 5/6 → 24k + 36 = 25k + 30 → k = 6 → A = 24.' }),
  // Speed time distance
  mcq({ id: 'q-qa-std-01', subjectId: S, topicId: 'qa-speed-time-distance',
    q: 'A 150 m long train running at 54 km/h crosses a 250 m platform in approximately:',
    options: ['20 s', '24 s', '26.7 s', '30 s'], answer: 2,
    why: '54 km/h = 15 m/s. Distance = 400 m. Time = 400/15 ≈ 26.7 s.' }),
  mcq({ id: 'q-qa-std-02', subjectId: S, topicId: 'qa-speed-time-distance',
    q: 'Two trains of lengths 100 m and 200 m run towards each other at 36 km/h and 72 km/h. Time taken to cross each other?',
    options: ['8 s', '10 s', '12 s', '15 s'], answer: 1,
    why: 'Relative speed = 108 km/h = 30 m/s. Total length 300 m → 10 s.' }),
  // Time work
  mcq({ id: 'q-qa-tw-01', subjectId: S, topicId: 'qa-time-work', difficulty: 'basic',
    q: 'A can do a piece of work in 12 days and B in 18 days. Working together they finish it in:',
    options: ['6 days', '7.2 days', '8 days', '9 days'], answer: 1,
    why: 'Work = 36 units; A = 3/day, B = 2/day; together 5/day → 36/5 = 7.2 days.' }),
  mcq({ id: 'q-qa-tw-02', subjectId: S, topicId: 'qa-time-work', difficulty: 'basic',
    q: '12 men complete a job in 20 days. How many days will 8 men take?',
    options: ['25', '28', '30', '32'], answer: 2,
    why: 'Man-days constant: 12 × 20 = 8 × D → D = 30.' }),
  // Pipes
  mcq({ id: 'q-qa-pc-01', subjectId: S, topicId: 'qa-pipes-cisterns',
    q: 'Pipe A fills a tank in 10 h, pipe B in 15 h, and pipe C empties it in 30 h. With all three open, the empty tank fills in:',
    options: ['6 h', '7.5 h', '8 h', '9 h'], answer: 1,
    why: '1/10 + 1/15 − 1/30 = 4/30 per hour → 7.5 hours.' }),
  mcq({ id: 'q-qa-pc-02', subjectId: S, topicId: 'qa-pipes-cisterns',
    q: 'A tap can fill a tank in 6 hours. Because of a leak it takes 8 hours. The leak alone would empty the full tank in:',
    options: ['18 h', '20 h', '24 h', '30 h'], answer: 2,
    why: 'Leak rate = 1/6 − 1/8 = 1/24 → 24 hours.' }),
  // Boats
  mcq({ id: 'q-qa-bs-01', subjectId: S, topicId: 'qa-boats-streams', difficulty: 'basic',
    q: 'A boat travels at 12 km/h downstream and 8 km/h upstream. The speed of the stream is:',
    options: ['2 km/h', '4 km/h', '10 km/h', '6 km/h'], answer: 0,
    why: 'Stream speed = (downstream − upstream)/2 = (12 − 8)/2 = 2 km/h; boat speed = (12 + 8)/2 = 10 km/h.' }),
  mcq({ id: 'q-qa-bs-02', subjectId: S, topicId: 'qa-boats-streams',
    q: 'A boat\'s speed in still water is 10 km/h and the stream flows at 2 km/h. Time to go 24 km downstream and return?',
    options: ['4 h', '4.8 h', '5 h', '6 h'], answer: 2,
    why: '24/12 + 24/8 = 2 + 3 = 5 hours.' }),
  mcq({
    id: 'q-qa-number-system-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-number-system',
    q: "What remainder does 7⁴ leave on division by 5?",
    options: ["1", "2", "3", "4"], answer: 0,
    why: "Reduce 7 to 2 modulo 5. Its fourth power is 16, leaving remainder 1.",
  }),
  mcq({
    id: 'q-qa-hcf-lcm-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-hcf-lcm',
    q: "Two alarms ring together at 9:00 and then every 12 and 18 minutes. When do they next coincide?",
    options: ["9:36", "9:30", "9:24", "9:54"], answer: 0,
    why: "The least common multiple of 12 and 18 is 36 minutes.",
  }),
  mcq({
    id: 'q-qa-simplification-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-simplification',
    q: "Evaluate 48 ÷ (6 + 2) × 3 − 5.",
    options: ["13", "1", "18", "−3"], answer: 0,
    why: "The bracket gives 8. Divide and multiply left to right: 6 × 3 − 5 = 13.",
  }),
  mcq({
    id: 'q-qa-surds-indices-logs-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-surds-indices-logs',
    q: "Find log₂(√64).",
    options: ["6", "3", "8", "4"], answer: 1,
    why: "The square root is 8 and 2³ equals 8.",
  }),
  mcq({
    id: 'q-qa-percentages-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-percentages',
    q: "A price falls by 20%. What percentage increase restores it?",
    options: ["25%", "20%", "16%", "40%"], answer: 0,
    why: "Use ₹100 as the starting point. ₹80 needs ₹20 more, or 20/80 = 25%.",
  }),
  mcq({
    id: 'q-qa-profit-loss-discount-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-profit-loss-discount',
    q: "An item costs ₹800 and is marked ₹1,200. After a 20% discount, find the profit percentage on cost.",
    options: ["20%", "25%", "30%", "15%"], answer: 0,
    why: "Selling price is ₹960. Profit of ₹160 on ₹800 is 20%.",
  }),
  mcq({
    id: 'q-qa-simple-compound-interest-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-simple-compound-interest',
    q: "On ₹5,000 at 10% per year for two years, how much more is annual compound interest than simple interest?",
    options: ["₹50", "₹100", "₹500", "₹1,050"], answer: 0,
    why: "Compound interest is ₹1,050 and simple interest ₹1,000. The difference is interest on the first year’s interest.",
  }),
  mcq({
    id: 'q-qa-ratio-proportion-partnership-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-ratio-proportion-partnership',
    q: "A invests ₹6,000 for 8 months and B invests ₹4,000 for 12 months. How should profit be split by capital-time?",
    options: ["3:2", "2:3", "1:1", "4:3"], answer: 2,
    why: "Each investment contributes 48,000 rupee-months, so shares are equal.",
  }),
  mcq({
    id: 'q-qa-averages-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-averages',
    q: "The average of five scores is 62. Replacing a score of 48 with 68 gives what average?",
    options: ["64", "68", "66", "82"], answer: 2,
    why: "The total increases by 20, so the average increases by 20/5 = 4.",
  }),
  mcq({
    id: 'q-qa-mixtures-alligation-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-mixtures-alligation',
    q: "How much water must be added to 12 litres of 50% juice to obtain 30% juice?",
    options: ["6 litres", "8 litres", "20 litres", "4 litres"], answer: 1,
    why: "Pure juice stays at 6 litres. At 30% the total must be 20 litres, requiring 8 more.",
  }),
  mcq({
    id: 'q-qa-ages-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-ages',
    q: "A parent is three times a child’s age. In 10 years the parent will be twice the child’s age. How old is the child now?",
    options: ["15", "20", "5", "10"], answer: 3,
    why: "Let the current age be x. Solve 3x + 10 = 2(x + 10), giving x = 10.",
  }),
  mcq({
    id: 'q-qa-speed-time-distance-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-speed-time-distance',
    q: "A car travels equal distances at 40 and 60 km/h. Find its overall average speed.",
    options: ["50 km/h", "52 km/h", "48 km/h", "45 km/h"], answer: 2,
    why: "For 120 km each way the times are 3 and 2 hours. Divide 240 km by 5 hours.",
  }),
  mcq({
    id: 'q-qa-time-work-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-time-work',
    q: "One worker finishes in 12 days and another in 18. Together at constant rates, how long do they take?",
    options: ["6 days", "15 days", "9 days", "7.2 days"], answer: 3,
    why: "Combined rate is 1/12 + 1/18 = 5/36 job per day. Invert to get 36/5 days.",
  }),
  mcq({
    id: 'q-qa-pipes-cisterns-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-pipes-cisterns',
    q: "An inlet fills a tank in 6 hours and an outlet empties it in 18. Starting empty with both open, when is it full?",
    options: ["9 hours", "4.5 hours", "12 hours", "8 hours"], answer: 0,
    why: "Subtract the outlet rate: 1/6 − 1/18 = 1/9 tank per hour.",
  }),
  mcq({
    id: 'q-qa-boats-streams-apply', subjectId: 'apt-quantitative-aptitude', topicId: 'qa-boats-streams',
    q: "Downstream speed is 18 km/h and upstream speed 12 km/h. Find current speed.",
    options: ["6 km/h", "15 km/h", "3 km/h", "9 km/h"], answer: 2,
    why: "The difference equals twice the current speed. Divide 6 by 2.",
  }),
]

// ─────────────────────────────────────────────────────────────────────────────
// Bundle (part 1 + part 2)
// ─────────────────────────────────────────────────────────────────────────────

export const QUANT_TOPICS: PrepTopic[] = [...QUANT_TOPICS_PART1, ...QUANT_TOPICS_PART2]
export const QUANT_QUESTIONS: UniversalQuestion[] = [...QUANT_QUESTIONS_PART1, ...QUANT_QUESTIONS_PART2]
