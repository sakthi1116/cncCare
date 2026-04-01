@echo off
REM CNC CARE - Cleanup Script
REM Run this to minimize folder size for distribution

echo Cleaning up CNC CARE project...

REM Remove node_modules if they exist
echo Removing backend/node_modules...
if exist "backend\node_modules" rmdir /s /q "backend\node_modules"

echo Removing frontend/node_modules...
if exist "frontend\node_modules" rmdir /s /q "frontend\node_modules"

REM Remove build artifacts
echo Removing build artifacts...
if exist "frontend\dist" rmdir /s /q "frontend\dist"
if exist "backend\dist" rmdir /s /q "backend\dist"

echo.
echo ✓ Cleanup complete!
echo.
echo To reinstall dependencies, run:
echo   cd backend && npm install
echo   cd frontend && npm install
echo.
pause
