@echo off
title NutriRescue — Launching Local Micro-Donation Server...
echo ========================================================
echo   Launching NutriRescue Logistics Platform (Infomatrix)
echo ========================================================
powershell -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
