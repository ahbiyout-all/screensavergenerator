import { useState, useEffect, useCallback, useRef } from 'react';
import { SCREENSAVERS_DATA, Language } from '../i18n';
import { BUILT_IN_PRESETS } from '../constants/presets';
import {
  ScannedScreensaver,
  ScreensaverPreset,
  SystemDiagnosticsReport,
} from '../types/system';
import {
  clearGpoPolicyBridge,
  diagnoseSystemBridge,
  fetchSystemSettings,
  getSimulatedDisplayOffMinutes,
  isTauriEnvironment,
  NativeSystemSettings,
  pickNativeScrFileBridge,
  removeStudioScrFileBridge,
  saveSimulatedSystemSettings,
  scanScreensaversBridge,
  setDisplayOffTimeoutBridge,
  setSimulatedDisplayOffMinutes,
} from '../services/platformBridge';

const CUSTOM_PRESETS_KEY = 'screensaver_custom_presets_v1';
const REGISTERED_SCREENSAVERS_KEY = 'screensaver_registered_custom_v1';

export interface RegisteredCustomScreensaver {
  id: string;
  name: {
    ko: string;
    en: string;
  };
}

function getBaseName(pathOrName: string): string {
  const parts = (pathOrName || '').split(/[\\/]/);
  return (parts[parts.length - 1] || pathOrName).toLowerCase();
}

