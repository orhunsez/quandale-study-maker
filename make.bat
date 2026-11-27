@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  echo Run setup.bat first.
  pause
  exit /b 1
)
if "%~1"=="" (
  echo Drag an episode .txt file onto make.bat, or type:  make.bat episodes\ep01.txt
  pause
  exit /b 1
)
.venv\Scripts\python.exe maker\build.py %*
echo.
echo Your video is in the "output" folder.
pause
