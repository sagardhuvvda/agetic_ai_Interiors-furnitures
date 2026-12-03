"""Operations Agent: manages records, site visits, invoices, and project tracking.

Strict rule: Operations can NEVER self-approve financial or commitment actions.
"""

from app.schemas.workflow_state import AgentWorkflowState


def run_operations_agent(state: AgentWorkflowState) -> dict:
    """Handle site visits, invoice requests, and project status updates without self-approval."""
    intent = state.detected_intent

    # Guardrail: Operations can never set approval_status to approved on its own.
    enforced_approval_status = "pending_approval"

    if intent == "site_visit_request":
        return {
            "assigned_agent": "operations",
            "approval_status": enforced_approval_status,
            "approved_by": None,
            "requires_owner_approval": True,
            "approval_type": "Site visit/appointment",
            "next_action": "await_owner_approval",
            "final_reply": (
                "I have logged your site visit request as pending confirmation. "
                "Site visit dates and times are confirmed only after owner approval."
            ),
        }

    if intent == "invoice_request":
        return {
            "assigned_agent": "operations",
            "invoice_details": {
                "status": "pending_approval",
                "gst_policy": "[PLACEHOLDER: owner to supply]",
                "payment_terms": "[PLACEHOLDER: owner to supply]",
            },
            "approval_status": enforced_approval_status,
            "approved_by": None,
            "requires_owner_approval": True,
            "approval_type": "Invoice",
            "next_action": "await_owner_approval",
            "final_reply": (
                "Your invoice request has been queued for owner approval. "
                "Invoices are issued and sent only after owner sign-off."
            ),
        }

    return {
        "assigned_agent": "operations",
        "approval_status": "not_required",
        "approved_by": None,
        "requires_owner_approval": False,
        "next_action": "await_customer_reply",
        "final_reply": (
            f"Your current project status is '{state.project_status}'. "
            "You can also view stage-by-stage milestones in My Projects."
        ),
    }
