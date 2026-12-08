@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Instala Node.js LTS desde https://nodejs.org/es/ y vuelve a ejecutar este archivo. & pause & exit /b 1)
if not exist node_modules\.bin\electron.cmd (call npm install --no-audit --no-fund || (pause & exit /b 1))
call npm start
pause
