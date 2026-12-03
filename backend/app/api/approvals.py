"""Owner Approval API with role verification, idempotency, and audit logging."""

from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import require_roles
from app.database.session import get_db
from app.models.tables import ActivityLog, Approval, User
from app.utils.ids import generate_business_id
from app.workflows.supervisor import resume_approval_turn

router = APIRouter(prefix="/api/v1/approvals", tags=["Approvals"])


class ApprovalDecisionRequest(BaseModel):
    decision: Literal["approve", "reject", "request_changes"]
    comment: str | None = None


@router.get("")
def list_approvals(
    _: User = Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List all approval requests for the owner/admin dashboard."""
    rows = db.scalars(select(Approval).order_by(Approval.created_at.desc())).all()
    return [
        {
            "id": r.id,
            "type": r.approval_type,
            "reference_id": r.reference_id,
            "thread_id": r.thread_id,
            "status": r.status,
            "decided_by": r.decided_by,
            "decision_comment": r.decision_comment,
            "created_at": r.created_at.isoformat() if r.created_at else None,
            "decided_at": r.decided_at.isoformat() if r.decided_at else None,
        }
        for r in rows
    ]


@router.get("/{approval_id}")
def get_approval_detail(
    approval_id: str,
    _: User = Depends(require_roles("owner", "admin")),
    db: Session = Depends(get_db),
) -> dict:
    """Fetch a single approval record by ID."""
    row = db.get(Approval, approval_id)
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Approval record not found.",
        )
    return {
        "id": row.id,
        "type": row.approval_type,
        "reference_id": row.reference_id,
        "thread_id": row.thread_id,
        "status": row.status,
        "decided_by": row.decided_by,
        "decision_comment": row.decision_comment,
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "decided_at": row.decided_at.isoformat() if row.decided_at else None,
    }


@router.post("/{approval_id}/decision")
def decide_approval(
    approval_id: str,
    payload: ApprovalDecisionRequest,
    current_user: User = Depends(require_roles("owner")),
    db: Session = Depends(get_db),
) -> dict:
    """Owner-only decision endpoint; idempotent and resumes paused LangGraph thread."""
    row = db.get(Approval, approval_id)
    if not row:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Approval record not found.",
        )

    # Idempotency: double-click safe — never re-execute an already-decided approval.
    if row.status != "pending_approval":
        return {
            "id": row.id,
            "status": row.status,
            "idempotent_replay": True,
            "decided_by": row.decided_by,
        }

    if payload.decision in {"reject", "request_changes"} and not (
        payload.comment and payload.comment.strip()
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A reason or comment is required when rejecting or requesting changes.",
        )

    next_status = (
        "approved"
        if payload.decision == "approve"
        else "rejected"
        if payload.decision == "reject"
        else "changes_requested"
    )
    row.status = next_status
    row.decided_by = current_user.email
    row.decision_comment = payload.comment.strip() if payload.comment else None
    row.decided_at = datetime.now(timezone.utc)

    resumed_action = None
    if row.thread_id:
        resumed_state = resume_approval_turn(
            thread_id=row.thread_id,
            decision=payload.decision,
            actor=current_user.email,
            comment=row.decision_comment,
        )
        resumed_action = resumed_state.next_action

    db.add(
        ActivityLog(
            id=generate_business_id("ACT"),
            category="Approval",
            actor=current_user.email,
            event=f"{row.approval_type} ({row.reference_id}) marked {next_status}.",
        )
    )
    db.commit()

    return {
        "id": row.id,
        "status": row.status,
        "idempotent_replay": False,
        "decided_by": row.decided_by,
        "resumed_next_action": resumed_action,
    }
