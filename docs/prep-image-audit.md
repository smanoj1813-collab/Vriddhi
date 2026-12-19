# Prep image audit

Run `npx tsx scripts/audit-prep-images.mjs` from the repository root. Seed explanations only; not a live database or visual quality check. Shared topics count once overall. Aptitude is separate. No reference means assess need, not automatically create an image. One visual by default; review extras.

Programme | Topics | Exact | Recovered | Held for review | Missing | No reference
---|---:|---:|---:|---:|---:|---:
bba | 134 | 0 | 63 | 6 | 0 | 65
bcom | 107 | 0 | 32 | 5 | 0 | 70
bca | 100 | 0 | 0 | 0 | 0 | 100
bsc | 72 | 0 | 0 | 0 | 0 | 72
ba | 70 | 0 | 0 | 0 | 0 | 70
mca | 22 | 0 | 0 | 0 | 0 | 22
mba | 74 | 0 | 27 | 3 | 0 | 44
mcom | 50 | 0 | 0 | 0 | 0 | 50
aptitude | 80 | 0 | 0 | 0 | 0 | 80
Academic unique | 369 | 0 | 63 | 6 | 0 | 300

524 academic bundle entries before deduplication.

64 WebPs. Byte duplicates: none.

## Reuse across distinct topics (check academic fit)
- break-even-analysis.webp: Time Value of Money / Capital Budgeting: NPV, IRR & Payback / Marginal Costing & Decision Making
- financial-statements.webp: Journal, Ledger & Trial Balance / Final Accounts & Adjustments
- org-structure.webp: Organizing: Structure, Departmentation & Authority / Inventory Management
- supply-demand-curve.webp: Production Functions & Cost Analysis / Managerial Pricing Methods

## Held, missing or multiple references
- bba-karnataka-accounting/acc-mod2-journal-ledger-trial-balance: financial-statements.png (review)
- bba-karnataka-economics/eco-mod2-production-functions: supply-demand-curve.png (review)
- bba-karnataka-economics/eco-mod5-managerial-pricing: supply-demand-curve.png (review)
- bba-karnataka-fin-mgmt/fm-mngt-mod1-time-value-of-money: break-even-analysis.png (review)
- bba-karnataka-fin-mgmt/fm-mngt-mod5-capital-budgeting: break-even-analysis.png (review)
- bba-karnataka-operations-mgmt/ops-mod3-inventory-management: org-structure.png (review)

No-reference topics flagged by title for visual review (including aptitude): 39. This is a heuristic, not an academic approval.
