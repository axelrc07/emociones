@echo off
setlocal enabledelayedexpansion
title Emotion Detector
cd /d "%~dp0"

echo ========================================
echo   🎭 Emotion Detector — Inicio rapido
echo ========================================
echo.

:: ── Buscar Python versión compatible ──
set PYTHON_CMD=

:: Intentar con py (Windows Python Launcher) — todas las versiones
for %%v in (3.13 3.12 3.11 3.10 3.9 3.8 3.7 3.6) do (
    py -%%v --version >nul 2>&1
    if !errorlevel! equ 0 (
        set PYTHON_CMD=py -%%v
        echo [OK] Python %%v encontrado (via py)
        goto :found_python
    )
)

:: Fallback: python
python --version >nul 2>&1
if %errorlevel% equ 0 (
    set PYTHON_CMD=python
    echo [OK] Python detectado (via python)
    goto :found_python
)

:: Fallback: python3 (Unix) 
python3 --version >nul 2>&1
if %errorlevel% equ 0 (
    set PYTHON_CMD=python3
    echo [OK] Python detectado (via python3)
    goto :found_python
)

echo [ERROR] No se encontro Python compatible ^(se necesita 3.10, 3.11 o 3.12^)
echo         Instalalo desde https://python.org
pause
exit /b 1
:found_python
echo.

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
    echo Creando entorno virtual con %PYTHON_CMD%...
    %PYTHON_CMD% -m venv venv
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
