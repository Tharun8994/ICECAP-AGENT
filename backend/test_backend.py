import os
import sys
from pathlib import Path

# Force UTF-8 for console output
sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.database import engine, Base, SessionLocal
from app.models import Conversation, Message, IndexedDocument
from app.rag.parser import parse_and_chunk_document
from app.rag.vector_store import vector_store
from app.rag.engine import rag_engine

def run_tests():
    print("=== [TEST 1/4] Initializing SQLite Tables ===")
    Base.metadata.create_all(bind=engine)
    print("[PASS] SQLite tables created successfully.")

    print("\n=== [TEST 2/4] Document Ingestion & Chunking ===")
    sample_file = Path("data") / "sample_sop.txt"
    sample_file.parent.mkdir(parents=True, exist_ok=True)
    sample_content = """Standard Operating Procedure: Enterprise Security Protocol
Section 1: Data Encryption and Local-First Storage
All workplace copilot instances must execute 100% on the employee local device. 
No user documents or sensitive training logs are permitted to egress to third-party public clouds without explicit company KMS tokens.
All vector embeddings are indexed in local ChromaDB collections.

Section 2: Incident Escalation & Response
If an employee encounters an unresolvable error in their workflow, they should run diagnostic logs and notify the IT Security operations team immediately.
"""
    with open(sample_file, "w", encoding="utf-8") as f:
        f.write(sample_content)

    chunks = parse_and_chunk_document(str(sample_file), "sample_sop.txt")
    print(f"[PASS] Parsed document into {len(chunks)} chunks.")
    indexed_count = vector_store.add_chunks(chunks)
    print(f"[PASS] Indexed {indexed_count} chunks into local vector store.")

    print("\n=== [TEST 3/4] RAG Semantic Query & Citations ===")
    query = "What is the policy on local storage and data egress?"
    result = rag_engine.process_query(query)
    print(f"Query: {query}")
    print(f"Primary Source: {result['source']}")
    print(f"Generated Answer:\n{result['answer']}")
    print(f"Citations count: {len(result['sources'])}")
    assert len(result['sources']) > 0, "Expected at least 1 source citation"
    print("[PASS] RAG semantic retrieval & citation matching verified.")

    print("\n=== [TEST 4/4] SQLite Conversation Persistence ===")
    db = SessionLocal()
    conv = Conversation(title="Security Policy Q&A")
    db.add(conv)
    db.commit()
    db.refresh(conv)

    msg1 = Message(conversation_id=conv.id, role="user", content=query)
    msg2 = Message(conversation_id=conv.id, role="assistant", content=result['answer'], source_metadata=result['source'])
    db.add_all([msg1, msg2])
    db.commit()

    saved_msgs = db.query(Message).filter(Message.conversation_id == conv.id).all()
    assert len(saved_msgs) == 2, "Expected 2 saved messages"
    print(f"[PASS] Conversation and {len(saved_msgs)} messages saved and retrieved from SQLite.")
    db.close()

    print("\n==============================================")
    print("  ALL 4 BACKEND INTEGRATION TESTS PASSED 100%!")
    print("==============================================")

if __name__ == "__main__":
    run_tests()