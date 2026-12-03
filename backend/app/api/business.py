"""Business endpoints for enquiries, projects, quotations, invoices, site visits, and admin orders."""

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.database.session import get_db
from app.models.tables import (
    ActivityLog,
    Approval,
    Customer,
    Enquiry,
    FollowUp,
    Invoice,
    Offer,
    Order,
    Project,
    Quotation,
    SiteVisit,
    User,
)
from app.utils.ids import generate_business_id

router = APIRouter(prefix="/api/v1", tags=["Business"])


class SiteVisitCreate(BaseModel):
    name: str
    phone: str
    email: str
    location: str
    propertyType: str = "Apartment"
    service: str
    preferredDate: str
    preferredTime: str
    notes: str = ""
    consentGiven: bool = True


@router.get("/enquiries")
def list_enquiries(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    customer = db.scalar(select(Customer).where(Customer.user_id == current_user.id))
    q = select(Enquiry).order_by(Enquiry.created_at.desc())
    if current_user.role == "customer" and customer:
        q = q.where(Enquiry.customer_id == customer.id)
    rows = db.scalars(q).all()
    return [
        {
            "id": r.id,
            "customerId": r.customer_id,
            "serviceType": r.service_type,
            "summary": r.summary,
            "status": r.status,
            "conversationId": r.conversation_id,
            "createdAt": r.created_at.isoformat(),
            "lastUpdated": r.updated_at.isoformat(),
        }
        for r in rows
    ]


@router.post("/site-visits", status_code=status.HTTP_201_CREATED)
def create_site_visit(
    payload: SiteVisitCreate,
    db: Session = Depends(get_db),
) -> dict:
    """Create a site-visit request always starting as pending_confirmation."""
    sv_id = generate_business_id("SV")
    sv = SiteVisit(
        id=sv_id,
        name=payload.name,
        phone=payload.phone,
        email=payload.email,
        location=payload.location,
        service=payload.service,
        preferred_date=payload.preferredDate,
        preferred_time=payload.preferredTime,
        status="pending_confirmation",
    )
    db.add(sv)
    db.add(
        Approval(
            id=generate_business_id("APR"),
            approval_type="Site visit/appointment",
            reference_id=sv_id,
            status="pending_approval",
            decision_comment=f"{payload.name} requested {payload.preferredDate} {payload.preferredTime}",
        )
    )
    db.commit()
    return {"id": sv.id, "status": sv.status, "createdAt": sv.created_at.isoformat()}


@router.get("/quotations")
def list_quotations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    customer = db.scalar(select(Customer).where(Customer.user_id == current_user.id))
    q = select(Quotation).order_by(Quotation.created_at.desc())
    if current_user.role == "customer" and customer:
        q = q.where(Quotation.customer_id == customer.id)
    rows = db.scalars(q).all()
    return [
        {
            "id": r.id,
            "customerId": r.customer_id,
            "projectTitle": r.title,
            "status": r.status,
            "notes": r.notes or "",
            "createdAt": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.get("/projects")
def list_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    customer = db.scalar(select(Customer).where(Customer.user_id == current_user.id))
    q = select(Project).order_by(Project.created_at.desc())
    if current_user.role == "customer" and customer:
        q = q.where(Project.customer_id == customer.id)
    rows = db.scalars(q).all()
    return [
        {
            "id": r.id,
            "title": r.title,
            "serviceCategory": r.service_category,
            "currentStage": r.current_stage,
            "progressPercent": r.progress_percent,
            "status": r.status,
        }
        for r in rows
    ]


@router.get("/invoices")
def list_invoices(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict]:
    customer = db.scalar(select(Customer).where(Customer.user_id == current_user.id))
    q = select(Invoice).order_by(Invoice.created_at.desc())
    if current_user.role == "customer" and customer:
        q = q.where(Invoice.customer_id == customer.id)
    rows = db.scalars(q).all()
    return [
        {
            "id": r.id,
            "invoiceNumber": r.invoice_number,
            "amountLabel": r.amount_label,
            "status": r.status,
            "issuedDate": r.created_at.date().isoformat(),
        }
        for r in rows
    ]


@router.get("/admin/stats")
def admin_stats(
    _: User = Depends(require_roles("admin", "owner")),
    db: Session = Depends(get_db),
) -> dict:
    return {
        "totalEnquiries": len(db.scalars(select(Enquiry)).all()),
        "pendingOwnerApprovals": len(
            db.scalars(select(Approval).where(Approval.status == "pending_approval")).all()
        ),
        "activeProjects": len(db.scalars(select(Project)).all()),
        "invoicesSent": len(db.scalars(select(Invoice)).all()),
        "offersCount": len(db.scalars(select(Offer)).all()),
        "followUpsCount": len(db.scalars(select(FollowUp)).all()),
    }


@router.get("/admin/orders")
def list_admin_orders(
    _: User = Depends(require_roles("admin", "owner")),
    db: Session = Depends(get_db),
) -> list[dict]:
    rows = db.scalars(select(Order).order_by(Order.created_at.desc())).all()
    return [
        {
            "id": r.id,
            "customerId": r.customer_id,
            "source": "Telegram" if r.channel == "telegram" else "Website",
            "itemSummary": r.item_summary,
            "approvalStatus": r.approval_status,
            "paymentStatus": r.payment_status,
            "createdAt": r.created_at.isoformat(),
        }
        for r in rows
    ]


@router.post("/admin/orders/{order_id}/approve")
def approve_order(
    order_id: str,
    current_user: User = Depends(require_roles("owner")),
    db: Session = Depends(get_db),
) -> dict:
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    order.approval_status = "approved"
    db.add(
        ActivityLog(
            id=generate_business_id("ACT"),
            category="Order",
            actor=current_user.email,
            event=f"Order {order.id} approved by owner.",
        )
    )
    db.commit()
    return {"id": order.id, "approvalStatus": order.approval_status}
