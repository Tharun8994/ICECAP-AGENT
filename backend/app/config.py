import os
from pathlib import Path

# Restrict CPU thread pinning to prevent laptop overheating
os.environ["OMP_NUM_THREADS"] = "2"
os.environ["MKL_NUM_THREADS"] = "2"
os.environ["OPENBLAS_NUM_THREADS"] = "2"
os.environ["VECLIB_MAXIMUM_THREADS"] = "2"
os.environ["NUMEXPR_NUM_THREADS"] = "2"

# Base Paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

# Storage paths (Isolated and safe)
SQLITE_DB_PATH = DATA_DIR / "aesc_copilot.db"
DATABASE_URL = f"sqlite:///{SQLITE_DB_PATH}"
CHROMA_DB_PATH = str(DATA_DIR / "chroma_db")
UPLOAD_DIR = DATA_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Server & Security Settings
HOST = "127.0.0.1" # Strictly localhost (loopback only)
PORT = 8000
ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "tauri://localhost",
    "http://tauri.localhost",
    "https://tauri.localhost",
]

# Local Embedding Model
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
TOP_K_RESULTS = 4