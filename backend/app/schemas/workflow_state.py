"""Pydantic shared state contract passed between Supervisor and all three agents."""

from typing import Any, Literal
from pydantic import BaseModel, Field

IntentType = Literal[
    "general_enquiry",
    "interior_design_enquiry",
    "furniture_enquiry",
    "custom_furniture_request",
    "product_information",
    "quotation_request",
    "existing_project_status",
    "site_visit_request",
    "complaint",
    "after_sales_support",
    "offer_enquiry",
    "invoice_request",
    "other",
]

AgentRoute = Literal["marketing", "sales_support", "operations"]


class AgentWorkflowState(BaseModel):
    """Structured shared state exchanged by Supervisor, Marketing, Sales, and Operations."""

    customer_id: str
    conversation_id: str
    customer_message: str
    detected_intent: IntentType = "other"

    customer_details: dict[str, Any] = Field(default_factory=dict)
    project_details: dict[str, Any] = Field(default_factory=dict)
    product_details: dict[str, Any] = Field(default_factory=dict)
    enquiry: dict[str, Any] = Field(default_factory=dict)
    quotation_draft: dict[str, Any] = Field(default_factory=dict)

    approval_status: str = "not_required"
    approved_by: str | None = None
    invoice_details: dict[str, Any] = Field(default_factory=dict)
    project_status: str = "new"

    final_reply: str = ""
    next_action: str = "await_customer_reply"
    assigned_agent: AgentRoute = "sales_support"
    requires_owner_approval: bool = False
    approval_type: str | None = None
