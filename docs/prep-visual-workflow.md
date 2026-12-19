# Prep visuals: release and review

Deploy the API before Hosting. Old API versions do not validate visual approvals or handle the Studio-only reads. No seed action, storage rule change or new provider is required. Do not use these public assets for paid courses. Storage operations can be billed.

1. In Studio choose a subject. The coverage chips count saved topics in that subject only. Inline means the reference resolves, not that its content is academically correct. Review includes held or missing legacy diagrams and pending managed visuals.
2. In Explanation, choose a bundled asset first. Shared uploads load on demand in batches of 12. Search covers loaded items. Only upload public materials; the upload happens before Save and persists even if you cancel the topic edit. Optimisation caps the longest side at 1920 px and warns above 150 KiB. Identical optimised bytes reuse a deterministic Storage path, not a perceptual match or legacy-file migration.
3. Enter descriptive alternative text, check alignment with the lesson and approve. Add a second distinct image only if a different concept cannot fit; give the reason. Save the topic. Pending or not-required managed settings suppress inline diagrams; Restore original Markdown returns control to the previous inline references. Removing a reference never deletes a shared file.
4. Check the published topic signed out. Verify fullscreen, keyboard dismissal, mobile scrolling, and readable text when images fail. Confirm a review-only image is absent from the public response and survives a Studio refresh. Verify a repeated upload links to the same Storage object. Review live behaviour before bulk rollout.

Run `node --import tsx scripts/audit-prep-images.mjs` for the seed inventory, not live coverage. No actual customer data or Storage network access is required for the audit.
