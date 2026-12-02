@echo off
title Goose Tracker setup
cd /d "%~dp0"
node scripts\goose.mjs setup
echo.
pause
