"""Tests for Phase 5: LangGraph interrupt, persistent checkpoints across restart, and Approval API."""

from pathlib import Path
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.security import create_access_token, hash_password
from app.database.session import Base, get_db
from app.main import app
from app.models.tables import Approval, User
from app.schemas.workflow_state import AgentWorkflowState
from app.workflows.supervisor import (
    build_supervisor_graph,
    resume_approval_turn,
    run_supervisor_turn,
)

TEST_DB_URL = "sqlite:///./data/test_phase5.db"
CHECKPOINT_DB = "./data/test_phase5_checkpoints.db"
test_engine = create_engine(
    TEST_DB_URL, connect_args={"check_same_thread": False}, future=True
)
TestingSessionLocal = sessionmaker(
    autocommit=False, autoflush=False, bind=test_engine
)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


def setup_module(_module):
    for p in (Path(CHECKPOINT_DB),):
        if p.exists():
            p.unlink()
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    app.dependency_overrides[get_db] = override_get_db


def teardown_module(_module):
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


client = TestClient(app)


def test_workflow_pauses_before_irreversible_action_and_survives_restart():
    thread_id = "thread-restart-001"

    # First graph instance (simulates server before restart)
    graph_before_restart = build_supervisor_graph(CHECKPOINT_DB)
    paused = run_supervisor_turn(
        AgentWorkflowState(
            customer_id="CUST-P5",
            conversation_id=thread_id,
            customer_message="Please prepare a quotation for my bedroom.",
        ),
        thread_id=thread_id,
        graph=graph_before_restart,
    )

    # Must pause at owner approval gate and NOT run execute_approved_action
    assert paused.approval_status == "pending_approval"
    assert paused.next_action == "await_owner_approval"

    # Second graph instance pointing at same SQLite checkpoint DB (simulates server restart)
    graph_after_restart = build_supervisor_graph(CHECKPOINT_DB)
    resumed = resume_approval_turn(
        thread_id=thread_id,
        decision="approve",
        actor="owner@interiors.local",
        graph=graph_after_restart,
    )
    assert resumed.approval_status == "approved"
    assert resumed.approved_by == "owner@interiors.local"
    assert resumed.next_action == "completed_after_approval"


def test_approval_api_requires_owner_reason_and_is_idempotent():
    with TestingSessionLocal() as db:
        db.add(
            User(
                id="USR-OWNER-5",
                email="owner5@interiors.local",
                password_hash=hash_password("owner123"),
                role="owner",
            )
        )
        db.add(
            User(
                id="USR-CUST-5",
                email="cust5@example.com",
                password_hash=hash_password("cust123"),
                role="customer",
            )
        )
        db.add(
            Approval(
                id="APR-TEST-5",
                approval_type="Quotation",
                reference_id="QT-TEST-5",
                status="pending_approval",
            )
        )
        db.commit()

    cust_token = create_access_token("USR-CUST-5", "customer")
    owner_token = create_access_token("USR-OWNER-5", "owner")

    # Customer cannot decide approvals
    forbidden = client.post(
        "/api/v1/approvals/APR-TEST-5/decision",
        json={"decision": "approve"},
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert forbidden.status_code == 403

    # Reject without reason must fail with 400
    no_reason = client.post(
        "/api/v1/approvals/APR-TEST-5/decision",
        json={"decision": "reject"},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert no_reason.status_code == 400

    # Owner approves
    ok = client.post(
        "/api/v1/approvals/APR-TEST-5/decision",
        json={"decision": "approve", "comment": "Looks good"},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert ok.status_code == 200
    assert ok.json()["status"] == "approved"
    assert ok.json()["idempotent_replay"] is False

    # Double-click replay is idempotent
    replay = client.post(
        "/api/v1/approvals/APR-TEST-5/decision",
        json={"decision": "approve"},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert replay.status_code == 200
    assert replay.json()["idempotent_replay"] is True
