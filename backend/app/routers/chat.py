import json
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Conversation, Message, AppSettings
from app.rag.engine import rag_engine

router = APIRouter(prefix="/api", tags=["Chat & Conversations"])

class ChatRequest(BaseModel):
    conversation_id: Optional[int] = None
    query: str
    persona_id: Optional[str] = None
    workspace_id: Optional[int] = None

class NewConversationRequest(BaseModel):
    title: Optional[str] = "New Session"
    persona_id: Optional[str] = "general"
    workspace_id: Optional[int] = None

@router.get("/conversations")
def get_conversations(db: Session = Depends(get_db)):
    """Retrieve all conversations ordered by recent activity."""
    convs = db.query(Conversation).order_by(Conversation.updated_at.desc()).all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "persona_id": c.persona_id,
            "workspace_id": c.workspace_id,
            "created_at": c.created_at.isoformat() if c.created_at else None,
            "updated_at": c.updated_at.isoformat() if c.updated_at else None
        }
        for c in convs
    ]

@router.post("/conversations")
def create_conversation(req: NewConversationRequest, db: Session = Depends(get_db)):
    """Create a new conversation session with selected persona."""
    conv = Conversation(
        title=req.title or "New Session",
        persona_id=req.persona_id or "general",
        workspace_id=req.workspace_id
    )
    db.add(conv)
    db.commit()
    db.refresh(conv)
    return {"id": conv.id, "title": conv.title, "persona_id": conv.persona_id}

@router.get("/conversations/{conv_id}/messages")
def get_conversation_messages(conv_id: int, db: Session = Depends(get_db)):
    """Retrieve all messages for a specific conversation session."""
    conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    msgs = db.query(Message).filter(Message.conversation_id == conv_id).order_by(Message.created_at.asc()).all()
    formatted = []
    for m in msgs:
        sources_list = []
        if m.source_metadata:
            try:
                sources_list = json.loads(m.source_metadata)
            except:
                pass

        formatted.append({
            "id": m.id,
            "role": m.role,
            "content": m.content,
            "source": m.source_metadata if isinstance(m.source_metadata, str) and not sources_list else None,
            "sources": sources_list,
            "created_at": m.created_at.isoformat() if m.created_at else None
        })
    return formatted

@router.delete("/conversations/{conv_id}")
def delete_conversation(conv_id: int, db: Session = Depends(get_db)):
    """Delete a conversation and all attached messages."""
    conv = db.query(Conversation).filter(Conversation.id == conv_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    db.delete(conv)
    db.commit()
    return {"success": True, "message": "Conversation deleted."}

@router.post("/chat")
def submit_chat_query(req: ChatRequest, db: Session = Depends(get_db)):
    """Process user prompt through Enterprise RAG pipeline with Role Persona & Guardrails."""
    # 1. Resolve active settings
    settings = db.query(AppSettings).first()
    active_persona = req.persona_id or (settings.active_persona_id if settings else "general")
    active_ws = req.workspace_id if req.workspace_id is not None else (settings.active_workspace_id if settings else None)

    # 2. Ensure conversation exists
    if req.conversation_id:
        conv = db.query(Conversation).filter(Conversation.id == req.conversation_id).first()
        if not conv:
            conv = Conversation(
                id=req.conversation_id,
                title=req.query[:30] + ("..." if len(req.query) > 30 else ""),
                persona_id=active_persona,
                workspace_id=active_ws
            )
            db.add(conv)
            db.commit()
            db.refresh(conv)
    else:
        conv = Conversation(
            title=req.query[:30] + ("..." if len(req.query) > 30 else ""),
            persona_id=active_persona,
            workspace_id=active_ws
        )
        db.add(conv)
        db.commit()
        db.refresh(conv)

    # 3. Record User Message
    user_msg = Message(
        conversation_id=conv.id,
        role="user",
        content=req.query
    )
    db.add(user_msg)
    db.commit()

    # 4. Execute RAG Retrieval & Synthesis with Persona + Workspace
    rag_result = rag_engine.process_query(
        query=req.query,
        persona_id=active_persona,
        workspace_id=active_ws
    )
    answer = rag_result["answer"]
    primary_source = rag_result["source"]
    sources_json = json.dumps(rag_result["sources"])

    # 5. Record Assistant Message
    assistant_msg = Message(
        conversation_id=conv.id,
        role="assistant",
        content=answer,
        source_metadata=sources_json
    )
    db.add(assistant_msg)
    db.commit()

    return {
        "conversation_id": conv.id,
        "role": "assistant",
        "content": answer,
        "source": primary_source,
        "sources": rag_result["sources"],
        "engine_used": rag_result.get("engine_used", "Local Edge"),
        "fallback_triggered": rag_result.get("fallback_triggered", False),
        "guardrails": rag_result.get("guardrails", {})
    }