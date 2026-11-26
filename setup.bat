@echo off
echo ====================================================
echo  BatchBite - Home Food Business Management Platform
echo  Automated Dependency Installation and Seeder
echo ====================================================
echo.

echo [1/3] Installing Backend Dependencies (Express, Mongoose, JWT, etc.)...
cd /d "%~dp0server"
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Error installing server dependencies.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [2/3] Seeding Initial Database with Artisan Bakeries, Batches and Orders...
call npm run seed
if %ERRORLEVEL% NEQ 0 (
    echo Seeding failed. Please verify that MongoDB is running locally.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [3/3] Installing Frontend Dependencies (React, Bootstrap 5, Axios, etc.)...
cd /d "%~dp0client"
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo Error installing client dependencies.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo ====================================================
echo  Setup Completed Successfully!
echo  You can now start both servers by running: run_all.bat
echo ====================================================
pause
