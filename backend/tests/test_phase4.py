"""Unit tests for Phase 4: LangGraph Supervisor routing, pending fields, and Operations guardrails."""

from app.schemas.workflow_state import AgentWorkflowState
from app.workflows.supervisor import run_supervisor_turn


def test_supervisor_routes_intents_to_correct_agents():
    # Offer -> Marketing
    mkt = run_supervisor_turn(
        AgentWorkflowState(
            customer_id="CUST-1",
            conversation_id="CONV-1",
            customer_message="Do you have any festive offer or discount?",
        )
    )
    assert mkt.detected_intent == "offer_enquiry"
    assert mkt.assigned_agent == "marketing"

    # Site visit -> Operations
    ops_visit = run_supervisor_turn(
        AgentWorkflowState(
            customer_id="CUST-1",
            conversation_id="CONV-1",
            customer_message="I want to schedule a site visit for measurements.",
        )
    )
    assert ops_visit.detected_intent == "site_visit_request"
    assert ops_visit.assigned_agent == "operations"
    assert ops_visit.requires_owner_approval is True

    # Living room -> Sales & Support
    sales = run_supervisor_turn(
        AgentWorkflowState(
            customer_id="CUST-1",
            conversation_id="CONV-1",
            customer_message="I want to design my living room.",
        )
    )
    assert sales.detected_intent == "interior_design_enquiry"
    assert sales.assigned_agent == "sales_support"
    assert sales.next_action == "ask_next_question"


def test_unknown_measurement_stays_pending_and_chat_continues():
    res = run_supervisor_turn(
        AgentWorkflowState(
            customer_id="CUST-2",
            conversation_id="CONV-2",
            customer_message="I don't know the measurements for my living room apartment yet.",
            detected_intent="interior_design_enquiry",
            project_details={"location": "Pune"},
        )
    )
    assert res.project_details.get("measurements") == "pending"
    assert res.next_action == "ask_next_question"
    assert "budget" in res.final_reply.lower()


def test_operations_cannot_self_approve():
    res = run_supervisor_turn(
        AgentWorkflowState(
            customer_id="CUST-3",
            conversation_id="CONV-3",
            customer_message="Please issue my invoice now.",
            approval_status="approved",  # Even if pre-filled, Operations must enforce pending_approval
        )
    )
    assert res.assigned_agent == "operations"
    assert res.approval_status == "pending_approval"
    assert res.approved_by is None
    assert res.requires_owner_approval is True
