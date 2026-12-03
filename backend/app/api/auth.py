"""Authentication routes: register, login, and current user profile."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, verify_idempotency_key
from app.core.security import create_access_token, hash_password, verify_password
from app.database.session import get_db
from app.models.tables import Customer, User
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse
from app.utils.ids import generate_business_id

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db),
    _: str | None = Depends(verify_idempotency_key),
) -> TokenResponse:
    """Register a new customer account with bcrypt password hashing."""
    existing = db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user_id = generate_business_id("USR")
    customer_id = generate_business_id("CUST")

    user = User(
        id=user_id,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role="customer",
    )
    customer = Customer(
        id=customer_id,
        user_id=user_id,
        name=payload.name.strip(),
        email=payload.email.lower(),
        marketing_consent=payload.marketing_consent,
    )
    db.add(user)
    db.add(customer)
    db.commit()

    token = create_access_token(subject=user.id, role=user.role)
    return TokenResponse(access_token=token, role=user.role, user_id=user.id)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    """Authenticate an existing user and return a signed JWT."""
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(subject=user.id, role=user.role)
    return TokenResponse(access_token=token, role=user.role, user_id=user.id)


@router.get("/me")
def me(current_user: User = Depends(get_current_user)) -> dict[str, str]:
    """Return basic identity and role for the authenticated user."""
    return {
        "user_id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
    }
