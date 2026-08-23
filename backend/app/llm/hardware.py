import os
import shutil
import ctypes
from typing import Dict, Any, List
from pathlib import Path
from app.config import DATA_DIR

def get_system_hardware_specs() -> Dict[str, Any]:
    """Inspects host machine RAM, CPU cores, and free disk space safely on Windows."""
    cpu_cores = os.cpu_count() or 4
    total_ram_gb = 8.0
    avail_ram_gb = 4.0
    try:
        class MEMORYSTATUSEX(ctypes.Structure):
            _fields_ = [
                ("dwLength", ctypes.c_ulong),
                ("dwMemoryLoad", ctypes.c_ulong),
                ("ullTotalPhys", ctypes.c_ulonglong),
                ("ullAvailPhys", ctypes.c_ulonglong),
                ("ullTotalPageFile", ctypes.c_ulonglong),
                ("ullAvailPageFile", ctypes.c_ulonglong),
                ("ullTotalVirtual", ctypes.c_ulonglong),
                ("ullAvailVirtual", ctypes.c_ulonglong),
                ("sullAvailExtendedVirtual", ctypes.c_ulonglong),
            ]
        stat = MEMORYSTATUSEX()
        stat.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
        if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stat)):
            total_ram_gb = round(stat.ullTotalPhys / (1024 ** 3), 1)
            avail_ram_gb = round(stat.ullAvailPhys / (1024 ** 3), 1)
    except Exception:
        pass
    free_disk_gb = 50.0
    try:
        total, used, free = shutil.disk_usage(str(DATA_DIR))
        free_disk_gb = round(free / (1024 ** 3), 1)
    except Exception:
        pass
    return {
        "cpu_cores": cpu_cores,
        "total_ram_gb": total_ram_gb,
        "available_ram_gb": avail_ram_gb,
        "free_disk_gb": free_disk_gb,
        "os": "Windows",
        "architecture": "x86_64"
    }

