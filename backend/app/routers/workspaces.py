from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Workspace, IndexedDocument

router = APIRouter(prefix="/api/workspaces", tags=["Workspaces"])

class CreateWorkspaceRequest(BaseModel):
    name: str
    description: Optional[str] = ""
    icon: Optional[str] = "FolderIcon"

@router.get("")
def list_workspaces(db: Session = Depends(get_db)):
    """List all project workspaces with document counts."""
    workspaces = db.query(Workspace).all()
    if not workspaces:
        # Create default workspace on initial launch
        default_ws = Workspace(name="Main Workspace", description="Default company knowledge store", is_default=True)
        db.add(default_ws)
        db.commit()
        db.refresh(default_ws)
        workspaces = [default_ws]

    result = []
    for ws in workspaces:
        doc_count = db.query(IndexedDocument).filter(IndexedDocument.workspace_id == ws.id).count()
        result.append({
            "id": ws.id,
            "name": ws.name,
            "description": ws.description,
            "icon": ws.icon,
            "is_default": ws.is_default,
            "document_count": doc_count,
            "created_at": ws.created_at.isoformat() if ws.created_at else None
        })

    return result

@router.post("")
def create_workspace(req: CreateWorkspaceRequest, db: Session = Depends(get_db)):
    """Create a new project-isolated knowledge workspace."""
    if not req.name.strip():
        raise HTTPException(status_code=400, detail="Workspace name cannot be empty")

    ws = Workspace(name=req.name.strip(), description=req.description.strip(), icon=req.icon)
    db.add(ws)
    db.commit()
    db.refresh(ws)

    return {"success": True, "workspace": {
        "id": ws.id,
        "name": ws.name,
        "description": ws.description,
        "icon": ws.icon,
        "is_default": ws.is_default
    }}

@router.delete("/{workspace_id}")
def delete_workspace(workspace_id: int, db: Session = Depends(get_db)):
    """Delete a workspace and all attached documents."""
    ws = db.query(Workspace).filter(Workspace.id == workspace_id).first()
    if not ws:
        raise HTTPException(status_code=404, detail="Workspace not found")
    if ws.is_default:
        raise HTTPException(status_code=400, detail="Cannot delete default workspace")

    db.delete(ws)
    db.commit()
    return {"success": True, "message": f"Workspace {workspace_id} deleted."}