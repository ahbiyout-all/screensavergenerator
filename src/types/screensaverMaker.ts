import {
  APP_VERSION,
  BLOG_URL,
  COMPANY_NAME,
  COMPANY_URL,
  COPYRIGHT_TEXT,
  DEVELOPER_NAME,
  GITHUB_PROFILE_URL,
} from '../version';

export type ScrTemplateType =
  | 'matrix'
  | 'starfield'
  | 'clock'
  | 'neon_waves'
  | 'bouncing'
  | 'image_showcase';

export type ImageMotionMode = 'bounce' | 'float' | 'pulse';

export type ClockDesignStyle =
  | 'minimal'
  | 'analog_classic'
  | 'flip_card'
  | 'radial_ring'
  | 'editorial_calendar';

export type ClockDateFormat =
  | 'full_kr'
  | 'iso_day'
  | 'dot_kr'
  | 'eng_editorial';

export interface ScrMakerConfig {
  template: ScrTemplateType;
  title: string;
  outputName: string;
  templateOutputNames: Record<ScrTemplateType, string>;

  // Matrix options
  matrixCharColor: string;
  matrixSpeed: number;
  matrixCharSize: number;
  matrixCustomText: string;

  // Starfield options
  starCount: number;
  starSpeed: number;
  starColor: string;
  starWarpEffect: boolean;

  // Clock options
  clockDesign: ClockDesignStyle;
  clockDateFormat: ClockDateFormat;
  clockFormat24h: boolean;
  clockShowSeconds: boolean;
  clockShowDate: boolean;
  clockFontColor: string;
  clockAccentColor: string;
  clockFontSize: number;
  clockCustomMessage: string;
  clockFlipAnimation: boolean;

  // Neon Waves
  waveColor1: string;
  waveColor2: string;
  waveSpeed: number;
  waveCount: number;

  // Bouncing Logo/Text
  bouncingText: string;
  bouncingTextColor: string;
  bouncingSpeed: number;
  bouncingSize: number;

  // Custom Image Showcase options
  customImageDataUrl: string;
  customImageName: string;
  imageMotionMode: ImageMotionMode;
  imageScale: number;
  imageOpacity: number;
  imageSpeed: number;
  imageCaption: string;
  imageAccentColor: string;

  // Bottom-right translucent watermark
  watermarkEnabled: boolean;
  watermarkText: string;
  watermarkOpacity: number;

  // Windows PE File Properties -> Details (AssemblyInfo)
  peTitle: string;
  peDescription: string;
  peCompany: string;
  peProduct: string;
  peVersion: string;
  peCopyright: string;
  peTrademark: string;

  // General & Multi-Monitor options
  exitOnMouseMove: boolean;
  exitOnKeyPress: boolean;
  targetFramework: 'net48' | 'netcore' | 'c_win32';
  multiMonitorMode: 'all_screens' | 'primary_active_black_secondary';
}

export const WATERMARK_PRO_LOCKED = true;
export const PE_METADATA_PRO_LOCKED = true;

export const DEFAULT_WATERMARK = {
  watermarkEnabled: true,
  watermarkText: BLOG_URL,
  watermarkOpacity: 45,
};

export const DEFAULT_PE_METADATA = {
  peTitle: 'MyScreensaver',
  peDescription: `개발자: ${DEVELOPER_NAME} | 공식 블로그: ${BLOG_URL} | GitHub: ${GITHUB_PROFILE_URL}`,
  peCompany: DEVELOPER_NAME,
  peProduct: 'Screensaver Generator Studio',
  peVersion: `${APP_VERSION}.0`,
  peCopyright: DEVELOPER_NAME,
  peTrademark: `${GITHUB_PROFILE_URL} · ${BLOG_URL}`,
};

export function resolveLinkedPeTitle(outputName: string): string {
  const trimmed = (outputName || '').trim();
  return trimmed.length > 0 ? trimmed : DEFAULT_PE_METADATA.peTitle;
}

export const DEFAULT_SCR_CONFIG: ScrMakerConfig = {
  template: 'matrix',
  title: 'My Custom Screensaver',
  outputName: 'MatrixRainScreensaver',
  templateOutputNames: {
    matrix: 'MatrixRainScreensaver',
    starfield: 'StarfieldWarp',
    clock: 'ClockScreensaver',
    neon_waves: 'NeonMesh',
    bouncing: 'BouncingDVD',
    image_showcase: 'MyLogoScreensaver',
  },

  matrixCharColor: '#00FF66',
  matrixSpeed: 5,
  matrixCharSize: 18,
  matrixCustomText: 'MATRIX 0123456789 ABCDEF GHIJKL MNOPQR STUVWX YZ',

  starCount: 300,
  starSpeed: 6,
  starColor: '#60A5FA',
  starWarpEffect: true,

  clockDesign: 'flip_card',
  clockDateFormat: 'full_kr',
  clockFormat24h: true,
  clockShowSeconds: true,
  clockShowDate: true,
  clockFontColor: '#F8FAFC',
  clockAccentColor: '#38BDF8',
  clockFontSize: 64,
  clockCustomMessage: 'Have a productive day!',
  clockFlipAnimation: true,

  waveColor1: '#8B5CF6',
  waveColor2: '#EC4899',
  waveSpeed: 4,
  waveCount: 5,

  bouncingText: 'WINDOWS .SCR',
  bouncingTextColor: '#38BDF8',
  bouncingSpeed: 5,
  bouncingSize: 36,

  customImageDataUrl: '',
  customImageName: '',
  imageMotionMode: 'float',
  imageScale: 36,
  imageOpacity: 95,
  imageSpeed: 4,
  imageCaption: `${COMPANY_NAME} · ${DEVELOPER_NAME}`,
  imageAccentColor: '#38BDF8',

  watermarkEnabled: true,
  watermarkText: BLOG_URL,
  watermarkOpacity: 45,

  ...DEFAULT_PE_METADATA,

  exitOnMouseMove: true,
  exitOnKeyPress: true,
  targetFramework: 'net48',
  multiMonitorMode: 'all_screens',
};
