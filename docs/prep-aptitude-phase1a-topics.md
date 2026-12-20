# Phase 1A — Quantitative Aptitude · topics & subtopics (name review)

Batch **1A: Number System & Arithmetic** — master topics 1–15 of 43.
Purpose: **sign-off of topic and subtopic NAMES** before content authoring and illustrations.
Names follow Manoj's master syllabus exactly; subtopic names are proposed here for review.

- Subject: Quantitative Aptitude (existing `apt-quantitative-aptitude`)
- Planned topic IDs in the last column's format are stable once published.
- "Reuse" lists the live bundled topic whose explanations, shortcuts and questions are redistributed into the new topic — nothing is discarded.
- Every topic receives: subtopic briefs · full explanation · formulas/methods · worked solutions · shortcuts & error traps · MCQs with explanations · mark-based descriptive answers · illustration only where it adds learning value (approved V2 formula pattern).

| # | Topic (master name) | Planned topic ID | Subtopics (proposed names) | Reuse from live content |
|---|---|---|---|---|
| 1 | Number System | `qa-number-system` | 1. Types of numbers — natural, whole, integers, rational & irrational · 2. Place value and digit problems · 3. Unit digit and cyclicity · 4. Remainders — core ideas · 5. Number line and operations rules | "Number System, Divisibility & Remainders" |
| 2 | LCM and HCF | `qa-lcm-hcf` | 1. Prime factorisation method · 2. Division (Euclid) method · 3. LCM × HCF = product of numbers · 4. HCF and LCM of fractions · 5. Word problems — bells, tiling, meeting again | "HCF and LCM" |
| 3 | Divisibility Rules | `qa-divisibility-rules` | 1. Rules for 2, 3, 4, 5, 6, 8, 9, 10 · 2. Rules for 7, 11, 13 · 3. Grouping method for large numbers · 4. Remainders through divisibility · 5. Applications in simplification | "Number System, Divisibility & Remainders" |
| 4 | Simplification | `qa-simplification` | 1. BODMAS — order of operations · 2. Brackets and sign conventions · 3. Continued fractions · 4. Digit-sum and unit-digit checks · 5. Common simplification patterns | "Simplification, Decimals & Fractions" |
| 5 | Approximation | `qa-approximation` | 1. Rounding rules · 2. Estimating products and quotients · 3. Approximating percentage changes · 4. Error bounds · 5. Option elimination by approximation | "Simplification, Decimals & Fractions" (round-then-correct) |
| 6 | Surds and Indices | `qa-surds-indices` | 1. Laws of indices · 2. Simplifying surds · 3. Rationalisation · 4. Comparing surds · 5. Equations with powers and roots | "Surds, Indices & Logarithms" (Logarithms becomes its own topic, #31) |
| 7 | Fractions and Decimals | `qa-fractions-decimals` | 1. Types, conversions and comparisons · 2. Operations on fractions and decimals · 3. Recurring decimals · 4. Fraction–percentage equivalence · 5. Word problems with fractions | "Simplification, Decimals & Fractions" |
| 8 | Square Roots and Cube Roots | `qa-roots` | 1. Squares, cubes and common values · 2. Square root by prime factorisation · 3. Long-division method · 4. Cube roots · 5. Roots of decimals and fractions | New topic — no direct live source |
| 9 | Percentages | `qa-percentages` | 1. Percentage ↔ fraction table · 2. Successive percentage change · 3. Percentage increase and decrease · 4. Population, production and depreciation problems · 5. Base-change problems | "Percentages" |
| 10 | Ratio and Proportion | `qa-ratio-proportion` | 1. Ratio basics and simplification · 2. Mean and continued proportion · 3. Compound ratio · 4. Direct and inverse proportion · 5. Ratio word problems — ages, mixtures, distribution | "Ratio, Proportion & Partnership" |
| 11 | Partnership | `qa-partnership` | 1. Simple partnership · 2. Compound partnership · 3. Sleeping and active partners · 4. Profit sharing with changing capitals · 5. Admission or withdrawal during the year | "Ratio, Proportion & Partnership" |
| 12 | Averages | `qa-averages` | 1. Average of natural numbers and series · 2. Weighted average · 3. Assumed-mean method · 4. Effect of new entry or replacement · 5. Combined average of groups | "Averages" |
| 13 | Problems on Ages | `qa-ages` | 1. Present-age equations · 2. Constant age difference · 3. Past and future framing · 4. Ages in ratio form · 5. Family-chain problems | "Problems on Ages" |
| 14 | Profit and Loss | `qa-profit-loss` | 1. Cost price, selling price and basic formulas · 2. Profit/loss percentages and marked price · 3. Successive transactions · 4. Dishonest dealer and false weights · 5. Profit combined with discount | "Profit, Loss & Discount" |
| 15 | Discount | `qa-discount` | 1. Successive discounts · 2. Equivalent single discount · 3. Marked price, selling price and cost price links · 4. Profit computed with discount · 5. Discount with overheads | "Profit, Loss & Discount" |

## Illustration plan for Phase 1A

All fifteen are formula topics → the approved **V2 number/formula pattern**. Boards only where they add learning value (target: roughly one per topic at most, some topics none). Concept-pattern samples for non-formula topics are reviewed separately (`concept-samples-review.pdf`).

## ID preservation note (final)

Existing live topic IDs are KEPT; master names are applied as titles. Where the plan table proposed a new ID for content that already had a live home, the live ID wins: `qa-hcf-lcm` (= "LCM and HCF"), `qa-surds-indices-logs` (= "Surds and Indices"), `qa-ratio-proportion-partnership` (= "Ratio and Proportion"), `qa-profit-loss-discount` (= "Profit and Loss"). New IDs created: `qa-divisibility-rules`, `qa-approximation`, `qa-fractions-decimals`, `qa-roots`, `qa-partnership`, `qa-discount`, and `qa-logarithms` (master #31, created early so the Surds/Logs split loses no content; board included). Bundled content was redistributed — nothing discarded.

## Status

- [x] Names approved by Manoj (topics 1–15 + subtopics) — "Approved" 2026-12-20 with the whiteboard-sketch explanation pattern locked as VR-VL-002
- [x] Content authoring (briefs, explanations, formulas, solutions, shortcuts, MCQs, descriptive answers) — 16 topics, 69 new practice MCQs with worked explanations, "Reading the board" sections tying every explanation to its diagram
- [x] Illustration generation (16 V2 formula-pattern boards, `quant-1a.json`) — review PDF `docs/prep-visuals/drafts/Quant-1A-review.pdf`
- [ ] Scoped publication (`npm run prep:publish-aptitude-1a`) + student QA
