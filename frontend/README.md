# Interiors And Furniture — Frontend (Phase 1)

Next.js (App Router), React, TypeScript, and Tailwind CSS frontend for the **Interiors And Furniture** Agentic AI Business Assistant.

## Quick Start

```bash
cd frontend
cp .env.example .env.local   # Optional; defaults to mock preview mode
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

## Environment Variables (`frontend/.env.example`)

- `NEXT_PUBLIC_API_BASE_URL` — FastAPI backend base URL (default: `http://localhost:8000`)
- `NEXT_PUBLIC_USE_MOCK` — Set to `true` for UI preview with sample data, or `false` when connecting to the FastAPI backend.

## Folder Structure

- `app/` — 12 Next.js App Router pages (`/`, `/services`, `/catalogue`, `/enquiries`, `/projects`, `/quotations`, `/invoices`, `/contact`, `/login`, `/register`, `/settings`, `/admin`, `/admin/approvals`)
- `components/` — Reusable UI primitives, `AppShell`, `Header`, `Footer`, `Sidebar`, `RightPanel`, and `chat/` components
- `services/` — Typed API integration layer with `// API INTEGRATION POINT` comments
- `mocks/` — Clearly labelled sample data (`Sample`, `[PLACEHOLDER]`)
- `types/` — Shared TypeScript interfaces mirroring future FastAPI/Pydantic schemas
- `styles/` — Global Tailwind v4 CSS and Light/Dark design tokens
- `lib/` — Utility helpers (`cn`, date/time formatting)
