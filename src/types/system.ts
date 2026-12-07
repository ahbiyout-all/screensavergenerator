export interface ScreensaverPreset {
  id: string;
  name: {
    ko: string;
    en: string;
  };
  description: {
    ko: string;
    en: string;
  };
  isBuiltIn: boolean;
  isActive: boolean;
  screensaver: string;
  timeoutMinutes: number;
  isSecure: boolean;
  displayOffMinutes: number;
  includePowerSync: boolean;
}

export interface ScannedScreensaver {
  id: string;
  name: string;
  fullPath: string;
  source: 'builtin' | 'system32' | 'syswow64' | 'custom' | 'studio';
}

export interface SystemDiagnosticsReport {
  gpoBlocked: boolean;
  gpoDetail: string;
  displayOffMinutes: number;
  hasTimeoutConflict: boolean;
  wakeLocks: string[];
  nativeDllReady: boolean;
  currentTimeoutMinutes: number;
  isActive: boolean;
  isSimulated: boolean;
  checkedAt: string;
}

export interface CompileScrResponse {
  success: boolean;
  filePath: string;
  fileName: string;
  message: string;
}

export interface CompileOneClickExeResponse {
  success: boolean;
  exePath: string;
  exeFileName: string;
  installedScrPath: string;
  installedScrName: string;
  appliedToSystem: boolean;
  message: string;
}
