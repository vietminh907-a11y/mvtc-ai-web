@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0maychu\maychu.ps1" -Viec mo
if errorlevel 1 pause