export function useScreensaver(language: Language = 'ko') {
  const [isActive, setIsActive] = useState(true);
  const [screensaver, setScreensaver] = useState('Mystify.scr');
  const [customFile, setCustomFile] = useState<File | null>(null);
  const [customScrPath, setCustomScrPath] = useState<string>('');
  const [timeoutMinutes, setTimeoutMinutes] = useState<number>(10);
  const [isSecure, setIsSecure] = useState(true);

  // Power & Diagnostics states
  const [includePowerSync, setIncludePowerSync] = useState(false);
  const [displayOffMinutes, setDisplayOffMinutes] = useState<number>(() =>
    getSimulatedDisplayOffMinutes(),
  );
  const [diagnostics, setDiagnostics] = useState<SystemDiagnosticsReport | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [simGpoBlocked, setSimGpoBlocked] = useState(false);
  const [simWakeLock, setSimWakeLock] = useState(false);

  // System .scr scan, registered studio/custom .scr & presets
  const [scannedScreensavers, setScannedScreensavers] = useState<ScannedScreensaver[]>([]);
  const [isScanningScr, setIsScanningScr] = useState(false);
  const [extraScreensavers, setExtraScreensavers] = useState<RegisteredCustomScreensaver[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(REGISTERED_SCREENSAVERS_KEY);
        if (raw) return JSON.parse(raw) as RegisteredCustomScreensaver[];
      } catch {
        // ignore invalid storage
      }
    }
    return [];
  });
  const extraScreensaversRef = useRef<RegisteredCustomScreensaver[]>(extraScreensavers);
  useEffect(() => {
    extraScreensaversRef.current = extraScreensavers;
  }, [extraScreensavers]);

  const [customPresets, setCustomPresets] = useState<ScreensaverPreset[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
        if (raw) return JSON.parse(raw) as ScreensaverPreset[];
      } catch {
        // ignore invalid storage
      }
    }
    return [];
  });

  // Web fullscreen preview state
  const [activeWebPreviewScr, setActiveWebPreviewScr] = useState<string | null>(null);

  const [batchScript, setBatchScript] = useState('');
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const [isApplying, setIsApplying] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [systemSettings, setSystemSettings] = useState<NativeSystemSettings | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const refreshDiagnostics = useCallback(
    async (
      overrideActive?: boolean,
      overrideTimeout?: number,
      overrideSimGpo?: boolean,
      overrideSimWake?: boolean,
    ) => {
      setIsDiagnosing(true);
      try {
        const report = await diagnoseSystemBridge({
          isActive: overrideActive ?? isActive,
          timeoutMinutes: overrideTimeout ?? timeoutMinutes,
          simGpoBlocked: overrideSimGpo ?? simGpoBlocked,
          simWakeLock: overrideSimWake ?? simWakeLock,
        });
        setDiagnostics(report);
        setDisplayOffMinutes(report.displayOffMinutes);
      } catch (err) {
        console.error('Diagnostics failed:', err);
      } finally {
        setIsDiagnosing(false);
      }
    },
    [isActive, timeoutMinutes, simGpoBlocked, simWakeLock],
  );

  const refreshScannedScreensavers = useCallback(
    async (notify = false) => {
      setIsScanningScr(true);
      try {
        const items = await scanScreensaversBridge();
        setScannedScreensavers(items);
        if (notify) {
          showToast(
            language === 'en'
              ? `Found ${items.length} screensaver files.`
              : `시스템에서 ${items.length}개의 화면 보호기를 스캔했습니다.`,
          );
        }
      } finally {
        setIsScanningScr(false);
      }
    },
    [language, showToast],
  );

  const refreshSystemSettings = useCallback(async () => {
    try {
      const [settings, scanned] = await Promise.all([
        fetchSystemSettings(),
        scanScreensaversBridge(),
      ]);
      setScannedScreensavers(scanned);

      if (settings) {
        setSystemSettings(settings);
        setIsActive(settings.is_active);

        const targetLower = settings.screensaver.toLowerCase();
        const pathLower = (settings.screensaver_path || '').toLowerCase();
        const targetBase = getBaseName(settings.screensaver_path || settings.screensaver);

        const matchedExtra = extraScreensaversRef.current.find(
          (e) =>
            e.id.toLowerCase() === targetLower ||
            (pathLower && e.id.toLowerCase() === pathLower) ||
            getBaseName(e.id) === targetBase,
        );
        const matchedScanned = scanned.find(
          (s) =>
            s.id.toLowerCase() === targetLower ||
            (pathLower && s.fullPath.toLowerCase() === pathLower) ||
            getBaseName(s.fullPath) === targetBase,
        );
        const matchedBuiltin = SCREENSAVERS_DATA.find(
          (s) => s.id !== 'custom' && s.id.toLowerCase() === targetLower,
        );

        if (matchedBuiltin) {
          setScreensaver(matchedBuiltin.id);
        } else if (matchedScanned && matchedScanned.source === 'studio') {
          setScreensaver(matchedScanned.fullPath);
        } else if (matchedExtra) {
          setScreensaver(matchedExtra.id);
        } else if (matchedScanned) {
          setScreensaver(matchedScanned.id);
        } else if (settings.screensaver) {
          setScreensaver('custom');
          if (settings.screensaver_path) {
            setCustomScrPath(settings.screensaver_path);
          } else {
            setCustomScrPath(settings.screensaver);
          }
        }

        let t = settings.timeout_minutes;
        if (t < 0) t = 0;
        if (t > 60) t = 60;
        setTimeoutMinutes(t);
        setIsSecure(settings.is_secure);
      }
    } catch (err) {
      console.error('Failed to refresh system settings:', err);
    }
  }, []);

  useEffect(() => {
    const initLoad = async () => {
      setIsFetching(true);
      try {
        const [settings, scanned] = await Promise.all([
          fetchSystemSettings(),
          scanScreensaversBridge(),
        ]);

        setScannedScreensavers(scanned);

        if (settings) {
          setSystemSettings(settings);
          setIsActive(settings.is_active);

          const targetLower = settings.screensaver.toLowerCase();
          const pathLower = (settings.screensaver_path || '').toLowerCase();
          const targetBase = getBaseName(settings.screensaver_path || settings.screensaver);

          const matchedBuiltin = SCREENSAVERS_DATA.find(
            (s) => s.id !== 'custom' && s.id.toLowerCase() === targetLower,
          );
          const matchedScanned = scanned.find(
            (s) =>
              s.id.toLowerCase() === targetLower ||
              (pathLower && s.fullPath.toLowerCase() === pathLower) ||
              getBaseName(s.fullPath) === targetBase,
          );
          const matchedExtra = extraScreensaversRef.current.find(
            (e) =>
              e.id.toLowerCase() === targetLower ||
              (pathLower && e.id.toLowerCase() === pathLower) ||
              getBaseName(e.id) === targetBase,
          );

          if (matchedBuiltin) {
            setScreensaver(matchedBuiltin.id);
          } else if (matchedScanned && matchedScanned.source === 'studio') {
            setScreensaver(matchedScanned.fullPath);
          } else if (matchedExtra) {
            setScreensaver(matchedExtra.id);
          } else if (matchedScanned) {
            setScreensaver(matchedScanned.id);
          } else if (settings.screensaver) {
            setScreensaver('custom');
            if (settings.screensaver_path) {
              setCustomScrPath(settings.screensaver_path);
            } else {
              setCustomScrPath(settings.screensaver);
            }
          }

          let t = settings.timeout_minutes;
          if (t < 0) t = 0;
          if (t > 60) t = 60;
          setTimeoutMinutes(t);
          setIsSecure(settings.is_secure);

          const diag = await diagnoseSystemBridge({
            isActive: settings.is_active,
            timeoutMinutes: t,
          });
          setDiagnostics(diag);
          setDisplayOffMinutes(diag.displayOffMinutes);
        }
      } catch (e) {
        console.error('Failed to fetch current settings:', e);
      }
      setIsFetching(false);
    };

    initLoad();
  }, []);

  // Re-evaluate conflict check smoothly when timeout or active changes
  useEffect(() => {
    setDiagnostics((prev) => {
      if (!prev) return prev;
      const hasTimeoutConflict =
        isActive &&
        displayOffMinutes > 0 &&
        timeoutMinutes > 0 &&
        displayOffMinutes <= timeoutMinutes;
      return {
        ...prev,
        isActive,
        currentTimeoutMinutes: timeoutMinutes,
        displayOffMinutes,
        hasTimeoutConflict,
      };
    });
  }, [isActive, timeoutMinutes, displayOffMinutes]);

  const getEffectiveScreensaverTarget = useCallback(() => {
    if (screensaver === 'custom') {
      if (customScrPath) return customScrPath;
      if (customFile) return customFile.name;
      return 'scrnsave.scr';
    }
    const studioMatch = scannedScreensavers.find(
      (s) =>
        s.source === 'studio' &&
        (s.id.toLowerCase() === screensaver.toLowerCase() ||
          s.fullPath.toLowerCase() === screensaver.toLowerCase()),
    );
    if (studioMatch?.fullPath) return studioMatch.fullPath;
    return screensaver;
  }, [screensaver, customScrPath, customFile, scannedScreensavers]);

  const generateScript = useCallback(() => {
    const finalScreensaver = getEffectiveScreensaverTarget();
    const finalTimeout = timeoutMinutes;
    const timeoutSeconds = finalTimeout * 60;

    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dt = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    const isEn = language === 'en';

    let saverText = isEn ? 'Unknown' : '알 수 없음';
    if (!isActive) {
      saverText = isEn ? 'Disabled (Off)' : '꺼짐';
    } else {
      const targetBase = getBaseName(finalScreensaver);
      const found = SCREENSAVERS_DATA.find(
        (s) => s.id !== 'custom' && getBaseName(s.id) === targetBase,
      );
      if (found) {
        saverText = isEn ? found.name.en : found.name.ko.split(' (')[0];
      } else {
        saverText = finalScreensaver;
      }
    }

    const timeoutText = isEn
      ? finalTimeout === 0
        ? `${timeoutSeconds} sec (Immediate)`
        : `${finalTimeout} min`
      : finalTimeout === 0
        ? `${timeoutSeconds}초 (즉시)`
        : `${finalTimeout}분`;

    const secureText = isEn
      ? isSecure
        ? 'Enabled (Password Required)'
        : 'Disabled'
      : isSecure
        ? '암호 보호 사용됨'
        : '암호 보호 꺼짐';

    const activeVal = isActive ? '1' : '0';

    let script = `@echo off\r\n\r\n`;
    script += `chcp 65001 >nul\r\n\r\n`;

    if (isEn) {
      script += `echo ===== Screensaver Setup BAT =====\r\n\r\n`;
      script += `echo Saved At: ${dt}\r\n\r\n`;
      script += `echo Screensaver Status: ${saverText}\r\n\r\n`;
      script += `echo Wait Time: ${timeoutText}\r\n\r\n`;
      script += `echo Password Protection: ${secureText}\r\n\r\n`;

      if (!isActive) {
        script += `echo Saved in disabled state.\r\n\r\n`;
        script += `echo This BAT script will only disable the screensaver.\r\n\r\n`;
      }

      script += `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaveActive /t REG_SZ /d ${activeVal} /f >nul\r\n`;
      script += `if %errorlevel% neq 0 ( echo ERROR: Failed to configure screensaver active state. >&2 & exit /b %errorlevel% )\r\n\r\n`;

      if (isActive) {
        if (getBaseName(finalScreensaver) !== 'scrnsave.scr') {
          script += `reg add "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /t REG_SZ /d "${finalScreensaver}" /f >nul\r\n`;
          script += `if %errorlevel% neq 0 ( echo ERROR: Failed to configure screensaver file path. >&2 & exit /b %errorlevel% )\r\n\r\n`;
        } else {
          script += `reg delete "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /f >nul 2>&1\r\n\r\n`;
        }
        script += `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaveTimeOut /t REG_SZ /d ${timeoutSeconds} /f >nul\r\n`;
        script += `if %errorlevel% neq 0 ( echo ERROR: Failed to configure screensaver timeout. >&2 & exit /b %errorlevel% )\r\n\r\n`;
        script += `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaverIsSecure /t REG_SZ /d ${isSecure ? '1' : '0'} /f >nul\r\n`;
        script += `if %errorlevel% neq 0 ( echo ERROR: Failed to configure password protection. >&2 & exit /b %errorlevel% )\r\n\r\n`;
      } else {
        script += `reg delete "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /f >nul 2>&1\r\n\r\n`;
      }

      if (includePowerSync) {
        script += `REM [Power Plan Sync] Display-off timeout\r\n`;
        script += `echo Syncing Windows display-off timeout (${displayOffMinutes} min)...\r\n`;
        script += `powercfg /change monitor-timeout-ac ${displayOffMinutes} >nul 2>&1\r\n\r\n`;
      }

      script += `REM [Native DLL High-Speed Engine] ScreensaverCore.dll\r\n`;
      script += `set "SC_DLL="\r\n`;
      script += `if exist "%~dp0ScreensaverCore.dll" set "SC_DLL=%~dp0ScreensaverCore.dll"\r\n`;
      script += `if not defined SC_DLL if exist "%LOCALAPPDATA%\\Programs\\화면보호기설정\\ScreensaverCore.dll" set "SC_DLL=%LOCALAPPDATA%\\Programs\\화면보호기설정\\ScreensaverCore.dll"\r\n`;
      script += `if not defined SC_DLL if exist "%ProgramFiles%\\화면보호기설정\\ScreensaverCore.dll" set "SC_DLL=%ProgramFiles%\\화면보호기설정\\ScreensaverCore.dll"\r\n`;
      script += `if defined SC_DLL (\r\n`;
      script += `    echo [Native DLL] Applying settings instantly via ScreensaverCore.dll...\r\n`;
      script += `    rundll32.exe "%SC_DLL%",ApplyScreensaverSettingsRundll32 "active=${activeVal};scr=${finalScreensaver};timeout=${finalTimeout};secure=${isSecure ? '1' : '0'}"\r\n`;
      script += `    goto sync_done\r\n`;
      script += `)\r\n\r\n`;

      script += `echo Synchronizing system parameters...\r\n\r\n`;
      script += `echo $code = '[DllImport("user32.dll")] public static extern bool SystemParametersInfo(uint a, uint b, IntPtr c, uint d);' > "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo Add-Type -MemberDefinition $code -Name 'Win32' -Namespace 'API' -ErrorAction SilentlyContinue >> "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo [API.Win32]::SystemParametersInfo(0x0011, ${activeVal}, [IntPtr]::Zero, 3) >> "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo [API.Win32]::SystemParametersInfo(0x000F, ${timeoutSeconds}, [IntPtr]::Zero, 3) >> "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo [API.Win32]::SystemParametersInfo(0x0077, ${isSecure ? '1' : '0'}, [IntPtr]::Zero, 3) >> "%temp%\\refresh_ss.ps1"\r\n\r\n`;
      script += `powershell -NoProfile -ExecutionPolicy Bypass -File "%temp%\\refresh_ss.ps1" >nul 2>&1\r\n\r\n`;
      script += `if %errorlevel% neq 0 ( rundll32.exe user32.dll,UpdatePerUserSystemParameters )\r\n\r\n`;
      script += `if exist "%temp%\\refresh_ss.ps1" del "%temp%\\refresh_ss.ps1" >nul 2>&1\r\n\r\n`;
      script += `:sync_done\r\n\r\n`;
      script += `if "%~1"=="TAURI_AUTO_APPLY" (\r\n`;
      script += `    exit /b 0\r\n`;
      script += `)\r\n\r\n`;
      script += `echo Done! Screensaver settings have been applied immediately.\r\n\r\n`;
      script += `echo Automatically closing in 10 seconds... (Close this window to exit now)\r\n\r\n`;
      script += `echo Developer: AhBiYout / Copyright: AhBiYout / Company: (주)청운정보시스템 (https://www.cisnet.co.kr)\r\n`;
      script += `echo Official Blog: https://ahbiyoutvibe.blogspot.com/ / GitHub: https://github.com/AhBiYout-all\r\n\r\n`;
      script += `timeout /t 10 >nul 2>&1 || ping 127.0.0.1 -n 11 >nul 2>&1\r\n\r\n`;
      script += `exit /b 0\r\n\r\n`;
    } else {
      script += `echo ===== 화면 보호기 설정 BAT =====\r\n\r\n`;
      script += `echo 저장 시각: ${dt}\r\n\r\n`;
      script += `echo 화면 보호기 상태: ${saverText}\r\n\r\n`;
      script += `echo 대기 시간: ${timeoutText}\r\n\r\n`;
      script += `echo 암호 보호: ${secureText}\r\n\r\n`;

      if (!isActive) {
        script += `echo 현재는 꺼진 상태에서 저장됨\r\n\r\n`;
        script += `echo 이 BAT는 화면보호기 비활성만 수행합니다.\r\n\r\n`;
      }

      script += `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaveActive /t REG_SZ /d ${activeVal} /f >nul\r\n`;
      script += `if %errorlevel% neq 0 ( echo ERROR: Failed to set ScreenSaveActive. >&2 & exit /b %errorlevel% )\r\n\r\n`;

      if (isActive) {
        if (getBaseName(finalScreensaver) !== 'scrnsave.scr') {
          script += `reg add "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /t REG_SZ /d "${finalScreensaver}" /f >nul\r\n`;
          script += `if %errorlevel% neq 0 ( echo ERROR: Failed to set SCRNSAVE.EXE path. >&2 & exit /b %errorlevel% )\r\n\r\n`;
        } else {
          script += `reg delete "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /f >nul 2>&1\r\n\r\n`;
        }
        script += `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaveTimeOut /t REG_SZ /d ${timeoutSeconds} /f >nul\r\n`;
        script += `if %errorlevel% neq 0 ( echo ERROR: Failed to set ScreenSaveTimeOut. >&2 & exit /b %errorlevel% )\r\n\r\n`;
        script += `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaverIsSecure /t REG_SZ /d ${isSecure ? '1' : '0'} /f >nul\r\n`;
        script += `if %errorlevel% neq 0 ( echo ERROR: Failed to set ScreenSaverIsSecure. >&2 & exit /b %errorlevel% )\r\n\r\n`;
      } else {
        script += `reg delete "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /f >nul 2>&1\r\n\r\n`;
      }

      if (includePowerSync) {
        script += `REM [Power Plan Sync] monitor-timeout-ac\r\n`;
        script += `echo [전원 동기화] 모니터 끄기 시간: ${displayOffMinutes}분\r\n`;
        script += `powercfg /change monitor-timeout-ac ${displayOffMinutes} >nul 2>&1\r\n\r\n`;
      }

      script += `REM [Native DLL] ScreensaverCore.dll fast atomic apply\r\n`;
      script += `set "SC_DLL="\r\n`;
      script += `if exist "%~dp0ScreensaverCore.dll" set "SC_DLL=%~dp0ScreensaverCore.dll"\r\n`;
      script += `if not defined SC_DLL if exist "%LOCALAPPDATA%\\Programs\\화면보호기설정\\ScreensaverCore.dll" set "SC_DLL=%LOCALAPPDATA%\\Programs\\화면보호기설정\\ScreensaverCore.dll"\r\n`;
      script += `if not defined SC_DLL if exist "%ProgramFiles%\\화면보호기설정\\ScreensaverCore.dll" set "SC_DLL=%ProgramFiles%\\화면보호기설정\\ScreensaverCore.dll"\r\n`;
      script += `if defined SC_DLL (\r\n`;
      script += `    echo [Native DLL] Applying settings via ScreensaverCore.dll...\r\n`;
      script += `    rundll32.exe "%SC_DLL%",ApplyScreensaverSettingsRundll32 "active=${activeVal};scr=${finalScreensaver};timeout=${finalTimeout};secure=${isSecure ? '1' : '0'}"\r\n`;
      script += `    goto sync_done\r\n`;
      script += `)\r\n\r\n`;

      script += `echo 시스템 설정을 동기화하는 중...\r\n\r\n`;
      script += `echo $code = '[DllImport("user32.dll")] public static extern bool SystemParametersInfo(uint a, uint b, IntPtr c, uint d);' > "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo Add-Type -MemberDefinition $code -Name 'Win32' -Namespace 'API' -ErrorAction SilentlyContinue >> "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo [API.Win32]::SystemParametersInfo(0x0011, ${activeVal}, [IntPtr]::Zero, 3) >> "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo [API.Win32]::SystemParametersInfo(0x000F, ${timeoutSeconds}, [IntPtr]::Zero, 3) >> "%temp%\\refresh_ss.ps1"\r\n`;
      script += `echo [API.Win32]::SystemParametersInfo(0x0077, ${isSecure ? '1' : '0'}, [IntPtr]::Zero, 3) >> "%temp%\\refresh_ss.ps1"\r\n\r\n`;
      script += `powershell -NoProfile -ExecutionPolicy Bypass -File "%temp%\\refresh_ss.ps1" >nul 2>&1\r\n\r\n`;
      script += `if %errorlevel% neq 0 ( rundll32.exe user32.dll,UpdatePerUserSystemParameters )\r\n\r\n`;
      script += `if exist "%temp%\\refresh_ss.ps1" del "%temp%\\refresh_ss.ps1" >nul 2>&1\r\n\r\n`;
      script += `:sync_done\r\n\r\n`;
      script += `if "%~1"=="TAURI_AUTO_APPLY" (\r\n`;
      script += `    exit /b 0\r\n`;
      script += `)\r\n\r\n`;
      script += `echo 완료되었습니다. 설정이 즉시 적용되었습니다.\r\n\r\n`;
      script += `echo 10초후 자동으로 종료 됩니다. (종료하려면 창을 닫으세요)\r\n\r\n`;
      script += `echo 개발자: AhBiYout / 저작권: AhBiYout / 소속회사: (주)청운정보시스템 (https://www.cisnet.co.kr)\r\n`;
      script += `echo 공식 구글 블로그: https://ahbiyoutvibe.blogspot.com/ / GitHub 저장소: https://github.com/AhBiYout-all\r\n\r\n`;
      script += `timeout /t 10 >nul 2>&1 || ping 127.0.0.1 -n 11 >nul 2>&1\r\n\r\n`;
      script += `exit /b 0\r\n\r\n`;
    }

    setBatchScript(script);
  }, [
    getEffectiveScreensaverTarget,
    timeoutMinutes,
    language,
    isActive,
    isSecure,
    includePowerSync,
    displayOffMinutes,
  ]);

  useEffect(() => {
    generateScript();
  }, [generateScript]);

  const handleDownload = async () => {
    const isEn = language === 'en';
    if (isTauriEnvironment()) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const result = await invoke<string>('save_bat_with_dialog', {
          content: batchScript,
        });
        showToast(result);
        return;
      } catch (e: unknown) {
        const msg = String(e);
        if (msg.includes('취소') || msg.includes('canceled') || msg.includes('cancelled')) {
          return;
        }
        console.error('Tauri atomic save failed:', e);
        showToast(isEn ? `Failed to save: ${msg}` : `저장 실패: ${msg}`);
        return;
      }
    }

    try {
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, '0');
      const dt = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
      const filename = `Apply_Screensaver_${dt}.bat`;

      const blob = new Blob([batchScript], { type: 'application/x-bat;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(isEn ? 'Saved to your Downloads folder.' : '브라우저를 통해 다운로드 폴더에 저장되었습니다.');
    } catch (err) {
      console.error('Web download failed:', err);
    }
  };

  const handleApply = async () => {
    const isEn = language === 'en';
    setIsApplying(true);
    if (isTauriEnvironment()) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        await invoke('apply_settings', { script: batchScript });
        showToast(isEn ? 'Settings have been applied successfully.' : '설정이 성공적으로 적용되었습니다.');
        const settings = await invoke<NativeSystemSettings>('get_current_settings');
        setSystemSettings(settings);
        await refreshDiagnostics(settings.is_active, settings.timeout_minutes);
      } catch (e) {
        console.error('Failed to apply settings:', e);
        showToast(isEn ? `Failed to apply settings: ${e}` : `설정 적용 실패: ${e}`);
      }
    } else {
      const nextSim: NativeSystemSettings = {
        is_active: isActive,
        screensaver: getEffectiveScreensaverTarget(),
        screensaver_path: getEffectiveScreensaverTarget(),
        timeout_minutes: timeoutMinutes,
        is_secure: isSecure,
      };
      saveSimulatedSystemSettings(nextSim);
      setSystemSettings(nextSim);
      if (includePowerSync) {
        setSimulatedDisplayOffMinutes(displayOffMinutes);
      }
      await handleDownload();
      showToast(
        isEn
          ? 'Web simulation updated & .BAT script downloaded.'
          : '웹 시뮬레이션 설정이 반영되고 .BAT 파일이 다운로드되었습니다.',
      );
    }
    setIsApplying(false);
  };

  const handleCopy = async () => {
    const isEn = language === 'en';
    try {
      await navigator.clipboard.writeText(batchScript);
      setCopied(true);
      showToast(isEn ? 'Copied to clipboard.' : '복사되었습니다.');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handlePreviewScreensaver = async () => {
    const isEn = language === 'en';
    const finalScreensaver = getEffectiveScreensaverTarget();

    if (isTauriEnvironment()) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const res = await invoke<string>('preview_screensaver', {
          screensaver: finalScreensaver,
        });
        showToast(res);
      } catch (e) {
        showToast(isEn ? `Preview failed: ${e}` : `미리보기 실패: ${e}`);
      }
    } else {
      setActiveWebPreviewScr(finalScreensaver);
    }
  };

  const handlePickNativeCustomScr = async () => {
    if (isTauriEnvironment()) {
      try {
        const selectedPath = await pickNativeScrFileBridge();
        if (selectedPath) {
          setCustomScrPath(selectedPath);
          setScreensaver('custom');
          showToast(
            language === 'en'
              ? `Selected: ${selectedPath}`
              : `선택됨: ${selectedPath}`,
          );
        }
      } catch (err) {
        console.error('Native file pick failed:', err);
      }
    }
  };

  const applyPreset = (preset: ScreensaverPreset) => {
    setIsActive(preset.isActive);
    const targetScr = preset.screensaver || 'scrnsave.scr';
    const isKnown =
      SCREENSAVERS_DATA.some(
        (s) => s.id !== 'custom' && s.id.toLowerCase() === targetScr.toLowerCase(),
      ) ||
      scannedScreensavers.some(
        (s) =>
          s.id.toLowerCase() === targetScr.toLowerCase() ||
          s.fullPath.toLowerCase() === targetScr.toLowerCase(),
      ) ||
      extraScreensaversRef.current.some(
        (e) => e.id.toLowerCase() === targetScr.toLowerCase(),
      );
    if (isKnown) {
      setScreensaver(targetScr);
    } else {
      setScreensaver('custom');
      setCustomScrPath(targetScr);
    }
    setTimeoutMinutes(preset.timeoutMinutes);
    setIsSecure(preset.isSecure);
    setDisplayOffMinutes(preset.displayOffMinutes);
    setIncludePowerSync(preset.includePowerSync);
    showToast(
      `${preset.name[language]} — ${language === 'en' ? 'Preset loaded' : '프리셋이 적용되었습니다'}`,
    );
  };

  const saveCustomPreset = (label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const newPreset: ScreensaverPreset = {
      id: `user_${Date.now()}`,
      name: { ko: trimmed, en: trimmed },
      description: {
        ko: `${isActive ? `${timeoutMinutes}분` : '꺼짐'} · ${isSecure ? '암호' : '잠금없음'}`,
        en: `${isActive ? `${timeoutMinutes}m` : 'Off'} · ${isSecure ? 'Locked' : 'No Lock'}`,
      },
      isBuiltIn: false,
      isActive,
      screensaver: getEffectiveScreensaverTarget(),
      timeoutMinutes,
      isSecure,
      displayOffMinutes,
      includePowerSync,
    };
    const next = [...customPresets, newPreset];
    setCustomPresets(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(next));
    }
    showToast(
      language === 'en' ? 'Custom preset saved.' : '사용자 프리셋이 저장되었습니다.',
    );
  };

  const deleteCustomPreset = (id: string) => {
    const next = customPresets.filter((p) => p.id !== id);
    setCustomPresets(next);
    if (typeof window !== 'undefined') {
      localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(next));
    }
  };

  const autoFixTimeoutConflict = async () => {
    const recommended = isActive ? Math.max(timeoutMinutes + 5, 10) : 15;
    try {
      const msg = await setDisplayOffTimeoutBridge(recommended);
      setDisplayOffMinutes(recommended);
      setIncludePowerSync(true);
      await refreshDiagnostics(isActive, timeoutMinutes);
      showToast(msg);
    } catch (err) {
      showToast(String(err));
    }
  };

  const autoFixGpoPolicy = async () => {
    try {
      const msg = await clearGpoPolicyBridge();
      if (!isTauriEnvironment()) {
        setSimGpoBlocked(false);
        await refreshDiagnostics(isActive, timeoutMinutes, false, simWakeLock);
      } else {
        await refreshDiagnostics(isActive, timeoutMinutes);
      }
      showToast(msg);
    } catch (err) {
      showToast(String(err));
    }
  };

  const autoFixEnableScreensaver = async () => {
    const nextTimeout = timeoutMinutes > 0 ? timeoutMinutes : 10;
    const targetScr = getEffectiveScreensaverTarget();
    setIsActive(true);
    if (timeoutMinutes === 0) {
      setTimeoutMinutes(nextTimeout);
    }
    if (isTauriEnvironment()) {
      try {
        const { invoke } = await import('@tauri-apps/api/core');
        const activeScript = [
          '@echo off',
          'chcp 65001 >nul',
          'reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaveActive /t REG_SZ /d 1 /f >nul',
          getBaseName(targetScr) !== 'scrnsave.scr'
            ? `reg add "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /t REG_SZ /d "${targetScr}" /f >nul`
            : 'reg delete "HKCU\\Control Panel\\Desktop" /v SCRNSAVE.EXE /f >nul 2>&1',
          `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaveTimeOut /t REG_SZ /d ${nextTimeout * 60} /f >nul`,
          `reg add "HKCU\\Control Panel\\Desktop" /v ScreenSaverIsSecure /t REG_SZ /d ${isSecure ? '1' : '0'} /f >nul`,
          'set "SC_DLL="',
          'if exist "%~dp0ScreensaverCore.dll" set "SC_DLL=%~dp0ScreensaverCore.dll"',
          'if not defined SC_DLL if exist "%LOCALAPPDATA%\\Programs\\화면보호기설정\\ScreensaverCore.dll" set "SC_DLL=%LOCALAPPDATA%\\Programs\\화면보호기설정\\ScreensaverCore.dll"',
          'if not defined SC_DLL if exist "%ProgramFiles%\\화면보호기설정\\ScreensaverCore.dll" set "SC_DLL=%ProgramFiles%\\화면보호기설정\\ScreensaverCore.dll"',
          'if defined SC_DLL (',
          `  rundll32.exe "%SC_DLL%",ApplyScreensaverSettingsRundll32 "active=1;scr=${targetScr};timeout=${nextTimeout};secure=${isSecure ? '1' : '0'}"`,
          '  exit /b 0',
          ')',
          'rundll32.exe user32.dll,UpdatePerUserSystemParameters',
          'exit /b 0',
        ].join('\r\n');
        await invoke('apply_settings', { script: activeScript });
        const settings = await invoke<NativeSystemSettings>('get_current_settings');
        setSystemSettings(settings);
        await refreshDiagnostics(true, nextTimeout);
        showToast(
          language === 'en'
            ? 'Screensaver enabled and applied.'
            : '화면 보호기를 켜고 시스템에 즉시 반영했습니다.',
        );
      } catch (err) {
        showToast(String(err));
      }
    } else {
      const nextSim: NativeSystemSettings = {
        is_active: true,
        screensaver: targetScr,
        screensaver_path: targetScr,
        timeout_minutes: nextTimeout,
        is_secure: isSecure,
      };
      saveSimulatedSystemSettings(nextSim);
      setSystemSettings(nextSim);
      await refreshDiagnostics(true, nextTimeout);
      showToast(
        language === 'en'
          ? 'Web simulation: Screensaver enabled.'
          : '웹 시뮬레이션: 화면 보호기가 활성화되었습니다.',
      );
    }
  };

  const autoFixWakeLocks = async () => {
    if (!isTauriEnvironment()) {
      setSimWakeLock(false);
      await refreshDiagnostics(isActive, timeoutMinutes, simGpoBlocked, false);
      showToast(
        language === 'en'
          ? 'Cleared simulated wake lock.'
          : '웹 시뮬레이션 절전 방해 요청을 해제했습니다.',
      );
      return;
    }
    await refreshDiagnostics(isActive, timeoutMinutes);
    showToast(
      language === 'en'
        ? 'Close active media/browser/presentation apps holding wake locks, then re-run diagnostics.'
        : '절전 방해 프로세스(동영상·브라우저·발표 모드 등)를 종료한 뒤 진단을 다시 실행하세요.',
    );
  };

  const autoFixAllIssues = async () => {
    const actions: string[] = [];
    let nextActive = isActive;
    const nextTimeout = isActive ? timeoutMinutes : timeoutMinutes > 0 ? timeoutMinutes : 10;
    let nextSimGpo = simGpoBlocked;
    let nextSimWake = simWakeLock;

    if (!isActive) {
      await autoFixEnableScreensaver();
      nextActive = true;
      actions.push(language === 'en' ? 'Enabled screensaver' : '화면 보호기 켜기');
    }

    if (diagnostics?.hasTimeoutConflict || (displayOffMinutes > 0 && nextTimeout > 0 && displayOffMinutes <= nextTimeout)) {
      const recommended = Math.max(nextTimeout + 5, 10);
      try {
        await setDisplayOffTimeoutBridge(recommended);
        setDisplayOffMinutes(recommended);
        setIncludePowerSync(true);
        actions.push(language === 'en' ? `Display-off -> ${recommended}m` : `모니터 끄기 ${recommended}분`);
      } catch (err) {
        showToast(String(err));
      }
    }

    if (diagnostics?.gpoBlocked) {
      try {
        await clearGpoPolicyBridge();
        if (!isTauriEnvironment()) {
          setSimGpoBlocked(false);
          nextSimGpo = false;
        }
        actions.push(language === 'en' ? 'Cleared GPO policy' : 'GPO 제한 해제');
      } catch (err) {
        showToast(String(err));
      }
    }

    if (!isTauriEnvironment() && (diagnostics?.wakeLocks.length || simWakeLock)) {
      setSimWakeLock(false);
      nextSimWake = false;
      actions.push(language === 'en' ? 'Cleared wake lock' : '절전 방해 해제');
    }

    await refreshDiagnostics(nextActive, nextTimeout, nextSimGpo, nextSimWake);
    if (actions.length > 0) {
      showToast(
        language === 'en'
          ? `Fixed: ${actions.join(', ')}`
          : `일괄 수정 완료: ${actions.join(', ')}`,
      );
    }
  };

  const handleDisplayOffChange = async (minutes: number, applyNow = false) => {
    setDisplayOffMinutes(minutes);
    if (applyNow) {
      try {
        const msg = await setDisplayOffTimeoutBridge(minutes);
        await refreshDiagnostics(isActive, timeoutMinutes);
        showToast(msg);
      } catch (err) {
        showToast(String(err));
      }
    } else {
      setSimulatedDisplayOffMinutes(minutes);
    }
  };

  const registerCustomScreensaver = useCallback(
    (scrFileOrPath: string, displayName: string) => {
      const targetBase = getBaseName(scrFileOrPath);
      const nextItem: RegisteredCustomScreensaver = {
        id: scrFileOrPath,
        name: { ko: displayName, en: displayName },
      };

      setExtraScreensavers((prev) => {
        const filtered = prev.filter(
          (item) =>
            item.id.toLowerCase() !== scrFileOrPath.toLowerCase() &&
            getBaseName(item.id) !== targetBase,
        );
        const next = [...filtered, nextItem];
        extraScreensaversRef.current = next;
        if (typeof window !== 'undefined') {
          localStorage.setItem(REGISTERED_SCREENSAVERS_KEY, JSON.stringify(next));
        }
        return next;
      });

      setScreensaver(scrFileOrPath);

      if (isTauriEnvironment()) {
        scanScreensaversBridge()
          .then((items) => setScannedScreensavers(items))
          .catch(() => {});
      }
    },
    [],
  );

  const removeCustomScreensaver = useCallback(
    async (idOrPath: string) => {
      const targetLower = idOrPath.toLowerCase();
      const targetBase = getBaseName(idOrPath);

      const BUILTIN_SCREENSAVERS = [
        'scrnsave.scr',
        'sstext3d.scr',
        'bubbles.scr',
        'mystify.scr',
        'ribbons.scr',
        'photoscreensaver.scr',
        'aurora.scr',
      ];

      if (BUILTIN_SCREENSAVERS.includes(targetBase)) {
        showToast(
          language === 'ko'
            ? '⚠️ 기본 윈도우 화면 보호기는 제거할 수 없습니다.'
            : '⚠️ Default Windows screensavers cannot be removed.'
        );
        return;
      }

      setExtraScreensavers((prev) => {
        const next = prev.filter(
          (item) =>
            item.id.toLowerCase() !== targetLower &&
            getBaseName(item.id) !== targetBase,
        );
        extraScreensaversRef.current = next;
        if (typeof window !== 'undefined') {
          localStorage.setItem(REGISTERED_SCREENSAVERS_KEY, JSON.stringify(next));
        }
        return next;
      });

      setScannedScreensavers((prev) =>
        prev.filter(
          (s) =>
            !(
              s.source === 'studio' &&
              (s.id.toLowerCase() === targetLower ||
                s.fullPath.toLowerCase() === targetLower ||
                getBaseName(s.fullPath) === targetBase)
            ),
        ),
      );

      if (isTauriEnvironment()) {
        await removeStudioScrFileBridge(idOrPath);
      }

      if (
        screensaver.toLowerCase() === targetLower ||
        getBaseName(screensaver) === targetBase
      ) {
        setScreensaver('ssText3d.scr');
      }
      if (
        customScrPath &&
        (customScrPath.toLowerCase() === targetLower ||
          getBaseName(customScrPath) === targetBase)
      ) {
        setCustomScrPath('');
      }

      showToast(
        language === 'en'
          ? 'Removed screensaver from list.'
          : '화면 보호기 목록에서 제거되었습니다.',
      );
    },
    [screensaver, customScrPath, language, showToast],
  );

  const allPresets = [...BUILT_IN_PRESETS, ...customPresets];

  return {
    isActive,
    setIsActive,
    screensaver,
    setScreensaver,
    customFile,
    setCustomFile,
    customScrPath,
    setCustomScrPath,
    timeoutMinutes,
    setTimeoutMinutes,
    isSecure,
    setIsSecure,
    includePowerSync,
    setIncludePowerSync,
    displayOffMinutes,
    handleDisplayOffChange,
    diagnostics,
    isDiagnosing,
    refreshDiagnostics,
    autoFixTimeoutConflict,
    autoFixGpoPolicy,
    autoFixEnableScreensaver,
    autoFixWakeLocks,
    autoFixAllIssues,
    simGpoBlocked,
    setSimGpoBlocked,
    simWakeLock,
    setSimWakeLock,
    scannedScreensavers,
    extraScreensavers,
    registerCustomScreensaver,
    removeCustomScreensaver,
    isScanningScr,
    refreshScannedScreensavers,
    allPresets,
    applyPreset,
    saveCustomPreset,
    deleteCustomPreset,
    activeWebPreviewScr,
    setActiveWebPreviewScr,
    batchScript,
    copied,
    toastMessage,
    isApplying,
    isFetching,
    systemSettings,
    refreshSystemSettings,
    showToast,
    handleDownload,
    handleCopy,
    handleApply,
    handlePreviewScreensaver,
    handlePickNativeCustomScr,
  };
}
