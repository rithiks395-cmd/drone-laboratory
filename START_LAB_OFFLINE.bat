@echo off
title AERO-SPACE VIRTUAL LAB (OFFLINE COLLEGE LABORATORY LAUNCHER)
color 0b
cls
echo =======================================================================
echo          OFFICIAL AEROSPACE VIRTUAL LAB - OFFLINE LAUNCHER
echo =======================================================================
echo.
echo [*] Checking local environment...
cd /d "%~dp0"

echo [*] Launching Aerospace Virtual Laboratory on Offline Localhost...
echo [*] Server Port: 5190
echo.
echo Open Google Chrome or Microsoft Edge and navigate to:
echo   Local PC:    http://localhost:5190/
echo   College LAN: Run 'ipconfig' to find your IPv4 Address
echo.
echo =======================================================================
echo  Keep this terminal window open while students perform the experiments!
echo =======================================================================
echo.

start "" http://localhost:5190/
npx vite --host 0.0.0.0 --port 5190
pause
