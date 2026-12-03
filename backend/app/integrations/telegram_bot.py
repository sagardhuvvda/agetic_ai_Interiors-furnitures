"""Telegram bot integration sharing the exact same LangGraph backend workflow as the website.

Run locally with polling:
    cd backend
    .\\.venv\\Scripts\\python.exe -m app.integrations.telegram_bot
"""

from datetime import datetime, timezone
import time
from typing import Any

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.chat import process_chat_message
from app.core.config import get_settings
from app.database.session import Base, SessionLocal, engine
from app.models.tables import ActivityLog, Approval, Customer
from app.utils.ids import generate_business_id
from app.workflows.supervisor import resume_approval_turn


def is_verified_owner(telegram_user_id: int | str) -> bool:
    """Verify that the Telegram user ID matches TELEGRAM_OWNER_ID."""
    owner_id = get_settings().telegram_owner_id.strip()
    return bool(owner_id) and str(telegram_user_id) == owner_id


def send_telegram_message(
    chat_id: int | str,
    text: str,
    reply_markup: dict[str, Any] | None = None,
    http_client: Any = None,
) -> None:
    """Send a message via Telegram Bot API."""
    token = get_settings().telegram_bot_token.strip()
    if not token or token.startswith("PLACEHOLDER"):
        return
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload: dict[str, Any] = {"chat_id": chat_id, "text": text}
    if reply_markup:
        payload["reply_markup"] = reply_markup
    if http_client is not None:
        http_client.post(url, json=payload, timeout=10.0)
    else:
        httpx.post(url, json=payload, timeout=10.0)


def handle_telegram_update(
    db: Session,
    update: dict[str, Any],
    http_client: Any = None,
) -> dict[str, Any]:
    """Process one Telegram update (message or inline approval callback)."""
    if "callback_query" in update:
        cb = update["callback_query"]
        from_id = cb.get("from", {}).get("id")
        data = str(cb.get("data", ""))
        if not is_verified_owner(from_id):
            return {"status": "unauthorized", "reason": "Owner verification failed."}

        if ":" not in data:
            return {"status": "ignored"}

        action, apr_id = data.split(":", 1)
        row = db.get(Approval, apr_id)
        if not row:
            return {"status": "not_found"}

        if row.status != "pending_approval":
            return {"status": row.status, "idempotent_replay": True}

        row.status = "approved" if action == "approve" else "rejected"
        row.decided_by = f"telegram:{from_id}"
        row.decided_at = datetime.now(timezone.utc)
        if row.thread_id:
            resume_approval_turn(
                thread_id=row.thread_id,
                decision="approve" if action == "approve" else "reject",
                actor=f"telegram:{from_id}",
                comment="Decided via Telegram inline button",
            )
        db.add(
            ActivityLog(
                id=generate_business_id("ACT"),
                category="Telegram Approval",
                actor=f"telegram:{from_id}",
                event=f"{row.approval_type} ({row.reference_id}) marked {row.status} via Telegram.",
            )
        )
        db.commit()
        send_telegram_message(
            from_id,
            f"Updated {row.reference_id} -> {row.status}.",
            http_client=http_client,
        )
        return {"status": row.status, "approval_id": row.id}

    msg = update.get("message") or {}
    text = str(msg.get("text") or "").strip()
    chat_id = msg.get("chat", {}).get("id")
    sender_name = msg.get("from", {}).get("first_name") or "Telegram Customer"

    if not text or not chat_id:
        return {"status": "ignored"}

    if text == "/start":
        reply = (
            "Welcome to Interiors and Furniture! I'm your AI design assistant. "
            "How can I help you plan your space or furniture today?"
        )
        send_telegram_message(chat_id, reply, http_client=http_client)
        return {"status": "welcomed", "reply": reply}

    customer_id = f"TG-{chat_id}"
    conversation_id = f"TG-CONV-{chat_id}"
    if not db.get(Customer, customer_id):
        db.add(Customer(id=customer_id, name=sender_name, telegram_id=str(chat_id)))
        db.commit()

    result = process_chat_message(
        db=db,
        customer_id=customer_id,
        conversation_id=conversation_id,
        message_text=text,
        channel="telegram",
    )
    send_telegram_message(chat_id, result["content"], http_client=http_client)

    # Notify owner with inline Approve / Reject buttons when approval is required
    owner_id = get_settings().telegram_owner_id.strip()
    if result.get("requiresOwnerApproval") and owner_id:
        latest_apr = db.scalars(
            select(Approval)
            .where(Approval.thread_id == conversation_id, Approval.status == "pending_approval")
            .order_by(Approval.created_at.desc())
        ).first()
        if latest_apr:
            send_telegram_message(
                owner_id,
                f"Approval needed ({latest_apr.approval_type}) from {sender_name}:\n{text}",
                reply_markup={
                    "inline_keyboard": [
                        [
                            {"text": "Approve", "callback_data": f"approve:{latest_apr.id}"},
                            {"text": "Reject", "callback_data": f"reject:{latest_apr.id}"},
                        ]
                    ]
                },
                http_client=http_client,
            )

    return {"status": "replied", "result": result}


def run_polling() -> None:
    """Run long-polling loop for the Telegram bot."""
    Base.metadata.create_all(bind=engine)
    token = get_settings().telegram_bot_token.strip()
    if not token or token.startswith("PLACEHOLDER"):
        print("TELEGRAM_BOT_TOKEN is not configured in backend/.env")
        return

    print("Telegram bot polling started. Press Ctrl+C to stop.")
    offset = 0
    while True:
        try:
            resp = httpx.get(
                f"https://api.telegram.org/bot{token}/getUpdates",
                params={"offset": offset, "timeout": 20},
                timeout=30.0,
            )
            data = resp.json()
            for update in data.get("result", []):
                offset = update["update_id"] + 1
                with SessionLocal() as db:
                    handle_telegram_update(db, update)
        except KeyboardInterrupt:
            print("Telegram bot stopped.")
            break
        except Exception as exc:
            print(f"Polling error: {exc}")
            time.sleep(3)


if __name__ == "__main__":
    run_polling()
