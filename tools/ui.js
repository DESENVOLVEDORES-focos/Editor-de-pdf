'use strict';
/**
 * Peças de desenho compartilhadas pelas páginas do portfólio.
 * Tudo em coordenadas de PDF (A4 = 595,28 × 841,89 pt) usando um contexto de
 * canvas 2D — o mesmo desenho serve para medir (SKIA) e para emitir (PDFKit).
 */
const { FONT_DATA } = require('./pdf-context');

const FONT_FILES = FONT_DATA.files;
const FONT_FAMILIES = FONT_DATA.pdfNames;

/** paleta única do portfólio (mesma da capa) */
const C = {
  cream: '#FDF8F2',
  forest: '#1E4B3E',
  forestSoft: '#41695A',
  muted: '#6C7C74',
  terra: '#CB7148',
  terraSoft: '#E7B69B',
  sun: '#EFB64B',
  sage: '#BBD2C2',
  sky: '#A6C7D0',
  white: '#FFFFFF',
};

const PAGE = { width: 595.28, height: 841.89 };

/* ------------------------------ utilidades ------------------------------ */

function hexToRgba(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

function withAlpha(ctx, a, fn) {
  ctx.save();
  ctx.globalAlpha = a;
  fn();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  const k = rr * (1 - 0.5522847498);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.bezierCurveTo(x + w - k, y, x + w, y + k, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.bezierCurveTo(x + w, y + h - k, x + w - k, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.bezierCurveTo(x + k, y + h, x, y + h - k, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.bezierCurveTo(x, y + k, x + k, y, x + rr, y);
  ctx.closePath();
}

function measureTracked(ctx, text, spacing) {
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + spacing;
  return w - (text.length ? spacing : 0);
}

function drawTracked(ctx, text, x, y, spacing, align = 'left') {
  const total = measureTracked(ctx, text, spacing);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
  ctx.textAlign = prevAlign;
}

function shadow(ctx, blur, color) {
  if (!ctx || !('shadowBlur' in ctx)) return;
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = blur * 0.38;
}

function clearShadow(ctx) {
  if (!ctx || !('shadowBlur' in ctx)) return;
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
}

function fitFontSize(ctx, text, font, maxWidth, start, min = 8) {
  let size = start;
  do {
    ctx.font = `${size}px ${font}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 1;
  } while (size > min);
  return size;
}

/** quebra o texto em linhas que cabem em `maxWidth` */
function wrapText(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line) {
      line = candidate;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function blob(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexToRgba(color, alpha));
  g.addColorStop(0.55, hexToRgba(color, alpha * 0.55));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/* -------------------------------- ícones -------------------------------- */

function drawBook(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(-9, -13, -17, -8);
  ctx.lineTo(-17, 10);
  ctx.quadraticCurveTo(-9, 5, 0, 8);
  ctx.quadraticCurveTo(9, 5, 17, 10);
  ctx.lineTo(17, -8);
  ctx.quadraticCurveTo(9, -13, 0, -10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 8);
  ctx.stroke();
  ctx.strokeStyle = hexToRgba(C.forest, 0.28);
  ctx.lineWidth = 0.85;
  for (let i = 0; i < 3; i++) {
    const yy = -4 + i * 4;
    ctx.beginPath();
    ctx.moveTo(-12, yy - 1.5);
    ctx.quadraticCurveTo(-6, yy - 3.5, -3, yy - 1.8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(4, yy - 1.8);
    ctx.quadraticCurveTo(8, yy - 3.5, 13, yy - 1.8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkle(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -9);
  ctx.quadraticCurveTo(1.4, -1.4, 9, 0);
  ctx.quadraticCurveTo(1.4, 1.4, 0, 9);
  ctx.quadraticCurveTo(-1.4, 1.4, -9, 0);
  ctx.quadraticCurveTo(-1.4, -1.4, 0, -9);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/** folha com nervuras — usada nos detalhes de natureza */
function drawLeaf(ctx, x, y, s, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.quadraticCurveTo(-11, 2, 0, -12);
  ctx.quadraticCurveTo(11, 2, 0, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 9);
  ctx.lineTo(0, -7);
  ctx.stroke();
  ctx.lineWidth = 0.8;
  for (let i = -2; i <= 2; i++) {
    const yy = i * 3.4;
    const w = 6 - Math.abs(i) * 1.1;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(-w, yy - 2.6);
    ctx.moveTo(0, yy);
    ctx.lineTo(w, yy - 2.6);
    ctx.stroke();
  }
  ctx.restore();
}

/** coração de linha (contorno) */
function drawHeartOutline(ctx, x, y, s, color, fillAlpha = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-8, 0, -6.4, -7.4, 0, -3);
  ctx.bezierCurveTo(6.4, -7.4, 8, 0, 0, 6);
  ctx.closePath();
  ctx.lineWidth = 1.2;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  if (fillAlpha > 0) {
    ctx.fillStyle = hexToRgba(color, fillAlpha);
    ctx.fill();
  }
  ctx.stroke();
  ctx.restore();
}

function drawHeart(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 5.2);
  ctx.bezierCurveTo(-7, -0.4, -4.6, -6.4, 0, -2.6);
  ctx.bezierCurveTo(4.6, -6.4, 7, -0.4, 0, 5.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** maçã — alimentação saudável */
function drawApple(ctx, x, y, s, color, leafColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -5.5);
  ctx.bezierCurveTo(-9, -11.5, -11.5, -1, -6.5, 6.5);
  ctx.bezierCurveTo(-3.5, 11, -1.2, 11, 0, 8.6);
  ctx.bezierCurveTo(1.2, 11, 3.5, 11, 6.5, 6.5);
  ctx.bezierCurveTo(11.5, -1, 9, -11.5, 0, -5.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(0.6, -10, 0.2, -13);
  ctx.stroke();
  // folhinha
  ctx.strokeStyle = leafColor || color;
  ctx.beginPath();
  ctx.moveTo(0.4, -11.5);
  ctx.bezierCurveTo(4, -17, 9.5, -15, 8.5, -11.5);
  ctx.bezierCurveTo(6.5, -9.2, 2.5, -9.6, 0.4, -11.5);
  ctx.stroke();
  ctx.restore();
}

/** gota d'água — higiene */
function drawDrop(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.bezierCurveTo(6.5, -4, 8.5, 0.5, 8.5, 3.5);
  ctx.bezierCurveTo(8.5, 8.6, 4.7, 11.5, 0, 11.5);
  ctx.bezierCurveTo(-4.7, 11.5, -8.5, 8.6, -8.5, 3.5);
  ctx.bezierCurveTo(-8.5, 0.5, -6.5, -4, 0, -12);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/** bolinhas de sabão — banho/higiene */
function drawBubbles(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  for (const [cx, cy, r] of [[-6, 3, 4.6], [3, -2, 6], [8, 6, 3.4]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** sol — bem-estar / dia saudável */
function drawSun(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 5.6, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8.4, Math.sin(a) * 8.4);
    ctx.lineTo(Math.cos(a) * 12, Math.sin(a) * 12);
    ctx.stroke();
  }
  ctx.restore();
}

/** arvorezinha desenhada à mão (tema da atividade) */
function drawTree(ctx, x, y, s, color, leafColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // copa
  ctx.strokeStyle = leafColor;
  ctx.lineWidth = 1.15;
  for (const [cx, cy, r] of [
    [0, -12, 9],
    [-9, -6, 6.5],
    [9, -6, 6.5],
    [-4, -17, 5.5],
    [5, -16, 5],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // tronco
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-1.6, 14);
  ctx.quadraticCurveTo(-0.6, 4, -1.2, -3);
  ctx.moveTo(1.6, 14);
  ctx.quadraticCurveTo(0.6, 4, 1.2, -3);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.2, -2);
  ctx.lineTo(-5.5, -7);
  ctx.moveTo(1.2, -2);
  ctx.lineTo(5.5, -7);
  ctx.stroke();
  ctx.restore();
}

/* --------------------------- fundos das páginas -------------------------- */

/**
 * Fundo creme com manchas suaves, textura de pontos e pontos de canto
 * — o mesmo clima da capa, em versão mais discreta para páginas com fotos.
 */
/**
 * Quando definido, o fundo padrão dá lugar a um fundo temático desenhado por
 * `tools/decor.js`. O gancho é usado pelo build para aplicar o tema de cada
 * página sem alterar o código de desenho das atividades.
 */
let backgroundHook = null;

function setBackgroundHook(hook) {
  backgroundHook = hook;
}

function drawPageBackground(ctx, W, H, options = {}) {
  if (backgroundHook) {
    backgroundHook(ctx, W, H, options);
    return;
  }
  const { dots = true } = options;
  ctx.save();
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);

  blob(ctx, W - 30, 30, 260, C.sun, 0.16);
  blob(ctx, 6, H * 0.55, 240, C.sage, 0.26);
  blob(ctx, W, H - 40, 230, C.terraSoft, 0.24);

  if (dots) {
    ctx.fillStyle = hexToRgba(C.forest, 0.05);
    for (let y = 22; y < H; y += 24) {
      for (let x = 22; x < W; x += 24) {
        const d = Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2);
        if (d > 0.95) continue;
        ctx.globalAlpha = 0.85 - d * 0.55;
        ctx.beginPath();
        ctx.arc(x, y, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** cabeçalho discreto igual ao da capa, sem o selo (que só existe na capa) */
function drawPageHeader(ctx, W, pad, label, pageNumber) {
  const y = 52;
  drawBook(ctx, pad + 8, y - 3.5, 0.62, hexToRgba(C.forest, 0.8));
  ctx.fillStyle = C.forest;
  ctx.font = '6.4px J7';
  drawTracked(ctx, label.toUpperCase(), pad + 21, y, 1.35);

  if (pageNumber) {
    ctx.fillStyle = hexToRgba(C.forestSoft, 0.85);
    ctx.font = '6.4px J6';
    drawTracked(ctx, `PÁGINA ${pageNumber}`, W - pad, y, 1.35, 'right');
  }

  ctx.save();
  ctx.strokeStyle = hexToRgba(C.forest, 0.13);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(pad, y + 18);
  ctx.lineTo(W - pad, y + 18);
  ctx.stroke();
  ctx.restore();
}

/** rodapé discreto */
function drawPageFooter(ctx, W, H, pad, left, right) {
  const y = H - 40;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.forest, 0.13);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(W - pad, y);
  ctx.stroke();

  ctx.fillStyle = C.forestSoft;
  ctx.font = '6.2px J6';
  drawTracked(ctx, left.toUpperCase(), pad, y + 16, 1.15);

  if (right) {
    ctx.font = '8.4px C6';
    ctx.fillStyle = hexToRgba(C.forestSoft, 0.95);
    const tw = ctx.measureText(right).width;
    ctx.fillText(right, W - pad - tw - 11, y + 18);
    drawHeart(ctx, W - pad - 4.5, y + 15, 0.78, hexToRgba(C.terra, 0.8));
  }
  ctx.restore();
}

module.exports = {
  C,
  setBackgroundHook,
  PAGE,
  FONT_FILES,
  FONT_FAMILIES,
  hexToRgba,
  withAlpha,
  roundRect,
  measureTracked,
  drawTracked,
  shadow,
  clearShadow,
  fitFontSize,
  wrapText,
  blob,
  drawBook,
  drawSparkle,
  drawLeaf,
  drawHeart,
  drawHeartOutline,
  drawApple,
  drawDrop,
  drawBubbles,
  drawSun,
  drawTree,
  drawPageBackground,
  drawPageHeader,
  drawPageFooter,
};
