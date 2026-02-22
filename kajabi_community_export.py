#!/usr/bin/env python3
"""
SheAI – Kajabi Community Data Exporter
======================================
Produces a clean, ML-ready spreadsheet (CSV + Excel) from your Kajabi community.

One row per community member with three core columns:
  • converted      – 1 if the member purchased the target offer, 0 otherwise
  • tenure_days    – days since they were added to your Kajabi site
  • engagement_count – number of times they engaged with community content

Usage
-----
1. Copy .env.example → .env and fill in your credentials.
2. (Optional) Export your community activity CSV from Kajabi admin and pass it
   with --engagement-csv.
3. Run:
       python kajabi_community_export.py

   Or with engagement data:
       python kajabi_community_export.py --engagement-csv community_activity.csv

How to get the engagement CSV from Kajabi
-----------------------------------------
  Dashboard → Community → Members → Export (top-right button)
  The exported file should contain a column with each member's activity count.
  Use --engagement-email-col and --engagement-count-col to specify column names
  if they differ from the defaults ("Email" and "Activity Count").
"""

import os
import sys
import time
import logging
import argparse
from datetime import datetime, timezone
from pathlib import Path

import requests
import pandas as pd
from dotenv import load_dotenv

# ── Logging setup ─────────────────────────────────────────────────────────────

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("sheai")

# ── Constants ─────────────────────────────────────────────────────────────────

API_BASE = "https://api.kajabi.com/v1"
TOKEN_URL = "https://api.kajabi.com/v1/oauth/token"
PAGE_SIZE = 100          # maximum Kajabi allows per page
MAX_RETRIES = 4
RETRY_BACKOFF = [2, 4, 8, 16]   # seconds between retries


# ── Authentication ────────────────────────────────────────────────────────────

class KajabiAuth:
    """Manages Kajabi OAuth 2.0 tokens and transparent refresh."""

    def __init__(self, client_id: str, client_secret: str):
        self._client_id = client_id
        self._client_secret = client_secret
        self._access_token: str | None = None
        self._expires_at: float = 0.0

    def token(self) -> str:
        """Return a valid access token, refreshing if necessary."""
        if self._access_token and time.time() < self._expires_at - 30:
            return self._access_token
        self._fetch_token()
        return self._access_token  # type: ignore[return-value]

    def _fetch_token(self) -> None:
        log.info("Fetching Kajabi access token …")
        resp = requests.post(
            TOKEN_URL,
            json={
                "grant_type": "client_credentials",
                "client_id": self._client_id,
                "client_secret": self._client_secret,
            },
            timeout=30,
        )
        if resp.status_code != 200:
            log.error("Token request failed: %s %s", resp.status_code, resp.text)
            sys.exit(1)
        data = resp.json()
        self._access_token = data["access_token"]
        self._expires_at = time.time() + data.get("expires_in", 3600)
        log.info("Access token obtained (expires in %ds).", data.get("expires_in", 3600))


# ── API Client ────────────────────────────────────────────────────────────────

class KajabiClient:
    """Thin HTTP wrapper around the Kajabi Public API v1."""

    def __init__(self, auth: KajabiAuth):
        self._auth = auth

    # ── internal helpers ──────────────────────────────────────────────────────

    def _headers(self) -> dict:
        return {
            "Authorization": f"Bearer {self._auth.token()}",
            "Accept": "application/json",
            "Content-Type": "application/json",
        }

    def _get(self, path: str, params: dict | None = None) -> dict:
        url = f"{API_BASE}{path}"
        for attempt, backoff in enumerate([0] + RETRY_BACKOFF):
            if backoff:
                log.debug("Retry %d – waiting %ds …", attempt, backoff)
                time.sleep(backoff)
            try:
                resp = requests.get(url, headers=self._headers(), params=params, timeout=30)
            except requests.RequestException as exc:
                log.warning("Network error: %s", exc)
                continue

            if resp.status_code == 429:
                wait = int(resp.headers.get("Retry-After", backoff or 5))
                log.warning("Rate-limited – waiting %ds …", wait)
                time.sleep(wait)
                continue

            if resp.status_code != 200:
                log.error("API error %s for %s: %s", resp.status_code, url, resp.text[:300])
                sys.exit(1)

            return resp.json()

        log.error("Exceeded max retries for %s", url)
        sys.exit(1)

    # ── public methods ────────────────────────────────────────────────────────

    def get_sites(self) -> list[dict]:
        data = self._get("/sites")
        return data.get("data", [])

    def list_contacts(self, site_id: str) -> list[dict]:
        """Fetch every contact for *site_id*, following pagination."""
        contacts: list[dict] = []
        page = 1
        total_pages = None

        while total_pages is None or page <= total_pages:
            log.info("Fetching contacts page %s/%s …",
                     page, total_pages or "?")
            resp = self._get("/contacts", params={
                "filter[site_id]": site_id,
                "page[number]": page,
                "page[size]": PAGE_SIZE,
            })
            contacts.extend(resp.get("data", []))
            meta = resp.get("meta", {})
            total_pages = int(meta.get("total_pages", 1))
            page += 1

        log.info("Fetched %d contacts in total.", len(contacts))
        return contacts

    def get_contact_offers(self, contact_id: str) -> list[str]:
        """Return list of offer IDs granted to a contact."""
        resp = self._get(f"/contacts/{contact_id}/relationships/offers")
        return [item["id"] for item in resp.get("data", [])]

    def list_transactions(self, site_id: str) -> list[dict]:
        """Fetch all transactions (used as a secondary conversion signal)."""
        transactions: list[dict] = []
        page = 1
        total_pages = None

        while total_pages is None or page <= total_pages:
            log.info("Fetching transactions page %s/%s …",
                     page, total_pages or "?")
            resp = self._get("/transactions", params={
                "filter[site_id]": site_id,
                "page[number]": page,
                "page[size]": PAGE_SIZE,
            })
            transactions.extend(resp.get("data", []))
            meta = resp.get("meta", {})
            total_pages = int(meta.get("total_pages", 1))
            page += 1

        return transactions


