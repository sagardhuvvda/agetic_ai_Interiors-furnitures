# Testing Guide

Run the full backend test suite:
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```
Run frontend checks:
```powershell
cd frontend
npm run lint
npm run build
```
