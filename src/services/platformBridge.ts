import { SCREENSAVERS_DATA } from '../i18n';
import {
  CompileOneClickExeResponse,
  CompileScrResponse,
  ScannedScreensaver,
  SystemDiagnosticsReport,
} from '../types/system';

export function isTauriEnvironment(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

const SIM_POWER_KEY = 'screensaver_sim_display_off_min';
const SIM_SETTINGS_KEY = 'screensaver_sim_system_settings';

export interface NativeSystemSettings {
  is_active: boolean;
  screensaver: string;
  screensaver_path?: string;
  timeout_minutes: number;
  is_secure: boolean;
}

export function getSimulatedDisplayOffMinutes(): number {
  if (typeof window === 'undefined') return 15;
  const raw = localStorage.getItem(SIM_POWER_KEY);
  if (raw !== null) {
    const parsed = parseInt(raw, 10);
    if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
  }
  return 15;
}

export function setSimulatedDisplayOffMinutes(minutes: number): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SIM_POWER_KEY, String(Math.max(0, minutes)));
}

export function saveSimulatedSystemSettings(settings: NativeSystemSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SIM_SETTINGS_KEY, JSON.stringify(settings));
}

export async function fetchSystemSettings(): Promise<NativeSystemSettings | null> {
  if (isTauriEnvironment()) {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<NativeSystemSettings>('get_current_settings');
  }

  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(SIM_SETTINGS_KEY);
    if (raw) {
      try {
        return JSON.parse(raw) as NativeSystemSettings;
      } catch {
        // ignore invalid stored json
      }
    }
  }

  return {
    is_active: true,
    screensaver: 'Mystify.scr',
    screensaver_path: 'C:\\Windows\\System32\\Mystify.scr',
    timeout_minutes: 10,
    is_secure: true,
  };
}

export async function scanScreensaversBridge(): Promise<ScannedScreensaver[]> {
  if (isTauriEnvironment()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const items = await invoke<
        Array<{ id: string; name: string; full_path: string; source: string }>
      >('scan_system_screensavers');

      return items.map((item) => ({
        id: item.id,
        name: item.name,
        fullPath: item.full_path,
        source:
          item.source === 'studio'
            ? 'studio'
            : item.source === 'syswow64'
              ? 'syswow64'
              : item.source === 'system32'
                ? 'system32'
                : 'builtin',
      }));
    } catch (err) {
      console.error('scan_system_screensavers failed:', err);
    }
  }

  return SCREENSAVERS_DATA.filter((s) => s.id !== 'custom').map((s) => ({
    id: s.id,
    name: s.name.ko.split(' (')[0],
    fullPath: `C:\\Windows\\System32\\${s.id}`,
    source: 'builtin',
  }));
}

export async function pickNativeScrFileBridge(): Promise<string | null> {
  if (!isTauriEnvironment()) return null;
  const { invoke } = await import('@tauri-apps/api/core');
  return await invoke<string | null>('pick_scr_file');
}

export async function diagnoseSystemBridge(params: {
  isActive: boolean;
  timeoutMinutes: number;
  simGpoBlocked?: boolean;
  simWakeLock?: boolean;
}): Promise<SystemDiagnosticsReport> {
  const nowStr = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  if (isTauriEnvironment()) {
    const { invoke } = await import('@tauri-apps/api/core');
    const res = await invoke<{
      gpo_blocked: boolean;
      gpo_detail: string;
      display_off_minutes: number;
      has_timeout_conflict: boolean;
      wake_locks: string[];
      native_dll_available: boolean;
      current_timeout_minutes: number;
      is_active: boolean;
    }>('diagnose_system');

    const conflict =
      params.isActive &&
      res.display_off_minutes > 0 &&
      params.timeoutMinutes > 0 &&
      res.display_off_minutes <= params.timeoutMinutes;

    return {
      gpoBlocked: res.gpo_blocked,
      gpoDetail: res.gpo_detail,
      displayOffMinutes: res.display_off_minutes,
      hasTimeoutConflict: conflict || res.has_timeout_conflict,
      wakeLocks: res.wake_locks,
      nativeDllReady: res.native_dll_available,
      currentTimeoutMinutes: params.timeoutMinutes,
      isActive: params.isActive,
      isSimulated: false,
      checkedAt: nowStr,
    };
  }

  const displayOffMinutes = getSimulatedDisplayOffMinutes();
  const hasTimeoutConflict =
    params.isActive &&
    displayOffMinutes > 0 &&
    params.timeoutMinutes > 0 &&
    displayOffMinutes <= params.timeoutMinutes;

  return {
    gpoBlocked: Boolean(params.simGpoBlocked),
    gpoDetail: params.simGpoBlocked
      ? 'HKCU Policy: ScreenSaveActive=0 (Simulated GPO)'
      : '',
    displayOffMinutes,
    hasTimeoutConflict,
    wakeLocks: params.simWakeLock
      ? ['[DISPLAY] Video Playback / Presentation Mode (Simulated)']
      : [],
    nativeDllReady: true,
    currentTimeoutMinutes: params.timeoutMinutes,
    isActive: params.isActive,
    isSimulated: true,
    checkedAt: nowStr,
  };
}

