"""Unit and API tests for Phase 2: health, auth, role checks, IDs, and idempotency."""

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.security import create_access_token, hash_password
from app.database.session import Base, get_db
from app.main import app
from app.models.tables import User
from app.utils.ids import generate_business_id

TEST_DB_URL = "sqlite:///./data/test_phase2.db"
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


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["database"] == "ok"


def test_unique_business_ids():
    id1 = generate_business_id("CUST")
    id2 = generate_business_id("CUST")
    assert id1.startswith("CUST-")
    assert id1 != id2


def test_register_login_and_role_blocking():
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "email": "customer1@example.com",
            "password": "password123",
            "name": "Customer One",
            "marketing_consent": False,
        },
        headers={"Idempotency-Key": "reg-key-001"},
    )
    assert reg.status_code == 201
    token = reg.json()["access_token"]
    assert reg.json()["role"] == "customer"

    # Customer must be blocked from admin routes
    admin_res = client.get(
        "/api/v1/admin/ping",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert admin_res.status_code == 403

    # Login works
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": "customer1@example.com", "password": "password123"},
    )
    assert login_res.status_code == 200


def test_owner_role_and_duplicate_idempotency_key():
    with TestingSessionLocal() as db:
        owner_id = generate_business_id("USR")
        db.add(
            User(
                id=owner_id,
                email="owner@interiors.local",
                password_hash=hash_password("owner123"),
                role="owner",
            )
        )
        db.commit()

    owner_token = create_access_token(subject=owner_id, role="owner")
    headers = {
        "Authorization": f"Bearer {owner_token}",
        "Idempotency-Key": "idem-unique-100",
    }

    ok_res = client.get("/api/v1/admin/ping", headers=headers)
    assert ok_res.status_code == 200
    assert ok_res.json()["role"] == "owner"

    first = client.post("/api/v1/admin/idempotency-check", headers=headers)
    assert first.status_code == 200

    duplicate = client.post("/api/v1/admin/idempotency-check", headers=headers)
    assert duplicate.status_code == 409
