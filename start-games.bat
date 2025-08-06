@echo off
echo 🚀 Starting Tanner's Game Collection...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found
echo 🌐 Starting game server...
echo 📍 Opening browser at http://localhost:3000
echo.

REM Start the server and open browser (with delay to ensure server starts)
start "" cmd /c "timeout /t 2 >nul && start http://localhost:3000"
node game-server.js 3000

pause 