import os
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(Path(__file__).resolve().parent))

from app.database import engine, Base, SessionLocal
from app.models import AppSettings
from app.llm.hardware import get_system_hardware_specs, evaluate_model_compatibility
from app.llm.downloader import download_manager
from app.llm.manager import llm_manager
from app.rag.engine import rag_engine

def run_phase3_tests():
    print("=== [TEST 1/4] Hardware Telemetry & Safety Scanner ===")
    specs = get_system_hardware_specs()
    print(f"Detected: {specs['total_ram_gb']} GB RAM, {specs['cpu_cores']} CPU cores, {specs['free_disk_gb']} GB Free Disk")
    assert specs["total_ram_gb"] > 0, "Expected positive RAM detection"
    assert specs["cpu_cores"] > 0, "Expected positive CPU cores"
    print("[PASS] Hardware inspection verified.")

    print("\n=== [TEST 2/4] Gemma 4 Model Catalog & Compatibility Badges ===")
    models = evaluate_model_compatibility(specs)
    print(f"Catalog has {len(models)} official Gemma 4 models:")
    for m in models:
        print(f" - {m['name']} ({m['size_gb']} GB): {m['compatibility_text']}")
    assert len(models) == 3, "Expected 3 Gemma 4 models in catalog"
    print("[PASS] Model compatibility evaluation verified.")

    print("\n=== [TEST 3/4] In-App Model Download State Machine ===")
    state = download_manager.get_state()
    print(f"Initial State: status={state['status']}, percent={state['percent']}%")
    assert state["status"] in ["idle", "downloading", "completed"], "Valid state"
    print("[PASS] Download state tracker verified.")

    print("\n=== [TEST 4/4] SQLite AppSettings & Hybrid RAG Synthesis ===")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    settings = db.query(AppSettings).first()
    if not settings:
        settings = AppSettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)

    print(f"Active Provider: {settings.active_provider_type}, Local Model: {settings.local_model_id}")
    
    # Run test query through hybrid RAG
    query = "What are the rules for enterprise data security and local execution?"
    res = rag_engine.process_query(query)
    print(f"Query: {query}")
    print(f"Primary Source: {res['source']}")
    print(f"Synthesized Output:\n{res['answer']}")
    assert len(res['sources']) > 0, "Expected sources from indexed document"
    print("[PASS] End-to-End Hybrid RAG with Active Brain verified.")
    db.close()

    print("\n=======================================================")
    print("  ALL 4 PHASE 3 ADVANCED TESTS PASSED WITH 100% SUCCESS!")
    print("=======================================================")

if __name__ == "__main__":
    run_phase3_tests()