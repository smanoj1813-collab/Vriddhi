# VR-VL-001 | Financial accounting boards
From this directory with Node 22 and Python 3.11+ in a virtual environment:

```
npm ci
python -m pip install -r requirements.txt
python generate.py
```
Edit accounting.json to regenerate docs/prep-visuals/hybrid. Each record uses two Lucide icons, three banner lines and four example lines. Follow the layout-specific examples in accounting.json: cards (definitions and operators), journal or trial (rows and notes), ledger (paired sides and total), timeline (five numeric values and labels). Use unique lowercase hyphenated slugs. Order controls page numbers. Review factual accuracy and fit before publishing. Existing matching outputs are replaced; remove stale exports separately when renaming topics. Install Poppins and Kalam for local slide editing. Text is editable over one fixed artwork layer per slide; PDF pages are static images. Keep the Lucide LICENSE with distributions.
