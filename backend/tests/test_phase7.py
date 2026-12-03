"""Unit tests for Phase 7: Telegram bot shared workflow and owner ID verification."""

from unittest.mock import MagicMock
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

from app.core.config import get_settings
from app.database.session import Base
from app.integrations.telegram_bot import handle_telegram_update
from app.models.tables import Approval

TEST_DB_URL = "sqlite:///./data/test_phase7.db"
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


def test_telegram_uses_shared_workflow_and_blocks_non_owner_buttons(monkeypatch):
    monkeypatch.setenv("TELEGRAM_OWNER_ID", "5837397106")
    get_settings.cache_clear()

    mock_http = MagicMock()

    with TestingSessionLocal() as db:
        # 1. Customer sends quotation request via Telegram
        res = handle_telegram_update(
            db,
            {
                "update_id": 1,
                "message": {
                    "chat": {"id": 999888},
                    "from": {"id": 999888, "first_name": "Riya"},
                    "text": "Please prepare a quotation for my bedroom.",
                },
            },
            http_client=mock_http,
        )
        assert res["status"] == "replied"
        assert res["result"]["requiresOwnerApproval"] is True

        apr = db.scalar(
            select(Approval).where(Approval.thread_id == "TG-CONV-999888")
        )
        assert apr is not None

        # 2. Non-owner tries to press Approve button -> blocked
        blocked = handle_telegram_update(
            db,
            {
                "update_id": 2,
                "callback_query": {
                    "from": {"id": 111222},
                    "data": f"approve:{apr.id}",
                },
            },
            http_client=mock_http,
        )
        assert blocked["status"] == "unauthorized"

        # 3. Verified owner presses Approve button -> succeeds
        approved = handle_telegram_update(
            db,
            {
                "update_id": 3,
                "callback_query": {
                    "from": {"id": 5837397106},
                    "data": f"approve:{apr.id}",
                },
            },
            http_client=mock_http,
        )
        assert approved["status"] == "approved"

    get_settings.cache_clear()


def test_telegram_multi_turn_furniture_flow():
    import uuid

    chat_id = int(str(uuid.uuid4().int)[:8])
    mock_http = MagicMock()
    with TestingSessionLocal() as db:
        r1 = handle_telegram_update(
            db,
            {
                "update_id": 10,
                "message": {
                    "chat": {"id": chat_id},
                    "from": {"id": chat_id, "first_name": "Test"},
                    "text": "i want to order the furniture for my home",
                },
            },
            http_client=mock_http,
        )
        assert "which furniture item" in r1["result"]["content"].lower()

        r2 = handle_telegram_update(
            db,
            {
                "update_id": 11,
                "message": {
                    "chat": {"id": chat_id},
                    "from": {"id": chat_id, "first_name": "Test"},
                    "text": "sofa",
                },
            },
            http_client=mock_http,
        )
        assert "dimensions" in r2["result"]["content"].lower()

        r3 = handle_telegram_update(
            db,
            {
                "update_id": 12,
                "message": {
                    "chat": {"id": chat_id},
                    "from": {"id": chat_id, "first_name": "Test"},
                    "text": "not sure",
                },
            },
            http_client=mock_http,
        )
        assert "material" in r3["result"]["content"].lower()
