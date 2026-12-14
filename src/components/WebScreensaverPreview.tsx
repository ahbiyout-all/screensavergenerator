import React, { useEffect, useRef } from 'react';
import { Language } from '../i18n';
import { renderClockFrame } from '../utils/clockRenderer';

interface WebScreensaverPreviewProps {
  screensaverId: string | null;
  lang: Language;
  onClose: () => void;
}

export const WebScreensaverPreview: React.FC<WebScreensaverPreviewProps> = ({
  screensaverId,
  lang,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onCloseRef = useRef(onClose);
  const langRef = useRef(lang);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    if (!screensaverId) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const lower = screensaverId.toLowerCase();
    let animId = 0;
    let phase = 0;

    // Mystify polygon vertices
    const points = Array.from({ length: 4 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2.5),
      vy: (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2.5),
    }));
    const trails: Array<Array<{ x: number; y: number }>> = [];

    // Bubbles
    const bubbles = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 22 + Math.random() * 44,
      vx: (Math.random() - 0.5) * 2.4,
      vy: (Math.random() - 0.5) * 2.4,
      hue: Math.floor(Math.random() * 360),
    }));

    // Text bounce
    let tx = width * 0.3;
    let ty = height * 0.4;
    let tvx = 2.6;
    let tvy = 2.1;

    const render = () => {
      phase += 0.02;

      if (lower.includes('scrnsave')) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, width, height);
      } else if (lower.includes('bubbles')) {
        ctx.fillStyle = 'rgba(10, 15, 28, 0.35)';
        ctx.fillRect(0, 0, width, height);
        for (const b of bubbles) {
          b.x += b.vx;
          b.y += b.vy;
          if (b.x - b.r < 0 || b.x + b.r > width) b.vx = -b.vx;
          if (b.y - b.r < 0 || b.y + b.r > height) b.vy = -b.vy;

          const grad = ctx.createRadialGradient(
            b.x - b.r * 0.3,
            b.y - b.r * 0.3,
            b.r * 0.1,
            b.x,
            b.y,
            b.r,
          );
          grad.addColorStop(0, `hsla(${b.hue}, 90%, 85%, 0.45)`);
          grad.addColorStop(0.7, `hsla(${(b.hue + 40) % 360}, 85%, 60%, 0.18)`);
          grad.addColorStop(1, `hsla(${b.hue}, 90%, 70%, 0.65)`);

          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        }
      } else if (lower.includes('ribbons')) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
        ctx.fillRect(0, 0, width, height);
        for (let r = 0; r < 5; r++) {
          ctx.beginPath();
          for (let x = 0; x <= width; x += 18) {
            const y =
              height / 2 +
              Math.sin(x * 0.005 + phase + r * 0.8) * (height * 0.22) +
              Math.cos(phase * 0.7 + r) * 40;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `hsla(${(phase * 40 + r * 55) % 360}, 90%, 62%, 0.8)`;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      } else if (lower.includes('sstext3d') || lower.includes('photo')) {
        ctx.fillStyle = '#040711';
        ctx.fillRect(0, 0, width, height);
        const label = lower.includes('photo') ? 'Windows Photos' : 'Windows 11';
        ctx.font = '700 44px "Plus Jakarta Sans", sans-serif';
        const tw = ctx.measureText(label).width;
        tx += tvx;
        ty += tvy;
        if (tx <= 24 || tx + tw >= width - 24) {
          tvx = -tvx;
          tx = Math.max(24, Math.min(width - tw - 24, tx));
        }
        if (ty <= 56 || ty >= height - 32) {
          tvy = -tvy;
          ty = Math.max(56, Math.min(height - 32, ty));
        }
        ctx.fillStyle = '#38BDF8';
        ctx.fillText(label, tx, ty);
      } else if (lower.includes('clock') || lower.includes('watch') || lower.includes('calendar')) {
        renderClockFrame(ctx, width, height, {
          design: lower.includes('calendar') ? 'editorial_calendar' : 'flip_card',
          dateFormat: langRef.current === 'ko' ? 'full_kr' : 'eng_editorial',
          format24h: true,
          showSeconds: true,
          showDate: true,
          fontColor: '#F8FAFC',
          accentColor: '#38BDF8',
          fontSize: 64,
          customMessage: 'CISNET · AhBiYout Studio',
          flipAnimation: true,
        });
      } else {
        // Mystify or custom fallback
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        ctx.fillRect(0, 0, width, height);

        for (const p of points) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x <= 0 || p.x >= width) p.vx = -p.vx;
          if (p.y <= 0 || p.y >= height) p.vy = -p.vy;
        }
        trails.push(points.map((p) => ({ x: p.x, y: p.y })));
        if (trails.length > 14) trails.shift();

        trails.forEach((poly, idx) => {
          ctx.beginPath();
          poly.forEach((pt, i) => {
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          const alpha = ((idx + 1) / trails.length) * 0.85;
          ctx.strokeStyle = `hsla(${(phase * 35 + idx * 8) % 360}, 90%, 62%, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    const handleKeyDown = () => onCloseRef.current();
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [screensaverId]);

  if (!screensaverId) return null;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black cursor-pointer select-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-black/70 border border-white/15 text-neutral-300 text-xs pointer-events-none">
        {lang === 'ko'
          ? `${screensaverId} 웹 미리보기 실행 중 · 클릭하거나 아무 키를 누르면 종료됩니다`
          : `Web Preview: ${screensaverId} · Click or press any key to exit`}
      </div>
    </div>
  );
};
