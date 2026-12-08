import { ScreensaverPreset } from '../types/system';

export const BUILT_IN_PRESETS: ScreensaverPreset[] = [
  {
    id: 'security_office',
    name: {
      ko: '보안 업무 모드',
      en: 'Office Security',
    },
    description: {
      ko: '5분 대기 · 해제 시 암호 잠금 · 모니터 끄기 15분',
      en: '5m wait · Password lock · Display off 15m',
    },
    isBuiltIn: true,
    isActive: true,
    screensaver: 'Mystify.scr',
    timeoutMinutes: 5,
    isSecure: true,
    displayOffMinutes: 15,
    includePowerSync: true,
  },
  {
    id: 'oled_shield',
    name: {
      ko: 'OLED 번인 방지',
      en: 'OLED Burn-in Shield',
    },
    description: {
      ko: '3분 대기 · 순수 빈 화면(암전) · 모니터 끄기 10분',
      en: '3m wait · Pure blank screen · Display off 10m',
    },
    isBuiltIn: true,
    isActive: true,
    screensaver: 'scrnsave.scr',
    timeoutMinutes: 3,
    isSecure: false,
    displayOffMinutes: 10,
    includePowerSync: true,
  },
  {
    id: 'presentation_off',
    name: {
      ko: '발표 / 시연 모드',
      en: 'Presentation Mode',
    },
    description: {
      ko: '화면 보호기 꺼짐 · 모니터 꺼짐 방지(0분)',
      en: 'Screensaver off · Keep display awake',
    },
    isBuiltIn: true,
    isActive: false,
    screensaver: 'scrnsave.scr',
    timeoutMinutes: 10,
    isSecure: false,
    displayOffMinutes: 0,
    includePowerSync: true,
  },
  {
    id: 'my_pc_guardian',
    name: {
      ko: '내PC지킴이',
      en: 'My PC Guardian',
    },
    description: {
      ko: '3차원 텍스트(ssText3d.scr) · 10분 대기 · 로그온 화면 표시 · 모니터 끄기 0분',
      en: '3D Text (ssText3d.scr) · 10m wait · Logon screen lock · Display off 0m',
    },
    isBuiltIn: true,
    isActive: true,
    screensaver: 'ssText3d.scr',
    timeoutMinutes: 10,
    isSecure: true,
    displayOffMinutes: 0,
    includePowerSync: true,
  },
];

export const GRANULAR_TIMEOUT_OPTIONS = [0, 1, 2, 3, 5, 10, 15, 20, 30, 45, 60];
export const DISPLAY_OFF_OPTIONS = [0, 1, 3, 5, 10, 15, 20, 30, 45, 60, 120];
