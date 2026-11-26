@echo off
echo ====================================================
echo  Starting BatchBite Platform (Backend + Frontend)
echo ====================================================
echo.

echo Starting Backend API on http://localhost:5000...
start "BatchBite Backend (Port 5000)" cmd /k "cd /d \"%~dp0server\" && npm start"

echo Starting Frontend on http://localhost:5173...
start "BatchBite Frontend (Port 5173)" cmd /k "cd /d \"%~dp0client\" && npm run dev"

echo.
echo ====================================================
echo  Both services launched in separate windows!
echo  Frontend: http://localhost:5173
echo  Backend:  http://localhost:5000
echo.
echo  Demo Owner Account:
echo    Email:    owner@sweetcrust.com
echo    Password: password123
echo.
echo  Demo Customer Account:
echo    Email:    customer@batchbite.com
echo    Password: password123
echo ====================================================
pause
