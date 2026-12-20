// functions/src/data/aptitudeQuantPhase1AQuestions.ts
//
// Practice MCQs for Phase 1A (Quant topics 1–15 of the master syllabus).
// Six per newly created topic, three upgrades per reworked bundled topic
// (those keep their original three). Every question carries a full worked
// `why` explanation. All items are original practice-standard questions —
// no past-paper or university claims.

import type { UniversalQuestion } from '../prepShared'
import { mcq, QA_SUBJECT_ID } from './aptitudeShared'

const S = QA_SUBJECT_ID

export const QUANT_PHASE1A_QUESTIONS: UniversalQuestion[] = [
  // ── Divisibility Rules ───────────────────────────────────────────────────
  mcq({
    id: 'q-qa-dr-01', subjectId: S, topicId: 'qa-divisibility-rules', difficulty: 'basic',
    q: 'Which of these numbers is divisible by 11?',
    options: ['295382', '295481', '295482', '295492'], answer: 2,
    why: 'For 295482 the alternating sum is (2+4+9) − (8+5+2) = 15 − 15 = 0, and 0 is a multiple of 11, so it divides exactly (295482 = 11 × 26862). The others give non-zero differences.',
  }),
  mcq({
    id: 'q-qa-dr-02', subjectId: S, topicId: 'qa-divisibility-rules', difficulty: 'core',
    q: 'If 47x21 is divisible by 9, what is x?',
    options: ['3', '4', '5', '6'], answer: 1,
    why: 'Divisibility by 9 needs the digit sum divisible by 9: 4+7+x+2+1 = 14+x. The next multiple of 9 is 18, so x = 4.',
  }),
  mcq({
    id: 'q-qa-dr-03', subjectId: S, topicId: 'qa-divisibility-rules', difficulty: 'core',
    q: 'What is the least number that must be added to 8346 to make it divisible by 8?',
    options: ['2', '4', '6', '8'], answer: 2,
    why: 'Divisibility by 8 reads the last three digits: 346 = 8 × 43 + 2. The remainder is 2, so add 8 − 2 = 6 (8352 = 8 × 1044).',
  }),
  mcq({
    id: 'q-qa-dr-04', subjectId: S, topicId: 'qa-divisibility-rules', difficulty: 'core',
    q: 'What remainder does 5432 leave when divided by 9?',
    options: ['2', '4', '5', '7'], answer: 2,
    why: 'Digit sum = 5+4+3+2 = 14; 14 = 9 + 5, so the remainder is 5. The digit-sum rule gives the remainder for 3 and 9 directly.',
  }),
  mcq({
    id: 'q-qa-dr-05', subjectId: S, topicId: 'qa-divisibility-rules', difficulty: 'core',
    q: 'Which of these is divisible by 7?',
    options: ['3855', '3857', '3859', '3861'], answer: 1,
    why: 'Double the last digit and subtract: 3857 → 385 − 14 = 371 → 37 − 2 = 35, which is divisible by 7. So 3857 = 7 × 551.',
  }),
  mcq({
    id: 'q-qa-dr-06', subjectId: S, topicId: 'qa-divisibility-rules', difficulty: 'core',
    q: 'How many numbers between 100 and 200 are divisible by both 3 and 5?',
    options: ['5', '6', '7', '8'], answer: 2,
    why: 'Both means divisible by LCM(3,5) = 15. Multiples of 15 from 105 to 195: (195 − 105)/15 + 1 = 7.',
  }),

  // ── Approximation ────────────────────────────────────────────────────────
  mcq({
    id: 'q-qa-apx-01', subjectId: S, topicId: 'qa-approximation', difficulty: 'basic',
    q: '49.8 × 5.03 / 2.51 is closest to:',
    options: ['89', '95', '100', '105'], answer: 2,
    why: 'Round once: 50 × 5 / 2.5 = 100. The leftovers (+0.2 for 5.03, −0.2 for 49.8, +0.01 for 2.51) almost cancel, so the value ≈ 99.8 — closest to 100.',
  }),
  mcq({
    id: 'q-qa-apx-02', subjectId: S, topicId: 'qa-approximation', difficulty: 'basic',
    q: '32% of 603.7 is closest to:',
    options: ['190', '193', '196', '200'], answer: 1,
    why: '32% of 600 = 192, plus 32% of 3.7 ≈ 1.2, giving ≈ 193.',
  }),
  mcq({
    id: 'q-qa-apx-03', subjectId: S, topicId: 'qa-approximation', difficulty: 'core',
    q: '√2000 is closest to:',
    options: ['42', '43', '44', '45'], answer: 3,
    why: '44² = 1936 and 45² = 2025; 2000 is much closer to 2025, so √2000 ≈ 44.7 → 45.',
  }),
  mcq({
    id: 'q-qa-apx-04', subjectId: S, topicId: 'qa-approximation', difficulty: 'basic',
    q: 'A 2% increase on 498 is closest to:',
    options: ['502', '506', '508', '510'], answer: 2,
    why: '498 + 2% of 498 ≈ 498 + 10 = 508 (exact 507.96).',
  }),
  mcq({
    id: 'q-qa-apx-05', subjectId: S, topicId: 'qa-approximation', difficulty: 'core',
    q: '19.8 × 6.2 is closest to:',
    options: ['118', '120', '123', '126'], answer: 2,
    why: 'Opposite-direction rounding: 20 × 6 = 120, then add leftovers: (−0.2 × 6) + (20 × 0.2) ≈ +2.8 → ≈ 122.8, closest to 123.',
  }),
  mcq({
    id: 'q-qa-apx-06', subjectId: S, topicId: 'qa-approximation', difficulty: 'core',
    q: '9.8% of 2050 is closest to:',
    options: ['185', '195', '201', '210'], answer: 2,
    why: '10% of 2050 = 205; subtract 0.2% ≈ 4 → 201.',
  }),

  // ── Fractions and Decimals ───────────────────────────────────────────────
  mcq({
    id: 'q-qa-fr-01', subjectId: S, topicId: 'qa-fractions-decimals', difficulty: 'basic',
    q: 'Which is the largest: 5/8, 7/12 or 0.58?',
    options: ['5/8', '7/12', '0.58', 'They are equal'], answer: 0,
    why: '5/8 = 0.625, 7/12 ≈ 0.583. So 5/8 is largest (cross-check: 5×12 = 60 > 7×8 = 56).',
  }),
  mcq({
    id: 'q-qa-fr-02', subjectId: S, topicId: 'qa-fractions-decimals', difficulty: 'core',
    q: '0.4166... (6 recurring) equals:',
    options: ['5/12', '206/495', '41/99', '3/7'], answer: 0,
    why: 'One repeating digit (6), two non-repeating (41): (416 − 41)/900 = 375/900 = 5/12.',
  }),
  mcq({
    id: 'q-qa-fr-03', subjectId: S, topicId: 'qa-fractions-decimals', difficulty: 'basic',
    q: '2/7 of 343 = ?',
    options: ['86', '94', '98', '102'], answer: 2,
    why: '343 ÷ 7 = 49, and 49 × 2 = 98.',
  }),
  mcq({
    id: 'q-qa-fr-04', subjectId: S, topicId: 'qa-fractions-decimals', difficulty: 'core',
    q: 'Meera spends 1/3 of her salary on rent and 1/4 of the REMAINDER on food. What fraction is left?',
    options: ['1/3', '1/2', '5/12', '7/12'], answer: 1,
    why: 'After rent, 2/3 remains. Food takes 1/4 of that = 1/6 of the salary. Left = 2/3 − 1/6 = 1/2. The trap is computing 1/4 of the whole.',
  }),
  mcq({
    id: 'q-qa-fr-05', subjectId: S, topicId: 'qa-fractions-decimals', difficulty: 'core',
    q: 'Which is the second largest: 3/5, 0.61, 5/8, 2/3?',
    options: ['3/5', '0.61', '5/8', '2/3'], answer: 2,
    why: 'Values: 0.6, 0.61, 0.625, 0.666… Descending: 2/3 > 5/8 > 0.61 > 3/5 — second largest is 5/8.',
  }),
  mcq({
    id: 'q-qa-fr-06', subjectId: S, topicId: 'qa-fractions-decimals', difficulty: 'basic',
    q: '3.75 + 0.875 − 2.5 = ?',
    options: ['2.025', '2.125', '2.25', '2.375'], answer: 1,
    why: '3.75 + 0.875 = 4.625; 4.625 − 2.5 = 2.125 (= 17/8).',
  }),

  // ── Square Roots and Cube Roots ──────────────────────────────────────────
  mcq({
    id: 'q-qa-rt-01', subjectId: S, topicId: 'qa-roots', difficulty: 'basic',
    q: '√1764 = ?',
    options: ['38', '42', '44', '46'], answer: 1,
    why: '1764 = 2² × 3² × 7², so √1764 = 2 × 3 × 7 = 42.',
  }),
  mcq({
    id: 'q-qa-rt-02', subjectId: S, topicId: 'qa-roots', difficulty: 'core',
    q: '∛39304 = ?',
    options: ['32', '33', '34', '36'], answer: 2,
    why: 'Ends in 4 → root ends in 4 (4³ = 64). 30³ = 27000 and 40³ = 64000 bracket it to 34; check 34³ = 39304.',
  }),
  mcq({
    id: 'q-qa-rt-03', subjectId: S, topicId: 'qa-roots', difficulty: 'core',
    q: 'What is the largest four-digit perfect square?',
    options: ['9856', '9801', '9702', '9999'], answer: 1,
    why: '99² = 9801 while 100² = 10000 is five digits — so 9801 is the largest four-digit perfect square.',
  }),
  mcq({
    id: 'q-qa-rt-04', subjectId: S, topicId: 'qa-roots', difficulty: 'basic',
    q: '√2000 lies between:',
    options: ['43 and 44', '44 and 45', '45 and 46', '42 and 43'], answer: 1,
    why: '44² = 1936 < 2000 < 2025 = 45².',
  }),
  mcq({
    id: 'q-qa-rt-05', subjectId: S, topicId: 'qa-roots', difficulty: 'core',
    q: '∛9261 = ?',
    options: ['19', '21', '23', '27'], answer: 1,
    why: '9261 = 3³ × 7³, so the cube root is 3 × 7 = 21.',
  }),
  mcq({
    id: 'q-qa-rt-06', subjectId: S, topicId: 'qa-roots', difficulty: 'basic',
    q: '√(18 × 50) = ?',
    options: ['25', '28', '30', '32'], answer: 2,
    why: '√(18 × 50) = √900 = 30 (or √18 × √50 = 3√2 × 5√2 = 30).',
  }),

  // ── Partnership ──────────────────────────────────────────────────────────
  mcq({
    id: 'q-qa-pt-01', subjectId: S, topicId: 'qa-partnership', difficulty: 'basic',
    q: 'A invests ₹50000 and B ₹30000 for a year. If the profit is ₹24000, A receives:',
    options: ['₹12000', '₹15000', '₹16000', '₹18000'], answer: 1,
    why: 'Simple partnership: ratio = capitals = 5 : 3. A gets 5/8 × 24000 = ₹15000.',
  }),
  mcq({
    id: 'q-qa-pt-02', subjectId: S, topicId: 'qa-partnership', difficulty: 'core',
    q: 'A puts in ₹6000 for 9 months, B ₹9000 for 6 months. Profit ₹18000 — B gets:',
    options: ['₹7500', '₹9000', '₹10000', '₹8000'], answer: 1,
    why: 'Money-months: 54000 vs 54000 = 1 : 1, so each receives ₹9000.',
  }),
  mcq({
    id: 'q-qa-pt-03', subjectId: S, topicId: 'qa-partnership', difficulty: 'core',
    q: 'A invests ₹10000 and after 4 months adds ₹6000 more. B invests ₹12000 for the whole year. Profit ₹26000 — A receives:',
    options: ['₹12000', '₹13000', '₹14000', '₹15000'], answer: 2,
    why: 'A: 10000×4 + 16000×8 = 168000; B: 12000×12 = 144000 → 7 : 6. A gets 7/13 × 26000 = ₹14000.',
  }),
  mcq({
    id: 'q-qa-pt-04', subjectId: S, topicId: 'qa-partnership', difficulty: 'basic',
    q: 'Two partners invest in the ratio 3 : 5. If the first receives ₹12000, the total profit is:',
    options: ['₹28000', '₹30000', '₹32000', '₹36000'], answer: 2,
    why: '3 parts = 12000 → 1 part = 4000 → total 8 parts = ₹32000.',
  }),
  mcq({
    id: 'q-qa-pt-05', subjectId: S, topicId: 'qa-partnership', difficulty: 'core',
    q: 'A invests ₹8000; after 4 months he adds ₹4000. B invests ₹12000 for the year. If the profit is ₹51000, A receives:',
    options: ['₹22000', '₹24000', '₹26000', '₹27000'], answer: 1,
    why: 'A: 8000×4 + 12000×8 = 128000; B: 144000 → 8 : 9. A gets 8/17 × 51000 = ₹24000.',
  }),
  mcq({
    id: 'q-qa-pt-06', subjectId: S, topicId: 'qa-partnership', difficulty: 'advanced',
    q: 'A (sleeping) invests ₹40000; B invests ₹20000 and manages the business with a ₹6000 salary. Profit ₹30000 — B receives:',
    options: ['₹12000', '₹13000', '₹14000', '₹15000'], answer: 2,
    why: 'Salary first: remainder 24000 splits 40000 : 20000 = 2 : 1 → B gets 8000 + 6000 = ₹14000.',
  }),

  // ── Discount ─────────────────────────────────────────────────────────────
  mcq({
    id: 'q-qa-ds-01', subjectId: S, topicId: 'qa-discount', difficulty: 'basic',
    q: 'Two successive discounts of 20% and 10% are equivalent to a single discount of:',
    options: ['25%', '28%', '30%', '32%'], answer: 1,
    why: '20 + 10 − (20×10)/100 = 28%. The naive 30% ignores that the second discount applies to the reduced price.',
  }),
  mcq({
    id: 'q-qa-ds-02', subjectId: S, topicId: 'qa-discount', difficulty: 'core',
    q: 'MP ₹2500 with successive discounts 20% and 10% gives SP:',
    options: ['₹1700', '₹1750', '₹1800', '₹1850'], answer: 2,
    why: 'Single discount 28% → 2500 × 0.72 = ₹1800.',
  }),
  mcq({
    id: 'q-qa-ds-03', subjectId: S, topicId: 'qa-discount', difficulty: 'advanced',
    q: 'CP is ₹1200. To gain 15% after a 20% discount, the marked price must be:',
    options: ['₹1600', '₹1650', '₹1725', '₹1800'], answer: 2,
    why: 'Required SP = 1200 × 1.15 = 1380 = MP × 0.8 → MP = ₹1725.',
  }),
  mcq({
    id: 'q-qa-ds-04', subjectId: S, topicId: 'qa-discount', difficulty: 'core',
    q: 'Goods marked 40% above cost are sold at 25% discount. Profit percent:',
    options: ['5%', '8%', '10%', '15%'], answer: 0,
    why: 'CP = 100 → MP = 140 → SP = 105 → 5% profit.',
  }),
  mcq({
    id: 'q-qa-ds-05', subjectId: S, topicId: 'qa-discount', difficulty: 'core',
    q: 'Three successive discounts of 10% each equal a single discount of:',
    options: ['27%', '27.1%', '29%', '30%'], answer: 1,
    why: 'Two 10% give 19%; then 19 + 10 − 1.9 = 27.1%. (100 × 0.9³ = 72.9.)',
  }),
  mcq({
    id: 'q-qa-ds-06', subjectId: S, topicId: 'qa-discount', difficulty: 'basic',
    q: '"Buy 2 get 1 free" is equivalent to a discount of:',
    options: ['25%', '30%', '33.33%', '40%'], answer: 2,
    why: 'Pay for 2, get 3 → free 1 of 3 → 1/3 = 33.33% off.',
  }),

  // ── Logarithms ───────────────────────────────────────────────────────────
  mcq({
    id: 'q-qa-lg-01', subjectId: S, topicId: 'qa-logarithms', difficulty: 'core',
    q: 'How many digits are there in 2⁵⁰?',
    options: ['15', '16', '17', '14'], answer: 1,
    why: '50 × log 2 = 50 × 0.301 = 15.05 → ⌊15.05⌋ + 1 = 16 digits.',
  }),
  mcq({
    id: 'q-qa-lg-02', subjectId: S, topicId: 'qa-logarithms', difficulty: 'basic',
    q: 'log₂8 = ?',
    options: ['2', '3', '4', '8'], answer: 1,
    why: '8 = 2³, so log₂8 = 3 (or log 8 / log 2 = 3 log 2 / log 2 = 3).',
  }),
  mcq({
    id: 'q-qa-lg-03', subjectId: S, topicId: 'qa-logarithms', difficulty: 'core',
    q: 'If log₃(2x − 1) = 2, then x =',
    options: ['3', '4', '5', '6'], answer: 2,
    why: 'Index form: 2x − 1 = 9 → x = 5. Domain check: 2(5) − 1 = 9 > 0 ✓.',
  }),
  mcq({
    id: 'q-qa-lg-04', subjectId: S, topicId: 'qa-logarithms', difficulty: 'core',
    q: 'Which is the largest?',
    options: ['2⁵⁰', '3³²', '5²⁰', '7¹⁵'], answer: 1,
    why: 'Compare logs: 50×0.301 = 15.05, 32×0.4771 = 15.27, 20×0.699 = 13.98, 15×0.845 = 12.68 — 3³² wins.',
  }),
  mcq({
    id: 'q-qa-lg-05', subjectId: S, topicId: 'qa-logarithms', difficulty: 'core',
    q: 'If log 2 = 0.301 and log 3 = 0.4771, then log 12 =',
    options: ['0.954', '1.079', '1.096', '1.204'], answer: 1,
    why: 'log 12 = log(2² × 3) = 2×0.301 + 0.4771 = 1.079.',
  }),
  mcq({
    id: 'q-qa-lg-06', subjectId: S, topicId: 'qa-logarithms', difficulty: 'core',
    q: 'How many digits are there in 3⁴⁰?',
    options: ['18', '19', '20', '21'], answer: 2,
    why: '40 × 0.4771 = 19.084 → ⌊19.084⌋ + 1 = 20 digits.',
  }),

  // ── Upgrades for the reworked bundled topics ─────────────────────────────
  // Number System
  mcq({
    id: 'q-qa-ns-04', subjectId: S, topicId: 'qa-number-system', difficulty: 'core',
    q: 'What is the unit digit of 3⁴⁷?',
    options: ['3', '7', '9', '1'], answer: 1,
    why: 'Cycle of 3 is 3, 9, 7, 1 (length 4). 47 ÷ 4 leaves remainder 3 → third entry = 7.',
  }),
  mcq({
    id: 'q-qa-ns-05', subjectId: S, topicId: 'qa-number-system', difficulty: 'core',
    q: 'How many factors does 360 have?',
    options: ['16', '20', '24', '30'], answer: 2,
    why: '360 = 2³ × 3² × 5 → (3+1)(2+1)(1+1) = 24 factors.',
  }),
  mcq({
    id: 'q-qa-ns-06', subjectId: S, topicId: 'qa-number-system', difficulty: 'advanced',
    q: 'What remainder does 7¹⁰⁰ leave when divided by 8?',
    options: ['1', '2', '6', '7'], answer: 0,
    why: '7 = 8 − 1, so 7¹⁰⁰ ≡ (−1)¹⁰⁰ = 1 (mod 8) — the plus-one/minus-one collapse.',
  }),
  // LCM and HCF
  mcq({
    id: 'q-qa-hl-04', subjectId: S, topicId: 'qa-hcf-lcm', difficulty: 'core',
    q: 'The LCM and HCF of two numbers are 48 and 8. If one number is 24, the other is:',
    options: ['12', '16', '20', '32'], answer: 1,
    why: 'Product rule: other = LCM × HCF ÷ known = 48 × 8 ÷ 24 = 16.',
  }),
  mcq({
    id: 'q-qa-hl-05', subjectId: S, topicId: 'qa-hcf-lcm', difficulty: 'core',
    q: 'Two bells toll every 12 s and 18 s. They toll together now — after how long together again?',
    options: ['36 s', '48 s', '54 s', '60 s'], answer: 0,
    why: 'They toll together again after LCM(12, 18) = 36 seconds — "again" always means the LCM of the periods.',
  }),
  mcq({
    id: 'q-qa-hl-06', subjectId: S, topicId: 'qa-hcf-lcm', difficulty: 'advanced',
    q: 'The greatest number dividing 47, 82 and 117 and leaving the same remainder is:',
    options: ['5', '7', '14', '35'], answer: 3,
    why: 'HCF of the differences: 35, 70, 35 → HCF = 35.',
  }),
  // Simplification
  mcq({
    id: 'q-qa-sim-04', subjectId: S, topicId: 'qa-simplification', difficulty: 'basic',
    q: '8 + 6 ÷ 3 × 2 = ?',
    options: ['10', '12', '16', '28'], answer: 1,
    why: 'BODMAS: 6 ÷ 3 = 2, then 2 × 2 = 4, then 8 + 4 = 12.',
  }),
  mcq({
    id: 'q-qa-sim-05', subjectId: S, topicId: 'qa-simplification', difficulty: 'basic',
    q: '25 × 12 − 36 ÷ 3 = ?',
    options: ['240', '284', '288', '296'], answer: 2,
    why: '300 − 12 = 288. Digit-sum check: 2+8+8 = 18 divisible by 3 ✓.',
  }),
  mcq({
    id: 'q-qa-sim-06', subjectId: S, topicId: 'qa-simplification', difficulty: 'core',
    q: '3/4 + 5/8 − 1/2 = ?',
    options: ['5/8', '3/4', '7/8', '1'], answer: 2,
    why: 'LCM 8: 6/8 + 5/8 − 4/8 = 7/8.',
  }),
  // Surds and Indices
  mcq({
    id: 'q-qa-sil-04', subjectId: S, topicId: 'qa-surds-indices-logs', difficulty: 'basic',
    q: '2⁵ × 2³ ÷ 2⁶ = ?',
    options: ['2', '4', '8', '1'], answer: 1,
    why: 'Equal bases add/subtract exponents: 2^(5+3−6) = 2² = 4.',
  }),
  mcq({
    id: 'q-qa-sil-05', subjectId: S, topicId: 'qa-surds-indices-logs', difficulty: 'core',
    q: '√18 × √50 = ?',
    options: ['20', '25', '30', '6√5'], answer: 2,
    why: '√(18 × 50) = √900 = 30 — multiplying under one root keeps the arithmetic tiny.',
  }),
  mcq({
    id: 'q-qa-sil-06', subjectId: S, topicId: 'qa-surds-indices-logs', difficulty: 'core',
    q: 'Rationalising 1/(√3 + 1) gives:',
    options: ['(√3 − 1)/2', '(√3 + 1)/2', '(√3 − 1)/4', '(3 − √3)/2'], answer: 0,
    why: 'Multiply by (√3 − 1)/(√3 − 1): numerator √3 − 1, denominator 3 − 1 = 2.',
  }),
  // Percentages
  mcq({
    id: 'q-qa-pct-04', subjectId: S, topicId: 'qa-percentages', difficulty: 'core',
    q: 'Price rises 20% and consumption falls 20%. Expenditure changes by:',
    options: ['−8%', '−4%', '0%', '+4%'], answer: 1,
    why: 'Multiplying factors 1.2 × 0.8 = 0.96 → 4% decrease. Never add the percentages.',
  }),
  mcq({
    id: 'q-qa-pct-05', subjectId: S, topicId: 'qa-percentages', difficulty: 'core',
    q: 'A is 25% more than B. B is what percent less than A?',
    options: ['15%', '20%', '25%', '33.33%'], answer: 1,
    why: 'B = 100, A = 125. Difference 25 on base 125 → 20%. The base changes — that is the whole question.',
  }),
  mcq({
    id: 'q-qa-pct-06', subjectId: S, topicId: 'qa-percentages', difficulty: 'core',
    q: 'A town of 20000 grows 10% per year. Population after 2 years:',
    options: ['22000', '24000', '24200', '24400'], answer: 2,
    why: '20000 × 1.1 × 1.1 = 24200 — successive change, not 20%.',
  }),
  // Profit and Loss
  mcq({
    id: 'q-qa-pl-04', subjectId: S, topicId: 'qa-profit-loss-discount', difficulty: 'basic',
    q: 'CP ₹400, SP ₹460 — profit percent:',
    options: ['12%', '15%', '18%', '20%'], answer: 1,
    why: 'Profit 60 on CP 400 → 15%. Profit percent is always on CP.',
  }),
  mcq({
    id: 'q-qa-pl-05', subjectId: S, topicId: 'qa-profit-loss-discount', difficulty: 'advanced',
    q: 'Two items are sold at ₹990 each — one at 10% profit, the other at 10% loss. The net result is:',
    options: ['no loss no profit', 'loss of 1%', 'loss of 2%', 'profit of 1%'], answer: 1,
    why: 'CPs = 900 and 1100 → total 2000 vs SP 1980 → loss 20 = 1%. Equal percents at equal SP always net a loss.',
  }),
  mcq({
    id: 'q-qa-pl-06', subjectId: S, topicId: 'qa-profit-loss-discount', difficulty: 'core',
    q: 'A dishonest dealer sells 1 kg using a 900 g weight. His gain percent is:',
    options: ['9%', '10%', '11.11%', '12.5%'], answer: 2,
    why: 'Gain 100 on cost of 900 → 100/900 = 11.11%.',
  }),
  // Ratio and Proportion
  mcq({
    id: 'q-qa-rp-04', subjectId: S, topicId: 'qa-ratio-proportion-partnership', difficulty: 'basic',
    q: '₹1200 is divided in the ratio 3 : 5. The larger share is:',
    options: ['₹400', '₹450', '₹750', '₹800'], answer: 2,
    why: '8 parts = 1200 → 1 part = 150 → larger share 5 × 150 = ₹750.',
  }),
  mcq({
    id: 'q-qa-rp-05', subjectId: S, topicId: 'qa-ratio-proportion-partnership', difficulty: 'core',
    q: 'The mean proportional between 4 and 9 is:',
    options: ['5', '6', '6.5', '√13'], answer: 1,
    why: 'Mean proportional = √(4 × 9) = √36 = 6 (check: 4 : 6 :: 6 : 9).',
  }),
  mcq({
    id: 'q-qa-rp-06', subjectId: S, topicId: 'qa-ratio-proportion-partnership', difficulty: 'core',
    q: 'If A : B = 2 : 3 and B : C = 4 : 5, then A : C =',
    options: ['2 : 5', '4 : 15', '8 : 15', '6 : 15'], answer: 2,
    why: 'Make B equal (12): A : B = 8 : 12, B : C = 12 : 15 → A : C = 8 : 15.',
  }),
  // Averages
  mcq({
    id: 'q-qa-avg-04', subjectId: S, topicId: 'qa-averages', difficulty: 'basic',
    q: 'The average of the first 20 natural numbers is:',
    options: ['9.5', '10', '10.5', '11'], answer: 2,
    why: 'Average of 1…n = (n+1)/2 = 21/2 = 10.5.',
  }),
  mcq({
    id: 'q-qa-avg-05', subjectId: S, topicId: 'qa-averages', difficulty: 'core',
    q: 'A batsman averages 40 over 10 innings and scores 90 in his 11th. The new average is:',
    options: ['42', '43.64', '44.55', '45'], answer: 2,
    why: 'Total 400 + 90 = 490 over 11 innings → 490/11 = 44.55.',
  }),
  mcq({
    id: 'q-qa-avg-06', subjectId: S, topicId: 'qa-averages', difficulty: 'core',
    q: '10 students average 30 kg and 20 students average 40 kg. The class average is:',
    options: ['33.33', '35', '36.67', '37.5'], answer: 2,
    why: '(300 + 800)/30 = 1100/30 = 36.67 — weighted average, not (30+40)/2.',
  }),
  // Problems on Ages
  mcq({
    id: 'q-qa-age-04', subjectId: S, topicId: 'qa-ages', difficulty: 'core',
    q: 'A father is 3 times as old as his son. After 12 years he will be twice as old. The son is now:',
    options: ['10', '12', '14', '16'], answer: 1,
    why: '3s + 12 = 2(s + 12) → s = 12 (father 36 → 48 = 2 × 24 ✓).',
  }),
  mcq({
    id: 'q-qa-age-05', subjectId: S, topicId: 'qa-ages', difficulty: 'basic',
    q: 'A is 4 years older than B; their ages sum to 34. A is:',
    options: ['17', '19', '21', '15'], answer: 1,
    why: 'b + b + 4 = 34 → b = 15, A = 19.',
  }),
  mcq({
    id: 'q-qa-age-06', subjectId: S, topicId: 'qa-ages', difficulty: 'advanced',
    q: 'Four years ago a father was 7 times as old as his son; today he is 3 times as old. The son is now:',
    options: ['5', '6', '7', '8'], answer: 1,
    why: '3s − 4 = 7(s − 4) → 4s = 24 → s = 6 (father 18; 4 years ago 14 = 7 × 2 ✓).',
  }),
]
