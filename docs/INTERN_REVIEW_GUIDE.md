# Intern Review Guide

## End-to-End Path (Customer Message → Final Business Action)
1. **Entry**: Customer sends a message on `/` (`frontend/app/page.tsx`) or Telegram (`app/integrations/telegram_bot.py`).
2. **Backend**: `process_chat_message()` in `app/api/chat.py` saves the message and calls `run_supervisor_turn()` in `app/workflows/supervisor.py`.
3. **Routing**: `supervisor_node` classifies intent (`app/agents/intent.py`) and routes to `marketing`, `sales_support`, or `operations`.
4. **Pause for Owner Approval**: Any quotation, discount, order, invoice, site visit, delivery date, or offer publication pauses at `owner_approval_gate` (`interrupt()`), saved in `langgraph_checkpoints.db` and `approvals`.
5. **Resume**: Owner approves in `/admin/approvals` (`app/api/approvals.py`) or Telegram inline buttons. `resume_approval_turn()` resumes the exact `thread_id`.
6. **Post-Approval Sync & Email**: Approved records sync to Google Sheets (`app/integrations/sheets_sync.py`) and send PDFs/emails via Gmail (`app/integrations/gmail_sender.py`, `app/integrations/pdf_invoice.py`).
