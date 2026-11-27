@echo off
cd /d "%~dp0"
if "%~1"=="" (
  echo Drag an episode .txt file onto preview.bat for a fast, small test video.
  pause
  exit /b 1
)
call make.bat "%~1" --preview
