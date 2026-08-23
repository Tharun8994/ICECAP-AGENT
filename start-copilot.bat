@echo off
title AESC Workplace Copilot Launcher
echo ====================================================
echo   AESC WORKPLACE COPILOT - INSTANT LAUNCHER
echo ====================================================
echo [*] Cleaning stale background processes...
taskkill /F /IM app.exe >nul 2>&1

echo [*] Starting AESC Desktop Application...
npm run tauri
pause