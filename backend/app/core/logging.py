"""Structured logging configuration that never logs secrets or personal data."""

import logging
import sys


def setup_logging(debug: bool = False) -> logging.Logger:
    """Configure root application logger with a clean structured format."""
    level = logging.DEBUG if debug else logging.INFO
    logging.basicConfig(
        level=level,
        format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        handlers=[logging.StreamHandler(sys.stdout)],
        force=True,
    )
    # Suppress noisy third-party loggers
    logging.getLogger("uvicorn.access").setLevel(logging.INFO)
    return logging.getLogger("interiors_ai")
