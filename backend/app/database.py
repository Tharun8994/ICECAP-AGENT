import os
import sqlite3
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import DATABASE_URL, SQLITE_DB_PATH

# Create database directory if it does not exist
SQLITE_DB_PATH.parent.mkdir(parents=True, exist_ok=True)

# Safe SQLite Migration Helper
def migrate_sqlite_columns():
    """Ensures newly added columns exist in existing SQLite tables without losing user data."""
    if not SQLITE_DB_PATH.exists():
        return

    conn = sqlite3.connect(str(SQLITE_DB_PATH))
    cursor = conn.cursor()

    # 1. app_settings table columns
    try:
        cursor.execute("PRAGMA table_info(app_settings)")
        existing_cols = [row[1] for row in cursor.fetchall()]
        
        new_cols = {
            "cloud_api_keys_pool": "TEXT DEFAULT '[]'",
            "active_persona_id": "VARCHAR(50) DEFAULT 'general'",
            "active_workspace_id": "INTEGER",
            "guardrails_enabled": "BOOLEAN DEFAULT 1"
        }

        for col, col_type in new_cols.items():
            if col not in existing_cols:
                cursor.execute(f"ALTER TABLE app_settings ADD COLUMN {col} {col_type}")

        # 2. conversations table columns
        cursor.execute("PRAGMA table_info(conversations)")
        conv_cols = [row[1] for row in cursor.fetchall()]
        if "persona_id" not in conv_cols:
            cursor.execute("ALTER TABLE conversations ADD COLUMN persona_id VARCHAR(50) DEFAULT 'general'")
        if "workspace_id" not in conv_cols:
            cursor.execute("ALTER TABLE conversations ADD COLUMN workspace_id INTEGER")

        # 3. indexed_documents table columns
        cursor.execute("PRAGMA table_info(indexed_documents)")
        doc_cols = [row[1] for row in cursor.fetchall()]
        if "workspace_id" not in doc_cols:
            cursor.execute("ALTER TABLE indexed_documents ADD COLUMN workspace_id INTEGER")

        conn.commit()
    except Exception as e:
        print(f"Migration notice: {e}")
    finally:
        conn.close()

migrate_sqlite_columns()

# Initialize SQLAlchemy Engine with WAL Mode for Concurrency & Zero File Locks
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    pool_pre_ping=True
)

# Enable SQLite Write-Ahead Logging (WAL)
with engine.connect() as conn:
    conn.exec_driver_sql("PRAGMA journal_mode=WAL;")
    conn.exec_driver_sql("PRAGMA synchronous=NORMAL;")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()