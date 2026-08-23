from fastapi import APIRouter
from pydantic import BaseModel
from app.llm.hardware import get_system_hardware_specs, evaluate_model_compatibility
from app.llm.downloader import download_manager

router = APIRouter(prefix="/api/system", tags=["System & Model Hub"])

class StartDownloadRequest(BaseModel):
    model_id: str

@router.get("/specs")
def get_specs():
    specs = get_system_hardware_specs()
    models = evaluate_model_compatibility(specs)
    return {
        "hardware": specs,
        "models": models
    }

@router.post("/download")
def start_model_download(req: StartDownloadRequest):
    return download_manager.start_download(req.model_id)

@router.get("/download/status")
def get_download_status():
    return download_manager.get_state()

@router.post("/download/cancel")
def cancel_model_download():
    download_manager.cancel_download()
    return {"success": True, "message": "Download cancellation requested."}