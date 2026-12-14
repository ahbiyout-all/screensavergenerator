import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, Sparkles, Check, Maximize2,
  Settings2, Layers, Monitor, Terminal, CheckCircle2,
  Cpu, RefreshCw, ExternalLink, Image as ImageIcon, Upload, Hammer, Trash2,
  FileBadge2, Stamp, PackageCheck, ChevronDown, Lock
} from 'lucide-react';
import {
  ScrMakerConfig,
  ScrTemplateType,
  ImageMotionMode,
  ClockDesignStyle,
  ClockDateFormat,
  DEFAULT_SCR_CONFIG,
  DEFAULT_PE_METADATA,
  DEFAULT_WATERMARK,
  WATERMARK_PRO_LOCKED,
  PE_METADATA_PRO_LOCKED,
  resolveLinkedPeTitle,
} from '../types/screensaverMaker';
import {
  generateCSharpSource,
  generateHtmlSource,
} from '../utils/scrGenerator';
import { renderClockFrame } from '../utils/clockRenderer';
import {
  compileOneClickExeBridge,
  compileScrDirectBridge,
  installStudioScrBridge,
  isTauriEnvironment,
} from '../services/platformBridge';
import { Language, TRANSLATIONS } from '../i18n';
import { APP_VERSION, BLOG_URL } from '../version';

function drawWatermarkOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  text: string,
  opacityPercent: number,
) {
  const trimmed = text.trim();
  if (!trimmed || width < 160 || height < 90) return;

  const alphaFactor = Math.max(0.1, Math.min(0.95, opacityPercent / 100));
  const fontSize = Math.max(10, Math.min(14, Math.round(height * 0.022)));

  ctx.save();
  ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
  const metrics = ctx.measureText(trimmed);
  const padH = Math.max(9, Math.round(fontSize * 0.85));
  const padV = Math.max(4, Math.round(fontSize * 0.42));
  const boxW = metrics.width + padH * 2;
  const boxH = fontSize + padV * 2;
  const marginX = Math.max(14, Math.round(width * 0.022));
  const marginY = Math.max(12, Math.round(height * 0.024));
  const x = width - boxW - marginX;
  const y = height - boxH - marginY;
  const r = 6;

  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + boxW, y, x + boxW, y + boxH, r);
  ctx.arcTo(x + boxW, y + boxH, x, y + boxH, r);
  ctx.arcTo(x, y + boxH, x, y, r);
  ctx.arcTo(x, y, x + boxW, y, r);
  ctx.closePath();

  ctx.fillStyle = `rgba(15, 23, 42, ${(alphaFactor * 0.55).toFixed(2)})`;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = `rgba(148, 163, 184, ${(alphaFactor * 0.42).toFixed(2)})`;
  ctx.stroke();

  ctx.fillStyle = `rgba(241, 245, 249, ${(alphaFactor * 0.96).toFixed(2)})`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(trimmed, x + padH, y + boxH / 2 + 0.5);
  ctx.restore();
}

interface ScrMakerModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  onRegisterScreensaver?: (scrFileName: string, displayName: string) => void;
  onSystemApplied?: () => void;
  existingScreensavers?: Array<{ id: string; label: string; group: string }>;
}

