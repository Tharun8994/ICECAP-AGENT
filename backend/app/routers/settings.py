import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AppSettings
from app.llm.hardware import get_system_hardware_specs, evaluate_model_compatibility
from app.llm.fallback import resilient_dispatcher
from app.llm.cloud_adapter import CloudLLMProvider

router = APIRouter(prefix="/api/settings", tags=["Settings"])

class UpdateSettingsRequest(BaseModel):
    active_provider_type: Optional[str] = "local"
    local_model_id: Optional[str] = "gemma-4-e2b"
    cloud_provider: Optional[str] = "gemini"
    cloud_api_key: Optional[str] = ""
    cloud_api_keys_pool: Optional[List[str]] = None
    cloud_model_name: Optional[str] = "gemini-1.5-flash"
    cloud_custom_endpoint: Optional[str] = None
    active_persona_id: Optional[str] = "general"
    active_workspace_id: Optional[int] = None
    temperature: Optional[float] = 0.2
    top_k: Optional[int] = 4

class TestCloudKeyRequest(BaseModel):
    provider: str
    api_key: str
    model_name: Optional[str] = "gemini-1.5-flash"
    custom_endpoint: Optional[str] = None

@router.get("")
def get_settings(db: Session = Depends(get_db)):
    """Retrieve current settings, hardware telemetry, and model catalog."""
    settings = db.query(AppSettings).first()
    if not settings:
        settings = AppSettings()
        db.add(settings)
        db.commit()
        db.refresh(settings)

    hardware = get_system_hardware_specs()
    models = evaluate_model_compatibility(hardware)

    # Parse key pool
    key_pool = []
    if settings.cloud_api_keys_pool:
        try:
            key_pool = json.loads(settings.cloud_api_keys_pool)
        except:
            pass
    if settings.cloud_api_key and settings.cloud_api_key not in key_pool:
        key_pool.insert(0, settings.cloud_api_key)

    # Configure resilient dispatcher
    resilient_dispatcher.configure(
        active_provider_type=settings.active_provider_type,
        cloud_provider=settings.cloud_provider,
        api_keys=key_pool,
        cloud_model_name=settings.cloud_model_name,
        custom_endpoint=settings.cloud_custom_endpoint,
        local_model_id=settings.local_model_id
    )

    return {
        "active_provider_type": settings.active_provider_type,
        "local_model_id": settings.local_model_id,
        "cloud_provider": settings.cloud_provider,
        "cloud_api_key_masked": (settings.cloud_api_key[:6] + "..." + settings.cloud_api_key[-4:]) if settings.cloud_api_key and len(settings.cloud_api_key) > 10 else ("Configured" if settings.cloud_api_key else ""),
        "has_cloud_key": bool(settings.cloud_api_key or key_pool),
        "key_pool_count": len(key_pool),
        "cloud_model_name": settings.cloud_model_name,
        "cloud_custom_endpoint": settings.cloud_custom_endpoint,
        "active_persona_id": settings.active_persona_id,
        "active_workspace_id": settings.active_workspace_id,
        "temperature": settings.temperature,
        "top_k": settings.top_k,
        "hardware": hardware,
        "models": models
    }

@router.post("")
def update_settings(req: UpdateSettingsRequest, db: Session = Depends(get_db)):
    """Save settings and re-configure resilient dispatcher."""
    settings = db.query(AppSettings).first()
    if not settings:
        settings = AppSettings()
        db.add(settings)

    if req.active_provider_type is not None:
        settings.active_provider_type = req.active_provider_type
    if req.local_model_id is not None:
        settings.local_model_id = req.local_model_id
    if req.cloud_provider is not None:
        settings.cloud_provider = req.cloud_provider
    if req.cloud_api_key is not None and req.cloud_api_key.strip():
        settings.cloud_api_key = req.cloud_api_key.strip()
    if req.cloud_api_keys_pool is not None:
        settings.cloud_api_keys_pool = json.dumps(req.cloud_api_keys_pool)
    if req.cloud_model_name is not None:
        settings.cloud_model_name = req.cloud_model_name
    if req.cloud_custom_endpoint is not None:
        settings.cloud_custom_endpoint = req.cloud_custom_endpoint
    if req.active_persona_id is not None:
        settings.active_persona_id = req.active_persona_id
    if req.active_workspace_id is not None:
        settings.active_workspace_id = req.active_workspace_id
    if req.temperature is not None:
        settings.temperature = req.temperature
    if req.top_k is not None:
        settings.top_k = req.top_k

    db.commit()
    db.refresh(settings)

    # Re-sync key pool
    key_pool = []
    if settings.cloud_api_keys_pool:
        try: key_pool = json.loads(settings.cloud_api_keys_pool)
        except: pass
    if settings.cloud_api_key and settings.cloud_api_key not in key_pool:
        key_pool.insert(0, settings.cloud_api_key)

    resilient_dispatcher.configure(
        active_provider_type=settings.active_provider_type,
        cloud_provider=settings.cloud_provider,
        api_keys=key_pool,
        cloud_model_name=settings.cloud_model_name,
        custom_endpoint=settings.cloud_custom_endpoint,
        local_model_id=settings.local_model_id
    )

    return {"success": True, "message": "Settings and Key Pool updated successfully."}

@router.post("/test-cloud")
def test_cloud_connection(req: TestCloudKeyRequest):
    """Test cloud API key with a ping prompt."""
    provider = CloudLLMProvider(
        provider=req.provider,
        api_key=req.api_key,
        model_name=req.model_name or "gemini-1.5-flash",
        custom_endpoint=req.custom_endpoint
    )

    try:
        res = provider.generate(
            prompt="Respond with only the word 'OK' to verify connectivity.",
            context="",
            system_prompt="You are an API connection test validator."
        )
        return {"success": True, "message": "Connection verified! Brain online."}
    except Exception as e:
        return {"success": False, "message": f"Connection test failed: {str(e)}"}