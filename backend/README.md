# Interiors And Furniture — Backend (Phase 2)

FastAPI + SQLAlchemy + Alembic backend skeleton for the **Interiors And Furniture** Agentic AI Business Assistant.

## Setup & Run

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
copy .env.example .env   # Already pre-created for local SQLite dev
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

## Verify & Test

- Health check: `GET http://localhost:8000/health`
- API docs: `http://localhost:8000/docs`
- Run unit tests:
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```
