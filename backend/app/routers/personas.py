from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AppSettings
from app.personas.definitions import get_persona_list, get_persona

router = APIRouter(prefix="/api/personas", tags=["Job Personas"])

class SelectPersonaRequest(BaseModel):
    persona_id: str

@router.get("")
def list_personas(db: Session = Depends(get_db)):
    """List all available workplace personas and current active selection."""
    settings = db.query(AppSettings).first()
    active_id = settings.active_persona_id if settings else "general"
    return {
        "active_persona_id": active_id,
        "personas": get_persona_list()
    }

@router.post("/select")
def select_persona(req: SelectPersonaRequest, db: Session = Depends(get_db)):
    """Set the active workplace persona."""
    settings = db.query(AppSettings).first()
    if not settings:
        settings = AppSettings()
        db.add(settings)
    settings.active_persona_id = req.persona_id
    db.commit()
    return {"success": True, "active_persona": get_persona(req.persona_id)}