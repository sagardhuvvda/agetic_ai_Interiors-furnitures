"""Website & shared chat API endpoints backed by LangGraph Supervisor."""

from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.tables import (
    ActivityLog,
    Approval,
    Conversation,
    Customer,
    Enquiry,
    Message,
    Order,
    Quotation,
    User,
)
from app.schemas.workflow_state import AgentWorkflowState
from app.utils.ids import generate_business_id
from app.workflows.supervisor import run_supervisor_turn, supervisor_graph

router = APIRouter(prefix="/api/v1", tags=["Chat"])


class ChatSendRequest(BaseModel):
    conversationId: str = Field(..., min_length=1)
    message: str = Field(..., min_length=1, max_length=2000)


def process_chat_message(
    db: Session,
    customer_id: str,
    conversation_id: str,
    message_text: str,
    channel: str = "website",
) -> dict:
    """Shared chat processor used by both Website Chat and Telegram Bot."""
    customer = db.get(Customer, customer_id)
    if not customer:
        customer = Customer(id=customer_id, name=f"Customer {customer_id}")
        db.add(customer)

    conv = db.get(Conversation, conversation_id)
    if not conv:
        conv = Conversation(
            id=conversation_id,
            customer_id=customer_id,
            channel=channel,
            title=message_text[:40],
        )
        db.add(conv)
        db.commit()

    # Save incoming customer message
    user_msg = Message(
        id=generate_business_id("MSG"),
        conversation_id=conv.id,
        role="user",
        content=message_text,
    )
    db.add(user_msg)
    db.commit()

    # Carry forward structured state from previous turns on this conversation thread
    prev_values: dict = {}
    try:
        snapshot = supervisor_graph.get_state({"configurable": {"thread_id": conv.id}})
        if snapshot and snapshot.values:
            prev_values = dict(snapshot.values)
    except Exception:
        prev_values = {}

    prev_next_action = str(prev_values.get("next_action", "await_customer_reply"))
    prev_intent = prev_values.get("detected_intent", "other")

    # Run LangGraph Supervisor
    state = run_supervisor_turn(
        AgentWorkflowState(
            customer_id=customer_id,
            conversation_id=conv.id,
            customer_message=message_text,
            detected_intent=prev_intent if prev_next_action == "ask_next_question" else "other",
            customer_details=prev_values.get("customer_details", {}),
            project_details=prev_values.get("project_details", {}),
            product_details=prev_values.get("product_details", {}),
            enquiry=prev_values.get("enquiry", {}),
            quotation_draft=prev_values.get("quotation_draft", {}),
            next_action=prev_next_action,
        ),
        thread_id=conv.id,
    )

    # Persist enquiry or approval record when needed
    if state.requires_owner_approval:
        ref_id = generate_business_id("QT" if state.approval_type == "Quotation" else "REQ")
        if state.approval_type == "Quotation":
            db.add(
                Quotation(
                    id=ref_id,
                    customer_id=customer_id,
                    title=f"Draft Quotation ({ref_id})",
                    status="pending_approval",
                    notes=state.final_reply,
                )
            )
        db.add(
            Approval(
                id=generate_business_id("APR"),
                approval_type=state.approval_type or "Quotation",
                reference_id=ref_id,
                thread_id=conv.id,
                status="pending_approval",
                decision_comment=message_text[:300],
            )
        )
        db.add(
            ActivityLog(
                id=generate_business_id("ACT"),
                category="Approval",
                actor=state.assigned_agent,
                event=f"Paused {state.approval_type or 'Request'} ({ref_id}) for owner approval.",
            )
        )

    if state.detected_intent in {"interior_design_enquiry", "furniture_enquiry", "custom_furniture_request"}:
        db.add(
            Enquiry(
                id=generate_business_id("ENQ"),
                customer_id=customer_id,
                conversation_id=conv.id,
                service_type=state.detected_intent.replace("_", " ").title(),
                summary=message_text[:400],
                status="pending_approval" if state.requires_owner_approval else "in_progress",
            )
        )

    if "order" in message_text.lower() and state.detected_intent in {"furniture_enquiry", "custom_furniture_request", "quotation_request"}:
        db.add(
            Order(
                id=generate_business_id("ORD"),
                customer_id=customer_id,
                channel=channel,
                item_summary=message_text[:250],
                approval_status="pending_approval",
                payment_status="pending",
            )
        )

    # Save assistant message
    assistant_msg = Message(
        id=generate_business_id("MSG"),
        conversation_id=conv.id,
        role="assistant",
        content=state.final_reply,
    )
    db.add(assistant_msg)
    conv.updated_at = datetime.now(timezone.utc)
    db.commit()

    return {
        "id": assistant_msg.id,
        "conversationId": conv.id,
        "role": "assistant",
        "content": state.final_reply,
        "createdAt": assistant_msg.created_at.isoformat(),
        "statusBadge": (
            {"label": "Waiting for owner approval", "status": "pending_approval"}
            if state.requires_owner_approval
            else None
        ),
        "assignedAgent": state.assigned_agent,
        "detectedIntent": state.detected_intent,
        "requiresOwnerApproval": state.requires_owner_approval,
    }


@router.post("/chat/send")
def send_chat(
    payload: ChatSendRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict:
    """Process a website chat message through the LangGraph Supervisor."""
    customer = db.scalar(select(Customer).where(Customer.user_id == current_user.id))
    customer_id = customer.id if customer else current_user.id
    return process_chat_message(
        db=db,
        customer_id=customer_id,
        conversation_id=payload.conversationId,
        message_text=payload.message,
        channel="website",
    )


@router.get("/conversations")
def list_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    """List conversations belonging strictly to the authenticated customer."""
    customer = db.scalar(select(Customer).where(Customer.user_id == current_user.id))
    customer_id = customer.id if customer else current_user.id
    convs = db.scalars(
        select(Conversation)
        .where(Conversation.customer_id == customer_id)
        .order_by(Conversation.updated_at.desc())
    ).all()

    result = []
    for c in convs:
        msgs = db.scalars(
            select(Message)
            .where(Message.conversation_id == c.id)
            .order_by(Message.created_at.asc())
        ).all()
        result.append(
            {
                "id": c.id,
                "title": c.title,
                "group": "Today",
                "updatedAt": c.updated_at.isoformat(),
                "messages": [
                    {
                        "id": m.id,
                        "conversationId": m.conversation_id,
                        "role": m.role,
                        "content": m.content,
                        "createdAt": m.created_at.isoformat(),
                    }
                    for m in msgs
                ],
            }
        )
    return result