MODEL_CATALOG: List[Dict[str, Any]] = [
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    #  GOOGLE GEMMA 4 FAMILY (April 2026 - LATEST)
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    {
        "id": "gemma-4-e2b",
        "aliases": ["gemma-4-E2B", "gemma4-e2b", "gemma-4-edge-2b"],
        "name": "Google Gemma 4 E2B (Edge Ultra-Light)",
        "tag": "Google DeepMind • Gemma 4 Family (April 2026)",
        "description": "Latest Gemma 4 edge model with Per-Layer Embeddings (PLE). Native multimodal with 256K context, zero battery drain on laptops.",
        "size_gb": 2.9,
        "min_ram_gb": 6.0,
        "rec_ram_gb": 8.0,
        "context_window": "256K tokens",
        "creator": "Google DeepMind",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Instant workplace search, screen diagnostics, SOP lookup, multimodal reasoning on laptops.",
        "repo_id": "unsloth/gemma-4-E2B-it-GGUF",
        "filename": "gemma-4-E2B-it-Q4_K_M.gguf"
    },
    {
        "id": "gemma-4-e4b",
        "aliases": ["gemma-4-E4B", "gemma4-e4b", "gemma-4-edge-4b"],
        "name": "Google Gemma 4 E4B (Edge Enhanced)",
        "tag": "Google DeepMind • Gemma 4 Family (April 2026)",
        "description": "Enhanced Gemma 4 edge reasoner with chain-of-thought verification and 256K multimodal context window.",
        "size_gb": 4.6,
        "min_ram_gb": 8.0,
        "rec_ram_gb": 12.0,
        "context_window": "256K tokens",
        "creator": "Google DeepMind",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Technical debugging, workflow synthesis, contract analysis, multi-document comparison.",
        "repo_id": "unsloth/gemma-4-E4B-it-GGUF",
        "filename": "gemma-4-E4B-it-Q4_K_M.gguf"
    },
    {
        "id": "gemma-4-12b",
        "aliases": ["gemma-4-12B", "gemma4-12b", "gemma-4-unified"],
        "name": "Google Gemma 4 12B (Unified)",
        "tag": "Google DeepMind • Gemma 4 Family (April 2026)",
        "description": "Gemma 4 unified 12B model with advanced agentic workflows, native tool calling, and multimodal vision+audio.",
        "size_gb": 7.1,
        "min_ram_gb": 12.0,
        "rec_ram_gb": 16.0,
        "context_window": "256K tokens",
        "creator": "Google DeepMind",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Complex multi-turn reasoning, agentic tool use, code generation, enterprise document synthesis.",
        "repo_id": "bartowski/gemma-4-12B-it-GGUF",
        "filename": "gemma-4-12B-it-Q4_K_M.gguf"
    },
    {
        "id": "gemma-4-31b",
        "aliases": ["gemma-4-31B", "gemma4-31b", "gemma-4-flagship"],
        "name": "Google Gemma 4 31B (Flagship Dense)",
        "tag": "Google DeepMind • Gemma 4 Family (April 2026)",
        "description": "Google DeepMind's flagship 31B dense model. Exceeds GPT-4o locally with zero cloud data egress and 256K context.",
        "size_gb": 17.1,
        "min_ram_gb": 24.0,
        "rec_ram_gb": 32.0,
        "context_window": "256K tokens",
        "creator": "Google DeepMind",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Frontier enterprise reasoning, exhaustive audits, executive reports on 32GB+ RAM workstations.",
        "repo_id": "unsloth/gemma-4-31B-it-GGUF",
        "filename": "gemma-4-31B-it-Q4_K_M.gguf"
    },
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    #  GOOGLE GEMMA 3 FAMILY (March 2025)
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    {
        "id": "gemma-3-1b",
        "aliases": ["gemma-3-1B", "gemma3-1b"],
        "name": "Google Gemma 3 1B Instruct",
        "tag": "Google DeepMind • Gemma 3 Family (2025)",
        "description": "Ultra-compact Gemma 3 edge model. Runs on minimal hardware with sub-second latency.",
        "size_gb": 0.8,
        "min_ram_gb": 2.5,
        "rec_ram_gb": 4.0,
        "context_window": "32K tokens",
        "creator": "Google DeepMind",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Quick keyword extraction, fast chat, ultra-low spec hardware.",
        "repo_id": "unsloth/gemma-3-1b-it-GGUF",
        "filename": "gemma-3-1b-it-Q4_K_M.gguf"
    },
    {
        "id": "gemma-3-4b",
        "aliases": ["gemma-3-4B", "gemma3-4b"],
        "name": "Google Gemma 3 4B Instruct",
        "tag": "Google DeepMind • Gemma 3 Family (2025)",
        "description": "Balanced Gemma 3 model with native multimodal vision support and strong reasoning.",
        "size_gb": 2.3,
        "min_ram_gb": 5.0,
        "rec_ram_gb": 8.0,
        "context_window": "128K tokens",
        "creator": "Google DeepMind",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Multimodal document analysis, image understanding, balanced workplace reasoning.",
        "repo_id": "unsloth/gemma-3-4b-it-GGUF",
        "filename": "gemma-3-4b-it-Q4_K_M.gguf"
    },
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    #  META LLAMA 3.2 (2024)
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    {
        "id": "llama-3-2-1b",
        "aliases": ["llama-1b", "llama3.2-1b"],
        "name": "Meta Llama 3.2 1B Instruct",
        "tag": "Meta AI • Ultra-Lightweight",
        "description": "Ultra-compact model from Meta AI. Sub-second CPU execution on any laptop with near-zero resource footprint.",
        "size_gb": 0.8,
        "min_ram_gb": 2.5,
        "rec_ram_gb": 4.0,
        "context_window": "4,096 tokens",
        "creator": "Meta AI",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Fast keyword extraction, quick chat responses, low-spec hardware.",
        "repo_id": "bartowski/Llama-3.2-1B-Instruct-GGUF",
        "filename": "Llama-3.2-1B-Instruct-Q4_K_M.gguf"
    },
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    #  MICROSOFT PHI-3.5 (2024)
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    {
        "id": "phi-3-5-mini",
        "aliases": ["phi-3.5", "phi-3-mini"],
        "name": "Microsoft Phi-3.5 Mini Instruct",
        "tag": "Microsoft Research • Dense Logic",
        "description": "Microsoft's 3.8B dense logic powerhouse. Punches above its weight in math and multi-step reasoning with 128K context.",
        "size_gb": 2.2,
        "min_ram_gb": 5.5,
        "rec_ram_gb": 8.0,
        "context_window": "128K tokens",
        "creator": "Microsoft Research",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Math reasoning, logic verification, extended 128K long-context analysis.",
        "repo_id": "bartowski/Phi-3.5-mini-instruct-GGUF",
        "filename": "Phi-3.5-mini-instruct-Q4_K_M.gguf"
    },
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    #  MISTRAL 7B (2024)
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    {
        "id": "mistral-7b-v03",
        "aliases": ["mistral-7b", "mistral-v0.3"],
        "name": "Mistral 7B Instruct v0.3",
        "tag": "Mistral AI • Enterprise Benchmark",
        "description": "The gold standard 7B model from Mistral AI with native function calling and unmatched reasoning fluency.",
        "size_gb": 4.1,
        "min_ram_gb": 8.0,
        "rec_ram_gb": 16.0,
        "context_window": "32K tokens",
        "creator": "Mistral AI",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Corporate correspondence, SOP summarization, general workplace assistance.",
        "repo_id": "bartowski/Mistral-7B-Instruct-v0.3-GGUF",
        "filename": "Mistral-7B-Instruct-v0.3-Q4_K_M.gguf"
    },
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    #  QWEN 2.5 CODER (Alibaba, 2024)
    # ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    {
        "id": "qwen-2-5-coder-15b",
        "aliases": ["qwen-coder", "qwen-2.5-coder"],
        "name": "Qwen 2.5 Coder 1.5B Instruct",
        "tag": "Alibaba Qwen • Ultra-Fast Coding",
        "description": "Ultra-fast code generation model. Highest coding benchmark score for models under 2GB.",
        "size_gb": 0.9,
        "min_ram_gb": 3.0,
        "rec_ram_gb": 6.0,
        "context_window": "32K tokens",
        "creator": "Alibaba Cloud / Qwen",
        "quantization": "Q4_K_M (4-bit Balanced)",
        "best_for": "Fast code autocompletion, SQL query authoring, shell command syntax checking.",
        "repo_id": "bartowski/Qwen2.5-Coder-1.5B-Instruct-GGUF",
        "filename": "Qwen2.5-Coder-1.5B-Instruct-Q4_K_M.gguf"
    }
]

def evaluate_model_compatibility(specs: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Evaluates host system compatibility against the local model catalog."""
    total_ram = specs.get("total_ram_gb", 8.0)
    free_disk = specs.get("free_disk_gb", 20.0)
    models_dir = DATA_DIR / "models"
    evaluated = []
    for model in MODEL_CATALOG:
        m = dict(model)
        filepath = models_dir / m["filename"]
        m["is_downloaded"] = filepath.exists() and filepath.stat().st_size > 1024 * 1024
        if total_ram >= m["rec_ram_gb"] and free_disk >= (m["size_gb"] + 2.0):
            m["status"] = "Optimal"
            m["badge_color"] = "#3fb950"
            m["compatibility_text"] = "100% Compatible (Optimal)"
        elif total_ram >= m["min_ram_gb"] and free_disk >= m["size_gb"]:
            m["status"] = "Supported"
            m["badge_color"] = "#d29922"
            m["compatibility_text"] = "Supported (Standard Speed)"
        else:
            m["status"] = "Insufficient Hardware"
            m["badge_color"] = "#f85149"
            m["compatibility_text"] = f"Requires {m['min_ram_gb']}GB RAM & {m['size_gb']}GB Disk"
        evaluated.append(m)
    return evaluated