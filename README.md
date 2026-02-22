# SheAI – Kajabi Community Data Exporter

Pulls data from your Kajabi community via the official API and produces a
clean, ML-ready spreadsheet with one row per member.

## Output columns

| Column | Type | Description |
|---|---|---|
| `member_id` | string | Kajabi internal contact ID |
| `name` | string | Member's full name |
| `email` | string | Member's email address |
| `joined_date` | date | Date they were added to your Kajabi site |
| `tenure_days` | int | Days between `joined_date` and today |
| `engagement_count` | int | Number of community content interactions |
| `converted` | 0 / 1 | Whether they purchased the target offer |

---

## Prerequisites

- Python 3.9 or later
- Kajabi **Pro Plan** or the **$25/mo Public API add-on**
  (Settings → API & Integrations → Public API)

---

## Setup

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure credentials

```bash
cp .env.example .env
```

Edit `.env` and fill in:

| Variable | Where to find it |
|---|---|
| `KAJABI_CLIENT_ID` | Kajabi Dashboard → Settings → API & Integrations → Public API |
| `KAJABI_CLIENT_SECRET` | Same page |
| `KAJABI_SITE_ID` | Run `python kajabi_community_export.py --list-sites` after setting credentials |
| `KAJABI_CONVERSION_OFFER_ID` | The Offer ID that represents a paying customer (optional; leave blank to treat any offer as conversion) |

### 3. (Recommended) Get your engagement data

The Kajabi Public API does **not** expose per-member community engagement counts.
You need to export this manually from your Kajabi dashboard:

```
Dashboard → Community → Members → Export (button, top-right)
```

This gives you a CSV file with member activity counts.

---

## Usage

### Basic (no engagement data)

```bash
python kajabi_community_export.py
```

`engagement_count` will be 0 for all members. The script will warn you.

### With engagement CSV

```bash
python kajabi_community_export.py --engagement-csv community_activity.csv
```

If your CSV uses different column names:

```bash
python kajabi_community_export.py \
  --engagement-csv community_activity.csv \
  --engagement-email-col "Member Email" \
  --engagement-count-col "Total Actions"
```

### Find your site ID (first-time setup)

```bash
python kajabi_community_export.py --list-sites
```

### Custom output directory

```bash
python kajabi_community_export.py --output-dir ./data/kajabi
```

---

## Output files

Both files are written to `./output/` (configurable via `OUTPUT_DIR` in `.env`):

- `sheai_community_YYYYMMDD_HHMMSS.csv` – plain CSV for ML pipelines
- `sheai_community_YYYYMMDD_HHMMSS.xlsx` – formatted Excel workbook

---

## How conversion is detected

The script calls `GET /v1/contacts/{id}/relationships/offers` for every member.

- If `KAJABI_CONVERSION_OFFER_ID` is set → member is **converted** only if they hold that specific offer.
- If `KAJABI_CONVERSION_OFFER_ID` is blank → member is **converted** if they hold *any* active offer.

Set it to the Offer ID of your paid programme / flagship product.

---

## Troubleshooting

| Error | Fix |
|---|---|
| `Missing required environment variables` | Check your `.env` file is present and filled in |
| `Token request failed: 401` | Double-check `KAJABI_CLIENT_ID` and `KAJABI_CLIENT_SECRET` |
| `API error 403` | Your plan may not include the Public API – contact Kajabi support |
| `engagement_count` is always 0 | Export the engagement CSV from the Kajabi admin panel and pass it with `--engagement-csv` |
| Column not found in engagement CSV | Run the script once to see the available column names, then use `--engagement-email-col` and `--engagement-count-col` |
