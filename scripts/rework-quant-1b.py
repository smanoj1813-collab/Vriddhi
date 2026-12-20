#!/usr/bin/env python3
"""Phase 1B rework of the 8 bundled Quant topics + renumbering.

- Reworks the 8 bundled topics in aptitudeQuantSeedData{,2}.ts: master titles,
  new featured triples (2 old + 1 new), "Reading the board" inserts, sub splits
  (wages -> qa-work-wages, trains -> qa-trains, CI -> qa-compound-interest).
- Full new diagram-linked bodies for the three split topics (simple interest,
  time & work, speed-time-distance); the other five keep their bodies.
- Renumbering: mixtures 17->18, tw 18->19, pc 19->20, boats 20->24, speed 21->22,
  clocks 22->26, calendars 23->27; P&C..DI 24..30 -> 28..34; logs 31->35.
"""
import re, sys

SEED1 = 'functions/src/data/aptitudeQuantSeedData.ts'
SEED2 = 'functions/src/data/aptitudeQuantSeedData2.ts'
P1A = 'functions/src/data/aptitudeQuantPhase1A.ts'

s1 = open(SEED1).read()
s2 = open(SEED2).read()
p1a = open(P1A).read()

def block_replace(text, tid, pairs):
    """Replace (old, new) pairs inside the topic block of tid only."""
    start = text.index("id: '%s'," % tid)
    nxt = text.find("\n})\n", start)
    assert nxt != -1, tid
    seg = text[start:nxt]
    for old, new in pairs:
        if old not in seg:
            raise SystemExit('MISSING in %s: %r' % (tid, old[:70]))
        seg = seg.replace(old, new)
    return text[:start] + seg + text[nxt:]

# ---------------------------------------------------------------- reading blocks
def reading(cards, trap):
    return ("\n### Reading the board\n"
            + ''.join('- **%s**: %s\n' % c for c in cards)
            + '- **Exam trap (bottom strip)**: %s\n' % trap)

def insert_board(text, tid, h1_line, alt, key):
    """Insert diagram + Reading-the-board right after the explanation H1."""
    seg = text.index("id: '%s'," % tid)
    pos = text.index(h1_line, seg)
    endpos = pos + len(h1_line)
    board = '\n![%s Diagram](%s.webp)\n' % (alt, tid) + reading(*INSERT[key])
    return text[:endpos] + board + text[endpos:]

INSERT = {
 'qa-mixtures-alligation': ([
   ('Card 1 — Alligation cross', 'mean sits between; the arms give the ratio (mean − low) : (high − mean)'),
   ('Card 2 — Replacement', 'each replacement keeps P(1 − R/P) of the solute — raise it to the number of rounds'),
   ('Card 3 — Profit mix', 'for a profit target, alligate cost prices against the target'),
 ], 'alligate the price or concentration being mixed — never the raw quantities.'),
 'qa-pipes-cisterns': ([
   ('Card 1 — Net rate', 'inlets add; outlets subtract — net = Σinlets − Σoutlets'),
   ('Card 2 — Leak', 'a leak is simply one more outlet: net = inlet − leak'),
   ('Card 3 — Stages', 'when pipes open or close mid-problem, compute each phase and carry the filled part forward'),
 ], 'an outlet is NEGATIVE work — subtract its rate instead of adding it.'),
 'qa-boats-streams': ([
   ('Card 1 — Downstream', 'current helps: speed = boat + stream'),
   ('Card 2 — Upstream', 'current resists: speed = boat − stream'),
   ('Card 3 — Recover both', 'boat = (down + up)/2 and stream = (down − up)/2'),
 ], 'the round-trip average is always LESS than the still-water speed — use the harmonic form.'),
 'qa-clocks': ([
   ('Card 1 — Hand speeds', 'hour hand 0.5°/min; minute hand 6°/min'),
   ('Card 2 — Angle formula', 'θ = |30H − 5.5M| for H hours and M minutes'),
   ('Card 3 — Coincidence', 'the minute hand gains 360° at 5.5°/min → they meet every 65 5/11 minutes'),
 ], 'the minute hand GAINS 5.5° per minute — think in gains, not raw speeds.'),
 'qa-calendars': ([
   ('Card 1 — Odd days', 'days beyond complete weeks; the day shifts by the odd-day count'),
   ('Card 2 — Leap rule', 'divisible by 4, except centuries, except 400-divisible centuries'),
   ('Card 3 — Month codes', 'fixed month codes plus year code give any date’s weekday'),
 ], 'century years are leap ONLY when divisible by 400 (1900 no, 2000 yes).'),
}

# =============================================================== SEED 1 rework
# 1) qa-simple-compound-interest -> "Simple Interest" (full rewrite)
start = s1.index("id: 'qa-simple-compound-interest',")
end = s1.index("\n})\n", start)
new_int = '''id: 'qa-simple-compound-interest',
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
      'Amount = P + SI is what the borrower finally pays. \"A sum amounts to X in t years\" means SI = X − P; dividing by the years gives the yearly interest, and the rate follows from P.',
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
})'''
s1 = s1[:start] + new_int + s1[end + len('\n})'):]

