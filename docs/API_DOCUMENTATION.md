# API Documentation

- `GET /health` — Health & DB status
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me`
- `POST /api/v1/chat/send`, `GET /api/v1/conversations`
- `POST /api/v1/knowledge/ingest` (admin/owner), `POST /api/v1/knowledge/ask`
- `GET /api/v1/approvals`, `GET /api/v1/approvals/{id}`, `POST /api/v1/approvals/{id}/decision` (owner only)
- `GET /api/v1/enquiries`, `POST /api/v1/site-visits`, `GET /api/v1/quotations`, `GET /api/v1/projects`, `GET /api/v1/invoices`
- `GET /api/v1/admin/stats`, `GET /api/v1/admin/orders`, `POST /api/v1/admin/orders/{id}/approve`
- `POST /api/v1/telegram/webhook`
