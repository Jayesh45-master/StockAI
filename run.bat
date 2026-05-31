@echo off
echo ===================================================
echo   Starting PULSE-AI Stock Prediction Dashboard...
echo ===================================================

:: Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH. Please install Node.js first.
    pause
    exit /b 1
)

:: Check for Python
where python >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH. Please install Python first.
    pause
    exit /b 1
)

:: Check if root node_modules exists
if not exist node_modules (
    echo [SETUP] Installing root orchestrator dependencies...
    call npm install --legacy-peer-deps
)

:: Check if virtual environment exists
if not exist .venv (
    echo [SETUP] Creating Python Virtual Environment...
    python -m venv .venv
    echo [SETUP] Installing Backend requirements...
    call .venv\Scripts\pip install -r backend/requirements.txt
)

:: Check if frontend node_modules exists
if not exist frontend\node_modules (
    echo [SETUP] Installing React frontend dependencies...
    call npm install --prefix frontend --legacy-peer-deps
)

echo.
echo ===================================================
echo   Setup Check Complete. Starting dev servers...
echo   Backend will run on http://127.0.0.1:8000
echo   Frontend will run on http://localhost:5173
echo ===================================================
echo.

call npm run dev
