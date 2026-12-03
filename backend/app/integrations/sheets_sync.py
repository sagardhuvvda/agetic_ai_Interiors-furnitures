"""Google Sheets 11-worksheet synchronisation with upsert-by-ID and retry queue."""

import json
from typing import Any, Protocol
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.tables import SyncQueue
from app.utils.ids import generate_business_id

WORKSHEETS = [
    "Customers",
    "Enquiries",
    "Quotations",
    "Orders",
    "Projects",
    "Invoices",
    "Site Visits",
    "Offers",
    "Owner Approvals",
    "Customer Follow-ups",
    "Activity Logs",
]


class SheetsClientProtocol(Protocol):
    """Protocol for a Google Sheets client (real or mocked in tests)."""

    def upsert_row(self, worksheet: str, record_id: str, row_data: dict[str, Any]) -> None:
        ...


class InMemoryMockSheetsClient:
    """In-memory upsert-by-ID store used for testing and offline simulation."""

    def __init__(self, fail_next: bool = False) -> None:
        self.sheets: dict[str, dict[str, dict[str, Any]]] = {ws: {} for ws in WORKSHEETS}
        self.fail_next = fail_next

    def upsert_row(self, worksheet: str, record_id: str, row_data: dict[str, Any]) -> None:
        if self.fail_next:
            raise ConnectionError("Simulated Google Sheets outage")
        if worksheet not in self.sheets:
            raise ValueError(f"Unknown worksheet: {worksheet}")
        # Upsert by unique record_id prevents duplicate rows on retry
        self.sheets[worksheet][record_id] = dict(row_data)


def sync_record_to_sheets(
    db: Session,
    worksheet: str,
    record_id: str,
    row_data: dict[str, Any],
    sheets_client: SheetsClientProtocol | None = None,
) -> dict[str, Any]:
    """Sync a DB record to Google Sheets; on failure, queue in sync_queue for retry."""
    if worksheet not in WORKSHEETS:
        raise ValueError(f"Invalid worksheet name: {worksheet}")

    if sheets_client is None:
        # No live credentials configured yet — queue safely in DB
        item = SyncQueue(
            id=generate_business_id("SYNC"),
            worksheet=worksheet,
            record_id=record_id,
            payload_json=json.dumps(row_data),
            status="pending",
            attempts=0,
        )
        db.add(item)
        db.commit()
        return {"status": "queued", "queue_id": item.id}

    try:
        sheets_client.upsert_row(worksheet, record_id, row_data)
        return {"status": "synced", "worksheet": worksheet, "record_id": record_id}
    except Exception:
        item = SyncQueue(
            id=generate_business_id("SYNC"),
            worksheet=worksheet,
            record_id=record_id,
            payload_json=json.dumps(row_data),
            status="pending",
            attempts=1,
        )
        db.add(item)
        db.commit()
        return {"status": "queued", "queue_id": item.id}


def flush_sync_queue(db: Session, sheets_client: SheetsClientProtocol) -> dict[str, int]:
    """Retry pending sync_queue items without creating duplicate rows."""
    pending = db.scalars(
        select(SyncQueue).where(SyncQueue.status == "pending")
    ).all()
    synced = 0
    failed = 0
    for item in pending:
        try:
            payload = json.loads(item.payload_json)
            sheets_client.upsert_row(item.worksheet, item.record_id, payload)
            item.status = "synced"
            item.attempts += 1
            synced += 1
        except Exception:
            item.attempts += 1
            failed += 1
    db.commit()
    return {"synced": synced, "failed": failed}
