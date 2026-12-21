# Aptitude — Phase 1C sign-off sheet (Quant master topics 28–36)

Status: **READY FOR REVIEW — not merged, published or deployed.**  
Review pack: `docs/prep-visuals/drafts/Quant-1C-review.pdf` (8 new V2 card boards; Logarithms reuses its approved 1A board).

## Topic sheet

| # | Approved master name | Topic ID | Treatment | Refreshed/new MCQs |
|---|---|---|---|---:|
| 28 | Permutations and Combinations | `qa-permutations-combinations` | Reworked in place; ID retained; now distinguishes arrangements, selections, circular cases and repeated items | 3 |
| 29 | Probability | `qa-probability` | Reworked in place; ID retained; sample space, complement, dependence and conditional probability | 3 |
| 30 | Set Theory | `qa-set-theory` | NEW | 6 |
| 31 | Logarithms | `qa-logarithms` | Existing Phase 1A board and content rechecked; moved from order 35 to 31; ID retained | 0 |
| 32 | Algebra | `qa-algebra` | NEW | 6 |
| 33 | Linear Equations | `qa-linear-quadratic-equations` | Split from the combined legacy topic; original ID retained for linear content | 3 |
| 34 | Quadratic Equations | `qa-quadratic-equations` | NEW; quadratic material split from the combined legacy topic | 6 |
| 35 | Inequalities | `qa-inequalities` | NEW | 6 |
| 36 | Progressions (AP GP HP) | `qa-progressions` | Reworked in place; ID retained; approved master title applied | 3 |

### Final Quant sequence after the approved Phase 1D extension

Phase 1D now splits the tail while preserving its established geometry and 2D mensuration IDs: `qa-geometry-trigonometry` → Geometry at order 37, `qa-mensuration` → Mensuration 2D at order 38, then Mensuration 3D, Coordinate Geometry and Trigonometry at orders 39–41. The legacy `qa-data-interpretation` placeholder moves to order 42 and remains scheduled to migrate to the DI subject in Phase 4. The combined branch has `topicCount` 42 and continuous orders 1–42.

## Preservation and content notes

- No existing topic ID was replaced. P&C, Probability, Progressions, Logarithms, and the original combined equations ID remain stable. Four new topic IDs were added: Set Theory, Algebra, Quadratic Equations, and Inequalities.
- Existing quadratic question IDs `q-qa-eq-01`, `q-qa-eq-02`, and `q-qa-linear-quadratic-equations-apply` now point to the new Quadratic Equations topic; their IDs and question text remain intact. The new Linear Equations item set is original practice content.
- 36 new practice-standard MCQs: 6 per new topic and 3 refreshed items each for P&C, Probability, Linear Equations and Progressions. Reworked live topics feature two established items plus one refreshed item where that legacy coverage exists. Logarithms keeps its existing featured IDs.
- The 8 new topic boards use the approved V2 `cards` pattern. Explanation `Reading the board` sections use the card labels and exam trap from each corresponding board. The existing Logarithms board is reused and its explanation remains tied to that board.
- Each authored topic includes subtopic briefs, methods/formulas, worked examples, shortcuts/traps, two mark-based descriptive answers and an honest practice-only past-paper note. No university/PYQ attribution is asserted.
- The Phase 1C publisher is scoped to its 9 topic documents, 36 new questions, and 3 existing quadratic questions whose topic tags move with the split. Phase 1D separately publishes its five split/new topics, the final DI tail order and three question retags. Both publishers default to dry-run and write with `merge: true`; live-only fields such as `visualLearning` are preserved.

## QA gate

- Functions build: **PASS** (`cd functions && npm ci && npm run build`).
- Functions build: **PASS** (`cd functions && npm ci && npm run build`).
- Functions unit suite: **PASS — 1,875/1,875** (including continuous 1–39 ordering, topic-count, content and question-link contracts).
- Root build: **PASS** (`npm ci && npm run build`). Existing Vite advisory warnings remain unchanged.
- Publisher static media validation: **PASS — all 9 Phase 1C topic image references resolved `→ exact`**. Live Firestore dry-run diff could not run in this sandbox because `GOOGLE_APPLICATION_CREDENTIALS` is not configured; the publisher stopped before any reads or writes.
- Visual review PDF: generated; all 8 new board renders included in master order.

## Publish/deploy block (only after approval and PR merge)

```powershell
npm run prep:publish-aptitude-1c            # dry run; inspect report
npm run prep:publish-aptitude-1c -- --apply # scoped Firestore writes
firebase deploy --only "functions:api,hosting"
```

Do not publish or deploy from this review step. Existing Phase 1B work is already merged and live; this Phase 1C change still requires approval, CI and merge first.
