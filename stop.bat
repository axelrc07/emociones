@echo off
echo Deteniendo servidores...
taskkill /f /fi "WINDOWTITLE eq Backend (FastAPI)" >nul 2>&1
taskkill /f /fi "WINDOWTITLE eq Frontend (Vite + React)" >nul 2>&1
echo Servidores detenidos.
pause
