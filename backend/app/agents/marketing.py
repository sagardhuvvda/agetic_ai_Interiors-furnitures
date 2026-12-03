"""Marketing Agent: handles approved offers and promotional campaign drafts (never invents discounts)."""

from app.schemas.workflow_state import AgentWorkflowState


def run_marketing_agent(state: AgentWorkflowState) -> dict:
    """Respond using only approved offers or queue a campaign draft for owner approval."""
    msg_lower = state.customer_message.lower()

    if "draft" in msg_lower or "campaign" in msg_lower or "announce" in msg_lower:
        return {
            "assigned_agent": "marketing",
            "approval_status": "pending_approval",
            "requires_owner_approval": True,
            "approval_type": "Offer publication",
            "next_action": "await_owner_approval",
            "final_reply": (
                "I have prepared a promotional campaign draft. "
                "It cannot be published or sent until the owner approves it."
            ),
        }

    return {
        "assigned_agent": "marketing",
        "approval_status": "not_required",
        "requires_owner_approval": False,
        "next_action": "await_customer_reply",
        "final_reply": (
            "Currently, any seasonal offers or discounts are shared only after owner approval "
            "([PLACEHOLDER: owner to supply approved offers]). "
            "Would you like me to notify you once an approved offer is available, or help you with an interior/furniture enquiry?"
        ),
    }
