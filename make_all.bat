@echo off
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  echo Run setup.bat first.
  pause
  exit /b 1
)
rem Renders episodes 2-9, most exam-relevant first (episode 1 is skipped). Videos appear in the output folder.
for %%E in (ep06 ep07 ep02 ep03 ep09 ep05 ep08 ep04) do (
  echo.
  echo ===== %%E =====
  .venv\Scripts\python.exe maker\build.py episodes\%%E.txt
)
echo.
echo All done. Videos are in the output folder.
pause