export async function setDisplayOffTimeoutBridge(
  minutes: number,
): Promise<string> {
  if (isTauriEnvironment()) {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<string>('set_display_off_timeout', { minutes });
  }

  setSimulatedDisplayOffMinutes(minutes);
  return minutes === 0
    ? '웹 시뮬레이션: 디스플레이 끄기 시간이 "사용 안 함(0분)"으로 동기화되었습니다.'
    : `웹 시뮬레이션: 디스플레이 끄기 시간이 ${minutes}분으로 동기화되었습니다.`;
}

export async function clearGpoPolicyBridge(): Promise<string> {
  if (isTauriEnvironment()) {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<string>('clear_gpo_policy');
  }

  return '웹 시뮬레이션: 그룹 정책(GPO) 차단 시뮬레이션이 해제되었습니다.';
}

export async function compileScrDirectBridge(
  csSource: string,
  outputName: string,
): Promise<CompileScrResponse> {
  if (!isTauriEnvironment()) {
    throw new Error(
      '네이티브 .scr 빌드는 Windows 데스크톱 앱 전용 기능입니다. 웹에서는 [웹 전체화면 시연] 또는 [HTML5 버전 다운로드]를 이용해 주세요.',
    );
  }

  const { invoke } = await import('@tauri-apps/api/core');
  const res = await invoke<{
    success: boolean;
    file_path: string;
    file_name: string;
    message: string;
  }>('compile_scr_direct', {
    csSource,
    outputName,
  });

  return {
    success: res.success,
    filePath: res.file_path,
    fileName: res.file_name,
    message: res.message,
  };
}

export async function compileOneClickExeBridge(
  csSource: string,
  outputName: string,
): Promise<CompileOneClickExeResponse> {
  if (!isTauriEnvironment()) {
    throw new Error(
      '원클릭 EXE 빌드 및 시스템 적용은 Windows 데스크톱 앱 전용 기능입니다. 설치된 데스크톱 앱에서 실행해 주세요.',
    );
  }

  const { invoke } = await import('@tauri-apps/api/core');
  const res = await invoke<{
    success: boolean;
    exe_path: string;
    exe_file_name: string;
    installed_scr_path: string;
    installed_scr_name: string;
    applied_to_system: boolean;
    message: string;
  }>('compile_one_click_exe', {
    csSource,
    outputName,
  });

  return {
    success: res.success,
    exePath: res.exe_path,
    exeFileName: res.exe_file_name,
    installedScrPath: res.installed_scr_path,
    installedScrName: res.installed_scr_name,
    appliedToSystem: res.applied_to_system,
    message: res.message,
  };
}

export async function installStudioScrBridge(
  csSource: string,
  outputName: string,
): Promise<CompileScrResponse> {
  if (!isTauriEnvironment()) {
    const safeName = (outputName.replace(/[^a-zA-Z0-9_]/g, '') || 'MyScreensaver') + '.scr';
    return {
      success: true,
      filePath: safeName,
      fileName: safeName,
      message: '웹 시뮬레이션 목록에 등록되었습니다.',
    };
  }

  const { invoke } = await import('@tauri-apps/api/core');
  const res = await invoke<{
    success: boolean;
    file_path: string;
    file_name: string;
    message: string;
  }>('install_studio_scr_to_manager', {
    csSource,
    outputName,
  });

  return {
    success: res.success,
    filePath: res.file_path,
    fileName: res.file_name,
    message: res.message,
  };
}

export async function removeStudioScrFileBridge(targetPath: string): Promise<boolean> {
  if (!isTauriEnvironment()) return false;
  try {
    const { invoke } = await import('@tauri-apps/api/core');
    return await invoke<boolean>('remove_studio_scr_file', { targetPath });
  } catch {
    return false;
  }
}
