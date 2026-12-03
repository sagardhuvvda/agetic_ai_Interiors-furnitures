# Integration Setup

1. **Groq LLM**: Set `LLM_PROVIDER=groq`, `LLM_MODEL=openai/gpt-oss-120b`, and `LLM_API_KEY` in `backend/.env`.
2. **Telegram**: Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_OWNER_ID` in `backend/.env`. Run `python -m app.integrations.telegram_bot`.
3. **Google Sheets**: Set `GOOGLE_SERVICE_ACCOUNT_JSON` (path outside Git) and `GOOGLE_SHEET_ID` in `backend/.env`.
4. **Gmail & Invoice Settings**: Set `GMAIL_CLIENT_ID` and `GMAIL_CLIENT_SECRET` in `backend/.env`, and configure company address, GST/tax, payment terms, and invoice numbering in owner settings.
