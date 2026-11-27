@echo off
setlocal
cd /d "%~dp0"
echo === Quandale Maker: one-time setup ===
where py >nul 2>nul
if errorlevel 1 (
  echo.
  echo Python is not installed. Open PowerShell and run:
  echo     winget install -e --id Python.Python.3.12
  echo then close this window and double-click setup.bat again.
  pause
  exit /b 1
)
if not exist .venv\Scripts\python.exe (
  echo Creating a private Python environment in this folder...
  py -3.12 -m venv .venv 2>nul
  if not exist .venv\Scripts\python.exe py -3 -m venv .venv
)
if not exist .venv\Scripts\python.exe (
  echo Could not create the Python environment.
  pause
  exit /b 1
)
set PY=.venv\Scripts\python.exe
%PY% -m pip install --upgrade pip
%PY% -m pip install -r requirements.txt
if errorlevel 1 (
  echo Package install failed. If you have Python 3.14 only, install 3.12 with:
  echo     winget install -e --id Python.Python.3.12
  pause
  exit /b 1
)
%PY% -m playwright install chromium
if errorlevel 1 (
  echo Browser install failed. Check your internet connection and run setup.bat again.
  pause
  exit /b 1
)
%PY% maker\get_voices.py
echo.
echo Setup finished. Next: double-click make_ep01.bat
pause
