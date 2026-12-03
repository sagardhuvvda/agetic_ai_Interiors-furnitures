"""Per-customer isolated conversation memory and customer profile memory."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.tables import Conversation, Customer, Message
from app.utils.ids import generate_business_id


def get_customer_history(
    db: Session,
    customer_id: str,
    conversation_id: str,
    limit: int = 20,
) -> list[dict[str, str]]:
    """Return recent messages only if the conversation belongs to customer_id."""
    conv = db.scalar(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.customer_id == customer_id,
        )
    )
    if not conv:
        return []

    rows = db.scalars(
        select(Message)
        .where(Message.conversation_id == conv.id)
        .order_by(Message.created_at.desc())
        .limit(limit)
    ).all()
    return [{"role": m.role, "content": m.content} for m in reversed(rows)]


def append_customer_message(
    db: Session,
    customer_id: str,
    conversation_id: str,
    role: str,
    content: str,
) -> Message:
    """Append a message to a conversation owned by customer_id."""
    conv = db.scalar(
        select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.customer_id == customer_id,
        )
    )
    if not conv:
        raise PermissionError("Conversation does not belong to this customer.")

    msg = Message(
        id=generate_business_id("MSG"),
        conversation_id=conv.id,
        role=role,
        content=content,
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg


def get_customer_memory_summary(db: Session, customer_id: str) -> dict[str, str | bool | None]:
    """Return non-sensitive customer profile context scoped strictly to customer_id."""
    customer = db.get(Customer, customer_id)
    if not customer:
        return {}
    return {
        "customer_id": customer.id,
        "name": customer.name,
        "location": customer.location,
        "marketing_consent": customer.marketing_consent,
    }
