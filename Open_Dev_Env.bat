@echo off
echo Attempting to open VS Code...

:: Try "code" in PATH
call code . >nul 2>&1
if %errorlevel% equ 0 goto :success

:: Try "codium" in PATH
call codium . >nul 2>&1
if %errorlevel% equ 0 goto :success

:: Try Standard VS Code Install Paths
if exist "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" (
    "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" .
    goto :success
)

if exist "%PROGRAMFILES%\Microsoft VS Code\Code.exe" (
    "%PROGRAMFILES%\Microsoft VS Code\Code.exe" .
    goto :success
)

if exist "%PROGRAMFILES(x86)%\Microsoft VS Code\Code.exe" (
    "%PROGRAMFILES(x86)%\Microsoft VS Code\Code.exe" .
    goto :success
)

:: If we get here, we failed to find code.exe, so we fallback.
echo.
echo [INFO] VS Code executable not found in PATH or standard locations.
echo [Action] Opening project folder in Windows Explorer...
echo Tip: Right-click the folder and select "Open with Code".
timeout /t 3
start .
exit /b 0

:success
exit
