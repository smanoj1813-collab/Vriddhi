# Aptitude — Phase 1B sign-off sheet (Quant master topics 16–27)

Status: **AUTHORED — awaiting approval to merge, publish and deploy.**
Branch: `arena/05d9a4f6-vriddhi` · review pack: `docs/prep-visuals/drafts/Quant-1B-review.pdf`

## Topic sheet (master order 16–27)

| # | Master name | Topic id | Treatment | MCQs |
|---|-------------|----------|-----------|------|
| 16 | Simple Interest | `qa-simple-compound-interest` | RENAMED from "Simple & Compound Interest"; CI content moved out; full new board-linked explanation; ID preserved (live progress/links intact) | 3 old + 3 new (`q-qa-int-04..06`) |
| 17 | Compound Interest | `qa-compound-interest` | NEW (CI content from the bundled topic) | 6 new (`q-qa-ci-01..06`) |
| 18 | Mixtures and Alligations | `qa-mixtures-alligation` | RENAMED from "Mixtures & Alligation"; board + Reading-the-board added | 3 old + 3 new (`q-qa-mix-04..06`) |
| 19 | Time and Work | `qa-time-work` | RENAMED from "Time & Work"; wages content moved out; full new board-linked explanation | 3 old + 3 new (`q-qa-tw-04..06`) |
| 20 | Pipes and Cisterns | `qa-pipes-cisterns` | RENAMED from "Pipes & Cisterns"; board + Reading-the-board added | 3 old + 3 new (`q-qa-pc-04..06`) |
| 21 | Work and Wages | `qa-work-wages` | NEW (wages content from Time & Work) | 6 new (`q-qa-ww-01..06`) |
| 22 | Time Speed and Distance | `qa-speed-time-distance` | RENAMED from "Speed, Time & Distance (incl. Trains)"; trains content moved out; full new board-linked explanation | 3 old + 3 new (`q-qa-std-04..06`) |
| 23 | Problems on Trains | `qa-trains` | NEW (trains content from Speed/Time/Distance) | 6 new (`q-qa-tn-01..06`) |
| 24 | Boats and Streams | `qa-boats-streams` | RENAMED from "Boats & Streams"; board + Reading-the-board added | 3 old + 3 new (`q-qa-bs-04..06`) |
| 25 | Races and Games | `qa-races-games` | NEW | 6 new (`q-qa-rg-01..06`) |
| 26 | Problems on Clocks | `qa-clocks` | RENAMED from "Clocks"; board + Reading-the-board added | 3 old + 3 new (`q-qa-clk-04..06`) |
| 27 | Problems on Calendars | `qa-calendars` | RENAMED from "Calendars"; board + Reading-the-board added | 3 old + 3 new (`q-qa-cal-04..06`) |

- **No content deleted**: CI, wages and trains material moved to its own master topic (id kept for
  `qa-simple-compound-interest`; the other live ids untouched). Live `visualLearning` and every
  Studio-managed field are preserved by merge-style publishing.
- **Renumbering** (master order): mixtures 17→18, time-work 18→19, pipes 19→20, boats 20→24,
  speed 21→22, clocks 22→26, calendars 23→27, P&C 24→28 … data-interpretation 30→34,
  logarithms 31→35. Quant subject `topicCount` 31→35. Orders run 1–35 exactly (test contract).
- **New MCQs**: 48 (24 for the four new topics + 24 upgrades). Total in repo after merge: 171 Quant MCQs.
- **Featured**: exactly 3 per topic (2 established + 1 new where reworked).
- Every explanationMd names the three taped cards + exam trap of its own `quant-1b` board
  ("explanation relates to the diagram below" rule).
- Original practice-standard questions only; no past-paper or university claims anywhere.

## QA gate (this session)

- `cd functions && npm ci && npm run build && npm run test:unit` → **1875/1875 pass**.
- Root `npm run build` clean.
- `npm run prep:publish-aptitude-1b` dry run → **12/12 board references `→ exact`**.

## Publish/deploy (after approval)

```
npm run prep:publish-aptitude-1b            # dry run on PS
npm run prep:publish-aptitude-1b -- --apply # 12 topics + 48 questions
firebase deploy --only "functions:api,hosting"
```
