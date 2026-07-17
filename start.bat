@echo off
echo ============================================
echo   ONGWAAEH ACADEMY - School Management System
echo ============================================
echo.

REM Check if node is available
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH
    pause
    exit /b 1
)

echo [1/3] Seeding database...
cd backend
node seed.js
cd ..

echo.
echo [2/3] Starting server on port 5000...
start /b cmd /c "cd backend && node index.js"

echo.
echo [3/3] Starting frontend on port 3000...
timeout /t 2 /nobreak >nul
cd frontend
start cmd /c "npx vite"

echo.
echo ============================================
echo   Server:  http://localhost:5000
echo   Frontend: http://localhost:3000
echo ============================================
echo.
echo   Demo: admin / password123
echo ============================================
pause
