"""FastAPI application entry point for Interiors And Furniture AI Backend."""

from collections import defaultdict, deque
from contextlib import asynccontextmanager
import time
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.api.admin import router as admin_router
from app.api.approvals import router as approvals_router
from app.api.auth import router as auth_router
from app.api.business import router as business_router
from app.api.chat import router as chat_router
from app.api.knowledge import router as knowledge_router
from app.api.telegram import router as telegram_router
from app.core.config import get_settings
from app.core.logging import setup_logging
from app.database.session import Base, SessionLocal, engine
from app.models import tables as _tables  # noqa: F401 — register ORM models
from app.schemas.auth import HealthResponse

settings = get_settings()
logger = setup_logging(debug=settings.debug)

# Simple per-IP sliding-window rate limit store (requests in the last 60s)
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize database metadata on startup."""
    Base.metadata.create_all(bind=engine)
    logger.info("Backend started in %s mode", settings.environment)
    yield
    logger.info("Backend shutting down")


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    """Enforce per-IP request rate limiting."""
    client_ip = request.client.host if request.client else "unknown"
    now = time.monotonic()
    bucket = _rate_buckets[client_ip]
    while bucket and now - bucket[0] > 60.0:
        bucket.popleft()
    if len(bucket) >= settings.rate_limit_requests_per_minute:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={"detail": "Rate limit exceeded. Please try again shortly."},
        )
    bucket.append(now)
    return await call_next(request)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Return a clean error response without leaking internal stack traces or secrets."""
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected internal error occurred."},
    )


@app.get("/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    """Verify API and database connectivity."""
    db_status = "ok"
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"
    return HealthResponse(
        status="ok" if db_status == "ok" else "degraded",
        environment=settings.environment,
        database=db_status,
    )


app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(knowledge_router)
app.include_router(approvals_router)
app.include_router(chat_router)
app.include_router(business_router)
app.include_router(telegram_router)
