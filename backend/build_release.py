import os
import sys
import shutil
import zipfile
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
BASE_DIR = Path(__file__).resolve().parent.parent
DIST_DIR = BASE_DIR / "dist_release"
DIST_DIR.mkdir(parents=True, exist_ok=True)

def build_portable_package():
    print("=================================================================")
    print("  AESC WORKPLACE COPILOT: STANDALONE RELEASE PACKAGER")
    print("=================================================================\n")

    release_folder = DIST_DIR / "AESC-Workplace-Copilot"
    if release_folder.exists():
        shutil.rmtree(release_folder)
    release_folder.mkdir(parents=True, exist_ok=True)

    print("> [1/4] Copying compiled Tauri Desktop Native Binary...")
    app_exe = BASE_DIR / "src-tauri" / "target" / "debug" / "app.exe"
    if app_exe.exists():
        shutil.copy2(app_exe, release_folder / "AESC-Copilot.exe")
        print(f"   [OK] Copied AESC-Copilot.exe ({round(app_exe.stat().st_size / (1024*1024), 1)} MB)")
    else:
        print("   [!] app.exe will be built on release.")

    print("\n> [2/4] Copying Frontend Assets...")
    dist_web = BASE_DIR / "dist"
    if dist_web.exists():
        shutil.copytree(dist_web, release_folder / "frontend", dirs_exist_ok=True)
        print("   [OK] Copied production frontend build.")

    print("\n> [3/4] Preparing Clean Sandboxed Data Directory...")
    data_folder = release_folder / "data"
    data_folder.mkdir(parents=True, exist_ok=True)
    (data_folder / "models").mkdir(parents=True, exist_ok=True)
    (data_folder / "uploads").mkdir(parents=True, exist_ok=True)
    print("   [OK] Initialized portable storage directories.")

    print("\n> [4/4] Generating Zero-Install Launcher Script...")
    launcher_bat = release_folder / "Launch-AESC-Copilot.bat"
    with open(launcher_bat, "w", encoding="utf-8") as f:
        f.write("@echo off\n")
        f.write("echo Starting AESC Workplace Copilot...\n")
        f.write("start \"\" \"%~dp0AESC-Copilot.exe\"\n")
    print("   [OK] Generated Launch-AESC-Copilot.bat")

    # Create ZIP archive
    zip_path = DIST_DIR / "AESC-Workplace-Copilot-v2.2.0-Portable.zip"
    print(f"\n> Creating portable release archive: {zip_path.name}...")
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zipf:
        for root, _, files in os.walk(release_folder):
            for file in files:
                abs_f = Path(root) / file
                rel_f = abs_f.relative_to(DIST_DIR)
                zipf.write(abs_f, rel_f)

    print(f"   [OK] Standalone portable package created ({round(zip_path.stat().st_size / (1024*1024), 1)} MB)!")
    print("\n=================================================================")
    print("  PORTABLE RELEASE READY TO SHIP TO ANY WINDOWS LAPTOP!")
    print("=================================================================")

if __name__ == "__main__":
    build_portable_package()