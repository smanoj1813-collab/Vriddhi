# Phase 4 — Standalone Data Interpretation

Phase 4 completes the Quant-to-DI separation that Phase 1D deliberately deferred. The existing topic ID `qa-data-interpretation` and its three featured question IDs remain unchanged. The topic and questions move from `apt-quantitative-aptitude` to the new shared subject `apt-data-interpretation`; question wording and explanations are unchanged. Quantitative Aptitude now contains 41 topics (orders 1–41); Data Interpretation contains the same topic at order 1 in its own one-topic subject.

## Source and integrity

- Source: `functions/src/data/aptitudeDataInterpretationSeedData.ts` (clones the established topic/questions and changes only their subject/module placement).
- The aptitude aggregate removes the DI topic/questions from Quant and registers them under the DI subject exactly once.
- Catalog tests assert 41 contiguous Quant orders, DI order 1, stable topic/question IDs, and matching subject tags.

## Scoped publisher

`npm run prep:publish-aptitude-4-di` defaults to a dry run. It merges Quant and DI subject metadata, the DI topic, its three seeded questions, and any additional live questions linked to that topic. It then deletes only the old Quant topic document, in the same Firestore batch, after copying live-only fields from that legacy topic into the new DI topic. Question IDs and question content are retained; only the subject tag is reassigned. Review the report before applying:

```powershell
npm run prep:publish-aptitude-4-di
npm run prep:publish-aptitude-4-di -- --apply
```

No Firestore publication or deployment is implied by this source change. After applying, deploy the app/catalogue changes separately.
