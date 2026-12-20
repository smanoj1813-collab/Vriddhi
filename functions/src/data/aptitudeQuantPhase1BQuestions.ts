// functions/src/data/aptitudeQuantPhase1BQuestions.ts
//
// Practice MCQs for Phase 1B (Quant topics 16–27 of the master syllabus).
// Six per newly created topic, three upgrades per reworked bundled topic.
// Original practice-standard questions only — no past-paper claims.

import type { UniversalQuestion } from '../prepShared'
import { mcq, QA_SUBJECT_ID } from './aptitudeShared'

const S = QA_SUBJECT_ID

export const QUANT_PHASE1B_QUESTIONS: UniversalQuestion[] = [
  // ── Compound Interest ────────────────────────────────────────────────────
  mcq({
    id: 'q-qa-ci-01', subjectId: S, topicId: 'qa-compound-interest', difficulty: 'core',
    q: 'Find the compound interest on ₹8000 at 10% per annum for 2 years, compounded annually.',
    options: ['₹1600', '₹1680', '₹1760', '₹1800'], answer: 1,
    why: 'A = 8000 × (1.1)² = 9680, so CI = 9680 − 8000 = ₹1680. (SI would be ₹1600 — the gap is interest on interest.)',
  }),
  mcq({
    id: 'q-qa-ci-02', subjectId: S, topicId: 'qa-compound-interest', difficulty: 'core',
    q: 'The difference between CI and SI on ₹5000 at 4% for 2 years is:',
    options: ['₹4', '₹8', '₹12', '₹16'], answer: 1,
    why: 'For two years the difference is P(R/100)² = 5000 × (0.04)² = ₹8 — the SI on the first year\'s interest.',
  }),
  mcq({
    id: 'q-qa-ci-03', subjectId: S, topicId: 'qa-compound-interest', difficulty: 'core',
    q: '₹10000 at 20% per annum for 1 year, compounded half-yearly, yields CI of:',
    options: ['₹2000', '₹2100', '₹2200', '₹2400'], answer: 1,
    why: 'Half-yearly: rate 10%, two periods → A = 10000 × 1.1² = 12100 → CI = ₹2100 (annual compounding gives only ₹2000).',
  }),
  mcq({
    id: 'q-qa-ci-04', subjectId: S, topicId: 'qa-compound-interest', difficulty: 'core',
    q: 'The effective annual rate when 12% is compounded half-yearly is:',
    options: ['12%', '12.24%', '12.36%', '12.5%'], answer: 2,
    why: '(1 + 0.06)² − 1 = 0.1236 = 12.36% — effective rate always beats the nominal printed rate.',
  }),
  mcq({
    id: 'q-qa-ci-05', subjectId: S, topicId: 'qa-compound-interest', difficulty: 'core',
    q: 'A machine worth ₹20000 depreciates 10% a year. Its value after 2 years is:',
    options: ['₹16000', '₹16200', '₹16400', '₹18000'], answer: 1,
    why: 'Depreciation is compound decay: 20000 × (0.9)² = ₹16200.',
  }),
  mcq({
    id: 'q-qa-ci-06', subjectId: S, topicId: 'qa-compound-interest', difficulty: 'advanced',
    q: 'CI − SI on ₹10000 at 10% for 3 years is:',
    options: ['₹250', '₹300', '₹310', '₹330'], answer: 2,
    why: 'Three-year difference = P(R/100)²(3 + R/100) = 10000 × 0.01 × 3.1 = ₹310.',
  }),

  // ── Work and Wages ───────────────────────────────────────────────────────
  mcq({
    id: 'q-qa-ww-01', subjectId: S, topicId: 'qa-work-wages', difficulty: 'core',
    q: 'A finishes a job in 12 days and B in 18 days. Working together for ₹1400, A receives:',
    options: ['₹700', '₹840', '₹900', '₹560'], answer: 1,
    why: 'Total work 36 units → rates 3 and 2. Wages split 3 : 2 → A gets 3/5 × 1400 = ₹840.',
  }),
  mcq({
    id: 'q-qa-ww-02', subjectId: S, topicId: 'qa-work-wages', difficulty: 'core',
    q: 'A does a job in 10 days, B in 15. They finish it together and share ₹2500. B gets:',
    options: ['₹1000', '₹1250', '₹1500', '₹1667'], answer: 0,
    why: 'Work ratio 3 : 2 (rates at LCM 30). B gets 2/5 × 2500 = ₹1000.',
  }),
  mcq({
    id: 'q-qa-ww-03', subjectId: S, topicId: 'qa-work-wages', difficulty: 'advanced',
    q: 'A (alone 12 days) works 4 days then leaves with permission; B (alone 18 days) finishes. Of a ₹1400 wage, A receives:',
    options: ['₹400', '₹466.67', '₹500', '₹560'], answer: 1,
    why: 'A completes 4/12 = 1/3 of the job — his permission clause pays him for work done: 1400/3 ≈ ₹466.67.',
  }),
  mcq({
    id: 'q-qa-ww-04', subjectId: S, topicId: 'qa-work-wages', difficulty: 'core',
    q: 'Two workers with rates 3 and 2 units/day each work 4 days for a total wage of ₹2000. The second worker receives:',
    options: ['₹600', '₹700', '₹800', '₹1000'], answer: 2,
    why: 'Units 12 and 8 → per-unit ₹100 → second worker gets 8 × 100 = ₹800.',
  }),
  mcq({
    id: 'q-qa-ww-05', subjectId: S, topicId: 'qa-work-wages', difficulty: 'core',
    q: 'A, B, C finish a job in 6, 8 and 12 days alone. Working together for ₹4200, C receives:',
    options: ['₹800', '₹900', '₹933.33', '₹1050'], answer: 2,
    why: 'LCM 24 units → rates 4 : 3 : 2. C gets 2/9 × 4200 = ₹933.33.',
  }),
  mcq({
    id: 'q-qa-ww-06', subjectId: S, topicId: 'qa-work-wages', difficulty: 'basic',
    q: 'Two workers on equal daily wages work 20 days and 12 days and share ₹6400. The daily wage is:',
    options: ['₹160', '₹200', '₹240', '₹320'], answer: 1,
    why: '32 person-days at equal wages → 6400/32 = ₹200 per day.',
  }),

  // ── Problems on Trains ───────────────────────────────────────────────────
  mcq({
    id: 'q-qa-tn-01', subjectId: S, topicId: 'qa-trains', difficulty: 'basic',
    q: 'A 180 m train at 54 km/h crosses a pole in:',
    options: ['10 s', '12 s', '15 s', '18 s'], answer: 1,
    why: '54 km/h = 15 m/s; crossing a pole covers the train\'s own length: 180/15 = 12 s.',
  }),
  mcq({
    id: 'q-qa-tn-02', subjectId: S, topicId: 'qa-trains', difficulty: 'core',
    q: 'A 240 m train at 72 km/h crosses a 360 m platform in:',
    options: ['24 s', '28 s', '30 s', '36 s'], answer: 2,
    why: '72 km/h = 20 m/s; distance = 240 + 360 = 600 m → 600/20 = 30 s.',
  }),
  mcq({
    id: 'q-qa-tn-03', subjectId: S, topicId: 'qa-trains', difficulty: 'core',
    q: 'Trains of 120 m and 180 m run towards each other at 42 km/h and 30 km/h. They cross in:',
    options: ['12 s', '15 s', '18 s', '20 s'], answer: 1,
    why: 'Relative speed 72 km/h = 20 m/s; distance 300 m → 15 s.',
  }),
  mcq({
    id: 'q-qa-tn-04', subjectId: S, topicId: 'qa-trains', difficulty: 'basic',
    q: '72 km/h equals:',
    options: ['15 m/s', '18 m/s', '20 m/s', '25 m/s'], answer: 2,
    why: 'km/h × 5/18 = m/s → 72 × 5/18 = 20 m/s.',
  }),
  mcq({
    id: 'q-qa-tn-05', subjectId: S, topicId: 'qa-trains', difficulty: 'advanced',
    q: 'A 200 m train at 36 km/h overtakes a man running 6 m/s in the same direction. The time taken is:',
    options: ['25 s', '40 s', '50 s', '60 s'], answer: 2,
    why: 'Train 10 m/s; relative speed 10 − 6 = 4 m/s → 200/4 = 50 s.',
  }),
  mcq({
    id: 'q-qa-tn-06', subjectId: S, topicId: 'qa-trains', difficulty: 'core',
    q: 'Two 150 m trains run towards each other at 36 km/h and 54 km/h. They cross in:',
    options: ['10 s', '12 s', '15 s', '18 s'], answer: 1,
    why: 'Relative 90 km/h = 25 m/s; lengths add to 300 m → 300/25 = 12 s.',
  }),

  // ── Races and Games ──────────────────────────────────────────────────────
  mcq({
    id: 'q-qa-rg-01', subjectId: S, topicId: 'qa-races-games', difficulty: 'core',
    q: 'In a 100 m race A beats B by 10 m. The ratio of their speeds is:',
    options: ['9 : 10', '10 : 9', '10 : 11', '11 : 10'], answer: 1,
    why: 'In equal time A runs 100 m while B runs 90 m → speeds 100 : 90 = 10 : 9.',
  }),
  mcq({
    id: 'q-qa-rg-02', subjectId: S, topicId: 'qa-races-games', difficulty: 'core',
    q: 'On a 500 m circular track, runners at 7 m/s and 5 m/s start together. The faster is one lap ahead after:',
    options: ['150 s', '200 s', '250 s', '500 s'], answer: 2,
    why: 'A full lap of advantage appears when the gap grows to 500 m: 500/(7 − 5) = 250 s.',
  }),
  mcq({
    id: 'q-qa-rg-03', subjectId: S, topicId: 'qa-races-games', difficulty: 'core',
    q: 'B runs at 5 m/s and is given a 20 m start in a race. This start is worth:',
    options: ['2 s', '4 s', '5 s', '10 s'], answer: 1,
    why: 'Convert metres to seconds with B\'s speed: 20/5 = 4 s of time advantage.',
  }),
  mcq({
    id: 'q-qa-rg-04', subjectId: S, topicId: 'qa-races-games', difficulty: 'advanced',
    q: 'In a 100 m race A beats B by 10 m and C by 25 m. By how much does B beat C over 100 m?',
    options: ['12 m', '15 m', '16.67 m', '20 m'], answer: 2,
    why: 'In A\'s finish time, B runs 90 and C runs 75 → B : C = 6 : 5. When B runs 100, C runs 83.33 → B wins by 16.67 m.',
  }),
  mcq({
    id: 'q-qa-rg-05', subjectId: S, topicId: 'qa-races-games', difficulty: 'core',
    q: 'A gives B a 20 m start in a 100 m race and they tie. Their speed ratio A : B is:',
    options: ['5 : 4', '4 : 5', '9 : 10', '10 : 9'], answer: 0,
    why: 'In the same time A runs 100 while B runs 80 → 100 : 80 = 5 : 4.',
  }),
  mcq({
    id: 'q-qa-rg-06', subjectId: S, topicId: 'qa-races-games', difficulty: 'core',
    q: 'In a 1 km race A beats B by 100 m. B\'s time for 1 km exceeds A\'s time by:',
    options: ['10%', '11.11%', '12.5%', '9%'], answer: 1,
    why: 'Speeds 10 : 9, so for the same distance B needs 10/9 of A\'s time — that is 11.11% more.',
  }),

  // ── Upgrades for the reworked bundled topics ─────────────────────────────
  // Simple Interest (qa-simple-compound-interest)
  mcq({
    id: 'q-qa-int-04', subjectId: S, topicId: 'qa-simple-compound-interest', difficulty: 'basic',
    q: 'Simple interest on ₹12000 at 8% for 3 years is:',
    options: ['₹2400', '₹2640', '₹2880', '₹3120'], answer: 2,
    why: 'SI = PRT/100 = 12000 × 8 × 3 / 100 = ₹2880.',
  }),
  mcq({
    id: 'q-qa-int-05', subjectId: S, topicId: 'qa-simple-compound-interest', difficulty: 'core',
    q: 'At what rate does SI on ₹5000 in 4 years equal ₹1000?',
    options: ['4%', '5%', '6%', '8%'], answer: 1,
    why: '1000 = 5000 × r × 4 / 100 → r = 5%.',
  }),
  mcq({
    id: 'q-qa-int-06', subjectId: S, topicId: 'qa-simple-compound-interest', difficulty: 'core',
    q: 'SI on ₹20000 at 5% for 73 days (365-day year) is:',
    options: ['₹150', '₹180', '₹200', '₹250'], answer: 2,
    why: 'T = 73/365 = 1/5 year → SI = 20000 × 5 × (1/5) / 100 = ₹200.',
  }),
  // Mixtures and Alligations
  mcq({
    id: 'q-qa-mix-04', subjectId: S, topicId: 'qa-mixtures-alligation', difficulty: 'basic',
    q: '30 L of milk at ₹20/L is mixed with 20 L at ₹25/L. The price per litre of the mixture is:',
    options: ['₹21', '₹22', '₹23', '₹24'], answer: 1,
    why: 'Total cost 600 + 500 = 1100 over 50 L → ₹22/L (weighted average, not the plain mean).',
  }),
  mcq({
    id: 'q-qa-mix-05', subjectId: S, topicId: 'qa-mixtures-alligation', difficulty: 'core',
    q: 'In what ratio must 30% wine be mixed with water (0%) to get 12% wine?',
    options: ['2 : 3', '3 : 2', '1 : 2', '2 : 1'], answer: 0,
    why: 'Alligation cross: (12 − 0) : (30 − 12) = 12 : 18 = 2 : 3.',
  }),
  mcq({
    id: 'q-qa-mix-06', subjectId: S, topicId: 'qa-mixtures-alligation', difficulty: 'advanced',
    q: 'From 40 L of milk, 8 L is drawn out and replaced with water — twice. Milk left:',
    options: ['24 L', '25.6 L', '28 L', '30 L'], answer: 1,
    why: 'Each replacement keeps 32/40 = 0.8 of the milk: 40 × 0.8² = 25.6 L.',
  }),
  // Time and Work
  mcq({
    id: 'q-qa-tw-04', subjectId: S, topicId: 'qa-time-work', difficulty: 'basic',
    q: 'A finishes a job in 12 days and B in 18 days. Together they take:',
    options: ['6 days', '7.2 days', '8 days', '9 days'], answer: 1,
    why: '1/12 + 1/18 = 5/36 of the job per day → 36/5 = 7.2 days.',
  }),
  mcq({
    id: 'q-qa-tw-05', subjectId: S, topicId: 'qa-time-work', difficulty: 'core',
    q: 'A and B together finish in 6 days; A alone takes 10 days. B alone takes:',
    options: ['12 days', '15 days', '18 days', '20 days'], answer: 1,
    why: 'B\'s rate = 1/6 − 1/10 = 1/15 of the job per day → 15 days.',
  }),
  mcq({
    id: 'q-qa-tw-06', subjectId: S, topicId: 'qa-time-work', difficulty: 'core',
    q: '12 men finish a job in 24 days. How long do 36 men take?',
    options: ['6 days', '8 days', '12 days', '18 days'], answer: 1,
    why: 'Work = 12 × 24 = 288 man-days → 288/36 = 8 days (inverse proportion).',
  }),
  // Pipes and Cisterns
  mcq({
    id: 'q-qa-pc-04', subjectId: S, topicId: 'qa-pipes-cisterns', difficulty: 'core',
    q: 'An inlet fills a tank in 12 h; an outlet empties it in 18 h. With both open, the tank fills in:',
    options: ['24 h', '30 h', '36 h', '42 h'], answer: 2,
    why: 'Net rate = 1/12 − 1/18 = 1/36 per hour → 36 h.',
  }),
  mcq({
    id: 'q-qa-pc-05', subjectId: S, topicId: 'qa-pipes-cisterns', difficulty: 'basic',
    q: 'Two inlets fill a tank in 20 h and 30 h. Together they fill it in:',
    options: ['10 h', '12 h', '15 h', '25 h'], answer: 1,
    why: '1/20 + 1/30 = 1/12 per hour → 12 h.',
  }),
  mcq({
    id: 'q-qa-pc-06', subjectId: S, topicId: 'qa-pipes-cisterns', difficulty: 'core',
    q: 'An inlet fills in 15 h; a leak would empty the full tank in 30 h. With the leak, filling takes:',
    options: ['20 h', '25 h', '30 h', '45 h'], answer: 2,
    why: 'Net rate 1/15 − 1/30 = 1/30 per hour → 30 h.',
  }),
  // Time Speed and Distance
  mcq({
    id: 'q-qa-std-04', subjectId: S, topicId: 'qa-speed-time-distance', difficulty: 'basic',
    q: 'A car covers 90 km in 2.5 hours. Its average speed is:',
    options: ['30 km/h', '36 km/h', '40 km/h', '45 km/h'], answer: 1,
    why: 'Speed = distance/time = 90/2.5 = 36 km/h.',
  }),
  mcq({
    id: 'q-qa-std-05', subjectId: S, topicId: 'qa-speed-time-distance', difficulty: 'core',
    q: 'Walking at 5 km/h, Meera takes 2 hours more than cycling at 15 km/h over the same route. The route is:',
    options: ['10 km', '15 km', '20 km', '30 km'], answer: 1,
    why: 'd/5 − d/15 = 2 → 2d/15 = 2 → d = 15 km.',
  }),
  mcq({
    id: 'q-qa-std-06', subjectId: S, topicId: 'qa-speed-time-distance', difficulty: 'core',
    q: 'A 240 km journey is covered at 60 km/h and returning at 40 km/h. The average speed for the round trip is:',
    options: ['45 km/h', '48 km/h', '50 km/h', '52 km/h'], answer: 1,
    why: 'Equal distances: average = 2xy/(x+y) = 2×60×40/100 = 48 km/h — never the plain mean.',
  }),
  // Boats and Streams
  mcq({
    id: 'q-qa-bs-04', subjectId: S, topicId: 'qa-boats-streams', difficulty: 'basic',
    q: 'A boat with still-water speed 8 km/h in a 2 km/h stream has downstream speed:',
    options: ['6 km/h', '8 km/h', '10 km/h', '12 km/h'], answer: 2,
    why: 'Downstream = boat + stream = 8 + 2 = 10 km/h.',
  }),
  mcq({
    id: 'q-qa-bs-05', subjectId: S, topicId: 'qa-boats-streams', difficulty: 'core',
    q: 'A boat\'s downstream speed is 12 km/h and upstream 8 km/h. The stream speed is:',
    options: ['1 km/h', '2 km/h', '3 km/h', '4 km/h'], answer: 1,
    why: 'Stream = (downstream − upstream)/2 = (12 − 8)/2 = 2 km/h.',
  }),
  mcq({
    id: 'q-qa-bs-06', subjectId: S, topicId: 'qa-boats-streams', difficulty: 'core',
    q: 'A man rows 30 km downstream in 3 h and back in 5 h. The stream speed is:',
    options: ['1 km/h', '2 km/h', '2.5 km/h', '3 km/h'], answer: 1,
    why: 'Downstream 10 km/h, upstream 6 km/h → stream = (10 − 6)/2 = 2 km/h.',
  }),
  // Problems on Clocks
  mcq({
    id: 'q-qa-clk-04', subjectId: S, topicId: 'qa-clocks', difficulty: 'core',
    q: 'The angle between the hands of a clock at 3:30 is:',
    options: ['60°', '75°', '80°', '90°'], answer: 1,
    why: '|30×3 − 5.5×30| = |90 − 165| = 75°.',
  }),
  mcq({
    id: 'q-qa-clk-05', subjectId: S, topicId: 'qa-clocks', difficulty: 'core',
    q: 'How much does the minute hand gain on the hour hand per minute?',
    options: ['5°', '5.5°', '6°', '11°'], answer: 1,
    why: 'Minute hand 6°/min, hour hand 0.5°/min → gain 5.5° per minute.',
  }),
  mcq({
    id: 'q-qa-clk-06', subjectId: S, topicId: 'qa-clocks', difficulty: 'core',
    q: 'The hands of a clock coincide every:',
    options: ['60 min', '64 min', '65 5/11 min', '66 min'], answer: 2,
    why: 'The minute hand must gain 360° at 5.5°/min → 360/5.5 = 65 5/11 minutes.',
  }),
  // Problems on Calendars
  mcq({
    id: 'q-qa-cal-04', subjectId: S, topicId: 'qa-calendars', difficulty: 'basic',
    q: 'The number of odd days in a normal (non-leap) year is:',
    options: ['0', '1', '2', '3'], answer: 1,
    why: '365 = 52 weeks + 1 day → 1 odd day.',
  }),
  mcq({
    id: 'q-qa-cal-05', subjectId: S, topicId: 'qa-calendars', difficulty: 'core',
    q: 'The number of odd days in 2024 (a leap year) is:',
    options: ['1', '2', '3', '0'], answer: 1,
    why: '366 = 52 weeks + 2 days → 2 odd days.',
  }),
  mcq({
    id: 'q-qa-cal-06', subjectId: S, topicId: 'qa-calendars', difficulty: 'core',
    q: 'If today is Monday, what day will it be after 100 days?',
    options: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'], answer: 1,
    why: '100 mod 7 = 2 → two days after Monday is Wednesday.',
  }),
]
