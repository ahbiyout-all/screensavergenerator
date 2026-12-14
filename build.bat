@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ===================================================
echo   AhBiYout Screensaver Setup - Automated Build
echo   Developer: AhBiYout (AhBiYout-all) / Copyright: AhBiYout
echo   Company  : (주)청운정보시스템 (https://www.cisnet.co.kr)
echo   Blog     : https://ahbiyoutvibe.blogspot.com/
echo   GitHub   : https://github.com/AhBiYout-all
echo ===================================================
echo.

set "TARGET_PORT=3036"
set "INPUT_PORT="
set /p "INPUT_PORT=Enter port number [Default 3036]: "
if defined INPUT_PORT set "TARGET_PORT=!INPUT_PORT!"

set "PORT=!TARGET_PORT!"
echo.
echo [Config] Target build port: !TARGET_PORT!
echo.

echo [1/7] Updating Tauri configuration port to !TARGET_PORT!...
call node scripts/update-port.js !TARGET_PORT!
if %errorlevel% neq 0 (
    echo [Warning] Port update script failed, continuing with default configuration.
)
echo.

if not exist "node_modules" (
    echo [Info] node_modules not found. Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Failed to install npm dependencies.
        pause
        exit /b 1
    )
    echo.
)

echo [2/7] Preparing app icon from Windows Screensaver Setup Generator.png...
call node scripts/prepare-icon.js
if %errorlevel% neq 0 (
    echo [Warning] Icon preparation notice, continuing build with existing icons.
)
echo.

echo [3/7] Extracting version from package.json...
for /f "tokens=*" %%A in ('node -p "try { require('./package.json').version } catch(e) { '1.4.24' }"') do set "APP_VERSION=%%A"

if "%APP_VERSION%"=="" set "APP_VERSION=1.4.24"

echo Identified Target Version: v%APP_VERSION%
echo.

echo [4/7] Cleaning previous build artifacts and syncing Rust dependencies...
call npm run clean
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to clean build directories.
    pause
    exit /b 1
)
if exist "src-tauri\Cargo.lock" (
    echo [Rust] Synchronizing tauri crate in Cargo.lock...
    where cargo >nul 2>&1 && (
        pushd src-tauri
        call cargo update -p tauri -p tauri-build >nul 2>&1
        popd
    )
)
echo.

echo [5/7] Compiling native Win32 DLL (ScreensaverCore.dll)...
call native\ScreensaverCore\build_dll.bat --nopause
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to compile native ScreensaverCore.dll.
    pause
    exit /b 1
)
echo.

echo [6/7] Building web assets and compiling Tauri application...
call npm run build
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Web build failed.
    pause
    exit /b 1
)
call npx tauri build --no-bundle
if %errorlevel% neq 0 (
    echo [Notice] Checking if compiled executable exists...
)
echo.

echo [7/7] Generating release artifacts and Inno Setup installer...
call node scripts/copy-release.js %APP_VERSION%
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Failed to generate release artifacts.
    pause
    exit /b 1
)
set "ISCC_EXE="
if exist "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" set "ISCC_EXE=%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe"
if not defined ISCC_EXE if exist "%ProgramFiles%\Inno Setup 6\ISCC.exe" set "ISCC_EXE=%ProgramFiles%\Inno Setup 6\ISCC.exe"
if not defined ISCC_EXE (
    for /f "delims=" %%I in ('where iscc 2^>nul') do if not defined ISCC_EXE set "ISCC_EXE=%%I"
)
if defined ISCC_EXE (
    echo [Installer] Compiling Inno Setup installer via !ISCC_EXE!...
    "!ISCC_EXE!" "installer\screensavergenerator-setup.iss"
    if %errorlevel% neq 0 (
        echo ERROR: Inno Setup compilation failed.
        pause
        exit /b 1
    )
) else (
    echo [Notice] Inno Setup 6 ISCC.exe not found. Skipped installer creation.
)

echo.
echo Build process complete. Press any key to exit.
echo.
pause
