import { ClockDateFormat, ClockDesignStyle } from '../types/screensaverMaker';

export interface ClockRenderOptions {
  design: ClockDesignStyle;
  dateFormat: ClockDateFormat;
  format24h: boolean;
  showSeconds: boolean;
  showDate: boolean;
  fontColor: string;
  accentColor: string;
  fontSize: number;
  customMessage: string;
  flipAnimation?: boolean;
}

const flipState = {
  format24h: null as boolean | null,
  lastHour: null as string | null,
  lastMin: null as number | null,
  lastSec: null as number | null,
  prevHour: '00',
  prevMin: '00',
  prevSec: '00',
  hourProg: 1,
  minProg: 1,
  secProg: 1,
};

const KO_DAYS_LONG = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const KO_DAYS_SHORT = ['일', '월', '화', '수', '목', '금', '토'];
const EN_DAYS_SHORT = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const EN_DAYS_LONG = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const EN_MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export function formatClockDate(now: Date, format: ClockDateFormat): string {
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dow = now.getDay();

  switch (format) {
    case 'iso_day':
      return `${yyyy}-${mm}-${dd} ${EN_DAYS_SHORT[dow]}`;
    case 'dot_kr':
      return `${yyyy}.${mm}.${dd} (${KO_DAYS_SHORT[dow]})`;
    case 'eng_editorial':
      return `${EN_MONTHS[now.getMonth()]} ${dd}, ${yyyy} · ${EN_DAYS_LONG[dow]}`;
    case 'full_kr':
    default:
      return `${yyyy}년 ${mm}월 ${dd}일 ${KO_DAYS_LONG[dow]}`;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  if (w <= 0 || h <= 0) return;
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function renderClockFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: ClockRenderOptions,
) {
  const now = new Date();
  const hoursRaw = now.getHours();
  const ampm = hoursRaw >= 12 ? 'PM' : 'AM';
  const hh = opts.format24h
    ? String(hoursRaw).padStart(2, '0')
    : String(hoursRaw % 12 || 12).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const ms = now.getMilliseconds();

  const timeStr = `${hh}:${mm}${opts.showSeconds ? `:${ss}` : ''}${!opts.format24h ? ` ${ampm}` : ''}`;
  const dateStr = opts.showDate ? formatClockDate(now, opts.dateFormat) : '';

  const minDim = Math.min(width, height);
  const scaleFactor = Math.max(0.65, Math.min(1.45, opts.fontSize / 64));

  // Background
  ctx.fillStyle = '#05070E';
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient radial glow
  const bgGlow = ctx.createRadialGradient(
    width / 2,
    height / 2,
    10,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.52,
  );
  bgGlow.addColorStop(0, `${opts.accentColor}16`);
  bgGlow.addColorStop(1, 'rgba(5, 7, 14, 0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;

  if (opts.design === 'analog_classic') {
    const r = Math.max(54, Math.min(width * 0.24, height * 0.27) * scaleFactor);
    const dialY = cy - (opts.showDate || opts.customMessage ? r * 0.28 : 0);

    // Dial face
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, dialY, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0B1120';
    ctx.fill();
    ctx.lineWidth = Math.max(2, r * 0.035);
    ctx.strokeStyle = `${opts.accentColor}66`;
    ctx.stroke();

    // Ticks
    for (let i = 0; i < 60; i++) {
      const angle = (i * Math.PI) / 30 - Math.PI / 2;
      const isMajor = i % 5 === 0;
      const innerR = isMajor ? r * 0.8 : r * 0.89;
      const outerR = r * 0.93;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * innerR, dialY + Math.sin(angle) * innerR);
      ctx.lineTo(cx + Math.cos(angle) * outerR, dialY + Math.sin(angle) * outerR);
      ctx.strokeStyle = isMajor ? (i % 15 === 0 ? opts.accentColor : opts.fontColor) : '#334155';
      ctx.lineWidth = isMajor ? Math.max(2, r * 0.03) : Math.max(1, r * 0.012);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    const secSmooth = now.getSeconds() + ms / 1000;
    const minSmooth = now.getMinutes() + secSmooth / 60;
    const hourSmooth = (now.getHours() % 12) + minSmooth / 60;

    // Hour hand
    const hAngle = (hourSmooth * Math.PI) / 6 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, dialY);
    ctx.lineTo(cx + Math.cos(hAngle) * (r * 0.52), dialY + Math.sin(hAngle) * (r * 0.52));
    ctx.strokeStyle = opts.fontColor;
    ctx.lineWidth = Math.max(3, r * 0.055);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Minute hand
    const mAngle = (minSmooth * Math.PI) / 30 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, dialY);
    ctx.lineTo(cx + Math.cos(mAngle) * (r * 0.74), dialY + Math.sin(mAngle) * (r * 0.74));
    ctx.strokeStyle = opts.fontColor;
    ctx.lineWidth = Math.max(2, r * 0.036);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Second hand
    if (opts.showSeconds) {
      const sAngle = (secSmooth * Math.PI) / 30 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(sAngle) * (r * 0.16), dialY - Math.sin(sAngle) * (r * 0.16));
      ctx.lineTo(cx + Math.cos(sAngle) * (r * 0.84), dialY + Math.sin(sAngle) * (r * 0.84));
      ctx.strokeStyle = opts.accentColor;
      ctx.lineWidth = Math.max(1.5, r * 0.02);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Center pin
    ctx.beginPath();
    ctx.arc(cx, dialY, Math.max(3.5, r * 0.055), 0, Math.PI * 2);
    ctx.fillStyle = opts.accentColor;
    ctx.fill();
    ctx.restore();

    // Compact digital + date below dial
    const belowY = dialY + r + Math.max(22, r * 0.28);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.fontColor;
    ctx.font = `700 ${Math.max(16, Math.round(r * 0.26))}px "JetBrains Mono", monospace`;
    ctx.fillText(timeStr, cx, belowY);

    if (dateStr) {
      ctx.fillStyle = '#94A3B8';
      ctx.font = `500 ${Math.max(12, Math.round(r * 0.15))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(dateStr, cx, belowY + Math.max(22, r * 0.24));
    }
    if (opts.customMessage) {
      ctx.fillStyle = '#64748B';
      ctx.font = `400 ${Math.max(11, Math.round(r * 0.125))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(opts.customMessage, cx, belowY + (dateStr ? Math.max(44, r * 0.44) : Math.max(24, r * 0.24)));
    }
    return;
  }

  if (opts.design === 'flip_card') {
    const parts = opts.showSeconds ? [hh, mm, ss] : [hh, mm];
    const flipEnabled = opts.flipAnimation !== false;

    const currentSec = now.getSeconds();
    const currentMin = now.getMinutes();

    if (!flipEnabled || flipState.lastHour === null || flipState.format24h !== opts.format24h) {
      flipState.format24h = opts.format24h;
      flipState.lastHour = hh;
      flipState.lastMin = currentMin;
      flipState.lastSec = currentSec;
      flipState.prevHour = hh;
      flipState.prevMin = mm;
      flipState.prevSec = ss;
      flipState.hourProg = 1;
      flipState.minProg = 1;
      flipState.secProg = 1;
    } else {
      if (flipState.lastHour !== hh) {
        flipState.prevHour = flipState.lastHour;
        flipState.lastHour = hh;
        flipState.hourProg = 0;
      }
      if (flipState.lastMin !== currentMin) {
        flipState.prevMin = String(flipState.lastMin).padStart(2, '0');
        flipState.lastMin = currentMin;
        flipState.minProg = 0;
      }
      if (flipState.lastSec !== currentSec) {
        flipState.prevSec = String(flipState.lastSec).padStart(2, '0');
        flipState.lastSec = currentSec;
        flipState.secProg = 0;
      }
      flipState.hourProg = Math.min(1, flipState.hourProg + 0.1);
      flipState.minProg = Math.min(1, flipState.minProg + 0.1);
      flipState.secProg = Math.min(1, flipState.secProg + 0.12);
    }

    const prevParts = opts.showSeconds
      ? [flipState.prevHour, flipState.prevMin, flipState.prevSec]
      : [flipState.prevHour, flipState.prevMin];
    const progresses = opts.showSeconds
      ? [flipState.hourProg, flipState.minProg, flipState.secProg]
      : [flipState.hourProg, flipState.minProg];

    const cardW = Math.min(width / (parts.length + 1.1), minDim * 0.34 * scaleFactor);
    const cardH = cardW * 1.06;
    const gap = Math.max(10, cardW * 0.14);
    const totalW = parts.length * cardW + (parts.length - 1) * gap;
    const startX = cx - totalW / 2;
    const startY = cy - cardH / 2 - (opts.showDate || opts.customMessage ? cardH * 0.18 : 0);
    const radius = Math.max(8, cardW * 0.1);

    parts.forEach((val, idx) => {
      const x = startX + idx * (cardW + gap);
      const progress = flipEnabled ? progresses[idx] : 1;
      const isSecCard = idx === parts.length - 1 && opts.showSeconds;
      const digitColor = isSecCard ? opts.accentColor : opts.fontColor;
      const digitFont = `800 ${Math.round(cardH * 0.56)}px "JetBrains Mono", monospace`;

      // Card body background & border
      drawRoundedRect(ctx, x, startY, cardW, cardH, radius);
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isSecCard ? `${opts.accentColor}88` : '#334155';
      ctx.stroke();

      // Top static half (shows new value once top flap starts folding down)
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 1, startY + 1, cardW - 2, cardH / 2 - 1);
      ctx.clip();
      drawRoundedRect(ctx, x + 1, startY + 1, cardW - 2, cardH - 2, Math.max(7, radius - 1));
      ctx.fillStyle = '#182236';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = digitColor;
      ctx.font = digitFont;
      ctx.fillText(val, x + cardW / 2, startY + cardH / 2 + 2);
      ctx.restore();

      // Bottom static half (shows old value until bottom flap finishes unfolding)
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 1, startY + cardH / 2, cardW - 2, cardH / 2 - 1);
      ctx.clip();
      drawRoundedRect(ctx, x + 1, startY + 1, cardW - 2, cardH - 2, Math.max(7, radius - 1));
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = digitColor;
      ctx.font = digitFont;
      ctx.fillText(progress < 1 ? prevParts[idx] : val, x + cardW / 2, startY + cardH / 2 + 2);
      ctx.restore();

      // 3D Split-Flap Overlay
      if (flipEnabled && progress < 1) {
        ctx.save();
        ctx.translate(x + cardW / 2, startY + cardH / 2);

        if (progress < 0.5) {
          const t = progress * 2;
          const sy = Math.max(0.02, Math.cos((t * Math.PI) / 2));
          ctx.scale(1, sy);
          ctx.beginPath();
          ctx.rect(-cardW / 2 + 1, -cardH / 2 + 1, cardW - 2, cardH / 2 - 1);
          ctx.clip();
          drawRoundedRect(ctx, -cardW / 2 + 1, -cardH / 2 + 1, cardW - 2, cardH - 2, Math.max(7, radius - 1));
          ctx.fillStyle = '#1E293B';
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = digitColor;
          ctx.font = digitFont;
          ctx.fillText(prevParts[idx], 0, 2);
        } else {
          const t = (progress - 0.5) * 2;
          const sy = Math.max(0.02, Math.sin((t * Math.PI) / 2));
          ctx.scale(1, sy);
          ctx.beginPath();
          ctx.rect(-cardW / 2 + 1, 0, cardW - 2, cardH / 2 - 1);
          ctx.clip();
          drawRoundedRect(ctx, -cardW / 2 + 1, -cardH / 2 + 1, cardW - 2, cardH - 2, Math.max(7, radius - 1));
          ctx.fillStyle = '#131C31';
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = digitColor;
          ctx.font = digitFont;
          ctx.fillText(val, 0, 2);
        }

        ctx.restore();
      }

      // Center split line
      ctx.beginPath();
      ctx.moveTo(x + 2, startY + cardH / 2);
      ctx.lineTo(x + cardW - 2, startY + cardH / 2);
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = Math.max(2, cardH * 0.025);
      ctx.stroke();

      if (idx === 0 && !opts.format24h) {
        ctx.textAlign = 'left';
        ctx.fillStyle = opts.accentColor;
        ctx.font = `700 ${Math.max(10, Math.round(cardH * 0.11))}px "Plus Jakarta Sans", sans-serif`;
        ctx.fillText(ampm, x + Math.max(8, cardW * 0.08), startY + Math.max(12, cardH * 0.12));
      }
    });

    const footerY = startY + cardH + Math.max(24, cardH * 0.24);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (dateStr) {
      ctx.fillStyle = '#CBD5E1';
      ctx.font = `600 ${Math.max(13, Math.round(cardH * 0.14))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(dateStr, cx, footerY);
    }
    if (opts.customMessage) {
      ctx.fillStyle = '#64748B';
      ctx.font = `400 ${Math.max(11, Math.round(cardH * 0.115))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(opts.customMessage, cx, footerY + (dateStr ? Math.max(24, cardH * 0.2) : 0));
    }
    return;
  }

  if (opts.design === 'radial_ring') {
    const r = Math.max(76, Math.min(width * 0.28, height * 0.34) * scaleFactor);
    const ringY = cy - (opts.customMessage ? r * 0.1 : 0);

    // Outer track
    ctx.beginPath();
    ctx.arc(cx, ringY, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = Math.max(6, r * 0.075);
    ctx.stroke();

    // Inner track
    const rInner = r * 0.84;
    ctx.beginPath();
    ctx.arc(cx, ringY, rInner, 0, Math.PI * 2);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = Math.max(4, r * 0.05);
    ctx.stroke();

    const secFrac = (now.getSeconds() + ms / 1000) / 60;
    const minFrac = (now.getMinutes() + secFrac) / 60;

    // Minute inner progress
    ctx.beginPath();
    ctx.arc(cx, ringY, rInner, -Math.PI / 2, -Math.PI / 2 + minFrac * Math.PI * 2);
    ctx.strokeStyle = `${opts.fontColor}66`;
    ctx.lineWidth = Math.max(4, r * 0.05);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Second outer progress
    ctx.beginPath();
    ctx.arc(cx, ringY, r, -Math.PI / 2, -Math.PI / 2 + secFrac * Math.PI * 2);
    ctx.strokeStyle = opts.accentColor;
    ctx.lineWidth = Math.max(6, r * 0.075);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Time inside ring
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.fontColor;
    ctx.font = `700 ${Math.max(18, Math.round(r * (opts.showSeconds ? 0.32 : 0.4)))}px "JetBrains Mono", monospace`;
    ctx.fillText(timeStr, cx, ringY - (dateStr ? r * 0.08 : 0));

    if (dateStr) {
      ctx.fillStyle = '#94A3B8';
      ctx.font = `500 ${Math.max(10, Math.round(r * 0.115))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(dateStr, cx, ringY + r * 0.22);
    }
    if (opts.customMessage) {
      ctx.fillStyle = '#64748B';
      ctx.font = `400 ${Math.max(11, Math.round(r * 0.12))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(opts.customMessage, cx, ringY + r + Math.max(22, r * 0.24));
    }
    return;
  }

  if (opts.design === 'editorial_calendar') {
    const unit = Math.max(52, minDim * 0.26 * scaleFactor);
    const calW = unit * 1.15;
    const calH = unit * 1.28;
    const blockGap = Math.max(18, unit * 0.26);
    const rightColW = unit * 2.45;
    const totalW = calW + blockGap + rightColW;
    const startX = Math.max(16, cx - totalW / 2);
    const topY = cy - calH / 2 - (opts.customMessage ? unit * 0.1 : 0);

    // Calendar block on left
    drawRoundedRect(ctx, startX, topY, calW, calH, Math.max(10, unit * 0.12));
    ctx.fillStyle = '#0F172A';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `${opts.accentColor}66`;
    ctx.stroke();

    // Accent month header
    const headerH = calH * 0.27;
    ctx.save();
    drawRoundedRect(ctx, startX + 1, topY + 1, calW - 2, headerH, Math.max(8, unit * 0.1));
    ctx.fillStyle = opts.accentColor;
    ctx.fill();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#05070E';
    ctx.font = `800 ${Math.max(10, Math.round(headerH * 0.52))}px "JetBrains Mono", monospace`;
    ctx.fillText(`${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`, startX + calW / 2, topY + headerH / 2 + 1);

    // Big day number
    ctx.fillStyle = opts.fontColor;
    ctx.font = `800 ${Math.max(24, Math.round(calH * 0.44))}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(String(now.getDate()).padStart(2, '0'), startX + calW / 2, topY + headerH + (calH - headerH) * 0.42);

    // Day of week
    const dowLabel = opts.dateFormat === 'iso_day' || opts.dateFormat === 'eng_editorial'
      ? EN_DAYS_SHORT[now.getDay()]
      : KO_DAYS_LONG[now.getDay()];
    ctx.fillStyle = opts.accentColor;
    ctx.font = `700 ${Math.max(10, Math.round(calH * 0.13))}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(dowLabel, startX + calW / 2, topY + calH - Math.max(12, calH * 0.13));

    // Vertical hairline divider
    const divX = startX + calW + blockGap * 0.45;
    ctx.beginPath();
    ctx.moveTo(divX, topY + 6);
    ctx.lineTo(divX, topY + calH - 6);
    ctx.strokeStyle = `${opts.accentColor}44`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Time + Date on right
    const rightX = startX + calW + blockGap;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.fontColor;
    const rightFontSize = Math.min(opts.fontSize * (width / 720), Math.round(calH * 0.52));
    ctx.font = `800 ${Math.max(24, rightFontSize)}px "JetBrains Mono", monospace`;
    ctx.fillText(timeStr, rightX, topY + calH * 0.36);

    if (dateStr) {
      ctx.fillStyle = '#94A3B8';
      ctx.font = `500 ${Math.max(11, Math.round(calH * 0.15))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(dateStr, rightX, topY + calH * 0.72);
    }

    if (opts.customMessage) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748B';
      ctx.font = `400 ${Math.max(11, Math.round(calH * 0.135))}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillText(opts.customMessage, cx, topY + calH + Math.max(22, unit * 0.24));
    }
    return;
  }

  // Default: 'minimal'
  const mainSize = Math.max(28, Math.min(opts.fontSize * (width / 680), height * 0.26));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = opts.fontColor;
  ctx.font = `800 ${Math.round(mainSize)}px "JetBrains Mono", monospace`;
  ctx.fillText(timeStr, cx, cy - (opts.showDate ? mainSize * 0.42 : 0));

  // Accent hairline
  const lineY = cy + mainSize * 0.18;
  ctx.beginPath();
  ctx.moveTo(cx - 32, lineY);
  ctx.lineTo(cx + 32, lineY);
  ctx.strokeStyle = opts.accentColor;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  if (dateStr) {
    ctx.fillStyle = '#94A3B8';
    ctx.font = `500 ${Math.max(13, Math.min(22, Math.round(mainSize * 0.32)))}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(dateStr, cx, lineY + Math.max(22, mainSize * 0.42));
  }

  if (opts.customMessage) {
    ctx.fillStyle = '#64748B';
    ctx.font = `400 ${Math.max(11, Math.min(16, Math.round(mainSize * 0.24)))}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillText(
      opts.customMessage,
      cx,
      lineY + (dateStr ? Math.max(48, mainSize * 0.84) : Math.max(24, mainSize * 0.42)),
    );
  }
}