# 2) mixtures
s1 = block_replace(s1, 'qa-mixtures-alligation',
  [("title: 'Mixtures & Alligation',", "title: 'Mixtures and Alligations',"),
   ("order: 17,", "order: 18,"),
   ("featuredQuestionIds: ['q-qa-mix-01', 'q-qa-mix-02', 'q-qa-mixtures-alligation-apply'],",
    "featuredQuestionIds: ['q-qa-mix-01', 'q-qa-mix-02', 'q-qa-mix-04'],")])
s1 = insert_board(s1, 'qa-mixtures-alligation',
  "explanationMd: `# Mixtures & Alligation\n", 'Mixtures and Alligations', 'qa-mixtures-alligation')

# 3) time-work -> "Time and Work" (new body; wages moved out)
start = s1.index("id: 'qa-time-work',")
end = s1.index("\n})\n", start)
new_tw = '''id: 'qa-time-work',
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
      'If A finishes in n days, A does 1/n of the work per day. Faster: let total work = LCM of all the "days" values, so each person\\'s daily output is a whole number. A in 12 days, B in 18 days → work = 36 units, A = 3/day, B = 2/day, together 5/day → 7.2 days.',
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
})'''
s1 = s1[:start] + new_tw + s1[end + len('\n})'):]

# 4) pipes
s1 = block_replace(s1, 'qa-pipes-cisterns',
  [("title: 'Pipes & Cisterns',", "title: 'Pipes and Cisterns',"),
   ("order: 19,", "order: 20,"),
   ("featuredQuestionIds: ['q-qa-pc-01', 'q-qa-pc-02', 'q-qa-pipes-cisterns-apply'],",
    "featuredQuestionIds: ['q-qa-pc-01', 'q-qa-pc-02', 'q-qa-pc-04'],")])
s1 = insert_board(s1, 'qa-pipes-cisterns',
  "explanationMd: `# Pipes & Cisterns\n", 'Pipes and Cisterns', 'qa-pipes-cisterns')

# 5) boats
s1 = block_replace(s1, 'qa-boats-streams',
  [("title: 'Boats & Streams',", "title: 'Boats and Streams',"),
   ("order: 20,", "order: 24,"),
   ("featuredQuestionIds: ['q-qa-bs-01', 'q-qa-bs-02', 'q-qa-boats-streams-apply'],",
    "featuredQuestionIds: ['q-qa-bs-01', 'q-qa-bs-02', 'q-qa-bs-04'],")])
s1 = insert_board(s1, 'qa-boats-streams',
  "explanationMd: `# Boats & Streams\n", 'Boats and Streams', 'qa-boats-streams')

# 6) speed-time-distance -> "Time Speed and Distance" (new body; trains moved out)
start = s1.index("id: 'qa-speed-time-distance',")
end = s1.index("\n})\n", start)
new_std = '''id: 'qa-speed-time-distance',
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
})'''
s1 = s1[:start] + new_std + s1[end + len('\n})'):]

# =============================================================== SEED 2 rework
# order shifts first (24..30 -> 28..34), then clocks/calendars
for old, new in [(30,34),(29,33),(28,32),(27,31),(26,30),(25,29),(24,28)]:
    s2 = s2.replace('\n  order: %d,' % old, '\n  order: %d,' % new)

# clocks
s2 = block_replace(s2, 'qa-clocks',
  [("title: 'Clocks',", "title: 'Problems on Clocks',"),
   ("order: 22,", "order: 26,"),
   ("featuredQuestionIds: ['q-qa-clk-01', 'q-qa-clk-02', 'q-qa-clocks-apply'],",
    "featuredQuestionIds: ['q-qa-clk-01', 'q-qa-clk-02', 'q-qa-clk-04'],")])
s2 = insert_board(s2, 'qa-clocks',
  "explanationMd: `# Clocks\n", 'Problems on Clocks', 'qa-clocks')

# calendars
s2 = block_replace(s2, 'qa-calendars',
  [("title: 'Calendars',", "title: 'Problems on Calendars',"),
   ("order: 23,", "order: 27,"),
   ("featuredQuestionIds: ['q-qa-cal-01', 'q-qa-cal-02', 'q-qa-calendars-apply'],",
    "featuredQuestionIds: ['q-qa-cal-01', 'q-qa-cal-02', 'q-qa-cal-04'],")])
s2 = insert_board(s2, 'qa-calendars',
  "explanationMd: `# Calendars\n", 'Problems on Calendars', 'qa-calendars')

# ============================================================ 1A: logs 31 -> 35
p1a = block_replace(p1a, 'qa-logarithms', [("order: 31,", "order: 35,")])

open(SEED1, 'w').write(s1)
open(SEED2, 'w').write(s2)
open(P1A, 'w').write(p1a)
print('rework done')
