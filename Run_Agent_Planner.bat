@echo off
echo Starting LocalGravity Agent Planner...
echo Compiling...
call npm.cmd run compile
if %errorlevel% neq 0 (
    echo Compilation Failed!
    pause
    exit /b %errorlevel%
)

echo Starting Debugger...
node out/debug_planner.js
pause
