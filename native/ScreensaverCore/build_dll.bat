@echo off
setlocal enabledelayedexpansion

set "NO_PAUSE=0"
if /i "%~1"=="--nopause" set "NO_PAUSE=1"
if /i "%~1"=="/nopause" set "NO_PAUSE=1"

echo ========================================================
echo   ScreensaverCore.dll - Native DLL Build Script
echo ========================================================
echo   Target   : Windows x64 Pure C Native DLL
echo   Developer: AhBiYout (AhBiYout-all) / Copyright: AhBiYout
echo   Company  : cisnet (https://www.cisnet.co.kr)
echo   Blog     : https://ahbiyoutvibe.blogspot.com/
echo   GitHub   : https://github.com/AhBiYout-all
echo ========================================================
echo.

set "OUTPUT_DIR=%~dp0..\..\src-tauri\bin"
if not exist "%OUTPUT_DIR%" mkdir "%OUTPUT_DIR%"

where cl >nul 2>&1
if %errorlevel% neq 0 (
    set "VSWHERE=%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe"
    if exist "!VSWHERE!" (
        for /f "usebackq tokens=*" %%I in (`"!VSWHERE!" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "VS_PATH=%%I"
        if defined VS_PATH if exist "!VS_PATH!\VC\Auxiliary\Build\vcvars64.bat" (
            echo [Compiler] Initializing MSVC x64 environment from !VS_PATH!...
            call "!VS_PATH!\VC\Auxiliary\Build\vcvars64.bat" >nul 2>&1
        )
    )
)

where cl >nul 2>&1
if %errorlevel% equ 0 (
    echo [Compiler] Detected Microsoft Visual C++ Compiler (cl.exe)
    echo [Build] Compiling ScreensaverCore.dll with Static CRT (/MT) and Max Speed (/O2)...

    cl /nologo /O2 /W4 /MT /LD /DSCREENSAVER_CORE_EXPORTS ^
       /Fo"%TEMP%\ScreensaverCore.obj" ^
       "%~dp0src\ScreensaverCore.c" ^
       /link /DEF:"%~dp0ScreensaverCore.def" ^
       /IMPLIB:"%TEMP%\ScreensaverCore.lib" ^
       Advapi32.lib User32.lib Shell32.lib ^
       /OUT:"%OUTPUT_DIR%\ScreensaverCore.dll"

    del /q "%TEMP%\ScreensaverCore.obj" "%TEMP%\ScreensaverCore.lib" "%TEMP%\ScreensaverCore.exp" >nul 2>&1

    if exist "%OUTPUT_DIR%\ScreensaverCore.dll" (
        echo.
        echo [SUCCESS] ScreensaverCore.dll successfully built with MSVC!
        echo Artifact: %OUTPUT_DIR%\ScreensaverCore.dll
        goto done_ok
    )
)

where gcc >nul 2>&1
if %errorlevel% equ 0 (
    echo [Compiler] Detected GCC Compiler (MinGW-w64)
    echo [Build] Compiling ScreensaverCore.dll...

    gcc -shared -O3 -s -Wall -DSCREENSAVER_CORE_EXPORTS ^
        "%~dp0src\ScreensaverCore.c" ^
        "%~dp0ScreensaverCore.def" ^
        -ladvapi32 -luser32 -lshell32 ^
        -o "%OUTPUT_DIR%\ScreensaverCore.dll"

    if %errorlevel% equ 0 if exist "%OUTPUT_DIR%\ScreensaverCore.dll" (
        echo.
        echo [SUCCESS] ScreensaverCore.dll successfully built with GCC!
        echo Artifact: %OUTPUT_DIR%\ScreensaverCore.dll
        goto done_ok
    )
)

echo [Error] Neither cl.exe nor gcc succeeded in building ScreensaverCore.dll.
echo To build ScreensaverCore.dll manually:
echo   1. Open 'x64 Native Tools Command Prompt for VS 2022'
echo   2. Run this script: %~nx0
if "%NO_PAUSE%"=="0" pause
exit /b 1

:done_ok
echo.
if "%NO_PAUSE%"=="0" pause
exit /b 0
