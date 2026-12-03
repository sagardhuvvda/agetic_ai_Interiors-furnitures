# System Architecture

- **Frontend (`frontend/`)**: Independent Next.js App Router application communicating only via documented REST endpoints.
- **Backend (`backend/`)**: FastAPI application with JWT role-based access (`customer`, `admin`, `owner`), SQLite/PostgreSQL via SQLAlchemy + Alembic, ChromaDB for grounded RAG, and LangGraph (`StateGraph`) with persistent SQLite checkpoints (`langgraph_checkpoints.db`).
- **Shared Channel Pipeline**: Both Website Chat (`POST /api/v1/chat/send`) and Telegram (`app/integrations/telegram_bot.py`) call `process_chat_message()` so business logic, memory, and owner approvals stay unified.
