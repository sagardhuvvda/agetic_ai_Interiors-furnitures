"""Sales & Support Agent: collects requirements one question at a time and prepares quotation drafts."""

import re
from app.schemas.workflow_state import AgentWorkflowState

INTERIOR_REQUIRED_FIELDS = [
    ("location", "Which city or area is your property located in?"),
    ("property_type", "Is this for an apartment, independent house, or commercial space?"),
    ("measurements", "Do you have approximate room dimensions? (If not, say 'not sure' and we will mark it pending.)"),
    ("budget_range", "Do you have an approximate budget range in mind? (Or say 'not sure' to mark it pending.)"),
]

FURNITURE_REQUIRED_FIELDS = [
    ("furniture_type", "Which furniture item are you looking for (e.g., sofa, bed, wardrobe, dining table)?"),
    ("dimensions", "Do you have preferred dimensions? (Say 'not sure' if you want us to mark it pending.)"),
    ("material_preference", "Do you have a preferred material or finish?"),
    ("delivery_location", "Which city or area should we deliver to?"),
]

_FURNITURE_KEYWORDS = [
    "dining table", "tv unit", "tv console", "coffee table",
    "sofa", "bed", "wardrobe", "table", "chair", "cabinet",
]

_MATERIAL_KEYWORDS = [
    "teak", "walnut", "oak", "plywood", "ply", "laminate",
    "acrylic", "veneer", "velvet", "linen", "leather", "fabric", "wood",
]


def _extract_known_fields(
    message: str,
    current: dict,
    pending_field: str | None = None,
) -> dict:
    """Extract structured hints and mark unknown values as 'pending'."""
    updated = dict(current)
    lower = message.lower().strip()
    is_unknown = any(
        w in lower for w in ["don't know", "dont know", "not sure", "no idea", "unknown", "later", "pending"]
    )

    for item in _FURNITURE_KEYWORDS:
        if item in lower:
            updated["furniture_type"] = item
            break

    for mat in _MATERIAL_KEYWORDS:
        if mat in lower:
            updated["material_preference"] = mat
            break

    if "apartment" in lower or "flat" in lower or "3bhk" in lower or "2bhk" in lower:
        updated["property_type"] = "Apartment"
    elif "villa" in lower or "independent" in lower:
        updated["property_type"] = "Independent House / Villa"
    elif "office" in lower or "commercial" in lower:
        updated["property_type"] = "Commercial"

    dim_match = re.search(r"\b\d+\s*[xX×]\s*\d+(\s*(ft|feet|cm|mm|in))?\b", message)
    if dim_match:
        updated["measurements"] = dim_match.group(0)
        updated["dimensions"] = dim_match.group(0)

    budget_match = re.search(r"(\d[\d,]*\s*(k|lakh|lac|lakhs|cr|inr|rs|\$))", lower)
    if budget_match:
        updated["budget_range"] = budget_match.group(0)

    if is_unknown:
        if "measurement" in lower or "dimension" in lower or "size" in lower:
            updated.setdefault("measurements", "pending")
            updated.setdefault("dimensions", "pending")

    if pending_field and pending_field not in updated:
        if is_unknown:
            updated[pending_field] = "pending"
        elif len(message.strip()) >= 2:
            updated[pending_field] = message.strip()

    return updated


def run_sales_support_agent(state: AgentWorkflowState) -> dict:
    """Collect structured details one question at a time and draft quotations for owner approval."""
    intent = state.detected_intent

    if intent == "quotation_request":
        draft = dict(state.quotation_draft)
        draft.setdefault("summary", state.customer_message)
        draft.setdefault("proposed_amount", "[PLACEHOLDER: owner to supply]")
        return {
            "assigned_agent": "sales_support",
            "quotation_draft": draft,
            "approval_status": "pending_approval",
            "requires_owner_approval": True,
            "approval_type": "Quotation",
            "next_action": "await_owner_approval",
            "final_reply": (
                "I have prepared a draft quotation request with your requirements. "
                "A quotation is not final until reviewed and approved by the owner. "
                "It has been queued for owner approval."
            ),
        }

    if intent in {"furniture_enquiry", "custom_furniture_request"}:
        missing_before = next(
            (f for f, _ in FURNITURE_REQUIRED_FIELDS if f not in state.product_details),
            None,
        )
        details = _extract_known_fields(
            state.customer_message,
            state.product_details,
            pending_field=missing_before if state.next_action == "ask_next_question" else None,
        )
        for field, question in FURNITURE_REQUIRED_FIELDS:
            if field not in details:
                return {
                    "assigned_agent": "sales_support",
                    "product_details": details,
                    "next_action": "ask_next_question",
                    "final_reply": question,
                }
        return {
            "assigned_agent": "sales_support",
            "product_details": details,
            "next_action": "offer_quotation_draft",
            "final_reply": (
                f"Thank you! I have captured your {details.get('furniture_type', 'furniture')} requirements "
                "(any unknown details remain marked as pending). "
                "Would you like me to prepare a quotation draft for owner approval?"
            ),
        }

    if intent == "interior_design_enquiry":
        missing_before = next(
            (f for f, _ in INTERIOR_REQUIRED_FIELDS if f not in state.project_details),
            None,
        )
        details = _extract_known_fields(
            state.customer_message,
            state.project_details,
            pending_field=missing_before if state.next_action == "ask_next_question" else None,
        )
        for field, question in INTERIOR_REQUIRED_FIELDS:
            if field not in details:
                return {
                    "assigned_agent": "sales_support",
                    "project_details": details,
                    "next_action": "ask_next_question",
                    "final_reply": question,
                }
        return {
            "assigned_agent": "sales_support",
            "project_details": details,
            "next_action": "offer_quotation_draft",
            "final_reply": (
                "Thank you! Your interior design requirements are recorded "
                "(unknown fields are marked pending). Would you like to request a quotation draft or a site visit?"
            ),
        }

    return {
        "assigned_agent": "sales_support",
        "next_action": "await_customer_reply",
        "final_reply": (
            "Thank you for reaching out to Interiors And Furniture! "
            "Could you share whether you are planning interior design for a room, "
            "looking for custom furniture, or would like to request a quotation?"
        ),
    }
