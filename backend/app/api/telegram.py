"""Telegram webhook endpoint sharing the same backend workflow."""

from typing import Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.integrations.telegram_bot import handle_telegram_update

router = APIRouter(prefix="/api/v1/telegram", tags=["Telegram"])


@router.post("/webhook")
def telegram_webhook(
    update: dict[str, Any],
    db: Session = Depends(get_db),
) -> dict[str, Any]:
    """Receive Telegram webhook updates and process them through LangGraph."""
    return handle_telegram_update(db, update)
