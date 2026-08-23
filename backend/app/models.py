import json
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.database import Base

class Workspace(Base):
    __tablename__ = "workspaces"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    description = Column(String(512), nullable=True)
    icon = Column(String(50), default="FolderIcon")
    is_default = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    documents = relationship("IndexedDocument", back_populates="workspace", cascade="all, delete-orphan")

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False, default="New Session")
    persona_id = Column(String(50), default="general")
    workspace_id = Column(Integer, ForeignKey("workspaces.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    messages = relationship("Message", back_populates="conversation", cascade="all, delete-orphan")

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=False, index=True)
    role = Column(String(50), nullable=False) # 'user' | 'assistant'
    content = Column(Text, nullable=False)
    source_metadata = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    conversation = relationship("Conversation", back_populates="messages")

class IndexedDocument(Base):
    __tablename__ = "indexed_documents"

    id = Column(Integer, primary_key=True, index=True)
    workspace_id = Column(Integer, ForeignKey("workspaces.id"), nullable=True)
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(1024), nullable=False)
    file_size = Column(Integer, default=0)
    chunk_count = Column(Integer, default=0)
    status = Column(String(50), default="indexed")
    created_at = Column(DateTime, default=datetime.utcnow)

    workspace = relationship("Workspace", back_populates="documents")

class AppSettings(Base):
    __tablename__ = "app_settings"

    id = Column(Integer, primary_key=True, index=True)
    active_provider_type = Column(String(50), default="local") # 'local' | 'cloud'
    local_model_id = Column(String(100), default="gemma-4-e2b")
    cloud_provider = Column(String(50), default="gemini") # 'gemini' | 'openai' | 'anthropic' | 'custom'
    cloud_api_key = Column(String(512), default="")
    cloud_api_keys_pool = Column(Text, default="[]") # JSON list of backup keys
    cloud_model_name = Column(String(100), default="gemini-1.5-flash")
    cloud_custom_endpoint = Column(String(512), nullable=True)
    active_persona_id = Column(String(50), default="general")
    active_workspace_id = Column(Integer, nullable=True) # None = Unified Global Search
    guardrails_enabled = Column(Boolean, default=True)
    temperature = Column(Float, default=0.2)
    top_k = Column(Integer, default=4)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)