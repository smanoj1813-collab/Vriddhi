# VR-VL-001 | Financial accounting boards
From this directory with Node 22 and Python 3.11+ in a virtual environment:

```
npm ci
python -m pip install -r requirements.txt
python generate.py
```
Edit accounting.json to regenerate docs/prep-visuals/hybrid. Each record uses two Lucide icons, three banner lines and four example lines. Follow the layout-specific examples in accounting.json: cards (definitions and operators), journal or trial (rows and notes), ledger (paired sides and total), timeline (five numeric values and labels). Use unique lowercase hyphenated slugs. Order controls page numbers. Review factual accuracy and fit before publishing. Existing matching outputs are replaced; remove stale exports separately when renaming topics. Install Poppins and Kalam for local slide editing. Text is editable over one fixed artwork layer per slide; PDF pages are static images. Keep the Lucide LICENSE with distributions.

## Review batches

From the repository root use `node --import tsx scripts/audit-prep-images.mjs all` to regenerate programme inventories. Counts overlap between programmes. A brief length check is not an academic sign-off. Review the topic, explanation and subtopics before writing a board. Keep one entry per topic ID; omit topics that need no illustration.

From this directory, run `python generate.py --batch pilot.json`. For another batch use a new JSON filename with the same structure, setting `subject` to a short subject label. Each curated board produces a lossless WebP under `docs/prep-visuals/drafts/<batch>/`. Use a new batch name for a revision. It does not remove obsolete files. No upload, topic assignment or student publication occurs. `--cycle` reproduces the original single accounting-cycle draft.
