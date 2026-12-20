# Vriddhi Aptitude — session handoff (continue the 147-topic coverage mission)

> **How to use:** a new session should read this file first and continue from "IMMEDIATE NEXT STEP".
> Repo `smanoj1813-collab/Vriddhi` cloned at `/home/user/Vriddhi`. Live site
> https://vriddhi-academic.web.app · API https://api-cpxn2nkpwa-el.a.run.app · project
> `vriddhi-academic`. The agent runs everything in the sandbox and prepares publish blocks
> that the user runs on their Windows PS at `C:\Projects\Vriddhi` (Firebase creds there).
> One user action per reply.

## Where we are
**Phase 1A (master QA #1–15 + Logarithms) — LIVE** (PR #144, 85 docs published, deployed).
**Phase 1B (master QA #16–27) — FULLY SHIPPED** (PR #145 merged, main = `6990e86`; 60 docs
published = 12 topics + 48 MCQs; deploy confirmed: hosting 728 files, api updated). Live Quant
catalogue = **35 topics** at https://vriddhi-academic.web.app/prep/subject/apt-quantitative-aptitude

## IMMEDIATE NEXT STEP
**Phase 1C — Quant master #28–36** (workflow below). If starting on a fresh branch: the previous
session left `arena/344a0560-vriddhi` (from `6990e86`); any active branch off latest main works.

## Mission (unchanged)
Cover all 147 master-syllabus topics (QA 43 / LR 44 / VA 40 / DI 20) with FULL per-topic
coverage: verified topic+subtopic names, briefs, main explanations, formulas/methods where
present, practical worked solutions, shortcuts/errors, MCQs with explanations, descriptive
mark-based answers (embedded in explanationMd — no schema type), verified past-paper honesty
(NEVER invent university/PYQ claims), one illustration per topic, QA before publishing.
**Standing rule: "explanation relates to the diagram below" — every explanationMd contains a
"Reading the board" section walking its board's 3 cards + exam trap verbatim.** Illustration
rule: formula topics → approved V2 `cards` board pattern; explanation-only topics → VR-VL-002
whiteboard-sketch pattern (APPROVED). Preserve ALL live IDs/progress/legacy content
(`visualLearning` etc.) via scoped merge-style publishing — never blanket reseed.
Phase order: 1 Quant (1A ✓, 1B ✓, 1C next, 1D, 1E), 2 LR, 3 VA, 4 DI (new subject).
**Priority decision (user, 2026-02): "first we will finish our phases target and then go with
this" — the PrepInsta-inspired Company Prep / skills layer (see bottom) is DEFERRED until
phases 1–4 are complete.** Programmes after aptitude: B.Com rest → BBA, BCA, B.Sc, BA, MBA,
MCA, M.Com (on hold). Crash-course videos held; VAS later premium server-side only.

## Phase 1C scope — Quant master #28–36
| # | Master name | Treatment |
|---|---|---|
| 28 | Permutations and Combinations | rework live `qa-permutations-combinations` (name/board/reading/featured) |
| 29 | Probability | rework live `qa-probability` |
| 30 | Set Theory | NEW `qa-set-theory` |
| 31 | Logarithms | live `qa-logarithms` (1A topic, already board-linked) — just re-order to 31 |
| 32 | Algebra | NEW `qa-algebra` |
| 33 | Linear Equations | split live `qa-linear-quadratic-equations` → "Linear Equations" (ID kept) |
| 34 | Quadratic Equations | NEW `qa-quadratic-equations` (content from the split) |
| 35 | Inequalities | NEW `qa-inequalities` |
| 36 | Progressions (AP GP HP) | rework live `qa-progressions` (currently "Progressions: AP, GP & HP") |

Then internal sequence tail: `qa-geometry-trigonometry`, `qa-mensuration`, and legacy
`qa-data-interpretation` (NOT a master QA topic — migrates to the DI subject in Phase 4; keep
as tail placeholder). New MCQs ≈ 24 (4 new × 6) + ~15 (5 reworked × 3; logs may skip) — check
each topic's EXISTING question-id prefix first (`q-qa-pc` is PIPES — grep `topicId: 'qa-…'` in
the question files). Suggested new prefixes: `q-qa-set`, `q-qa-alg`, `q-qa-qe`, `q-qa-inq`.
Boards: one `cards` board per 1C topic (logs board exists) in
`scripts/visual-boards/quant-1c.json`. Afterwards topicCount 35→39, orders 1..39 continuous
in `QUANT_TOPIC_SEQUENCE` (`functions/src/data/aptitudeSeedData.ts`).

