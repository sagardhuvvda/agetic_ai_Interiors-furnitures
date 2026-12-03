"""LangGraph Supervisor workflow with persistent SQLite checkpoints and owner-approval interrupts."""

from pathlib import Path
import sqlite3
from typing import Any

from langgraph.checkpoint.sqlite import SqliteSaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

from app.agents.intent import classify_intent
from app.agents.marketing import run_marketing_agent
from app.agents.operations import run_operations_agent
from app.agents.sales_support import run_sales_support_agent
from app.schemas.workflow_state import AgentRoute, AgentWorkflowState


def supervisor_node(state: AgentWorkflowState) -> dict:
    """Classify intent (if not already set) and route to the specialist agent."""
    intent = state.detected_intent
    if intent == "other" and state.customer_message.strip():
        intent = classify_intent(state.customer_message, use_llm=False)

    route: AgentRoute
    if intent == "offer_enquiry":
        route = "marketing"
    elif intent in {"existing_project_status", "site_visit_request", "invoice_request"}:
        route = "operations"
    else:
        route = "sales_support"

    return {"detected_intent": intent, "assigned_agent": route}


def _route_after_supervisor(state: AgentWorkflowState) -> AgentRoute:
    return state.assigned_agent


def _needs_approval_edge(state: AgentWorkflowState) -> str:
    return "owner_approval_gate" if state.requires_owner_approval else "done"


def owner_approval_gate(state: AgentWorkflowState) -> dict:
    """Pause the workflow with LangGraph interrupt() until the owner decides."""
    decision_payload = interrupt(
        {
            "approval_type": state.approval_type or "Quotation",
            "customer_id": state.customer_id,
            "conversation_id": state.conversation_id,
            "summary": state.final_reply,
        }
    )
    decision = str(decision_payload.get("decision", "reject"))
    actor = str(decision_payload.get("actor", "owner"))
    comment = decision_payload.get("comment")

    if decision == "approve":
        return {
            "approval_status": "approved",
            "approved_by": actor,
            "next_action": "execute_approved_action",
        }
    if decision == "request_changes":
        return {
            "approval_status": "changes_requested",
            "approved_by": actor,
            "next_action": "revise_draft",
            "final_reply": f"Owner requested changes: {comment or 'Please update details.'}",
        }
    return {
        "approval_status": "rejected",
        "approved_by": actor,
        "next_action": "notify_rejection",
        "final_reply": f"Request was not approved by the owner. Reason: {comment or 'Not specified.'}",
    }


def execute_approved_action(state: AgentWorkflowState) -> dict:
    """Run post-approval irreversible business action ONLY if approval_status == 'approved'."""
    if state.approval_status != "approved":
        return {"next_action": "halted_unapproved"}

    return {
        "next_action": "completed_after_approval",
        "final_reply": (
            f"Approved by {state.approved_by}. "
            f"Proceeding with {state.approval_type or 'request'}."
        ),
    }


def build_supervisor_graph(checkpoint_db_path: str = "./data/langgraph_checkpoints.db"):
    """Compile the Supervisor graph backed by a persistent SqliteSaver checkpointer."""
    Path(checkpoint_db_path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(checkpoint_db_path, check_same_thread=False)
    checkpointer = SqliteSaver(conn)

    builder = StateGraph(AgentWorkflowState)
    builder.add_node("supervisor", supervisor_node)
    builder.add_node("marketing", run_marketing_agent)
    builder.add_node("sales_support", run_sales_support_agent)
    builder.add_node("operations", run_operations_agent)
    builder.add_node("owner_approval_gate", owner_approval_gate)
    builder.add_node("execute_approved_action", execute_approved_action)

    builder.add_edge(START, "supervisor")
    builder.add_conditional_edges(
        "supervisor",
        _route_after_supervisor,
        {
            "marketing": "marketing",
            "sales_support": "sales_support",
            "operations": "operations",
        },
    )
    for agent_node in ("marketing", "sales_support", "operations"):
        builder.add_conditional_edges(
            agent_node,
            _needs_approval_edge,
            {"owner_approval_gate": "owner_approval_gate", "done": END},
        )

    builder.add_edge("owner_approval_gate", "execute_approved_action")
    builder.add_edge("execute_approved_action", END)
    return builder.compile(checkpointer=checkpointer)


supervisor_graph = build_supervisor_graph()


def run_supervisor_turn(
    state: AgentWorkflowState,
    thread_id: str | None = None,
    graph: Any = None,
) -> AgentWorkflowState:
    """Execute one turn (pausing at owner_approval_gate if approval is required)."""
    target_graph = graph or supervisor_graph
    tid = thread_id or state.conversation_id
    config = {"configurable": {"thread_id": tid}}
    raw_result = target_graph.invoke(state.model_dump(), config=config)
    return AgentWorkflowState.model_validate(raw_result)


def resume_approval_turn(
    thread_id: str,
    decision: str,
    actor: str,
    comment: str | None = None,
    graph: Any = None,
) -> AgentWorkflowState:
    """Resume a paused workflow on the exact thread_id after owner decision."""
    target_graph = graph or supervisor_graph
    config = {"configurable": {"thread_id": thread_id}}
    raw_result = target_graph.invoke(
        Command(resume={"decision": decision, "actor": actor, "comment": comment}),
        config=config,
    )
    return AgentWorkflowState.model_validate(raw_result)
