# Aptitude — Phase 2: Logical Reasoning

## Phase 1 Quant completion check

Quantitative Aptitude has **42/42** ordered topic records (orders 1–42) and no missing master-order numbers. The catalog test suite passes its content, topic, featured-question, and cross-reference contracts; every Quant topic has at least three linked practice questions. Topics 1–41 have bundled illustration references. Topic 42 is the existing Data Interpretation placeholder, retained in Quant pending the separately planned Phase 4 migration. Per the user, Phase 1A is deployed; Phase 1B is live; Phases 1C–1D have merged, but their scoped Firestore publication/deployment is a separate operation.

## Phase 2 scope

The existing Logical Reasoning subject already contains 18 ordered topics, authored explanations, subtopic briefs, methods, and linked practice questions. This phase preserves those topic IDs, question IDs, and question content while adding the missing V2 whiteboard-sketch illustrations and explanation alignment.

Each board uses the approved `sketch` layout (VR-VL-002), not the rejected `flow`/rounded-node layout. The three panel headings and bottom-strip exam trap are repeated verbatim in the topic's **Reading the board** section. Boards are defined in `scripts/visual-boards/phase2-lr.json`; rendered drafts are in `docs/prep-visuals/drafts/phase2-lr/`; bundled WebPs are in `src/assets/prep-images/` and registered in `src/modules/prep/prepPublicShared.tsx`.

The Functions test `keeps Phase 2 Logical Reasoning boards aligned to all 18 existing topics` checks the topic count and order, board layout, exact panel/trap copy, image references, and registry entries.

## Scoped publication

`npm run prep:publish-aptitude-2-lr` defaults to a dry-run and writes only `apt-logical-reasoning` subject metadata plus its 18 existing topic documents. It does not write or retag question documents. Writes use Firestore `{ merge: true }` so Studio-managed fields absent from the seed remain intact.

```sh
npm run prep:publish-aptitude-2-lr
npm run prep:publish-aptitude-2-lr -- --apply
```

Configure `GOOGLE_APPLICATION_CREDENTIALS` for the intended project, inspect the live field-level dry-run, and only then run with `--apply`. No Firestore publication or deployment is implied by these source changes.
