@echo off
echo Starting MEDITWIN AI Unified Prototype...
echo Launching Unified Server (FastAPI + React SPA)...
start "MEDITWIN Unified Server" cmd /k "cd backend && python main.py"

echo.
echo MEDITWIN AI is starting up!
echo - Unified App will be available at: http://localhost:8080
echo.
echo Note: Ensure Ollama is running and you have pulled the model if you want active LLM generations instead of fallbacks:
echo ollama pull biomistral
echo.
pause
