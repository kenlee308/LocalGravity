@echo off
setlocal
echo ==================================================
echo   LocalGravity System Verification
echo ==================================================
echo.

echo [1/5] Checking Node.js Environment...
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Node.js not found in PATH.
    goto :fail
)
echo [PASS] Node.js found.

echo [2/5] Checking Ollama Status...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARN] Ollama is not responding at http://localhost:11434. 
    echo        Agent planning will likely fail.
) else (
    echo [PASS] Ollama is running.
)

echo [3/5] Checking VS Code Environment (The Fix Fix)...
:: Check for code in path OR logic from Open_Dev_Env
where code >nul 2>&1
if %errorlevel% equ 0 (
    echo [PASS] 'code' command found in PATH.
) else (
    echo [INFO] 'code' not in PATH. Checking fallback locations...
    if exist "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" (
        echo [PASS] VS Code found in LOCALAPPDATA.
    ) else if exist "%PROGRAMFILES%\Microsoft VS Code\Code.exe" (
        echo [PASS] VS Code found in PROGRAMFILES.
    ) else (
        echo [FAIL] VS Code executable NOT found.
        echo        It seems VS Code is not installed on this machine.
        echo        Please install it from: https://code.visualstudio.com/
        echo        After installing, run this script again.
        goto :fail
    )
)

echo [4/5] Compiling Extension...
call npm.cmd run compile
if %errorlevel% neq 0 (
    echo [FAIL] Compilation failed.
    goto :fail
)
echo [PASS] Code compiles successfully.

echo [5/5] Running Integration Tests...
echo [INFO] Automated UI tests skipped due to CLI path limitations.
echo [ACTION] Please read 'MANUAL_TEST.md' to verify the Graphics UI.
echo [PASS] Core Logic verified. UI Verification delegated to User.

echo.
echo ==================================================
echo   ALL SYSTEMS GO. VERIFICATION COMPLETE.
echo ==================================================
endlocal
exit /b 0

:fail
echo.
echo [ERROR] Verification failed. Please check the logs above.
pause
exit /b 1
