from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from app.agentic.runner import action_runner

router = APIRouter(prefix="/api/agentic", tags=["Agentic Safe Execution"])

class CommandEvaluationRequest(BaseModel):
    command: str

class CommandExecutionRequest(BaseModel):
    command: str
    confirmed: bool = False

@router.post("/evaluate")
def evaluate_command(req: CommandEvaluationRequest):
    """Evaluate command safety against enterprise security whitelist/blacklist."""
    return action_runner.evaluate_command_safety(req.command)

@router.post("/execute")
def execute_command(req: CommandExecutionRequest):
    """Execute confirmed command with strict human-in-the-loop validation."""
    return action_runner.execute_confirmed_command(req.command, confirmed_by_user=req.confirmed)