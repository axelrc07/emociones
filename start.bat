@echo off
title Emotion Detector
cd /d "%~dp0"

echo ========================================
echo   🎭 Emotion Detector — Inicio rapido
echo ========================================
echo.

:: ── Verificar Python ──
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python no encontrado. Instalalo desde https://python.org
    pause
    exit /b 1
)
echo [OK] Python detectado

:: ── Verificar Node ──
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no encontrado. Instalalo desde https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js detectado
echo.

:: ── Backend ──
echo --- Backend ---
cd backend

if not exist "venv\" (
    echo Creando entorno virtual...
    python -m venv venv
)

echo Activando entorno...
call venv\Scripts\activate.bat

echo Instalando dependencias...
pip install -r requirements.txt -q

echo Iniciando servidor...
start "Emotion Detector - Backend" cmd /c "title Backend (FastAPI) && uvicorn main:app --reload --log-level warning"

cd ..

:: ── Frontend ──
echo.
echo --- Frontend ---
cd frontend

if not exist "node_modules\" (
    echo Instalando dependencias...
    call npm install
)

echo Iniciando servidor...
start "Emotion Detector - Frontend" cmd /c "title Frontend (Vite + React) && npm run dev"

cd ..

echo.
echo ========================================
echo   🟢 Servidores iniciados
echo   Backend:  http://localhost:8000
echo   Frontend: http://localhost:5173
echo ========================================
echo.
echo Cerra esta ventana para detener todo.
pause
