# Database Structure

18 SQLAlchemy tables managed via Alembic (`backend/app/models/tables.py`):
`users`, `customers`, `conversations`, `messages`, `enquiries`, `quotations`, `quotation_items`, `orders`, `projects`, `invoices`, `site_visits`, `offers`, `approvals`, `follow_ups`, `activity_logs`, `email_logs`, `sync_queue`, `idempotency_keys`.

The main relational database is the single source of truth; Google Sheets (`sync_queue`) and ChromaDB (`data/chroma/`) are secondary stores.
