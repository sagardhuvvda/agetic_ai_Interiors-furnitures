"""Unique business ID generators for customers, enquiries, quotations, projects, orders, and invoices."""

from datetime import datetime, timezone
import uuid


def generate_business_id(prefix: str) -> str:
    """Create a collision-resistant human-readable ID, e.g. CUST-20261203-A1B2C3."""
    date_part = datetime.now(timezone.utc).strftime("%Y%m%d")
    random_part = uuid.uuid4().hex[:6].upper()
    return f"{prefix}-{date_part}-{random_part}"
