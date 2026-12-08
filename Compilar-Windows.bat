@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Instala Node.js LTS primero desde https://nodejs.org/es/ & pause & exit /b 1)
call npm install --no-audit --no-fund || (pause & exit /b 1)
call npm test || (pause & exit /b 1)
call npm run dist || (pause & exit /b 1)
echo Revisa los archivos EXE de la carpeta dist.
pause
