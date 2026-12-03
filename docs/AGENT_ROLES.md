# Agent Roles

- **Supervisor (`app/workflows/supervisor.py`)**: Classifies intent and routes to one specialist agent using the Pydantic `AgentWorkflowState`.
- **Marketing Agent (`app/agents/marketing.py`)**: Explains owner-approved offers only; campaign drafts pause for owner approval; never invents discounts or dates.
- **Sales & Support Agent (`app/agents/sales_support.py`)**: Asks one question at a time, collects interior/furniture details, marks unknown fields as `"pending"`, searches ChromaDB, and drafts quotations for owner approval.
- **Operations Agent (`app/agents/operations.py`)**: Tracks project status, site visits (`pending_confirmation`), and invoices; **cannot** set `approval_status = "approved"` on its own.
