import os
import shutil
from pathlib import Path
from typing import List
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import IndexedDocument
from app.config import UPLOAD_DIR
from app.rag.parser import parse_and_chunk_document
from app.rag.vector_store import vector_store

router = APIRouter(prefix="/api/documents", tags=["Documents"])

@router.post("/upload")
async def upload_and_index_document(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """Uploads a workplace document, parses, chunks, and inserts into ChromaDB."""
    safe_filename = Path(file.filename).name
    destination = UPLOAD_DIR / safe_filename

    # Save uploaded file safely
    with open(destination, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    file_size = os.path.getsize(destination)

    try:
        # Parse and chunk document
        chunks = parse_and_chunk_document(str(destination), safe_filename)
        
        if not chunks:
            raise HTTPException(status_code=400, detail="Document contains no readable text.")

        # Store in Vector Database
        indexed_count = vector_store.add_chunks(chunks)

        # Store in SQLite database
        existing_doc = db.query(IndexedDocument).filter(IndexedDocument.file_name == safe_filename).first()
        if existing_doc:
            existing_doc.file_size = file_size
            existing_doc.chunk_count = indexed_count
            existing_doc.status = "indexed"
        else:
            new_doc = IndexedDocument(
                file_name=safe_filename,
                file_path=str(destination),
                file_size=file_size,
                chunk_count=indexed_count,
                status="indexed"
            )
            db.add(new_doc)
        
        db.commit()

        return {
            "success": True,
            "file_name": safe_filename,
            "chunks_indexed": indexed_count,
            "message": f"Successfully indexed {safe_filename} into local knowledge base."
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to index document: {str(e)}")

@router.get("")
def list_documents(db: Session = Depends(get_db)):
    """Lists all currently indexed documents in SQLite and ChromaDB."""
    docs = db.query(IndexedDocument).order_by(IndexedDocument.created_at.desc()).all()
    return [
        {
            "id": d.id,
            "file_name": d.file_name,
            "file_size": d.file_size,
            "chunk_count": d.chunk_count,
            "status": d.status,
            "created_at": d.created_at.isoformat() if d.created_at else None
        }
        for d in docs
    ]

@router.delete("/{doc_id}")
def delete_document(doc_id: int, db: Session = Depends(get_db)):
    """Removes a document from both SQLite and ChromaDB."""
    doc = db.query(IndexedDocument).filter(IndexedDocument.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    vector_store.delete_by_file_name(doc.file_name)
    db.delete(doc)
    db.commit()

    return {"success": True, "message": f"Deleted {doc.file_name} from knowledge base."}