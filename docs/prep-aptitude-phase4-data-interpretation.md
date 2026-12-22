# Phase 4 — Standalone Data Interpretation

Phase 4 completes the Quant-to-DI separation that Phase 1D deliberately deferred. The existing topic ID `qa-data-interpretation` and its three featured question IDs remain unchanged. The topic and questions move from `apt-quantitative-aptitude` to the new shared subject `apt-data-interpretation`; question wording and explanations are unchanged. Quantitative Aptitude now contains 41 topics (orders 1–41); Data Interpretation contains the same topic at order 1 in its own one-topic subject.

## Illustration, source, and integrity

- The DI board is defined in `scripts/visual-boards/phase4-di.json`, rendered under `docs/prep-visuals/drafts/phase4-di/`, bundled as `src/assets/prep-images/qa-data-interpretation.webp`, and registered in `src/modules/prep/prepPublicShared.tsx`.
- `functions/src/data/aptitudeDataInterpretationSeedData.ts` clones the established topic/questions, adds the board reference and exact panel/trap reading copy, and changes only subject/module placement.
- The aptitude aggregate removes the DI topic/questions from Quant and registers them under the DI subject exactly once.
- Catalog tests assert 41 contiguous Quant orders, DI order 1, stable topic/question IDs, exact board copy, and a bundled registry entry.

## Scoped publisher

`npm run prep:publish-aptitude-4-di` defaults to a dry run. It merges Quant and DI subject metadata, the DI topic, its three seeded questions, and any additional live questions linked to that topic. It then deletes only the old Quant topic document, in the same Firestore batch, after copying live-only fields from that legacy topic into the new DI topic. Question IDs and question content are retained; only the subject tag is reassigned. Review the report before applying:

```powershell
npm run prep:publish-aptitude-4-di
npm run prep:publish-aptitude-4-di -- --apply
```

The standalone-subject migration has already been applied. To publish only the board illustration and its reading guide without replaying the migration or touching question documents, use the scoped illustration-only mode. It inserts the board into the live explanation while retaining existing prose, and refuses to overwrite a conflicting live board section:

```powershell
npm run prep:publish-aptitude-4-di -- --images-only
npm run prep:publish-aptitude-4-di -- --images-only --apply
```

The regular Phase 4 `--apply` remains the migration path; do not rerun it for the illustration update. Deploy the app/catalogue changes separately so the bundled WebP is available to the renderer.
