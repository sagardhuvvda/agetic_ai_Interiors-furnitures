"""Helper script to fetch your Telegram Owner ID from recent bot messages.

Usage:
    1. Open Telegram and send any message (e.g. /start) to your bot.
    2. Run: .\\.venv\\Scripts\\python.exe -m app.integrations.telegram_get_id
"""

import httpx

from app.core.config import get_settings


def main() -> None:
    settings = get_settings()
    token = settings.telegram_bot_token.strip()
    if not token or token.startswith("PLACEHOLDER"):
        print("Error: TELEGRAM_BOT_TOKEN is not set in backend/.env")
        return

    url = f"https://api.telegram.org/bot{token}/getUpdates"
    response = httpx.get(url, timeout=15.0)
    data = response.json()

    if not data.get("ok"):
        print("Telegram API error:", data.get("description", "Unknown error"))
        return

    updates = data.get("result", [])
    if not updates:
        print(
            "No messages found yet. Open Telegram, send '/start' to your bot, "
            "and run this script again."
        )
        return

    seen: set[int] = set()
    for update in updates:
        msg = update.get("message") or update.get("edited_message") or {}
        sender = msg.get("from") or {}
        chat = msg.get("chat") or {}
        uid = sender.get("id") or chat.get("id")
        if uid and uid not in seen:
            seen.add(uid)
            username = sender.get("username") or "no-username"
            first_name = sender.get("first_name") or ""
            print(
                f"Found Telegram User -> ID: {uid} | Name: {first_name} | @{username}"
            )

    print("\nCopy your numeric ID above into backend/.env as:")
    print("TELEGRAM_OWNER_ID=<your_numeric_id>")


if __name__ == "__main__":
    main()
