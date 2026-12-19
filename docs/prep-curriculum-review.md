# Prep: University of Mysore review and publication

The public semester groups are study sequences. They are not a university syllabus.
A programme tag enables discovery, not equivalence of a UG and PG paper.

## Evidence register

- BBA: `functions/src/academic/research/karnataka-scheme-drafts.json`, Mysore S1 is a partial college mirror covering SEP 2024, 2024–25 semesters I–II. S2 was unavailable in the prior research. Neither record establishes a complete course crosswalk. Do not extrapolate assessment weights or a programme duration.
- B.Com, BCA, BA, B.Sc, MBA, M.Com, MCA: no official course-level mapping admitted to Prep in this release. Request separate regulations, subject matrices and exam schemes for each applicable admission cohort. For BA and B.Sc also request combination and elective lists.

## Reviewing a source

1. Obtain the official university notification and amendments. Check the programme, admission year, scheme (SEP, NEP or CBCS as applicable), and duration. Do not infer them from a file name.
2. Cross-check each course code, semester, combination and assessment pattern against the document. Record a page or table locator. Compare the learning outcomes to the actual Prep subject, not just its title. Leave partial matches out.
3. After academic review, add a `CurriculumReview` to `reviewedCurricula` in `functions/src/prepCurriculum.ts`. Use a separate record for each programme/scheme/cohort. The URL and consistency checks are structural; they do not read the PDF or replace human review.
4. Run `node --import tsx --test functions/test/prepCatalog.test.ts` and `node --import tsx scripts/audit-prep.mjs`. Inspect the Studio review panel with the relevant subjects loaded. The register is read-only and does not publish a cohort-specific student view or change generic semester assignments.

## Release checks

Deploy API before hosting. Programme projections need no migration. To publish the new workshops, back up curated matching IDs before refreshing the eight academic bundles: this also refreshes their existing content and shared supplements. No PYQ, company or aptitude refresh is required. Review the worked cases and answers before production publication. Confirm that the five placement packs remain separate, MCA and MBA workshops appear under Supplementary Learning, and shared links retain the selected programme. Rolling back hosting alone does not undo Firestore writes.
