import os
import time
import threading
from typing import Dict, Any, Optional
from pathlib import Path
from app.config import DATA_DIR
from app.llm.hardware import MODEL_CATALOG

MODELS_DIR = DATA_DIR / "models"
MODELS_DIR.mkdir(parents=True, exist_ok=True)

class ModelDownloadManager:
    def __init__(self):
        self.lock = threading.Lock()
        self.state: Dict[str, Any] = {
            "status": "idle", # idle, downloading, completed, error
            "model_id": None,
            "filename": None,
            "percent": 0.0,
            "downloaded_mb": 0.0,
            "total_mb": 0.0,
            "speed_mbps": 0.0,
            "eta_seconds": 0,
            "error": None
        }
        self.current_thread: Optional[threading.Thread] = None
        self._cancel_flag = False

    def get_state(self) -> Dict[str, Any]:
        with self.lock:
            return dict(self.state)

    def start_download(self, model_id: str) -> Dict[str, Any]:
        with self.lock:
            if self.state["status"] == "downloading":
                return {"success": False, "message": "A download is already in progress"}

            # Search by ID or aliases
            model_info = next((m for m in MODEL_CATALOG if m["id"] == model_id or model_id in m.get("aliases", [])), None)
            if not model_info:
                return {"success": False, "message": f"Unknown model id: {model_id}"}

            self._cancel_flag = False
            self.state = {
                "status": "downloading",
                "model_id": model_info["id"],
                "filename": model_info["filename"],
                "percent": 0.0,
                "downloaded_mb": 0.0,
                "total_mb": model_info["size_gb"] * 1024,
                "speed_mbps": 0.0,
                "eta_seconds": 0,
                "error": None
            }

            self.current_thread = threading.Thread(
                target=self._download_worker,
                args=(model_info,),
                daemon=True
            )
            self.current_thread.start()
            return {"success": True, "message": f"Started downloading {model_info['name']}"}

    def _download_worker(self, model_info: Dict[str, Any]):
        repo_id = model_info["repo_id"]
        filename = model_info["filename"]
        target_path = MODELS_DIR / filename
        temp_path = MODELS_DIR / f"{filename}.part"

        try:
            import urllib.request

            download_url = f"https://huggingface.co/{repo_id}/resolve/main/{filename}"
            req = urllib.request.Request(
                download_url,
                headers={"User-Agent": "AESC-Workplace-Copilot/1.0"}
            )

            start_time = time.time()
            last_calc_time = start_time
            last_bytes = 0

            with urllib.request.urlopen(req, timeout=30) as response, open(temp_path, "wb") as out_file:
                total_size = int(response.info().get("Content-Length", model_info["size_gb"] * 1024 * 1024 * 1024))
                downloaded = 0
                chunk_size = 1024 * 1024 # 1 MB chunks

                while not self._cancel_flag:
                    chunk = response.read(chunk_size)
                    if not chunk:
                        break
                    out_file.write(chunk)
                    downloaded += len(chunk)

                    now = time.time()
                    elapsed_interval = now - last_calc_time

                    if elapsed_interval >= 0.5:
                        speed_bytes_sec = (downloaded - last_bytes) / elapsed_interval if elapsed_interval > 0 else 0
                        speed_mbps = round(speed_bytes_sec / (1024 * 1024), 2)
                        remaining_bytes = max(0, total_size - downloaded)
                        eta = int(remaining_bytes / speed_bytes_sec) if speed_bytes_sec > 0 else 0
                        percent = round((downloaded / total_size) * 100, 1) if total_size > 0 else 0

                        with self.lock:
                            self.state["percent"] = percent
                            self.state["downloaded_mb"] = round(downloaded / (1024 * 1024), 1)
                            self.state["total_mb"] = round(total_size / (1024 * 1024), 1)
                            self.state["speed_mbps"] = speed_mbps
                            self.state["eta_seconds"] = eta

                        last_calc_time = now
                        last_bytes = downloaded

            if self._cancel_flag:
                if temp_path.exists():
                    temp_path.unlink()
                with self.lock:
                    self.state["status"] = "idle"
                    self.state["error"] = "Download cancelled by user"
                return

            if target_path.exists():
                target_path.unlink()
            temp_path.rename(target_path)

            with self.lock:
                self.state["status"] = "completed"
                self.state["percent"] = 100.0
                self.state["downloaded_mb"] = self.state["total_mb"]
                self.state["speed_mbps"] = 0.0
                self.state["eta_seconds"] = 0

        except Exception as e:
            if temp_path.exists():
                try: temp_path.unlink()
                except: pass
            with self.lock:
                self.state["status"] = "error"
                self.state["error"] = str(e)

    def cancel_download(self):
        with self.lock:
            self._cancel_flag = True
            if self.state["status"] == "downloading":
                self.state["status"] = "idle"

download_manager = ModelDownloadManager()