**Micro-topics to fold into subtopic briefs** (from PrepInsta taxonomy analysis — no new
topics needed): Successive Discount (→ discount), Circular Permutation (→ P&C),
Heights and Distances (→ 1D trigonometry), Remainder of large powers (→ divisibility/surds),
Inverse proportions (→ ratio/proportion).

1D (#37–41): Geometry (split from `qa-geometry-trigonometry`), Mensuration 2D (split from
`qa-mensuration`), Mensuration 3D, Coordinate Geometry, Trigonometry (all NEW except the two
splits). 1E (#42–43): Data Sufficiency, Mathematical Reasoning (NEW). Then Phase 2 LR
(44 topics in `aptitudeReasoningSeedData.ts`, rework+split to master names), Phase 3 VA
(40 in `aptitudeVerbalSeedData.ts`), Phase 4 DI (20, new subject `apt-data-interpretation`,
migrate legacy `qa-data-interpretation`).

## Proven workflow (follow exactly — shipped 1A and 1B)
1. Inventory live topics with python block regex (`id: '<tid>',` … first `\n})` per file; NEVER
   concatenate the two seed files for block detection). Author new/updated content in
   `functions/src/data/aptitudeQuantPhase1C{,Questions}.ts` cloning the 1B files
   (`aptitudeQuantPhase1B{,Questions}.ts` are the templates: topic shape + mcq shape via
   `subs()`/`topic()`/`mcq()` from `aptitudeShared.ts`).
2. Rework live topics with a python script (see `scripts/rework-quant-1b.py` pattern): master
   titles, orders, featured (2 established + 1 new), board insert after the explanation H1
   (`explanationMd: `# …\n` + `![<Master Name> Diagram](<topicId>.webp)` + "Reading the board"
   bullets naming card labels verbatim + exam-trap line), full body rewrite only when content
   moved out. briefs ≥80 chars, whys ≥20, explanationMd ≥800, featured exactly 3,
   subtopicDetails ≥4 — the test contracts enforce this.
3. Update `QUANT_TOPIC_SEQUENCE` + `topicCount` + Phase-1C imports/spreads in
   `aptitudeSeedData.ts`.
4. Boards: `scripts/visual-boards/quant-1c.json` (schema: slug=topicId, title≤27, subject
   "QUANTITATIVE APTITUDE", topicId, icons[2] from PROVEN lucide set, banner[≤54/≤37/≤45],
   cards 3×[header≤20, formula≤17, detail≤29, icon], operators≤2, definitions[3] each≤32,
   example[4: q≤35, working≤43, answer≤24, trap≤58], layout "cards"). Card headers MUST match
   the explanation's Reading-the-board labels. lucide `refresh` and `equals` CRASH — never use;
   stick to icons already in quant-1a.json/quant-1b.json.
5. Render: `cd scripts/visual-boards && npm ci && pip install -q -t /tmp/pp -r requirements.txt
   && PYTHONPATH=/tmp/pp python3 generate.py --batch quant-1c.json` → webps in
   `docs/prep-visuals/drafts/quant-1c/` named by topicId. Copy to `src/assets/prep-images/` +
   add imports+entries to `PREP_IMAGE_URLS` in `src/modules/prep/prepPublicShared.tsx`
   (alphabetical).
6. Publisher: clone `scripts/publish-aptitude-phase1b.mjs` → `publish-aptitude-phase1c.mjs`
   (change header, TOPIC_IDS, questions import, label) + add `prep:publish-aptitude-1c` to root
   `package.json`. It re-validates every `![caption](file.webp)` against the registry (must
   print `→ exact`), merge:true, dry-run default, `-- --apply`.
7. QA gate (MANDATORY after ANY data edit): `cd functions && npm ci && npm run build &&
   npm run test:unit` → expect all pass (1875+), then root `npm ci && npm run build`. Root
   `npm ci` HOISTS AWAY `functions/node_modules` — always reinstall in functions first.
   `tsc --noEmit` is NOT sufficient (CI runs `tsc` emit — unused-const TS6133 slipped once).
8. Review pack: PIL PDF from repo root (`from PIL import Image, JpegImagePlugin` —
   `KeyError:'JPEG'` otherwise), pages = new boards in master order →
   `docs/prep-visuals/drafts/Quant-1C-review.pdf`, plus sign-off sheet
   `docs/prep-aptitude-phase1c-topics.md` (topic table, ID-preservation notes, QA results,
   publish steps).
9. Present the PDF + sheet → ONE user action = **approve** (or change requests).
10. After approval: commit, `git push origin <branch>`, `gh pr create`, `gh pr checks <n>
    --watch` (all 3 must pass: Frontend, Functions, Browser smoke; if Functions fails run
    `cd functions && npm ci && npm run build` — the 1B failure mode), merge with
    `gh pr merge <n> --merge` as the LAST command in its chain. Then give the PS block:
    `git merge --ff-only origin/main` → `npm run prep:publish-aptitude-1c` (dry run, paste
    report) → `npm run prep:publish-aptitude-1c -- --apply` →
    `firebase deploy --only "functions:api,hosting"`. Wait for the agent's "merged"
    confirmation before the user runs it.

## Standing corrections / constraints (never drop)
- Explanation text must RELATE to the diagram below it (verbatim card/trap walk). Formula
  topics = V2 cards boards; explanation topics = VR-VL-002 sketch. The `flow`/rounded-node
  layout was REJECTED. Hybrid B+C + E direction approved for visual language.
- Exact master names (approved list). Full 147-name list: QA 43 = Number System, LCM and HCF,
  Divisibility Rules, Simplification, Approximation, Surds and Indices, Fractions and Decimals,
  Square Roots and Cube Roots, Percentages, Ratio and Proportion, Partnership, Averages,
  Problems on Ages, Profit and Loss, Discount, Simple Interest, Compound Interest, Mixtures and
  Alligations, Time and Work, Pipes and Cisterns, Work and Wages, Time Speed and Distance,
  Problems on Trains, Boats and Streams, Races and Games, Problems on Clocks, Problems on
  Calendars, Permutations and Combinations, Probability, Set Theory, Logarithms, Algebra,
  Linear Equations, Quadratic Equations, Inequalities, Progressions (AP GP HP), Geometry,
  Mensuration 2D, Mensuration 3D, Coordinate Geometry, Trigonometry, Data Sufficiency,
  Mathematical Reasoning. LR 44 (1 Number Series, 2 Letter Series, 3 Alpha-Numeric Series,
  4 Alpha-Numeric Symbol Series, 5 Coding and Decoding, 6 Blood Relations, 7 Direction Sense,
  8 Ranking and Ordering, 9–11 Seating (Linear/Circular/Square-Rectangular), 12 Puzzles,
  13 Syllogisms, 14–17 Statement (Conclusion/Assumption/Argument/Inference), 18 Cause and
  Effect, 19 Assertion and Reason, 20 Course of Action, 21 Decision Making, 22 Input and
  Output, 23 Data Sufficiency, 24 Inequalities, 25 Venn Diagrams, 26 Logical Deduction,
  27 Analytical Reasoning, 28 Odd One Out, 29 Classification, 30 Word Formation,
  31 Dictionary Order, 32 Analogies, 33 Mathematical Operations, 34 Calendar Reasoning,
  35 Clock Reasoning, 36 Cubes and Dice, 37 Mirror Images, 38 Water Images, 39 Paper Folding,
  40 Paper Cutting, 41 Embedded Figures, 42 Figure Completion, 43 Pattern Recognition,
  44 Non-Verbal Reasoning). VA 40 (1–9 Parts of Speech, Nouns, Pronouns, Verbs, Adjectives,
  Adverbs, Prepositions, Conjunctions, Interjections; 10 Articles, 11 Tenses,
  12 Subject-Verb Agreement, 13 Active/Passive, 14 Direct/Indirect, 15 Sentence Correction,
  16 Error Identification, 17 Sentence Improvement, 18 Fill in the Blanks, 19 Cloze Test,
  20 Synonyms, 21 Antonyms, 22 One Word Substitution, 23 Idioms and Phrases, 24 Phrasal Verbs,
  25 Spelling Correction, 26 Vocabulary, 27 Reading Comprehension, 28 Para Jumbles,
  29 Sentence Rearrangement, 30 Sentence Completion, 31 Paragraph Completion,
  32 Critical Reasoning, 33 Verbal Analogies, 34 Word Usage, 35 Homophones/Homonyms,
  36 Commonly Confused Words, 37 Grammar Usage, 38 Sentence Connectors, 39 Verbal Deduction,
  40 Paragraph Summary). DI 20 = Tabular, Bar, Line, Pie, Mixed, Caselet, Data Comparison,
  Missing Data, Radar, Stacked Bar, Area, Data Sufficiency, Data Analysis, Percentage-Based,
  Ratio-Based, Average-Based, P&L-Based, Probability-Based, Logical DI, Quantitative DI.
- Content template per topic: explanationMd ~500–700w = H1 + `![<Topic Name>
  Diagram](<topicId>.webp)` + "Reading the board" (3 card names + trap) + why + core method +
  2 worked solutions + shortcuts/error traps + 2 mark-based model answers (Q + *Model answer:*)
  + honest past-paper note ("Questions here are practice-standard… no past-paper or university
  claims").
- Never invent PYQ/university claims. Never put user/credential info in files or commits;
  service-account key question: it's the project's existing robot account, local-only,
  deletable (reuse this explanation).
- Publication safe/scoped only; never advise "Seed 12 Selected" in Studio.

## Gotchas (do not repeat)
- Node scripts need root `npm ci` (tsx root dev dep). `npx tsc` without local install fetches
  the WRONG package.
- `generate.py txt()`: y94 title limit 830 (long titles auto-shrink); sticky text >27 chars
  raises `ValueError: Shorten`.
- PIL PDF must run from repo root with `Image, JpegImagePlugin` imported.
- `/tmp/pp`, `scripts/visual-boards/node_modules`, root & functions `node_modules` get wiped
  between sessions — reinstall.
- `gh run view <id> --log-failed` can fail with EOF — use
  `gh api repos/<owner>/<repo>/actions/jobs/<jobid>` for step conclusions.
- Feature/test contracts (`functions/test/prepCatalog.test.ts` 'shared placement catalogue'):
  topicCount == authored count; order == array position 1..N (array sorted by
  `QUANT_TOPIC_SEQUENCE`); moduleNumber never decreases; featuredQuestionIds exactly 3
  (2 for soft-skills/interview); subtopicDetails ≥4; briefs ≥80; explanationMd ≥800;
  q.explanation ≥20; ≥2 approved questions/topic. Keep module numbers non-decreasing.
- Branch lifecycle: each merged PR ends its branch (status `pr_merged`, no edits possible).
  Click **Continue** beside the PR status to get a fresh branch from latest main, or start a
  new session.

---

## DEFERRED TRACK (after phases 1–4) — Company Prep + skills layer (PrepInsta analysis)

**User decision (2026-02): "first we will finish our phases target and then go with this."**
Do NOT start this until phases 1 Quant, 2 LR, 3 VA, 4 DI are complete. Record kept so the
research is not repeated.

### Findings from prepinsta.com deep-dive (structure only — content is copyrighted AND rot;
### we author fresh original content, which also fixes their quality problem)
- IA = 5 layers: subject hubs (SEO free) → topic pages → company hubs → Prime paid courses →
  interview layer.
- **Topic pages use a strict 4-page pattern per topic**: Questions (worked MCQs with Options +
  Solution + "Correct option"), Formulas, How to Solve Quickly, Shortcuts/Tips/Tricks + cross
  links. Our single topic page (explanationMd + formulas + howToSolve + tricks) already
  implements this pattern better in one page — validates our schema, nothing to change.
- **Company hub template** (their moat, our gap): 5 tabs (Overview | Syllabus | Prepare |
  Interview | Video); exam metadata card (question count, sectional time, negative marking,
  adaptive?, difficulty, academic criteria, backlogs policy); "Most Important Topics" weighted
  list mapped to shared topic content (a company page = a LENS over shared topics — same
  doctrine as our shared content across programmes); per-company interactive quizzes with
  community answer percentages; interview tab.
- Their aptitude taxonomy ≈ our QA 43 minus our LR/VA/DI breadth; micro-topics they isolate
  are folded into our subtopic briefs (listed in Phase 1C scope above).
- Quality rot confirmed (evidence if needed): raw LaTeX leaking as text, AI-draft filler left
  in production, every interview solution duplicated twice, GP/HP "Formulas" links pointing to
  speed-time pages, production typos ("Creativitness", "formuals"). Do not copy text.
- Prime/skills catalog (their monetization, JS-rendered): company courses (TCS NQT 150+h,
  Accenture 100+h, "Operation Placement" complete-placement cohort) + new-age skills
  (Data Analytics, Data Science, Full Stack, DSA+Competitive, Puzzles). Maps to our held
  "VAS later, premium server-side" plan.

### What Phase 5 builds (when phases 1–4 are done)
1. **Company Prep layer**: `prep_companies/<company>` docs with exam metadata card + weighted
   topic lists pointing at existing shared topic IDs. First wave for campus drives:
   TCS NQT, Infosys, Wipro, Cognizant, Accenture, Capgemini, Amazon, Deloitte. Content =
   practice-pattern MCQs labeled honestly (NEVER fake "previous year" claims).
2. Interactive quiz affordance on our MCQ runner (community % + instant feedback — `why`
   explanations already exist in schema).
3. Skills/courses layer = existing VAS plan (premium, server-side).

## First reply checklist of a new session
1. Read this file. 2. Confirm with the user to start Phase 1C (or whatever phase is current).
3. Follow the proven workflow exactly. One user action per reply.
