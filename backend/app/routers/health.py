import platform
from fastapi import APIRouter
import logging

# Suppress noisy health check access logs
logging.getLogger("uvicorn.access").addFilter(
    type("HealthFilter", (), {"filter": lambda self, record: "/health" not in record.getMessage()})()
)
from app.rag.vector_store import vector_store

router = APIRouter(prefix="/health", tags=["Health"])

@router.get("")
def health_check():
    return {
        "status": "healthy",
        "service": "AESC AI Sidecar",
        "engine": "FastAPI + ChromaDB",
        "platform": platform.platform(),
        "indexed_chunks_count": vector_store.get_document_count(),
        "security": {
            "bound_address": "127.0.0.1",
            "egress_allowed": False
        }
    }