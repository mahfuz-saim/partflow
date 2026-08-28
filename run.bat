@echo off
setlocal

REM Get the directory where this script is located
set "ROOT_DIR=%~dp0"

echo Starting PartFlow backend and frontend...
echo.

REM Start backend in a new command prompt window
start "PartFlow Backend" cmd /k "cd /d %ROOT_DIR%backend && npm run dev"

REM Start frontend in a new command prompt window
start "PartFlow Frontend" cmd /k "cd /d %ROOT_DIR%frontend && npm run dev"

REM Wait a few seconds to allow servers to start up
timeout /t 8 /nobreak >nul

REM Open frontend in default browser
start "" "http://127.0.0.1:5173"

endlocal
