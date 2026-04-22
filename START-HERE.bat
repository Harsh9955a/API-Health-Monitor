@echo off
setlocal enabledelayedexpansion
title API Health Monitor - Setup
color 0A

echo.
echo  ==========================================
echo       API Health Monitor - Windows
echo  ==========================================
echo.

:: ── Check Node.js ─────────────────────────────────────────
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo  [ERROR] Node.js is NOT installed.
    echo.
    echo  Please install it from:
    echo  https://nodejs.org  (Download the LTS version)
    echo.
    echo  After installing, restart this file.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v 2^>nul') do set NODE_VER=%%v
echo  [OK] Node.js %NODE_VER% found
echo.

:: ── Get script directory (works from anywhere) ────────────
set "ROOT=%~dp0"
set "ROOT=%ROOT:~0,-1%"
set "BACKEND=%ROOT%\backend"
set "FRONTEND=%ROOT%\frontend"

:: ── Install backend dependencies ──────────────────────────
echo  [1/4] Installing backend packages...
echo        (First run downloads MongoDB binary ~70MB - please wait)
echo.
cd /d "%BACKEND%"
call npm install
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  [ERROR] Backend npm install failed.
    echo  Check your internet connection and try again.
    pause
    exit /b 1
)
echo  [OK] Backend packages installed
echo.

:: ── Install frontend dependencies ─────────────────────────
echo  [2/4] Installing frontend packages...
cd /d "%FRONTEND%"
call npm install
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  [ERROR] Frontend npm install failed.
    pause
    exit /b 1
)
echo  [OK] Frontend packages installed
echo.

:: ── Start backend in new window ───────────────────────────
echo  [3/4] Starting backend server on port 5000...
start "API Monitor - Backend (keep open)" cmd /k "color 0B && cd /d "%BACKEND%" && echo  Backend starting... && npm run dev"
timeout /t 4 /nobreak >nul

:: ── Seed demo data ────────────────────────────────────────
echo  [4/4] Seeding demo data...
cd /d "%BACKEND%"
node seed.js
echo.

:: ── Start frontend in new window ──────────────────────────
echo  Starting frontend on port 5173...
start "API Monitor - Frontend (keep open)" cmd /k "color 0D && cd /d "%FRONTEND%" && echo  Frontend starting... && npm run dev"
timeout /t 3 /nobreak >nul

:: ── Open browser ──────────────────────────────────────────
echo  Opening browser...
start "" "http://localhost:5173"

echo.
echo  ==========================================
echo   Everything is running!
echo  ==========================================
echo.
echo   Browser:   http://localhost:5173
echo   Backend:   http://localhost:5000
echo.
echo   Demo login:
echo   Email   :  demo@apimonitor.dev
echo   Password:  demo1234
echo.
echo   Two windows opened (Backend + Frontend).
echo   Keep them open while using the app.
echo.
echo   To run live traffic simulator:
echo   node "%ROOT%\traffic-simulator.js"
echo.
pause
