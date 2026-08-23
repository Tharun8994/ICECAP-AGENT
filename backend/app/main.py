import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import ALLOWED_ORIGINS, HOST, PORT
from app.database import engine, Base
from app.routers import health, documents, chat, settings, system, personas, workspaces, vision, agentic

# Initialize local SQLite tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AESC AI Cognitive Engine",
    description="Universal Local AI Workplace Support Sidecar with Vision, Personas & Guardrails",
    version="2.2.0"
)

# CORS Policy - strictly allow local frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(health.router)
app.include_router(documents.router)
app.include_router(chat.router)
app.include_router(settings.router)
app.include_router(system.router)
app.include_router(personas.router)
app.include_router(workspaces.router)
app.include_router(vision.router)
app.include_router(agentic.router)

@app.get("/")
def root():
    return {
        "engine": "AESC AI Workplace Support Copilot",
        "version": "2.2.0",
        "status": "online",
        "architecture": "Zero Data Leakage Local-First Engine with Vision, Personas & Human-in-the-Loop Safe Execution",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    uvicorn.run("app.main:app", host=HOST, port=PORT, reload=False)