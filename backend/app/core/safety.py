"""Prompt-injection defence and file upload validation utilities."""

import re
from fastapi import HTTPException, status

ALLOWED_UPLOAD_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".pdf", ".txt", ".md"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB

_INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions", re.I),
    re.compile(r"system\s+prompt", re.I),
    re.compile(r"you\s+are\s+now\s+", re.I),
    re.compile(r"disregard\s+all\s+rules", re.I),
    re.compile(r"reveal\s+(your\s+)?(secrets|api\s*key|password)", re.I),
]


def contains_prompt_injection(text: str) -> bool:
    """Detect common instruction-override / prompt-injection phrases."""
    return any(pattern.search(text) for pattern in _INJECTION_PATTERNS)


def sanitize_untrusted_text(text: str) -> str:
    """Strip or neutralize instruction-like lines so retrieved text is treated strictly as data."""
    cleaned_lines: list[str] = []
    for line in text.splitlines():
        if contains_prompt_injection(line):
            cleaned_lines.append("[FILTERED_UNTRUSTED_INSTRUCTION]")
        else:
            cleaned_lines.append(line)
    return "\n".join(cleaned_lines)


def validate_upload(filename: str, content: bytes) -> None:
    """Validate uploaded file extension, size, and basic content safety."""
    lower = filename.lower()
    if not any(lower.endswith(ext) for ext in ALLOWED_UPLOAD_EXTENSIONS):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file type. Allowed: JPG, PNG, WEBP, PDF, TXT, MD.",
        )

    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Uploaded file exceeds the 10 MB size limit.",
        )

    # Reject executable or script payloads disguised in text uploads
    head = content[:512].lower()
    if b"<script" in head or head.startswith(b"mz"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File rejected by security content check.",
        )