# ── Data Processor ────────────────────────────────────────────────────────────

class DataProcessor:
    """Builds the final ML-ready DataFrame from Kajabi data + optional CSV."""

    def __init__(
        self,
        client: KajabiClient,
        site_id: str,
        conversion_offer_id: str | None,
    ):
        self._client = client
        self._site_id = site_id
        self._conversion_offer_id = conversion_offer_id

    # ── helpers ───────────────────────────────────────────────────────────────

    @staticmethod
    def _parse_iso(dt_str: str | None) -> datetime | None:
        if not dt_str:
            return None
        try:
            # Python 3.11+ handles Z natively; for 3.9/3.10 replace it.
            return datetime.fromisoformat(dt_str.replace("Z", "+00:00"))
        except ValueError:
            return None

    @staticmethod
    def _tenure_days(joined_at: datetime | None) -> int | None:
        if joined_at is None:
            return None
        now = datetime.now(tz=timezone.utc)
        delta = now - joined_at.astimezone(timezone.utc)
        return max(0, delta.days)

    # ── conversion detection ──────────────────────────────────────────────────

    def _is_converted(self, contact_id: str) -> bool:
        """
        A contact is 'converted' if they hold the target offer (or any offer
        if no target is configured).
        """
        offer_ids = self._client.get_contact_offers(contact_id)
        if not offer_ids:
            return False
        if self._conversion_offer_id:
            return self._conversion_offer_id in offer_ids
        # No target offer specified → any offer grant = converted
        return True

    # ── main build ────────────────────────────────────────────────────────────

    def build(
        self,
        engagement_df: pd.DataFrame | None = None,
        engagement_email_col: str = "Email",
        engagement_count_col: str = "Activity Count",
    ) -> pd.DataFrame:
        """
        Fetch contacts from Kajabi, determine conversion & tenure, merge
        engagement data, and return a tidy DataFrame.
        """
        contacts = self._client.list_contacts(self._site_id)

        # Build engagement lookup: email → count
        engagement_lookup: dict[str, int] = {}
        if engagement_df is not None:
            if engagement_email_col not in engagement_df.columns:
                log.warning(
                    "Column '%s' not found in engagement CSV. "
                    "Available columns: %s",
                    engagement_email_col,
                    list(engagement_df.columns),
                )
            elif engagement_count_col not in engagement_df.columns:
                log.warning(
                    "Column '%s' not found in engagement CSV. "
                    "Available columns: %s",
                    engagement_count_col,
                    list(engagement_df.columns),
                )
            else:
                for _, row in engagement_df.iterrows():
                    email = str(row[engagement_email_col]).strip().lower()
                    try:
                        count = int(float(row[engagement_count_col]))
                    except (ValueError, TypeError):
                        count = 0
                    engagement_lookup[email] = count

        rows: list[dict] = []
        total = len(contacts)
        for idx, contact in enumerate(contacts, start=1):
            attrs = contact.get("attributes", {})
            contact_id = contact["id"]
            email = (attrs.get("email") or "").strip().lower()
            name = attrs.get("name", "")
            joined_at = self._parse_iso(attrs.get("created_at"))

            log.info("[%d/%d] Processing %s …", idx, total, email or contact_id)

            converted = self._is_converted(contact_id)
            tenure = self._tenure_days(joined_at)
            engagement = engagement_lookup.get(email, 0)

            rows.append({
                "member_id":        contact_id,
                "name":             name,
                "email":            email,
                "joined_date":      joined_at.date() if joined_at else None,
                "tenure_days":      tenure,
                "engagement_count": engagement,
                "converted":        int(converted),
            })

        df = pd.DataFrame(rows, columns=[
            "member_id", "name", "email", "joined_date",
            "tenure_days", "engagement_count", "converted",
        ])

        # ── basic data-quality report ─────────────────────────────────────────
        log.info("── Dataset summary ─────────────────────────────")
        log.info("  Total members      : %d", len(df))
        log.info("  Converted          : %d (%.1f%%)",
                 df["converted"].sum(),
                 100 * df["converted"].mean() if len(df) else 0)
        log.info("  Avg tenure (days)  : %.1f",
                 df["tenure_days"].mean() if not df["tenure_days"].isna().all() else 0)
        log.info("  Avg engagement     : %.1f",
                 df["engagement_count"].mean())
        if engagement_df is None:
            log.warning(
                "  engagement_count is 0 for all members because no engagement "
                "CSV was provided. See --engagement-csv in the usage docs."
            )
        log.info("────────────────────────────────────────────────")

        return df


