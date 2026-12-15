@echo off
cd /d "%~dp0"
if not exist node_modules (
  echo Installing dependencies...
  call npm.cmd install
)
echo Starting Route Social...
start "" http://localhost:5173
call npm.cmd run dev
pause
