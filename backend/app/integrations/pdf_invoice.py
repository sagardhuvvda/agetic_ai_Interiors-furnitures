"""Owner-configurable PDF invoice generator using verified business data only."""

from dataclasses import dataclass


@dataclass
class InvoiceTemplateConfig:
    """Owner-configurable invoice settings; never invents GST, address, or terms."""

    company_name: str = "Interiors And Furniture"
    company_address: str = "[PLACEHOLDER: owner to supply address]"
    gst_tax_details: str = "[PLACEHOLDER: owner to supply GST/tax]"
    payment_terms: str = "[PLACEHOLDER: owner to supply payment terms]"
    numbering_prefix: str = "[PLACEHOLDER: INV-]"


def _escape_pdf_text(text: str) -> str:
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def generate_invoice_pdf_bytes(
    invoice_number: str,
    customer_name: str,
    project_title: str,
    amount_label: str,
    config: InvoiceTemplateConfig | None = None,
) -> bytes:
    """Generate a valid single-page PDF invoice from verified and owner-configured data."""
    cfg = config or InvoiceTemplateConfig()
    lines = [
        f"{cfg.company_name} - INVOICE",
        f"Invoice Number: {invoice_number}",
        f"Customer: {customer_name}",
        f"Project: {project_title}",
        f"Amount: {amount_label}",
        f"Company Address: {cfg.company_address}",
        f"GST / Tax: {cfg.gst_tax_details}",
        f"Payment Terms: {cfg.payment_terms}",
    ]

    content_ops = ["BT", "/F1 11 Tf", "50 750 Td", "18 TL"]
    for idx, line in enumerate(lines):
        escaped = _escape_pdf_text(line)
        if idx == 0:
            content_ops.append(f"({escaped}) Tj")
        else:
            content_ops.append(f"T* ({escaped}) Tj")
    content_ops.append("ET")
    stream_data = "\n".join(content_ops).encode("latin-1", errors="replace")

    objects = [
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
        f"4 0 obj\n<< /Length {len(stream_data)} >>\nstream\n".encode("ascii")
        + stream_data
        + b"\nendstream\nendobj\n",
        b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(pdf))
        pdf.extend(obj)

    xref_pos = len(pdf)
    pdf.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode("ascii"))
    for off in offsets[1:]:
        pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    pdf.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode(
            "ascii"
        )
    )
    return bytes(pdf)
