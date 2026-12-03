# Interiors And Furniture — Agentic AI Business Assistant

An AI-powered business automation platform designed for **Interiors And Furniture**. It helps automate customer interactions, interior design inquiries, business operations, and administrative workflows using Agentic AI.

The platform uses a Next.js frontend and a FastAPI backend powered by LangGraph and multiple specialized AI agents.

## 🚀 Technology Stack

### Frontend
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Customer Chat Interface
- Admin / Owner Dashboard

### Backend
- Python
- FastAPI
- LangGraph
- SQLAlchemy
- Alembic
- ChromaDB

### AI Agents & Integrations
- LangGraph Supervisor
- Three Specialized AI Agents
- Telegram Bot Integration
- Google Sheets Integration
- Gmail Integration
- Automated PDF Invoice Generation

## 📁 Project Structure

```text
aget ic_ai_Interiors-furnitures/
│
├── frontend/
│   └── Next.js application
│       ├── Customer Portal
│       └── Owner / Admin Portal
│
├── backend/
│   └── FastAPI application
│       ├── app/
│       │   ├── agents/
│       │   ├── integrations/
│       │   ├── api/
│       │   └── main.py
│       ├── alembic/
│       └── requirements.txt
│
├── docs/
│   ├── Architecture
│   ├── Workflows
│   ├── Database Documentation
│   ├── API Documentation
│   ├── Integration Setup
│   ├── Testing Guides
│   └── Intern Review Guides
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```powershell
git clone https://github.com/sagardhuvvda/agetic_ai_Interiors-furnitures.git
cd agetic_ai_Interiors-furnitures
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Open the application:

- Customer Portal: http://localhost:3000
- Owner / Admin Portal: http://localhost:3000/admin

### 3. Backend Setup

Open a new terminal from the project root:

```powershell
cd backend
```

Activate your Python virtual environment and install dependencies if required.

Run database migrations:

```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
```

Start the FastAPI server:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Backend API:

- API Server: http://localhost:8000
- Swagger API Documentation: http://localhost:8000/docs

### 4. Telegram Bot Setup

Open another terminal:

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.integrations.telegram_bot
```

Make sure the required Telegram bot credentials are configured in your backend environment variables.

## 🔗 Business Integrations

The platform supports integrations with:

- **Telegram:** Automated customer communication and business notifications.
- **Google Sheets:** Business data management and record synchronization.
- **Gmail:** Email communication and customer updates.
- **PDF Invoices:** Automated generation of business invoices.

Integration credentials must be configured securely using environment variables. Never upload API keys, passwords, OAuth secrets, or service-account JSON files to GitHub.

## 🤖 Agentic AI Architecture

The backend uses a LangGraph-based multi-agent architecture.

- **Supervisor Agent:** Coordinates tasks and routes requests to specialized agents.
- **Specialized AI Agents:** Handle dedicated business workflows.
- **Integrations Layer:** Connects AI agents with external services.
- **Database Layer:** Stores and manages application data.

## 📚 Documentation

The `docs/` directory contains project documentation covering:

- System Architecture
- Agent Workflows
- Database Design
- API Endpoints
- Third-Party Integrations
- Testing Procedures
- Intern Review Guidelines

## 🔐 Environment Configuration

Configure the required environment variables separately for the frontend and backend.

Use `.env.example` files to document required variable names without exposing actual credentials.

**Important:** Never commit `.env` files or private credentials to the repository.

## 🎯 Project Objective

To build an intelligent business assistant for the interior design and furniture industry that improves customer engagement, streamlines business operations, and automates repetitive administrative tasks through Agentic AI.

---

**Project:** Interiors And Furniture — Agentic AI Business Assistant  
**Architecture:** Full-Stack | Multi-Agent AI  
**Frontend:** Next.js  
**Backend:** FastAPI + LangGraph  
**Database:** SQLAlchemy + ChromaDB