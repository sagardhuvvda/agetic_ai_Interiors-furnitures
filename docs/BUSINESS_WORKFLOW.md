# Business Workflow & Owner Approval Matrix

1. Customer sends a message via Website Chat or Telegram.
2. `classify_intent()` classifies the message into one of 13 intents.
3. LangGraph `supervisor_node` routes to **Marketing**, **Sales & Support**, or **Operations**.
4. For irreversible actions (**Quotation**, **Discount**, **Order**, **Invoice**, **Site visit/appointment**, **Delivery/installation date**, **Offer publication**, **Purchase**), the graph pauses at `owner_approval_gate` using `interrupt()`.
5. The owner approves, rejects (reason required), or requests changes (comment required) via `/admin/approvals` or Telegram inline buttons.
6. Resuming with the exact `thread_id` executes post-approval actions, updates DB records, queues Google Sheets sync, and logs Gmail/PDF delivery.
