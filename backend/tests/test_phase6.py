"""End-to-end API tests for Phase 6: website chat -> quotation draft -> owner approval."""

from fastapi.testclient import TestClient
from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

from app.core.security import create_access_token, hash_password
from app.database.session import Base, get_db
from app.main import app
from app.models.tables import Approval, Customer, User

TEST_DB_URL = "sqlite:///./data/test_phase6.db"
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
    Base.metadata.drop_all(bind=test_engine)
    Base.metadata.create_all(bind=test_engine)
    app.dependency_overrides[get_db] = override_get_db


def teardown_module(_module):
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


client = TestClient(app)


def test_website_chat_to_owner_approval_flow():
    with TestingSessionLocal() as db:
        db.add(
            User(
                id="USR-CUST-6",
                email="cust6@example.com",
                password_hash=hash_password("cust123"),
                role="customer",
            )
        )
        db.add(Customer(id="CUST-6", user_id="USR-CUST-6", name="Customer Six"))
        db.add(
            User(
                id="USR-OWN-6",
                email="owner6@interiors.local",
                password_hash=hash_password("owner123"),
                role="owner",
            )
        )
        db.commit()

    cust_token = create_access_token("USR-CUST-6", "customer")
    owner_token = create_access_token("USR-OWN-6", "owner")

    # 1. Customer sends quotation request via website chat endpoint
    chat_res = client.post(
        "/api/v1/chat/send",
        json={
            "conversationId": "CONV-P6-1",
            "message": "Please prepare a quotation for my living room sofa.",
        },
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert chat_res.status_code == 200
    body = chat_res.json()
    assert body["requiresOwnerApproval"] is True
    assert body["statusBadge"]["status"] == "pending_approval"

    # 2. Owner sees pending approval in dashboard API and approves it
    approvals_res = client.get(
        "/api/v1/approvals",
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert approvals_res.status_code == 200
    pending = [a for a in approvals_res.json() if a["status"] == "pending_approval"]
    assert len(pending) >= 1

    apr_id = pending[0]["id"]
    dec_res = client.post(
        f"/api/v1/approvals/{apr_id}/decision",
        json={"decision": "approve", "comment": "Approved in Phase 6 test"},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert dec_res.status_code == 200
    assert dec_res.json()["status"] == "approved"

    # 3. Customer sees updated quotation status
    quotes_res = client.get(
        "/api/v1/quotations",
        headers={"Authorization": f"Bearer {cust_token}"},
    )
    assert quotes_res.status_code == 200
    assert len(quotes_res.json()) >= 1