# ── Output helpers ────────────────────────────────────────────────────────────

def save_outputs(df: pd.DataFrame, output_dir: Path) -> None:
    output_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

    csv_path = output_dir / f"sheai_community_{timestamp}.csv"
    xlsx_path = output_dir / f"sheai_community_{timestamp}.xlsx"

    df.to_csv(csv_path, index=False)
    log.info("CSV saved  → %s", csv_path)

    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Community Members")

        # Auto-fit column widths for readability
        ws = writer.sheets["Community Members"]
        for col in ws.columns:
            max_len = max(
                len(str(cell.value)) if cell.value is not None else 0
                for cell in col
            )
            ws.column_dimensions[col[0].column_letter].width = min(max_len + 4, 50)

    log.info("Excel saved → %s", xlsx_path)


# ── CLI ───────────────────────────────────────────────────────────────────────

def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Export SheAI Kajabi community data to a clean ML dataset.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--engagement-csv",
        metavar="FILE",
        help=(
            "Path to community activity CSV exported from Kajabi admin. "
            "Export via: Dashboard → Community → Members → Export."
        ),
    )
    parser.add_argument(
        "--engagement-email-col",
        default="Email",
        metavar="COL",
        help="Column name for member email in the engagement CSV (default: 'Email').",
    )
    parser.add_argument(
        "--engagement-count-col",
        default="Activity Count",
        metavar="COL",
        help="Column name for engagement count in the engagement CSV (default: 'Activity Count').",
    )
    parser.add_argument(
        "--output-dir",
        metavar="DIR",
        help="Directory to save output files (overrides OUTPUT_DIR in .env).",
    )
    parser.add_argument(
        "--list-sites",
        action="store_true",
        help="Print available site IDs and exit (useful for first-time setup).",
    )
    return parser.parse_args()


def load_config() -> dict:
    load_dotenv()
    required = ["KAJABI_CLIENT_ID", "KAJABI_CLIENT_SECRET", "KAJABI_SITE_ID"]
    config = {}
    missing = []
    for key in required:
        val = os.getenv(key, "").strip()
        if not val:
            missing.append(key)
        config[key] = val

    if missing:
        log.error(
            "Missing required environment variables: %s\n"
            "Copy .env.example → .env and fill in your credentials.",
            ", ".join(missing),
        )
        sys.exit(1)

    config["KAJABI_CONVERSION_OFFER_ID"] = os.getenv("KAJABI_CONVERSION_OFFER_ID", "").strip() or None
    config["OUTPUT_DIR"] = os.getenv("OUTPUT_DIR", "./output").strip()
    return config


def main() -> None:
    args = parse_args()
    config = load_config()

    # ── Set up auth + client ──────────────────────────────────────────────────
    auth = KajabiAuth(config["KAJABI_CLIENT_ID"], config["KAJABI_CLIENT_SECRET"])
    client = KajabiClient(auth)

    # ── Optional: list available sites ───────────────────────────────────────
    if args.list_sites:
        sites = client.get_sites()
        if not sites:
            print("No sites found for these credentials.")
        else:
            print(f"{'ID':<15}  Name")
            print("-" * 50)
            for site in sites:
                sid = site["id"]
                sname = site.get("attributes", {}).get("name", "(unnamed)")
                print(f"{sid:<15}  {sname}")
        return

    # ── Load optional engagement CSV ──────────────────────────────────────────
    engagement_df: pd.DataFrame | None = None
    if args.engagement_csv:
        csv_path = Path(args.engagement_csv)
        if not csv_path.exists():
            log.error("Engagement CSV not found: %s", csv_path)
            sys.exit(1)
        engagement_df = pd.read_csv(csv_path)
        log.info(
            "Loaded engagement CSV: %d rows, columns: %s",
            len(engagement_df),
            list(engagement_df.columns),
        )

    # ── Build dataset ─────────────────────────────────────────────────────────
    processor = DataProcessor(
        client=client,
        site_id=config["KAJABI_SITE_ID"],
        conversion_offer_id=config["KAJABI_CONVERSION_OFFER_ID"],
    )
    df = processor.build(
        engagement_df=engagement_df,
        engagement_email_col=args.engagement_email_col,
        engagement_count_col=args.engagement_count_col,
    )

    # ── Save outputs ──────────────────────────────────────────────────────────
    output_dir = Path(args.output_dir or config["OUTPUT_DIR"])
    save_outputs(df, output_dir)

    log.info("Done. Files written to: %s", output_dir.resolve())


if __name__ == "__main__":
    main()
