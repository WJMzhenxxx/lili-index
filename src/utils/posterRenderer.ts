import type { AssetKey } from '../assetsMap';
import type {
  PosterArtKey,
  ScheduleData,
  ScheduleDay,
  SchedulePosterLayout,
  ScheduleTone,
  SongItem,
} from '../types';

const CANVAS_SANS =
  '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", "Noto Sans SC", sans-serif';
const CANVAS_SERIF = '"Georgia", "Times New Roman", "Songti SC", serif';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawPawPrint(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  color = '#9BC5B8'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;

  const drawEllipse = (x: number, y: number, rx: number, ry: number, rot: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawEllipse(0, 6, 7.2, 6, 0);
  drawEllipse(-8.8, -2.2, 3.1, 4, -0.32);
  drawEllipse(-3, -6.8, 3.1, 4.1, -0.1);
  drawEllipse(3.5, -6.8, 3.1, 4.1, 0.1);
  drawEllipse(9, -2, 3.1, 4, 0.32);
  ctx.restore();
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (!img || !img.complete || !img.naturalWidth) return;
  const ir = img.naturalWidth / img.naturalHeight;
  const br = w / h;
  let sx = 0,
    sy = 0,
    sw = img.naturalWidth,
    sh = img.naturalHeight;
  if (ir > br) {
    sw = img.naturalHeight * br;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / br;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number
) {
  if (!img || !img.complete || !img.naturalWidth) return;
  const ir = img.naturalWidth / img.naturalHeight;
  const br = w / h;
  let dw = w,
    dh = h,
    dx = x,
    dy = y;
  if (ir > br) {
    dh = w / ir;
    dy = y + (h - dh) / 2;
  } else {
    dw = h * ir;
    dx = x + (w - dw) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const chars = Array.from(String(text || ''));
  const lines: string[] = [];
  let line = '';
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = chars[i];
      if (lines.length === maxLines - 1) {
        const fullRest = line + chars.slice(i + 1).join('');
        let rest = fullRest;
        while (ctx.measureText(rest).width > maxWidth && rest.length > 1) {
          rest = rest.slice(0, -1);
        }
        if (rest.length < fullRest.length) {
          rest = rest.slice(0, -1) + '…';
        }
        lines.push(rest);
        return lines;
      }
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  let s = String(text || '');
  if (ctx.measureText(s).width <= maxWidth) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxWidth) {
    s = s.slice(0, -1);
  }
  return s + '…';
}

function getToneColors(tone: ScheduleTone) {
  const map: Record<ScheduleTone, { bg: string; fg: string }> = {
    rose: { bg: '#F7E4EB', fg: '#9F5B71' },
    mint: { bg: '#E3F2EC', fg: '#4A7D6F' },
    amber: { bg: '#FDF0E0', fg: '#A66E38' },
    lilac: { bg: '#EFE8F7', fg: '#75599C' },
    special: { bg: '#BA7D90', fg: '#FFFFFF' },
    rest: { bg: '#DFEFE9', fg: '#538477' },
  };
  return map[tone] || map.rose;
}

function drawScheduleCardOnCanvas(
  ctx: CanvasRenderingContext2D,
  day: ScheduleDay,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.shadowColor = 'rgba(132, 88, 104, 0.10)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 9;
  roundRectPath(ctx, x, y, w, h, 24);
  const grad = ctx.createLinearGradient(x, y, x + w * 0.4, y + h);
  if (day.isRest) {
    grad.addColorStop(0, 'rgba(235, 250, 244, 0.92)');
    grad.addColorStop(1, 'rgba(222, 243, 236, 0.78)');
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    grad.addColorStop(1, 'rgba(255, 248, 250, 0.76)');
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Inner specular top highlight rim
  ctx.save();
  roundRectPath(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 22.5);
  ctx.strokeStyle = day.isRest ? 'rgba(182, 220, 207, 0.42)' : 'rgba(232, 206, 215, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  const pad = 22;
  ctx.fillStyle = day.isRest ? '#6D9E90' : '#B47387';
  ctx.font = `700 17px ${CANVAS_SERIF}`;
  ctx.fillText(day.key, x + pad, y + 38);

  const enW = ctx.measureText(day.key).width;
  ctx.fillStyle = '#4A3E3C';
  ctx.font = `700 21px ${CANVAS_SANS}`;
  ctx.fillText(day.cn, x + pad + enW + 8, y + 39);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9C8E8B';
  ctx.font = `500 17px ${CANVAS_SANS}`;
  ctx.fillText(day.date || '', x + w - pad, y + 38);
  ctx.textAlign = 'left';

  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = day.isRest ? '#CCE2D9' : '#EDE1DF';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + pad, y + 56);
  ctx.lineTo(x + w - pad, y + 56);
  ctx.stroke();
  ctx.restore();

  if (day.isRest) {
    drawPawPrint(ctx, x + w / 2, y + h / 2 - 20, 1.5, '#9BC5B8');
    ctx.textAlign = 'center';
    ctx.fillStyle = '#538477';
    ctx.font = `700 23px ${CANVAS_SANS}`;
    ctx.fillText(day.title || '休息日', x + w / 2, y + h / 2 + 34);
    ctx.fillStyle = '#77A296';
    ctx.font = `400 16.5px ${CANVAS_SANS}`;
    const rLines = wrapTextLines(ctx, day.note || '小狐狸充电中～', w - pad * 2, 2);
    rLines.forEach((l, li) => ctx.fillText(l, x + w / 2, y + h / 2 + 66 + li * 25));
    ctx.textAlign = 'left';
    return;
  }

  ctx.fillStyle = '#4A3E3C';
  ctx.font = `700 24px ${CANVAS_SANS}`;
  ctx.fillText(day.time || '20:00', x + pad, y + 96);

  const tc = getToneColors(day.tone);
  const tagText = day.tag || '直播';
  ctx.font = `600 15px ${CANVAS_SANS}`;
  const tagW = Math.min(ctx.measureText(tagText).width + 24, w - pad * 2 - 80);
  roundRectPath(ctx, x + w - pad - tagW, y + 72, tagW, 30, 15);
  ctx.fillStyle = tc.bg;
  ctx.fill();
  ctx.fillStyle = tc.fg;
  ctx.textAlign = 'center';
  ctx.fillText(truncateText(ctx, tagText, tagW - 14), x + w - pad - tagW / 2, y + 92);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#4A3E3C';
  ctx.font = `700 22px ${CANVAS_SANS}`;
  const titleLines = wrapTextLines(ctx, day.title || '待定直播', w - pad * 2, 2);
  titleLines.forEach((l, li) => {
    ctx.fillText(l, x + pad, y + 144 + li * 31);
  });

  const noteStartY = y + 144 + titleLines.length * 31 + 14;
  ctx.fillStyle = '#8C7D7A';
  ctx.font = `400 16.5px ${CANVAS_SANS}`;
  const maxNoteLines = Math.max(2, Math.floor((y + h - 22 - noteStartY) / 25));
  const noteLines = wrapTextLines(ctx, day.note || '', w - pad * 2, maxNoteLines);
  noteLines.forEach((l, li) => {
    ctx.fillText(l, x + pad, noteStartY + li * 25);
  });
}

export function renderSchedulePosterCanvas(
  scheduleData: ScheduleData,
  images: Partial<Record<AssetKey, HTMLImageElement>>,
  layout: SchedulePosterLayout,
  artKey: PosterArtKey
): HTMLCanvasElement {
  return layout === 'landscape'
    ? drawScheduleLandscape(scheduleData, images, artKey)
    : drawSchedulePortrait(scheduleData, images, artKey);
}

function drawScheduleLandscape(
  scheduleData: ScheduleData,
  images: Partial<Record<AssetKey, HTMLImageElement>>,
  artKey: PosterArtKey
): HTMLCanvasElement {
  const W = 1920,
    H = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FBF7F4';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(244, 224, 232, 0.58)';
  ctx.beginPath();
  ctx.arc(1770, 90, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(224, 241, 235, 0.7)';
  ctx.beginPath();
  ctx.arc(410, 170, 175, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(229, 243, 238, 0.55)';
  ctx.beginPath();
  ctx.arc(1300, 1020, 240, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#A2C8BC';
  ctx.fillRect(0, 0, 34, H);
  ctx.save();
  ctx.translate(17, H / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `500 13px ${CANVAS_SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('R O S E  F O X   ·   W E E K L Y  S C H E D U L E', 0, 0);
  ctx.restore();

  const artImg = images[artKey] || images.standing;
  if (artKey === 'standing') {
    drawImageContain(ctx, artImg, 62, 54, 495, 972);
  } else if (artKey === 'bedroom') {
    ctx.save();
    ctx.shadowColor = 'rgba(138, 102, 112, 0.14)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    roundRectPath(ctx, 84, 170, 444, 444, 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, 98, 184, 416, 416, 20);
    ctx.clip();
    drawImageCover(ctx, artImg, 98, 184, 416, 416);
    ctx.restore();

    ctx.save();
    roundRectPath(ctx, 84, 650, 444, 210, 24);
    ctx.fillStyle = '#EDF6F2';
    ctx.fill();
    ctx.strokeStyle = '#D8EAE3';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#5B8E7F';
    ctx.font = `700 20px ${CANVAS_SANS}`;
    ctx.fillText('ROSE FOX · 蔷薇甜品屋', 116, 704);
    ctx.fillStyle = '#685B58';
    ctx.font = `400 19px ${CANVAS_SANS}`;
    const qLines = wrapTextLines(ctx, scheduleData.notice || '欢迎下班来甜品店听狸狸唱歌～', 380, 3);
    qLines.forEach((l, i) => ctx.fillText(l, 116, 748 + i * 32));
  } else {
    ctx.save();
    ctx.shadowColor = 'rgba(138, 102, 112, 0.12)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 10;
    roundRectPath(ctx, 84, 150, 444, 464, 34);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E8CBD4';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    drawImageContain(ctx, artImg, 110, 176, 392, 412);

    ctx.save();
    roundRectPath(ctx, 84, 650, 444, 210, 24);
    ctx.fillStyle = '#FAF0F4';
    ctx.fill();
    ctx.strokeStyle = '#EFE0E5';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#9F5B71';
    ctx.font = `700 20px ${CANVAS_SANS}`;
    ctx.fillText('本周小贴士 🐾', 116, 704);
    ctx.fillStyle = '#685B58';
    ctx.font = `400 19px ${CANVAS_SANS}`;
    const qLines = wrapTextLines(ctx, scheduleData.notice || '', 380, 3);
    qLines.forEach((l, i) => ctx.fillText(l, 116, 748 + i * 32));
  }

  const RX = 596,
    RW = 1256;

  ctx.fillStyle = '#B47387';
  ctx.font = `500 22px ${CANVAS_SANS}`;
  ctx.fillText('蔷薇小狐狸 · 里莎织', RX, 94);

  ctx.fillStyle = '#4A3E3C';
  ctx.font = `800 50px ${CANVAS_SANS}`;
  ctx.fillText(truncateText(ctx, scheduleData.title || '直播周表', 760), RX, 154);

  drawPawPrint(ctx, RX + RW - 266, 98, 1.35, '#9BC5B8');
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#B47387';
  ctx.font = `500 52px ${CANVAS_SERIF}`;
  ctx.fillText('MENES', RX + RW, 112);
  ctx.fillStyle = '#9C8E8B';
  ctx.font = `500 14px ${CANVAS_SANS}`;
  ctx.fillText('V T U B E R   W E E K L Y   S C H E D U L E', RX + RW, 138);
  ctx.restore();

  const rangeText = scheduleData.range || '';
  ctx.font = `600 21px ${CANVAS_SANS}`;
  const rangeW = ctx.measureText(rangeText).width + 44;
  roundRectPath(ctx, RX, 174, rangeW, 42, 21);
  ctx.fillStyle = '#EDF6F2';
  ctx.fill();
  ctx.strokeStyle = '#D4E8E0';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#4A7D6F';
  ctx.fillText(rangeText, RX + 22, 202);

  const tzText = scheduleData.timezone || '北京时间 UTC+8';
  ctx.font = `600 18px ${CANVAS_SANS}`;
  const tzW = ctx.measureText(tzText).width + 36;
  roundRectPath(ctx, RX + rangeW + 14, 176, tzW, 38, 19);
  ctx.fillStyle = '#F7E4EB';
  ctx.fill();
  ctx.fillStyle = '#9F5B71';
  ctx.fillText(tzText, RX + rangeW + 32, 201);

  ctx.strokeStyle = '#EBE1DF';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(RX, 236);
  ctx.lineTo(RX + RW, 236);
  ctx.stroke();

  const gapX = 20,
    gapY = 20;
  const cols = 4;
  const cardW = (RW - gapX * (cols - 1)) / cols;
  const cardH = 334;
  const startY = 262;

  scheduleData.days.forEach((day, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    drawScheduleCardOnCanvas(
      ctx,
      day,
      RX + col * (cardW + gapX),
      startY + row * (cardH + gapY),
      cardW,
      cardH
    );
  });

  const nx = RX + 3 * (cardW + gapX);
  const ny = startY + (cardH + gapY);
  ctx.save();
  ctx.shadowColor = 'rgba(138, 102, 112, 0.08)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, nx, ny, cardW, cardH, 22);
  ctx.fillStyle = '#FAF0F4';
  ctx.fill();
  ctx.strokeStyle = '#ECD8DF';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  const badgeImg = images.badge;
  if (badgeImg && badgeImg.complete) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(nx + cardW / 2, ny + 76, 44, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E1BDC9';
    ctx.stroke();
    ctx.clip();
    drawImageCover(ctx, badgeImg, nx + cardW / 2 - 44, ny + 32, 88, 88);
    ctx.restore();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9F5B71';
  ctx.font = `700 19px ${CANVAS_SANS}`;
  ctx.fillText('本周公告 · NOTICE', nx + cardW / 2, ny + 152);

  ctx.fillStyle = '#665855';
  ctx.font = `400 17px ${CANVAS_SANS}`;
  const noticeLines = wrapTextLines(ctx, scheduleData.notice || '欢迎来甜品店找狸狸玩 🐾', cardW - 44, 4);
  noticeLines.forEach((l, li) => {
    ctx.fillText(l, nx + cardW / 2, ny + 188 + li * 28);
  });
  ctx.textAlign = 'left';

  const fy = 1022;
  ctx.strokeStyle = '#EBE1DF';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(RX, fy - 34);
  ctx.lineTo(RX + RW, fy - 34);
  ctx.stroke();

  ctx.fillStyle = '#9C8E8B';
  ctx.font = `500 16px ${CANVAS_SERIF}`;
  ctx.fillText(scheduleData.room || 'MENES · WEEKLY SCHEDULE', RX, fy);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#B47387';
  ctx.font = `500 16px ${CANVAS_SANS}`;
  ctx.fillText('蔷薇小狐狸 · 里莎织', RX + RW, fy);
  ctx.textAlign = 'left';

  return canvas;
}

function drawSchedulePortrait(
  scheduleData: ScheduleData,
  images: Partial<Record<AssetKey, HTMLImageElement>>,
  artKey: PosterArtKey
): HTMLCanvasElement {
  const W = 1200,
    H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#FBF7F4';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(244, 224, 232, 0.58)';
  ctx.beginPath();
  ctx.arc(1090, 90, 210, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(226, 242, 236, 0.7)';
  ctx.beginPath();
  ctx.arc(120, 1480, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#A2C8BC';
  ctx.fillRect(0, 0, 26, H);

  const PX = 64,
    PW = W - 128;

  ctx.save();
  ctx.shadowColor = 'rgba(138, 102, 112, 0.08)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, PX, 54, PW, 250, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#EFE2E6';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  const artImg = images[artKey === 'standing' ? 'chibi' : artKey] || images.chibi;
  if (artKey === 'bedroom') {
    ctx.save();
    roundRectPath(ctx, PX + PW - 230, 74, 210, 210, 20);
    ctx.clip();
    drawImageCover(ctx, artImg, PX + PW - 230, 74, 210, 210);
    ctx.restore();
  } else {
    drawImageContain(ctx, artImg, PX + PW - 240, 68, 220, 220);
  }

  ctx.fillStyle = '#B47387';
  ctx.font = `600 20px ${CANVAS_SANS}`;
  ctx.fillText('蔷薇小狐狸 · 里莎织', PX + 34, 108);

  ctx.fillStyle = '#4A3E3C';
  ctx.font = `800 42px ${CANVAS_SANS}`;
  ctx.fillText(truncateText(ctx, scheduleData.title || '直播周表', PW - 290), PX + 34, 162);

  const rText = scheduleData.range || '';
  ctx.font = `600 20px ${CANVAS_SANS}`;
  const rW = ctx.measureText(rText).width + 38;
  roundRectPath(ctx, PX + 34, 186, rW, 40, 20);
  ctx.fillStyle = '#EDF6F2';
  ctx.fill();
  ctx.fillStyle = '#4A7D6F';
  ctx.fillText(rText, PX + 53, 213);

  const tz = scheduleData.timezone || 'UTC+8';
  ctx.font = `600 17px ${CANVAS_SANS}`;
  const tW = ctx.measureText(tz).width + 32;
  roundRectPath(ctx, PX + 34 + rW + 12, 188, tW, 36, 18);
  ctx.fillStyle = '#F7E4EB';
  ctx.fill();
  ctx.fillStyle = '#9F5B71';
  ctx.fillText(tz, PX + 50 + rW + 12, 212);

  ctx.fillStyle = '#7D6F6C';
  ctx.font = `400 17px ${CANVAS_SANS}`;
  ctx.fillText(truncateText(ctx, scheduleData.notice || '', PW - 290), PX + 34, 266);

  const gap = 20;
  const colW = (PW - gap) / 2;
  const rowH = 278;
  const startY = 334;

  scheduleData.days.forEach((day, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawScheduleCardOnCanvas(
      ctx,
      day,
      PX + col * (colW + gap),
      startY + row * (rowH + gap),
      colW,
      rowH
    );
  });

  const ax = PX + (colW + gap);
  const ay = startY + 3 * (rowH + gap);
  ctx.save();
  roundRectPath(ctx, ax, ay, colW, rowH, 22);
  ctx.fillStyle = '#FAF0F4';
  ctx.fill();
  ctx.strokeStyle = '#ECD8DF';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  const bImg = images.badge;
  if (bImg && bImg.complete) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax + 84, ay + rowH / 2, 50, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E1BDC9';
    ctx.stroke();
    ctx.clip();
    drawImageCover(ctx, bImg, ax + 34, ay + rowH / 2 - 50, 100, 100);
    ctx.restore();
  }
  ctx.fillStyle = '#9F5B71';
  ctx.font = `700 22px ${CANVAS_SANS}`;
  ctx.fillText('不见不散哦 ♪', ax + 156, ay + 114);
  ctx.fillStyle = '#6B5D5A';
  ctx.font = `400 17px ${CANVAS_SANS}`;
  const nl = wrapTextLines(ctx, scheduleData.notice || '感谢每一次停靠与同行', colW - 184, 3);
  nl.forEach((l, li) => ctx.fillText(l, ax + 156, ay + 150 + li * 28));

  ctx.fillStyle = '#9C8E8B';
  ctx.font = `500 16px ${CANVAS_SERIF}`;
  ctx.textAlign = 'center';
  ctx.fillText(scheduleData.room || 'MENES · WEEKLY SCHEDULE', W / 2, 1554);
  ctx.textAlign = 'left';

  return canvas;
}

export interface SongPosterOptions {
  paging: 'paged' | 'single';
  cols: 2 | 3;
  showAvatar: boolean;
}

export function renderSonglistPosterCanvases(
  groups: { category: string; items: SongItem[] }[],
  images: Partial<Record<AssetKey, HTMLImageElement>>,
  options: SongPosterOptions
): HTMLCanvasElement[] {
  const { paging, cols, showAvatar } = options;

  const W = 1440;
  const MARGIN_X = 86;
  const HEADER_H = 266;
  const FOOTER_H = 112;
  const CAT_HEADER_H = 86;
  const CAT_GAP = 42;
  const ROW_H = cols === 2 ? 56 : 50;
  const MAX_PAGE_H = 3180;

  interface Block {
    cat: string;
    continued: boolean;
    startNum: number;
    items: SongItem[];
    barAlt: boolean;
  }

  const pages: Block[][] = [];
  if (paging === 'single') {
    const blocks = groups.map((g, gi) => ({
      cat: g.category,
      continued: false,
      startNum: 1,
      items: g.items,
      barAlt: gi % 2 === 1,
    }));
    pages.push(blocks);
  } else {
    let curBlocks: Block[] = [];
    let curY = HEADER_H;

    groups.forEach((g, gi) => {
      let offset = 0;
      let isCont = false;
      while (offset < g.items.length) {
        const remaining = MAX_PAGE_H - FOOTER_H - curY;
        const needMin = CAT_HEADER_H + ROW_H + 10;
        if (curBlocks.length > 0 && remaining < needMin) {
          pages.push(curBlocks);
          curBlocks = [];
          curY = HEADER_H;
        }
        const availForRows = MAX_PAGE_H - FOOTER_H - curY - CAT_HEADER_H;
        const maxRows = Math.max(1, Math.floor(availForRows / ROW_H));
        const takeCount = Math.min(g.items.length - offset, maxRows * cols);
        const slice = g.items.slice(offset, offset + takeCount);
        const rowsUsed = Math.ceil(slice.length / cols);

        curBlocks.push({
          cat: g.category,
          continued: isCont,
          startNum: offset + 1,
          items: slice,
          barAlt: gi % 2 === 1,
        });

        curY += CAT_HEADER_H + rowsUsed * ROW_H + CAT_GAP;
        offset += takeCount;
        isCont = true;
      }
    });
    if (curBlocks.length > 0) pages.push(curBlocks);
    if (pages.length === 0) pages.push([]);
  }

  return pages.map((blocks, pIdx) => {
    let contentH = HEADER_H;
    blocks.forEach((b, bi) => {
      const rows = Math.ceil(b.items.length / cols);
      contentH += CAT_HEADER_H + rows * ROW_H + (bi < blocks.length - 1 ? CAT_GAP : 24);
    });
    const H = Math.max(920, contentH + FOOTER_H);

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#FBF7F4';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(244, 224, 232, 0.36)';
    ctx.beginPath();
    ctx.arc(W - 90, 80, 180, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#B47387';
    ctx.font = `500 22px ${CANVAS_SANS}`;
    ctx.fillText('蔷薇小狐狸  /  MENES', MARGIN_X, 92);

    ctx.fillStyle = '#4A3E3C';
    ctx.font = `800 54px ${CANVAS_SANS}`;
    ctx.fillText('里莎织 · 歌单', MARGIN_X, 160);

    const partStr =
      pages.length > 1
        ? `V T U B E R   S O N G   L I S T   ·   P A R T  ${String(pIdx + 1).padStart(2, '0')}`
        : `V T U B E R   S O N G   L I S T   ·   T O T A L  ${blocks.reduce(
            (a, b) => a + b.items.length,
            0
          )}`;
    ctx.fillStyle = '#A39592';
    ctx.font = `500 16px ${CANVAS_SANS}`;
    ctx.fillText(partStr, MARGIN_X, 200);

    if (showAvatar && images.badge && images.badge.complete) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(W - MARGIN_X - 52, 126, 48, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#E1BDC9';
      ctx.stroke();
      ctx.clip();
      drawImageCover(ctx, images.badge, W - MARGIN_X - 100, 78, 96, 96);
      ctx.restore();
      drawPawPrint(ctx, W - MARGIN_X - 134, 126, 1.35, '#9BC5B8');
    } else {
      drawPawPrint(ctx, W - MARGIN_X - 28, 118, 1.75, '#9BC5B8');
    }

    ctx.strokeStyle = '#EAE0DE';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, 232);
    ctx.lineTo(W - MARGIN_X, 232);
    ctx.stroke();

    let y = HEADER_H;
    const innerW = W - MARGIN_X * 2;
    const colGap = 32;
    const colW = (innerW - colGap * (cols - 1)) / cols;

    blocks.forEach((b, bi) => {
      ctx.fillStyle = b.barAlt ? '#DEC0CB' : '#9BC5B8';
      roundRectPath(ctx, MARGIN_X, y + 6, 7, 30, 3.5);
      ctx.fill();

      ctx.fillStyle = '#B17488';
      ctx.font = `700 30px ${CANVAS_SANS}`;
      ctx.fillText(b.continued ? `${b.cat}（续）` : b.cat, MARGIN_X + 20, y + 32);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#A39592';
      ctx.font = `500 20px ${CANVAS_SANS}`;
      ctx.fillText(`${String(b.items.length).padStart(3, '0')} 首`, W - MARGIN_X, y + 30);
      ctx.textAlign = 'left';

      ctx.strokeStyle = '#ECE2E0';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(MARGIN_X, y + 54);
      ctx.lineTo(W - MARGIN_X, y + 54);
      ctx.stroke();

      y += CAT_HEADER_H;

      const fontSize = cols === 2 ? 25 : 22;
      b.items.forEach((song, si) => {
        const col = si % cols;
        const row = Math.floor(si / cols);
        const sx = MARGIN_X + col * (colW + colGap);
        const sy = y + row * ROW_H + 22;

        const idxStr = String(b.startNum + si).padStart(2, '0');
        ctx.fillStyle = '#C0B2AE';
        ctx.font = `500 ${cols === 2 ? 18 : 16.5}px ${CANVAS_SANS}`;
        ctx.fillText(idxStr, sx, sy);

        const label = song.title + (song.star ? ' ★' : '') + (song.note ? ` · ${song.note}` : '');
        ctx.fillStyle = '#524644';
        ctx.font = `400 ${fontSize}px ${CANVAS_SANS}`;
        ctx.fillText(truncateText(ctx, label, colW - 48), sx + 42, sy);
      });

      const rowsUsed = Math.ceil(b.items.length / cols);
      y += rowsUsed * ROW_H + (bi < blocks.length - 1 ? CAT_GAP : 24);
    });

    const fy = H - 50;
    ctx.strokeStyle = '#EAE0DE';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(MARGIN_X, fy - 36);
    ctx.lineTo(W - MARGIN_X, fy - 36);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#A39592';
    ctx.font = `500 17px ${CANVAS_SERIF}`;
    ctx.fillText(
      `M E N E S   ·   S O N G   L I S T   ·   ${String(pIdx + 1).padStart(2, '0')}`,
      W / 2,
      fy
    );
    ctx.textAlign = 'left';

    return canvas;
  });
}
