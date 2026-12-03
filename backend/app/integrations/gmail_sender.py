"""Gmail delivery service enforcing owner-approval and marketing-consent rules."""

from datetime import datetime, timezone
from typing import Any, Protocol
from sqlalchemy.orm import Session

from app.integrations.pdf_invoice import InvoiceTemplateConfig, generate_invoice_pdf_bytes
from app.models.tables import Customer, EmailLog, Invoice
from app.utils.ids import generate_business_id


class MailTransportProtocol(Protocol):
    def send_email(
        self,
        recipient: str,
        subject: str,
        body: str,
        attachment_name: str | None = None,
        attachment_bytes: bytes | None = None,
    ) -> None:
        ...


def send_approved_invoice_email(
    db: Session,
    invoice: Invoice,
    customer: Customer,
    transport: MailTransportProtocol,
    template_config: InvoiceTemplateConfig | None = None,
) -> EmailLog:
    """Send an invoice PDF ONLY if the invoice is owner-approved."""
    if invoice.status != "approved":
        raise PermissionError("Unapproved invoice cannot be sent.")
    if not customer.email:
        raise ValueError("Customer email is missing.")

    pdf_bytes = generate_invoice_pdf_bytes(
        invoice_number=invoice.invoice_number,
        customer_name=customer.name,
        project_title=f"Order/Project {invoice.order_id or invoice.id}",
        amount_label=invoice.amount_label,
        config=template_config,
    )

    subject = f"Invoice {invoice.invoice_number} — Interiors And Furniture"
    body = (
        f"Dear {customer.name},\n\n"
        f"Please find attached your owner-approved invoice ({invoice.invoice_number})."
    )

    log = EmailLog(
        id=generate_business_id("EML"),
        recipient=customer.email,
        subject=subject,
        status="queued",
    )
    try:
        transport.send_email(
            recipient=customer.email,
            subject=subject,
            body=body,
            attachment_name=f"{invoice.invoice_number}.pdf",
            attachment_bytes=pdf_bytes,
        )
        log.status = "sent"
        log.sent_at = datetime.now(timezone.utc)
    except Exception as exc:
        log.status = "failed"
        log.error_message = str(exc)

    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def send_promotional_email_to_opted_in(
    db: Session,
    customers: list[Customer],
    offer_title: str,
    offer_body: str,
    is_owner_approved: bool,
    transport: MailTransportProtocol,
) -> list[dict[str, Any]]:
    """Send owner-approved promotional emails strictly to opted-in customers."""
    if not is_owner_approved:
        raise PermissionError("Promotional campaign must be approved by the owner first.")

    results: list[dict[str, Any]] = []
    for cust in customers:
        if not cust.marketing_consent or not cust.email:
            continue
        log = EmailLog(
            id=generate_business_id("EML"),
            recipient=cust.email,
            subject=offer_title,
            status="sent",
            sent_at=datetime.now(timezone.utc),
        )
        transport.send_email(recipient=cust.email, subject=offer_title, body=offer_body)
        db.add(log)
        results.append({"customer_id": cust.id, "email": cust.email, "status": "sent"})

    db.commit()
    return results
