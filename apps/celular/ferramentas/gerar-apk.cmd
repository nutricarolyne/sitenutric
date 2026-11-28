@echo off
rem Abre o gerar-apk.ps1 sem precisar mudar a politica de scripts do Windows.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0gerar-apk.ps1"
