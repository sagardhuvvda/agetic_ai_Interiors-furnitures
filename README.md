# Interiors And Furniture — Agentic AI Business Assistant

A full-stack business automation platform for **Interiors And Furniture** with separate Next.js frontend and FastAPI + LangGraph backend.

## Folder Structure

- `frontend/` — Next.js (App Router), TypeScript, Tailwind CSS (12 screens, customer & owner portals)
- `backend/` — FastAPI, SQLAlchemy, Alembic, ChromaDB, LangGraph Supervisor + 3 Agents, Telegram, Google Sheets, Gmail & PDF invoices
- `docs/` — Architecture, workflow, database, API, integration setup, testing, and intern review guides

## Quick Start

### 1. Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` (customer chat) or `http://localhost:3000/admin` (owner portal).

### 2. Backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 3. Telegram Bot
```powershell
cd backend
.\.venv\Scripts\python.exe -m app.integrations.telegram_bot
```

# agetic_ai_Interiors-furnitures