@echo off
chcp 65001 >nul
cd /d "%~dp0office"
where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js 20 이상이 필요합니다. https://nodejs.org 에서 설치 후 다시 실행하세요.
  pause
  exit /b 1
)
if not exist dist\index.html (
  echo 처음 실행이라 화면을 준비합니다. 1~2분 걸릴 수 있어요...
  call npm install --no-audit --no-fund
  call npm run build
)
node server.js --open %*
pause
