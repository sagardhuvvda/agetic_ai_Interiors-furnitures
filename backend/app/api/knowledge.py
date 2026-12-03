"""Knowledge base ingestion and grounded Q&A API endpoints."""

from fastapi import APIRouter, Depends, File, UploadFile
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, require_roles
from app.core.safety import validate_upload
from app.database.session import get_db
from app.knowledge_base.rag import KnowledgeBaseService, answer_from_knowledge
from app.models.tables import User
from app.utils.ids import generate_business_id

router = APIRouter(prefix="/api/v1/knowledge", tags=["Knowledge Base"])

_kb_instance: KnowledgeBaseService | None = None


def get_kb_service() -> KnowledgeBaseService:
    global _kb_instance
    if _kb_instance is None:
        _kb_instance = KnowledgeBaseService()
        _kb_instance.ingest_directory("data/knowledge")
    return _kb_instance


class AskRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=1000)


@router.post("/ingest")
async def ingest_document(
    file: UploadFile = File(...),
    _: User = Depends(require_roles("admin", "owner")),
    kb: KnowledgeBaseService = Depends(get_kb_service),
) -> dict[str, str]:
    """Upload and ingest an approved business document after security validation."""
    raw = await file.read()
    filename = file.filename or "document.txt"
    validate_upload(filename, raw)

    text = raw.decode("utf-8", errors="ignore")
    doc_id = generate_business_id("DOC")
    kb.ingest_text(doc_id=doc_id, text=text, source_name=filename)
    return {"status": "ingested", "doc_id": doc_id, "source": filename}


@router.post("/ask")
def ask_knowledge(
    payload: AskRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    kb: KnowledgeBaseService = Depends(get_kb_service),
) -> dict:
    """Answer a question strictly from approved knowledge or escalate to the owner."""
    return answer_from_knowledge(
        db=db,
        kb=kb,
        question=payload.question,
        customer_id=current_user.id,
    )