export const ScrMakerModal: React.FC<ScrMakerModalProps> = ({
  isOpen,
  onClose,
  lang,
  onRegisterScreensaver,
  onSystemApplied,
  existingScreensavers,
}) => {
  const t = TRANSLATIONS[lang];
  const [config, setConfig] = useState<ScrMakerConfig>(DEFAULT_SCR_CONFIG);
  const [isCompilingDirect, setIsCompilingDirect] = useState(false);
  const [isBuildingExe, setIsBuildingExe] = useState(false);
  const [isAddingToManager, setIsAddingToManager] = useState(false);
  const [showPeSection, setShowPeSection] = useState(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [showFullscreenCanvas, setShowFullscreenCanvas] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fullCanvasRef = useRef<HTMLCanvasElement>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTauri = isTauriEnvironment();

  const handleCloseModal = useCallback(async () => {
    if (isTauri) {
      try {
        const { getCurrentWindow, LogicalSize } = await import('@tauri-apps/api/window');
        const win = getCurrentWindow();
        await win.unmaximize();
        await win.setSize(new LogicalSize(600, 800));
      } catch (e) {
        console.error('Failed to restore window size:', e);
      }
    }
    onClose();
  }, [isTauri, onClose]);

  const checkIsDuplicateFilename = (name: string): boolean => {
    const trimmed = name.trim().toLowerCase();
    if (!trimmed) return false;
    const rawStem = trimmed.replace(/\.scr$/i, '');
    const safeStem = (rawStem.replace(/[^a-z0-9_]/g, '') || 'myscreensaver').toLowerCase();
    const targetBase = `${rawStem}.scr`;
    const safeBase = `${safeStem}.scr`;

    for (const [tpl, outName] of Object.entries(config.templateOutputNames)) {
      if (tpl !== config.template) {
        const sOut = String(outName || '').trim().toLowerCase().replace(/\.scr$/i, '');
        const sSafe = (sOut.replace(/[^a-z0-9_]/g, '') || 'myscreensaver').toLowerCase();
        if (`${sOut}.scr` === targetBase || `${sSafe}.scr` === safeBase) return true;
      }
    }

    if (existingScreensavers) {
      for (const item of existingScreensavers) {
        const itemBase = item.id.split(/[\\/]/).pop()?.toLowerCase() || '';
        if (
          itemBase === targetBase ||
          itemBase === safeBase ||
          itemBase === trimmed ||
          itemBase === `${rawStem}.exe` ||
          itemBase === `${safeStem}.exe`
        ) {
          return true;
        }
      }
    }

    return false;
  };

  const isDuplicate = checkIsDuplicateFilename(config.outputName);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setShowFullscreenCanvas(false);
      return;
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (showFullscreenCanvas) {
          setShowFullscreenCanvas(false);
        } else {
          void handleCloseModal();
        }
      }
    };
    window.addEventListener('keydown', handleEsc, true);
    return () => window.removeEventListener('keydown', handleEsc, true);
  }, [isOpen, showFullscreenCanvas, handleCloseModal]);

  useEffect(() => {
    if (!config.customImageDataUrl) {
      loadedImageRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
    };
    img.src = config.customImageDataUrl;
  }, [config.customImageDataUrl]);

  // Canvas Animation Engine
  useEffect(() => {
    if (!isOpen) return;

    let animId: number;
    const targetCanvas = showFullscreenCanvas ? fullCanvasRef.current : canvasRef.current;
    if (!targetCanvas) return;

    const ctx = targetCanvas.getContext('2d');
    if (!ctx) return;

    let width = targetCanvas.width = targetCanvas.parentElement?.clientWidth || 600;
    let height = targetCanvas.height = targetCanvas.parentElement?.clientHeight || 380;

    const handleResize = () => {
      if (targetCanvas) {
        width = targetCanvas.width = targetCanvas.parentElement?.clientWidth || 600;
        height = targetCanvas.height = targetCanvas.parentElement?.clientHeight || 380;
      }
    };
    window.addEventListener('resize', handleResize);

    // Template state
    let matrixDrops: number[] = [];
    const matrixFontSize = config.matrixCharSize;
    const matrixCols = Math.max(10, Math.floor(width / matrixFontSize));
    for (let i = 0; i < matrixCols; i++) {
      matrixDrops[i] = Math.floor(Math.random() * -50);
    }
    const safeMatrixText = config.matrixCustomText.trim() ? config.matrixCustomText : '0123456789 ABCDEF';
    const matrixChars = safeMatrixText.split('');

    let stars = Array.from({ length: config.starCount }, () => ({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * 1000 + 1
    }));

    let bounceX = 60, bounceY = 80;
    let bounceVx = config.bouncingSpeed * 0.8;
    let bounceVy = config.bouncingSpeed * 0.6;

    let wavePhase = 0;

    const render = () => {
      if (!ctx) return;

      if (config.template === 'matrix') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.fillRect(0, 0, width, height);

        ctx.font = `bold ${matrixFontSize}px monospace`;
        for (let i = 0; i < matrixDrops.length; i++) {
          const char = matrixChars[Math.floor(Math.random() * matrixChars.length)];
          const x = i * matrixFontSize;
          const y = matrixDrops[i] * matrixFontSize;

          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(char, x, y);

          ctx.fillStyle = config.matrixCharColor;
          ctx.fillText(char, x, y - matrixFontSize);

          if (y > height && Math.random() > 0.96) {
            matrixDrops[i] = 0;
          }
          matrixDrops[i] += config.matrixSpeed * 0.15;
        }
      } else if (config.template === 'starfield') {
        ctx.fillStyle = 'rgba(5, 5, 10, 0.35)';
        ctx.fillRect(0, 0, width, height);

        const cx = width / 2;
        const cy = height / 2;

        for (let star of stars) {
          star.z -= config.starSpeed * 1.5;
          if (star.z <= 0) {
            star.x = (Math.random() - 0.5) * width * 2;
            star.y = (Math.random() - 0.5) * height * 2;
            star.z = 1000;
          }

          const k = 400 / star.z;
          const px = star.x * k + cx;
          const py = star.y * k + cy;
          const size = Math.max(1, (1000 - star.z) / 220);

          if (px >= 0 && px < width && py >= 0 && py < height) {
            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fillStyle = config.starColor;
            ctx.fill();

            if (config.starWarpEffect && star.z < 600) {
              const prevK = 400 / (star.z + 20);
              const prevPx = star.x * prevK + cx;
              const prevPy = star.y * prevK + cy;
              ctx.beginPath();
              ctx.moveTo(prevPx, prevPy);
              ctx.lineTo(px, py);
              ctx.strokeStyle = config.starColor;
              ctx.globalAlpha = 0.35;
              ctx.lineWidth = size * 0.8;
              ctx.stroke();
              ctx.globalAlpha = 1.0;
            }
          }
        }
      } else if (config.template === 'clock') {
        renderClockFrame(ctx, width, height, {
          design: config.clockDesign,
          dateFormat: config.clockDateFormat,
          format24h: config.clockFormat24h,
          showSeconds: config.clockShowSeconds,
          showDate: config.clockShowDate,
          fontColor: config.clockFontColor,
          accentColor: config.clockAccentColor,
          fontSize: config.clockFontSize,
          customMessage: config.clockCustomMessage,
          flipAnimation: config.clockFlipAnimation,
        });
      } else if (config.template === 'neon_waves') {
        ctx.fillStyle = 'rgba(5, 5, 12, 0.18)';
        ctx.fillRect(0, 0, width, height);

        wavePhase += config.waveSpeed * 0.02;
        const waveCount = config.waveCount;

        for (let i = 0; i < waveCount; i++) {
          ctx.beginPath();
          const baseOffset = (i - waveCount / 2) * (height / 10);
          for (let x = 0; x <= width; x += 12) {
            const y = height / 2 + baseOffset + Math.sin(x * 0.008 + wavePhase + i * 0.7) * (height / 9);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = i % 2 === 0 ? config.waveColor1 : config.waveColor2;
          ctx.lineWidth = 3;
          ctx.shadowBlur = 12;
          ctx.shadowColor = ctx.strokeStyle;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      } else if (config.template === 'bouncing') {
        ctx.fillStyle = 'rgba(5, 5, 12, 0.25)';
        ctx.fillRect(0, 0, width, height);

        ctx.font = `900 ${config.bouncingSize}px system-ui, sans-serif`;
        const textWidth = ctx.measureText(config.bouncingText).width;

        bounceX += bounceVx;
        bounceY += bounceVy;

        const maxBounceX = Math.max(10, width - textWidth - 10);
        const minBounceY = config.bouncingSize;
        const maxBounceY = Math.max(minBounceY, height - 20);
        if (bounceX <= 10 || bounceX >= maxBounceX) {
          bounceVx = -bounceVx;
          bounceX = Math.max(10, Math.min(maxBounceX, bounceX));
        }
        if (bounceY <= minBounceY || bounceY >= maxBounceY) {
          bounceVy = -bounceVy;
          bounceY = Math.max(minBounceY, Math.min(maxBounceY, bounceY));
        }

        ctx.fillStyle = config.bouncingTextColor;
        ctx.shadowBlur = 18;
        ctx.shadowColor = config.bouncingTextColor;
        ctx.fillText(config.bouncingText, bounceX, bounceY);
        ctx.shadowBlur = 0;
      } else if (config.template === 'image_showcase') {
        ctx.fillStyle = '#05070E';
        ctx.fillRect(0, 0, width, height);

        wavePhase += Math.max(0.015, config.imageSpeed * 0.012);
        let drawH = Math.max(56, height * (config.imageScale / 100));
        if (config.imageMotionMode === 'pulse') {
          drawH *= 1 + 0.08 * Math.sin(wavePhase * 2);
        }

        const imgEl = loadedImageRef.current;
        const drawW = imgEl && imgEl.height > 0 ? drawH * (imgEl.width / imgEl.height) : drawH;
        let dx = (width - drawW) / 2;
        let dy = (height - drawH) / 2 - (config.imageCaption ? 14 : 0);

        if (config.imageMotionMode === 'bounce') {
          bounceX += bounceVx * (config.imageSpeed / 5);
          bounceY += bounceVy * (config.imageSpeed / 5);
          const maxImgX = Math.max(12, width - drawW - 12);
          const maxImgY = Math.max(12, height - drawH - 42);
          if (bounceX <= 12 || bounceX >= maxImgX) {
            bounceVx = -bounceVx;
            bounceX = Math.max(12, Math.min(maxImgX, bounceX));
          }
          if (bounceY <= 12 || bounceY >= maxImgY) {
            bounceVy = -bounceVy;
            bounceY = Math.max(12, Math.min(maxImgY, bounceY));
          }
          dx = bounceX;
          dy = bounceY;
        } else if (config.imageMotionMode === 'float') {
          dx += Math.cos(wavePhase * 0.7) * (width * 0.1);
          dy += Math.sin(wavePhase) * (height * 0.08);
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0.15, Math.min(1, config.imageOpacity / 100));
        if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
          ctx.drawImage(imgEl, dx, dy, drawW, drawH);
        } else {
          ctx.strokeStyle = config.imageAccentColor;
          ctx.fillStyle = `${config.imageAccentColor}22`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(dx + drawW / 2, dy + drawH / 2, drawH / 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        if (config.imageCaption) {
          ctx.fillStyle = '#E2E8F0';
          ctx.font = '600 14px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(config.imageCaption, dx + drawW / 2, dy + drawH + 22);
        }
      }

      const wmEnabled = WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkEnabled : config.watermarkEnabled;
      const wmText = WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkText : config.watermarkText;
      const wmOpacity = WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkOpacity : config.watermarkOpacity;

      if (wmEnabled && wmText.trim()) {
        drawWatermarkOverlay(ctx, width, height, wmText, wmOpacity);
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen, config, showFullscreenCanvas, lang]);

  if (!isOpen) return null;

  const handleOneClickExeBuild = async () => {
    if (isDuplicate) {
      showToast(
        lang === 'ko'
          ? '⚠️ 이미 사용 중인 출력 파일명입니다. 중복 사용할 수 없습니다.'
          : '⚠️ Duplicate output filename already in use.'
      );
      return;
    }
    if (!isTauri) {
      showToast(t.desktopAppOnlyBuildToast);
      return;
    }

    setIsBuildingExe(true);
    try {
      const csSource = generateCSharpSource(config);
      const res = await compileOneClickExeBridge(csSource, config.outputName);
      if (onRegisterScreensaver) {
        onRegisterScreensaver(res.installedScrPath, `${resolveLinkedPeTitle(config.outputName)} (${res.installedScrName})`);
      }
      if (onSystemApplied) {
        onSystemApplied();
      }
      showToast(
        lang === 'ko'
          ? `${res.exeFileName} 빌드 · 시스템 화면 보호기 즉시 적용 완료!`
          : `Built ${res.exeFileName} & applied to Windows!`,
      );
    } catch (err) {
      const msg = String(err);
      if (!msg.includes('취소') && !msg.toLowerCase().includes('cancel')) {
        showToast(msg);
      }
    } finally {
      setIsBuildingExe(false);
    }
  };

  const handleDownloadHtml = () => {
    const safeName = config.outputName.replace(/[^a-zA-Z0-9_]/g, '') || 'MyScreensaver';
    const html = generateHtmlSource(config);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeName}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(lang === 'ko' ? 'HTML5 화면 보호기가 다운로드되었습니다!' : 'HTML5 screensaver downloaded!');
  };

  const handleAddToManager = async () => {
    if (isDuplicate) {
      showToast(
        lang === 'ko'
          ? '⚠️ 이미 사용 중인 출력 파일명입니다. 중복 사용할 수 없습니다.'
          : '⚠️ Duplicate output filename already in use.'
      );
      return;
    }
    const safeName = (config.outputName.replace(/[^a-zA-Z0-9_]/g, '') || 'MyScreensaver') + '.scr';
    if (!isTauri) {
      if (onRegisterScreensaver) {
        onRegisterScreensaver(safeName, `${resolveLinkedPeTitle(config.outputName)} (${safeName})`);
      }
      showToast(t.addedToManagerToast);
      return;
    }

    setIsAddingToManager(true);
    try {
      const csSource = generateCSharpSource(config);
      const res = await installStudioScrBridge(csSource, config.outputName);
      if (onRegisterScreensaver) {
        onRegisterScreensaver(res.filePath, `${resolveLinkedPeTitle(config.outputName)} (${res.fileName})`);
      }
      showToast(
        lang === 'ko'
          ? `${res.fileName} 빌드 및 화면 보호기 목록 등록 완료!`
          : `Built ${res.fileName} & added to manager list!`,
      );
    } catch (err) {
      showToast(String(err));
    } finally {
      setIsAddingToManager(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageUploadError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setImageUploadError(
        lang === 'ko'
          ? 'PNG, JPG, WEBP, SVG 이미지만 업로드할 수 있습니다.'
          : 'Only PNG, JPG, WEBP, or SVG images are supported.',
      );
      return;
    }

    if (file.size > 6 * 1024 * 1024) {
      setImageUploadError(
        lang === 'ko' ? '이미지 용량은 6MB 이하여야 합니다.' : 'Image must be 6MB or smaller.',
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const maxDim = 480;
        let w = img.width || 256;
        let h = img.height || 256;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const offscreen = document.createElement('canvas');
        offscreen.width = w;
        offscreen.height = h;
        const octx = offscreen.getContext('2d');
        if (octx) {
          octx.drawImage(img, 0, 0, w, h);
          const optimizedDataUrl = offscreen.toDataURL('image/png');
          setConfig((prev) => ({
            ...prev,
            customImageDataUrl: optimizedDataUrl,
            customImageName: file.name,
            template: 'image_showcase',
          }));
          showToast(
            lang === 'ko'
              ? `이미지 최적화 완료 (${w}×${h}px · .scr 내장 준비)`
              : `Image ready (${w}×${h}px embedded)`,
          );
        }
      };
      img.onerror = () => {
        setImageUploadError(
          lang === 'ko' ? '이미지를 읽을 수 없습니다.' : 'Could not decode image file.',
        );
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  };

  const handleDirectCompile = async () => {
    if (isDuplicate) {
      showToast(
        lang === 'ko'
          ? '⚠️ 이미 사용 중인 출력 파일명입니다. 중복 사용할 수 없습니다.'
          : '⚠️ Duplicate output filename already in use.'
      );
      return;
    }
    if (!isTauri) {
      setShowFullscreenCanvas(true);
      showToast(
        lang === 'ko'
          ? '웹 모드: 전체화면 시연을 실행합니다. 실제 .scr/.exe 빌드 및 적용은 Windows 데스크톱 앱에서 사용할 수 있습니다.'
          : 'Web mode: Launched fullscreen demo. Native .scr/.exe build & apply is available in the Windows desktop app.',
      );
      return;
    }

    setIsCompilingDirect(true);
    try {
      const csSource = generateCSharpSource(config);
      const res = await compileScrDirectBridge(csSource, config.outputName);
      if (onRegisterScreensaver) {
        onRegisterScreensaver(res.filePath, `${resolveLinkedPeTitle(config.outputName)} (${res.fileName})`);
      }
      showToast(
        lang === 'ko'
          ? `${res.fileName} 컴파일 완료 및 목록 등록됨!`
          : `Compiled ${res.fileName} & added to list!`,
      );
    } catch (err) {
      const msg = String(err);
      if (!msg.includes('취소') && !msg.toLowerCase().includes('cancel')) {
        showToast(msg);
      }
    } finally {
      setIsCompilingDirect(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            void handleCloseModal();
          }
        }}
      >
        <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
          
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/90">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  {t.scrMakerTitle}
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-medium">
                    Win32 .SCR Studio
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t.scrMakerSubtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCloseModal}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                title={t.close}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Main Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left: Canvas & Template Selection */}
                <div className="lg:col-span-7 flex flex-col space-y-4">
                  {/* Template Picker */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      { id: 'matrix', label: t.templateMatrix, icon: Terminal, color: 'text-emerald-400 border-emerald-500/40' },
                      { id: 'starfield', label: t.templateStarfield, icon: Sparkles, color: 'text-blue-400 border-blue-500/40' },
                      { id: 'clock', label: t.templateClock, icon: Monitor, color: 'text-amber-400 border-amber-500/40' },
                      { id: 'neon_waves', label: t.templateNeon, icon: Cpu, color: 'text-purple-400 border-purple-500/40' },
                      { id: 'bouncing', label: t.templateBouncing, icon: Layers, color: 'text-cyan-400 border-cyan-500/40' },
                      { id: 'image_showcase', label: t.templateImage, icon: ImageIcon, color: 'text-sky-400 border-sky-500/40' },
                    ].map((tpl) => {
                      const Icon = tpl.icon;
                      const isSelected = config.template === tpl.id;
                      return (
                        <button
                          key={tpl.id}
                          onClick={() => {
                            const nextTpl = tpl.id as ScrTemplateType;
                            setConfig((prev) => ({
                              ...prev,
                              template: nextTpl,
                              outputName: prev.templateOutputNames[nextTpl] || prev.outputName,
                              peTitle: resolveLinkedPeTitle(prev.templateOutputNames[nextTpl] || prev.outputName),
                            }));
                          }}
                          className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between ${
                            isSelected
                              ? 'bg-slate-800/90 border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-mono text-slate-500">{config.templateOutputNames?.[tpl.id as ScrTemplateType] || ''}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Icon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                            <span className={`text-xs font-semibold leading-tight ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                              {tpl.label}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Interactive Canvas Viewport */}
                  <div className="relative w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-slate-700/80 bg-black shadow-inner group">
                    <canvas ref={canvasRef} className="w-full h-full block" />
                    
                    {/* Controls Overlay */}
                    <div className="absolute top-3 right-3 flex items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => setShowFullscreenCanvas(true)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 backdrop-blur-sm transition-all shadow-sm"
                        title={t.fullscreenPreview}
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>{t.fullscreenPreview}</span>
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-3 px-2 py-1 rounded bg-black/60 backdrop-blur-sm text-[11px] text-slate-400 border border-white/5 pointer-events-none">
                      60 FPS Win32 GDI+ Simulation
                    </div>
                  </div>
                </div>

                {/* Right: Detailed Settings Panel */}
                <div className="lg:col-span-5 flex flex-col space-y-4 bg-slate-900/60 border border-slate-800/90 rounded-xl p-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Settings2 className="w-4 h-4 text-cyan-400" />
                      <span>{t.screensaverType} {lang === 'ko' ? '옵션' : 'Options'}</span>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {config.template.toUpperCase()}
                    </span>
                  </div>

                  {/* Template-Specific Controls */}
                  <div className="space-y-3.5 text-xs text-slate-300">
                    {/* Output Filename */}
                    <div>
                      <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.outputFilename}</label>
                      <div className="flex items-center">
                        <input
                          type="text"
                          value={config.outputName}
                          onChange={(e) => {
                            const nextOutputName = e.target.value;
                            setConfig((prev) => ({
                              ...prev,
                              outputName: nextOutputName,
                              templateOutputNames: {
                                ...prev.templateOutputNames,
                                [prev.template]: nextOutputName,
                              },
                              peTitle: resolveLinkedPeTitle(nextOutputName),
                            }));
                          }}
                          className={`w-full bg-slate-950 border rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none ${
                            isDuplicate ? 'border-amber-500 focus:border-amber-500' : 'border-slate-700 focus:border-cyan-500'
                          }`}
                          placeholder="MyScreensaver"
                        />
                        <span className="ml-2 text-slate-500 font-mono">.scr</span>
                      </div>
                      {isDuplicate && (
                        <p className="mt-1 text-[11px] text-amber-400 font-medium">
                          ⚠️ {lang === 'ko' ? '동일한 출력 파일명이 이미 존재합니다 (중복 사용 불가).' : 'Duplicate output filename.'}
                        </p>
                      )}
                    </div>

                    {/* Matrix controls */}
                    {config.template === 'matrix' && (
                      <>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.colorSetting}</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={config.matrixCharColor}
                              onChange={(e) => setConfig({ ...config, matrixCharColor: e.target.value })}
                              className="w-9 h-9 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0.5"
                            />
                            <span className="font-mono text-slate-300">{config.matrixCharColor}</span>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.speedSetting}: {config.matrixSpeed}</label>
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={config.matrixSpeed}
                            onChange={(e) => setConfig({ ...config, matrixSpeed: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.sizeSetting}: {config.matrixCharSize}px</label>
                          <input
                            type="range"
                            min="12"
                            max="32"
                            value={config.matrixCharSize}
                            onChange={(e) => setConfig({ ...config, matrixCharSize: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.customText}</label>
                          <input
                            type="text"
                            value={config.matrixCustomText}
                            onChange={(e) => setConfig({ ...config, matrixCustomText: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </>
                    )}

                    {/* Starfield controls */}
                    {config.template === 'starfield' && (
                      <>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.starCountLabel}: {config.starCount}</label>
                          <input
                            type="range"
                            min="100"
                            max="800"
                            step="50"
                            value={config.starCount}
                            onChange={(e) => setConfig({ ...config, starCount: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.speedSetting}: {config.starSpeed}</label>
                          <input
                            type="range"
                            min="2"
                            max="15"
                            value={config.starSpeed}
                            onChange={(e) => setConfig({ ...config, starSpeed: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.colorSetting}</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={config.starColor}
                              onChange={(e) => setConfig({ ...config, starColor: e.target.value })}
                              className="w-9 h-9 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0.5"
                            />
                            <span className="font-mono text-slate-300">{config.starColor}</span>
                          </div>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer pt-1">
                          <input
                            type="checkbox"
                            checked={config.starWarpEffect}
                            onChange={(e) => setConfig({ ...config, starWarpEffect: e.target.checked })}
                            className="rounded accent-cyan-500 w-4 h-4"
                          />
                          <span>{t.warpTrail}</span>
                        </label>
                      </>
                    )}

                    {/* Clock & Date Design controls */}
                    {config.template === 'clock' && (
                      <>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1.5">{t.clockDesignLabel}</label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {(
                              [
                                { id: 'flip_card', label: t.clockDesignFlip },
                                { id: 'analog_classic', label: t.clockDesignAnalog },
                                { id: 'radial_ring', label: t.clockDesignRadial },
                                { id: 'editorial_calendar', label: t.clockDesignEditorial },
                                { id: 'minimal', label: t.clockDesignMinimal },
                              ] as Array<{ id: ClockDesignStyle; label: string }>
                            ).map((d) => (
                              <button
                                key={d.id}
                                type="button"
                                onClick={() => setConfig({ ...config, clockDesign: d.id })}
                                className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap truncate ${
                                  config.clockDesign === d.id
                                    ? 'bg-cyan-600 border-cyan-500 text-white'
                                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                                }`}
                              >
                                {d.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1.5">{t.clockDateFormatLabel}</label>
                          <div className="grid grid-cols-2 gap-1.5">
                            {(
                              [
                                { id: 'full_kr', label: '2026년 12월 06일 일요일' },
                                { id: 'iso_day', label: '2026-12-06 SUN' },
                                { id: 'dot_kr', label: '2026.12.06 (일)' },
                                { id: 'eng_editorial', label: 'DEC 06, 2026 · SUN' },
                              ] as Array<{ id: ClockDateFormat; label: string }>
                            ).map((fmt) => (
                              <button
                                key={fmt.id}
                                type="button"
                                onClick={() => setConfig({ ...config, clockDateFormat: fmt.id })}
                                className={`py-1.5 px-2 rounded-lg border text-[10px] font-mono transition-colors truncate ${
                                  config.clockDateFormat === fmt.id
                                    ? 'bg-slate-800 border-cyan-500 text-cyan-300'
                                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                                }`}
                              >
                                {fmt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.colorSetting}</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={config.clockFontColor}
                                onChange={(e) => setConfig({ ...config, clockFontColor: e.target.value })}
                                className="w-8 h-8 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0.5"
                              />
                              <span className="font-mono text-[11px] text-slate-300">{config.clockFontColor}</span>
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.clockAccentColorLabel}</label>
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={config.clockAccentColor}
                                onChange={(e) => setConfig({ ...config, clockAccentColor: e.target.value })}
                                className="w-8 h-8 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0.5"
                              />
                              <span className="font-mono text-[11px] text-slate-300">{config.clockAccentColor}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            {t.clockSizeLabel}: {config.clockFontSize}px
                          </label>
                          <input
                            type="range"
                            min="36"
                            max="104"
                            value={config.clockFontSize}
                            onChange={(e) => setConfig({ ...config, clockFontSize: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={config.clockFormat24h}
                              onChange={(e) => setConfig({ ...config, clockFormat24h: e.target.checked })}
                              className="rounded accent-cyan-500 w-4 h-4"
                            />
                            <span>{t.clockFormat}</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={config.clockShowSeconds}
                              onChange={(e) => setConfig({ ...config, clockShowSeconds: e.target.checked })}
                              className="rounded accent-cyan-500 w-4 h-4"
                            />
                            <span>{t.showSeconds}</span>
                          </label>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={config.clockShowDate}
                              onChange={(e) => setConfig({ ...config, clockShowDate: e.target.checked })}
                              className="rounded accent-cyan-500 w-4 h-4"
                            />
                            <span>{t.showDate}</span>
                          </label>
                          {config.clockDesign === 'flip_card' && (
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={config.clockFlipAnimation}
                                onChange={(e) => setConfig({ ...config, clockFlipAnimation: e.target.checked })}
                                className="rounded accent-cyan-500 w-4 h-4"
                              />
                              <span>{t.clockFlipAnimationLabel}</span>
                            </label>
                          )}
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.customMessage}</label>
                          <input
                            type="text"
                            value={config.clockCustomMessage}
                            onChange={(e) => setConfig({ ...config, clockCustomMessage: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </>
                    )}

                    {/* Neon Waves controls */}
                    {config.template === 'neon_waves' && (
                      <>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {lang === 'ko' ? '색상 1' : 'Color 1'}
                            </label>
                            <input
                              type="color"
                              value={config.waveColor1}
                              onChange={(e) => setConfig({ ...config, waveColor1: e.target.value })}
                              className="w-9 h-9 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0.5"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {lang === 'ko' ? '색상 2' : 'Color 2'}
                            </label>
                            <input
                              type="color"
                              value={config.waveColor2}
                              onChange={(e) => setConfig({ ...config, waveColor2: e.target.value })}
                              className="w-9 h-9 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0.5"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.speedSetting}: {config.waveSpeed}</label>
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={config.waveSpeed}
                            onChange={(e) => setConfig({ ...config, waveSpeed: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            {lang === 'ko' ? '웨이브 개수' : 'Wave Count'}: {config.waveCount}
                          </label>
                          <input
                            type="range"
                            min="2"
                            max="8"
                            value={config.waveCount}
                            onChange={(e) => setConfig({ ...config, waveCount: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                      </>
                    )}

                    {/* Bouncing controls */}
                    {config.template === 'bouncing' && (
                      <>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.customText}</label>
                          <input
                            type="text"
                            value={config.bouncingText}
                            onChange={(e) => setConfig({ ...config, bouncingText: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.colorSetting}</label>
                          <div className="flex items-center gap-3">
                            <input
                              type="color"
                              value={config.bouncingTextColor}
                              onChange={(e) => setConfig({ ...config, bouncingTextColor: e.target.value })}
                              className="w-9 h-9 rounded-lg border border-slate-700 bg-transparent cursor-pointer p-0.5"
                            />
                            <span className="font-mono text-slate-300">{config.bouncingTextColor}</span>
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.speedSetting}: {config.bouncingSpeed}</label>
                          <input
                            type="range"
                            min="2"
                            max="12"
                            value={config.bouncingSpeed}
                            onChange={(e) => setConfig({ ...config, bouncingSpeed: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.sizeSetting}: {config.bouncingSize}px</label>
                          <input
                            type="range"
                            min="20"
                            max="64"
                            value={config.bouncingSize}
                            onChange={(e) => setConfig({ ...config, bouncingSize: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>
                      </>
                    )}

                    {/* Custom Image Showcase controls */}
                    {config.template === 'image_showcase' && (
                      <>
                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1.5">{t.uploadImageBtn}</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="file"
                              id="studio-image-upload"
                              accept="image/png,image/jpeg,image/webp,image/svg+xml"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                            <label
                              htmlFor="studio-image-upload"
                              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-950 border border-dashed border-slate-700 hover:border-cyan-500 text-slate-200 cursor-pointer transition-colors"
                            >
                              <Upload className="w-3.5 h-3.5 text-cyan-400" />
                              <span className="truncate max-w-[190px]">
                                {config.customImageName || t.uploadImageBtn}
                              </span>
                            </label>
                            {config.customImageDataUrl && (
                              <button
                                type="button"
                                onClick={() => setConfig({ ...config, customImageDataUrl: '', customImageName: '' })}
                                className="p-2 rounded-lg bg-red-950/60 hover:bg-red-900/70 text-red-400 border border-red-800/50"
                                title={lang === 'ko' ? '이미지 제거' : 'Remove image'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          {imageUploadError && (
                            <p className="text-[11px] text-red-400 mt-1">{imageUploadError}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.imageMotionLabel}</label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(['float', 'bounce', 'pulse'] as ImageMotionMode[]).map((mode) => (
                              <button
                                key={mode}
                                type="button"
                                onClick={() => setConfig({ ...config, imageMotionMode: mode })}
                                className={`py-1.5 px-2 rounded-lg border text-[11px] font-medium capitalize transition-colors ${
                                  config.imageMotionMode === mode
                                    ? 'bg-cyan-600 border-cyan-500 text-white'
                                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                                }`}
                              >
                                {lang === 'ko' ? (mode === 'float' ? '플로팅' : mode === 'bounce' ? '바운스' : '펄스') : mode}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {t.imageScaleLabel}: {config.imageScale}%
                            </label>
                            <input
                              type="range"
                              min="15"
                              max="70"
                              value={config.imageScale}
                              onChange={(e) => setConfig({ ...config, imageScale: Number(e.target.value) })}
                              className="w-full accent-cyan-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {t.imageOpacityLabel}: {config.imageOpacity}%
                            </label>
                            <input
                              type="range"
                              min="30"
                              max="100"
                              value={config.imageOpacity}
                              onChange={(e) => setConfig({ ...config, imageOpacity: Number(e.target.value) })}
                              className="w-full accent-cyan-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">
                            {t.speedSetting}: {config.imageSpeed}
                          </label>
                          <input
                            type="range"
                            min="1"
                            max="10"
                            value={config.imageSpeed}
                            onChange={(e) => setConfig({ ...config, imageSpeed: Number(e.target.value) })}
                            className="w-full accent-cyan-500"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-slate-400 mb-1">{t.imageCaptionLabel}</label>
                          <input
                            type="text"
                            value={config.imageCaption}
                            onChange={(e) => setConfig({ ...config, imageCaption: e.target.value })}
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:border-cyan-500"
                          />
                        </div>
                      </>
                    )}

                    {/* Exit Conditions */}
                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      <div className="text-[11px] font-medium text-slate-400">{t.exitOptions}</div>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.exitOnMouseMove}
                          onChange={(e) => setConfig({ ...config, exitOnMouseMove: e.target.checked })}
                          className="rounded accent-cyan-500 w-4 h-4"
                        />
                        <span>{t.exitOnMouse}</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={config.exitOnKeyPress}
                          onChange={(e) => setConfig({ ...config, exitOnKeyPress: e.target.checked })}
                          className="rounded accent-cyan-500 w-4 h-4"
                        />
                        <span>{t.exitOnKey}</span>
                      </label>
                    </div>

                    {/* Multi-Monitor Mode Options */}
                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                        <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{t.multiMonitorSettings}</span>
                      </div>
                      <div className="space-y-1.5">
                        <label className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                          config.multiMonitorMode === 'all_screens' 
                            ? 'bg-cyan-950/40 border-cyan-500/70 text-white' 
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-300'
                        }`}>
                          <input
                            type="radio"
                            name="multiMonitorMode"
                            checked={config.multiMonitorMode === 'all_screens'}
                            onChange={() => setConfig({ ...config, multiMonitorMode: 'all_screens' })}
                            className="mt-0.5 accent-cyan-500 cursor-pointer"
                          />
                          <div>
                            <div className="text-xs font-semibold text-slate-200">{t.multiMonitorAllScreens}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{t.multiMonitorAllScreensDesc}</div>
                          </div>
                        </label>

                        <label className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                          config.multiMonitorMode === 'primary_active_black_secondary' 
                            ? 'bg-cyan-950/40 border-cyan-500/70 text-white' 
                            : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-300'
                        }`}>
                          <input
                            type="radio"
                            name="multiMonitorMode"
                            checked={config.multiMonitorMode === 'primary_active_black_secondary'}
                            onChange={() => setConfig({ ...config, multiMonitorMode: 'primary_active_black_secondary' })}
                            className="mt-0.5 accent-cyan-500 cursor-pointer"
                          />
                          <div>
                            <div className="text-xs font-semibold text-slate-200">{t.multiMonitorPrimaryActive}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5 leading-tight">{t.multiMonitorPrimaryActiveDesc}</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Bottom-Right Translucent Watermark Options (Locked - Pro Upcoming) */}
                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                          <Stamp className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{t.watermarkSectionTitle}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {(WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkEnabled : config.watermarkEnabled)
                              ? `${WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkOpacity : config.watermarkOpacity}%`
                              : t.off}
                          </span>
                          {WATERMARK_PRO_LOCKED && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-semibold whitespace-nowrap">
                              <Lock className="w-2.5 h-2.5" />
                              <span>{t.proUpcomingBadge}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className={WATERMARK_PRO_LOCKED ? 'space-y-2.5 opacity-75' : 'space-y-2.5'}>
                        <label className={`flex items-center gap-2 ${WATERMARK_PRO_LOCKED ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                          <input
                            type="checkbox"
                            checked={WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkEnabled : config.watermarkEnabled}
                            disabled={WATERMARK_PRO_LOCKED}
                            onChange={(e) => {
                              if (!WATERMARK_PRO_LOCKED) {
                                setConfig({ ...config, watermarkEnabled: e.target.checked });
                              }
                            }}
                            className="rounded accent-cyan-500 w-4 h-4 disabled:opacity-60 disabled:cursor-not-allowed"
                          />
                          <span className="text-xs text-slate-300">{t.watermarkEnableLabel}</span>
                        </label>

                        {(WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkEnabled : config.watermarkEnabled) && (
                          <div className="space-y-2.5">
                            <div>
                              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                                {t.watermarkTextLabel}
                              </label>
                              <input
                                type="text"
                                value={WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkText : config.watermarkText}
                                readOnly={WATERMARK_PRO_LOCKED}
                                disabled={WATERMARK_PRO_LOCKED}
                                onChange={(e) => {
                                  if (!WATERMARK_PRO_LOCKED) {
                                    setConfig({ ...config, watermarkText: e.target.value });
                                  }
                                }}
                                placeholder={BLOG_URL}
                                className={`w-full rounded-lg px-3 py-1.5 text-xs focus:outline-none ${
                                  WATERMARK_PRO_LOCKED
                                    ? 'bg-slate-950/50 border border-slate-800 text-slate-400 cursor-not-allowed select-none'
                                    : 'bg-slate-950 border border-slate-700 text-white focus:border-cyan-500'
                                }`}
                              />
                            </div>
                            <div>
                              <div className="flex items-center justify-between text-[11px] font-medium text-slate-400 mb-1">
                                <span>{t.watermarkOpacityLabel}</span>
                                <span className="font-mono tabular-nums text-slate-300">
                                  {WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkOpacity : config.watermarkOpacity}%
                                </span>
                              </div>
                              <input
                                type="range"
                                min="10"
                                max="90"
                                value={WATERMARK_PRO_LOCKED ? DEFAULT_WATERMARK.watermarkOpacity : config.watermarkOpacity}
                                disabled={WATERMARK_PRO_LOCKED}
                                onChange={(e) => {
                                  if (!WATERMARK_PRO_LOCKED) {
                                    setConfig({ ...config, watermarkOpacity: Number(e.target.value) });
                                  }
                                }}
                                className="w-full accent-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed"
                              />
                            </div>
                          </div>
                        )}

                        {WATERMARK_PRO_LOCKED && (
                          <div className="flex items-center gap-1.5 text-[10.5px] text-amber-300/90 bg-amber-950/30 border border-amber-500/20 rounded-lg px-2.5 py-1.5">
                            <Lock className="w-3 h-3 shrink-0 text-amber-400" />
                            <span>{t.watermarkProLockedNote}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Windows PE File Properties -> Details Metadata (Locked - Pro Upcoming) */}
                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setShowPeSection((prev) => !prev)}
                          className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                        >
                          <FileBadge2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <span>{t.peSectionTitle}</span>
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                              showPeSection ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {PE_METADATA_PRO_LOCKED && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-semibold whitespace-nowrap shrink-0">
                            <Lock className="w-2.5 h-2.5" />
                            <span>{t.proUpcomingBadge}</span>
                          </span>
                        )}
                      </div>

                      {!showPeSection ? (
                        <div className="text-[11px] text-slate-400 truncate font-mono tabular-nums">
                          {(PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peCompany : config.peCompany)} · v
                          {(PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peVersion : config.peVersion)} ·{' '}
                          {(PE_METADATA_PRO_LOCKED ? resolveLinkedPeTitle(config.outputName) : config.peTitle)}
                        </div>
                      ) : (
                        <div className="space-y-2.5 pt-1">
                          {PE_METADATA_PRO_LOCKED && (
                            <div className="flex items-center gap-1.5 text-[10.5px] text-amber-300/90 bg-amber-950/30 border border-amber-500/20 rounded-lg px-2.5 py-1.5">
                              <Lock className="w-3 h-3 shrink-0 text-amber-400" />
                              <span>{t.peProLockedNote}</span>
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <label className="block text-[11px] font-medium text-slate-400 truncate">
                                  {t.peTitleLabel}
                                </label>
                                <span className="text-[10px] text-cyan-400/90 font-medium whitespace-nowrap shrink-0">
                                  {t.peTitleLinkedHint}
                                </span>
                              </div>
                              <input
                                type="text"
                                value={PE_METADATA_PRO_LOCKED ? resolveLinkedPeTitle(config.outputName) : config.peTitle}
                                readOnly={PE_METADATA_PRO_LOCKED}
                                disabled={PE_METADATA_PRO_LOCKED}
                                onChange={(e) => {
                                  if (!PE_METADATA_PRO_LOCKED) setConfig({ ...config, peTitle: e.target.value });
                                }}
                                className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 text-xs cursor-not-allowed select-none focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                                {t.peVersionLabel}
                              </label>
                              <input
                                type="text"
                                value={PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peVersion : config.peVersion}
                                readOnly={PE_METADATA_PRO_LOCKED}
                                disabled={PE_METADATA_PRO_LOCKED}
                                onChange={(e) => {
                                  if (!PE_METADATA_PRO_LOCKED) setConfig({ ...config, peVersion: e.target.value });
                                }}
                                placeholder={`${APP_VERSION}.0`}
                                className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-400 font-mono tabular-nums text-xs cursor-not-allowed select-none focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                                {t.peCompanyLabel}
                              </label>
                              <input
                                type="text"
                                value={PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peCompany : config.peCompany}
                                readOnly={PE_METADATA_PRO_LOCKED}
                                disabled={PE_METADATA_PRO_LOCKED}
                                onChange={(e) => {
                                  if (!PE_METADATA_PRO_LOCKED) setConfig({ ...config, peCompany: e.target.value });
                                }}
                                className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-400 text-xs cursor-not-allowed select-none focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium text-slate-400 mb-1">
                                {t.peProductLabel}
                              </label>
                              <input
                                type="text"
                                value={PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peProduct : config.peProduct}
                                readOnly={PE_METADATA_PRO_LOCKED}
                                disabled={PE_METADATA_PRO_LOCKED}
                                onChange={(e) => {
                                  if (!PE_METADATA_PRO_LOCKED) setConfig({ ...config, peProduct: e.target.value });
                                }}
                                className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-400 text-xs cursor-not-allowed select-none focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {t.peDescLabel}
                            </label>
                            <input
                              type="text"
                              value={PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peDescription : config.peDescription}
                              readOnly={PE_METADATA_PRO_LOCKED}
                              disabled={PE_METADATA_PRO_LOCKED}
                              onChange={(e) => {
                                if (!PE_METADATA_PRO_LOCKED) setConfig({ ...config, peDescription: e.target.value });
                              }}
                              className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-400 text-xs cursor-not-allowed select-none focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {t.peCopyrightLabel}
                            </label>
                            <input
                              type="text"
                              value={PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peCopyright : config.peCopyright}
                              readOnly={PE_METADATA_PRO_LOCKED}
                              disabled={PE_METADATA_PRO_LOCKED}
                              onChange={(e) => {
                                if (!PE_METADATA_PRO_LOCKED) setConfig({ ...config, peCopyright: e.target.value });
                              }}
                              className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-400 text-xs cursor-not-allowed select-none focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium text-slate-400 mb-1">
                              {t.peTrademarkLabel}
                            </label>
                            <input
                              type="text"
                              value={PE_METADATA_PRO_LOCKED ? DEFAULT_PE_METADATA.peTrademark : config.peTrademark}
                              readOnly={PE_METADATA_PRO_LOCKED}
                              disabled={PE_METADATA_PRO_LOCKED}
                              onChange={(e) => {
                                if (!PE_METADATA_PRO_LOCKED) setConfig({ ...config, peTrademark: e.target.value });
                              }}
                              className="w-full bg-slate-950/50 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-400 text-xs cursor-not-allowed select-none focus:outline-none"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                </div>

              </div>
          </div>

          {/* Action Bar Footer */}
          <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/95 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={handleAddToManager}
                disabled={isAddingToManager}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-sm disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {isAddingToManager ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                    <span>{lang === 'ko' ? '빌드 및 등록 중...' : 'Building & Adding...'}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{t.addToManager}</span>
                  </>
                )}
              </button>

              <button
                onClick={handleDownloadHtml}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t.downloadHtml}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleDirectCompile}
                disabled={isCompilingDirect}
                className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 shadow-sm transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {isCompilingDirect ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.compilingScr}</span>
                  </>
                ) : (
                  <>
                    <Hammer className="w-4 h-4 text-cyan-400" />
                    <span>{isTauri ? t.directCompileBtn : t.webFullscreenTest}</span>
                  </>
                )}
              </button>

              <button
                onClick={handleOneClickExeBuild}
                disabled={isBuildingExe}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-950/40 transition-all disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {isBuildingExe ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.buildingOneClickExe}</span>
                  </>
                ) : (
                  <>
                    <PackageCheck className="w-4 h-4" />
                    <span>{t.oneClickExeBtn}</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Fullscreen Canvas Overlay */}
      {showFullscreenCanvas && (
        <div 
          className="fixed inset-0 z-[100] bg-black flex items-center justify-center cursor-none"
          onClick={() => setShowFullscreenCanvas(false)}
          onKeyDown={(e) => { if (e.key === 'Escape') setShowFullscreenCanvas(false); }}
          tabIndex={0}
        >
          <canvas ref={fullCanvasRef} className="w-full h-full block" />
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-white/60 text-xs pointer-events-none">
            {lang === 'ko' ? '화면을 클릭하거나 ESC 키를 누르면 이전으로 돌아갑니다' : 'Click screen or press ESC to exit preview'}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[110] px-4 py-3 rounded-xl bg-slate-900 border border-cyan-500/50 text-white text-xs shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-bottom-5">
          <Sparkles className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </>
  );
};
