# Aptitude Quantitative — Phase 1D (Topics 37–41)

Phase 1D completes the current Quant tail by separating the legacy Geometry/Trigonometry and Mensuration bundles into teachable topics. The existing topic IDs for Geometry and Mensuration 2D remain unchanged; new topic IDs are introduced only for the additional subjects below.

| Master order | Topic | Topic ID | Change |
|---:|---|---|---|
| 37 | Geometry | `qa-geometry-trigonometry` | Existing ID retained; content now limited to geometry |
| 38 | Mensuration 2D | `qa-mensuration` | Existing ID retained; content now limited to plane mensuration |
| 39 | Mensuration 3D | `qa-mensuration-3d` | New |
| 40 | Coordinate Geometry | `qa-coordinate-geometry` | New |
| 41 | Trigonometry | `qa-trigonometry` | New |
| 42 | Data Interpretation placeholder | `qa-data-interpretation` | Existing ID retained at order 1 under `apt-data-interpretation` by Phase 4; no longer part of Quant |

Phase 1D initially completed Quant at 42 topics. Phase 4 subsequently migrated Data Interpretation to its own subject, so the current Quant count is 41 (orders 1–41). Existing question IDs and question wording are preserved. Three legacy geometry/mensuration question records are retagged to the split topics without changing their IDs; the new Phase 1D source adds 24 original practice MCQs. Explanations do not claim affiliation with a university, employer, or past paper. Each topic has mark-based descriptive model answers, formula/method references, and subtopic briefs.

## Boards and explanations

Five approved V2 `cards` boards are drafted and rendered under `docs/prep-visuals/drafts/quant-1d/`. Their bundled WebP assets live in `src/assets/prep-images/` and are registered in `src/modules/prep/prepPublicShared.tsx`. Each topic explanation's **Reading the board** section quotes the three card labels and bottom-strip exam trap verbatim. The alignment and registry are checked by `functions/test/prepCatalog.test.ts`.

The boards were produced with `scripts/visual-boards/quant-1d.json` using the existing visual-board renderer. No rounded-node `flow` layout is used.

## Scoped publishing

`npm run prep:publish-aptitude-1d` was the Phase 1D publisher. It defaults to dry-run and originally limited its writes to the Quant subject metadata, the five Phase 1D topic records plus the reordered DI placeholder, 24 new questions, and three existing question retags. Phase 4 now migrates DI out of Quant; do not rerun this historical publisher against the Phase 4 source. It uses Firestore merge writes; fields absent from the source, including Studio-managed fields such as `visualLearning`, are preserved. It does not reseed a subject or touch other catalogues.

Run from the repository root after configuring `GOOGLE_APPLICATION_CREDENTIALS` for the intended project:

```sh
npm run prep:publish-aptitude-1d
npm run prep:publish-aptitude-1d -- --apply
```

Review the live field-level dry-run report before applying. No publication or deployment is implied by this source change.

## QA

- Functions: `npm ci`, `npm run build`, `npm run test:unit`
- Root: `npm ci`, `npm run build`
- Board content and explanation alignment: covered in the Functions unit suite
