from fastapi import APIRouter
from app.vision.capture import screen_engine

router = APIRouter(prefix="/api/vision", tags=["Vision & Screen Capture"])

@router.post("/capture")
def capture_active_viewport():
    """Capture host desktop screen for live visual diagnosis."""
    return screen_engine.capture_screen()