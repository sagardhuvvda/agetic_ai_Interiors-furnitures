"""Admin & owner protected routes verifying role-based access control."""

from fastapi import APIRouter, Depends

from app.core.deps import require_roles, verify_idempotency_key
from app.models.tables import User

router = APIRouter(prefix="/api/v1/admin", tags=["Admin"])


@router.get("/ping")
def admin_ping(
    current_user: User = Depends(require_roles("admin", "owner")),
) -> dict[str, str]:
    """Verify that only admin or owner roles can access admin routes."""
    return {
        "status": "ok",
        "role": current_user.role,
        "user_id": current_user.id,
    }


@router.post("/idempotency-check")
def idempotency_check(
    current_user: User = Depends(require_roles("admin", "owner")),
    idem_key: str | None = Depends(verify_idempotency_key),
) -> dict[str, str | None]:
    """Test endpoint demonstrating duplicate Idempotency-Key rejection."""
    return {"status": "accepted", "idempotency_key": idem_key, "actor": current_user.id}
