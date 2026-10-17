@echo off
title UIN-CSIRT Ticketing - Dev Server
cd /d "%~dp0"
echo ================================================
echo   UIN-CSIRT Ticketing System - Development Server
echo ================================================
echo.
echo   Server akan berjalan di: http://localhost:3000
echo   Jangan tutup jendela ini selama menggunakan web.
echo   Tekan CTRL+C untuk menghentikan server.
echo.
echo ================================================
echo.
npm run dev
pause
