"""Tests for Phases 8 & 9: Google Sheets retry queue (no duplicates), Gmail opt-in, and PDF invoices."""

from unittest.mock import MagicMock
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database.session import Base
from app.integrations.gmail_sender import (
    send_approved_invoice_email,
    send_promotional_email_to_opted_in,
)
from app.integrations.pdf_invoice import InvoiceTemplateConfig, generate_invoice_pdf_bytes
from app.integrations.sheets_sync import (
    InMemoryMockSheetsClient,
    flush_sync_queue,
    sync_record_to_sheets,
)
from app.models.tables import Customer, Invoice

TEST_DB_URL = "sqlite:///./data/test_phase8_9.db"
test_engine = create_engine(
    TEST_DB_URL, connect_args={"check_same_thread": False}, future=True
)
TestingSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=test_engine
)


def setup_module(_module):
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)


def teardown_module(_module):
    Base.metadata.drop_all(bind=test_engine)


def test_sheets_outage_queues_then_syncs_without_duplicates():
    mock_sheets = InMemoryMockSheetsClient(fail_next=True)

    with TestingSessionLocal() as db:
        # 1. Outage -> queued in sync_queue
        res = sync_record_to_sheets(
            db,
            worksheet="Customers",
            record_id="CUST-S1",
            row_data={"id": "CUST-S1", "name": "Aarav"},
            sheets_client=mock_sheets,
        )
        assert res["status"] == "queued"

        # 2. Sheets recovers -> flush queue twice -> only 1 row exists (upsert by ID)
        mock_sheets.fail_next = False
        flushed = flush_sync_queue(db, mock_sheets)
        assert flushed["synced"] == 1
        assert len(mock_sheets.sheets["Customers"]) == 1

        # Re-sync same ID -> still 1 row
        sync_record_to_sheets(
            db,
            worksheet="Customers",
            record_id="CUST-S1",
            row_data={"id": "CUST-S1", "name": "Aarav Updated"},
            sheets_client=mock_sheets,
        )
        assert len(mock_sheets.sheets["Customers"]) == 1
        assert mock_sheets.sheets["Customers"]["CUST-S1"]["name"] == "Aarav Updated"


def test_unapproved_invoice_blocked_and_non_consenting_excluded_from_marketing():
    transport = MagicMock()
    with TestingSessionLocal() as db:
        cust_opt_in = Customer(
            id="CUST-M1", name="Opt In", email="in@example.com", marketing_consent=True
        )
        cust_opt_out = Customer(
            id="CUST-M2", name="Opt Out", email="out@example.com", marketing_consent=False
        )
        unapproved_inv = Invoice(
            id="INV-U1",
            invoice_number="INV-TEST-001",
            customer_id="CUST-M1",
            amount_label="[PLACEHOLDER]",
            status="draft",
        )
        approved_inv = Invoice(
            id="INV-A1",
            invoice_number="INV-TEST-002",
            customer_id="CUST-M1",
            amount_label="[PLACEHOLDER]",
            status="approved",
        )

        # Unapproved invoice must be blocked
        with pytest.raises(PermissionError):
            send_approved_invoice_email(db, unapproved_inv, cust_opt_in, transport)

        # Approved invoice generates PDF and logs email
        log = send_approved_invoice_email(
            db,
            approved_inv,
            cust_opt_in,
            transport,
            template_config=InvoiceTemplateConfig(gst_tax_details="GSTIN-CONFIGURED-TEST"),
        )
        assert log.status == "sent"
        assert log.sent_at is not None

        # Non-consenting customer excluded from promotional email
        sent = send_promotional_email_to_opted_in(
            db,
            [cust_opt_in, cust_opt_out],
            offer_title="Approved Offer",
            offer_body="Details",
            is_owner_approved=True,
            transport=transport,
        )
        assert len(sent) == 1
        assert sent[0]["email"] == "in@example.com"


def test_pdf_contains_only_configured_verified_data():
    pdf_bytes = generate_invoice_pdf_bytes(
        invoice_number="INV-2026-009",
        customer_name="Priya Nair",
        project_title="Master Wardrobe",
        amount_label="[PLACEHOLDER]",
        config=InvoiceTemplateConfig(gst_tax_details="GST-OWNER-SET"),
    )
    assert pdf_bytes.startswith(b"%PDF-1.4")
    assert b"INV-2026-009" in pdf_bytes
    assert b"GST-OWNER-SET" in pdf_bytes
