import subprocess
import shlex
from typing import Dict, Any, List

DANGEROUS_TOKENS = [
    "format", "rmdir /s", "del /f /s", "rm -rf", "reg delete", "diskpart",
    "shutdown", "drop database", "drop table", "truncate", ":(){ :|:& };:"
]

SAFE_COMMAND_PREFIXES = [
    "ping", "ipconfig", "netstat", "git", "dir", "ls", "python", "node",
    "npm", "cargo", "curl", "echo", "hostname", "whoami", "systeminfo"
]

class SafeActionRunner:
    def evaluate_command_safety(self, command_str: str) -> Dict[str, Any]:
        """Checks if a command is safe for execution or requires high-risk warnings."""
        cmd_lower = command_str.lower().strip()

        for token in DANGEROUS_TOKENS:
            if token in cmd_lower:
                return {
                    "is_safe": False,
                    "reason": f"Dangerous operation detected: Contains blacklisted token '{token}'",
                    "risk_level": "BLOCKED"
                }

        is_whitelisted = any(cmd_lower.startswith(prefix) for prefix in SAFE_COMMAND_PREFIXES)

        return {
            "is_safe": True,
            "risk_level": "LOW" if is_whitelisted else "MEDIUM",
            "reason": "Safe diagnostic or development command" if is_whitelisted else "Non-standard command (Requires User Review)"
        }

    def execute_confirmed_command(self, command_str: str, confirmed_by_user: bool = False) -> Dict[str, Any]:
        """Executes a command only with explicit user confirmation and timeout boundaries."""
        safety = self.evaluate_command_safety(command_str)
        if not safety["is_safe"]:
            return {
                "success": False,
                "error": safety["reason"],
                "risk_level": "BLOCKED"
            }

        if not confirmed_by_user:
            return {
                "success": False,
                "error": "Human-in-the-Loop policy: Command requires explicit user confirmation before running.",
                "pending_approval": True,
                "command": command_str,
                "risk_level": safety["risk_level"]
            }

        try:
            # Execute with strict 15s timeout
            result = subprocess.run(
                command_str,
                shell=True,
                capture_output=True,
                text=True,
                timeout=15
            )

            stdout = result.stdout.strip()
            stderr = result.stderr.strip()

            return {
                "success": result.returncode == 0,
                "return_code": result.returncode,
                "output": stdout if stdout else (stderr if stderr else "Command executed successfully with zero output."),
                "error": stderr if result.returncode != 0 else None
            }
        except subprocess.TimeoutExpired:
            return {
                "success": False,
                "error": "Command execution timed out after 15 seconds."
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"Execution failed: {str(e)}"
            }

action_runner = SafeActionRunner()