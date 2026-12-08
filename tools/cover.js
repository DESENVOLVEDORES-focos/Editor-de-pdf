'use strict';
/**
 * Desenho da capa do "Portfólio — Turma do Integral 2".
 * Usa coordenadas em pontos de PDF (595 x 842) e é compartilhado pelo
 * gerador do PDF (assets/portfolio-capa.pdf) e pelo preview em PNG.
 */
const fs = require('fs');
const path = require('path');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const FONT_DIR = path.join(__dirname, '..', 'assets', 'fonts');
const FONTS = {
  J4: 'Jakarta-400.ttf',
  J6: 'Jakarta-600.ttf',
  J7: 'Jakarta-700.ttf',
  F6: 'Fraunces-600.ttf',
  F6I: 'Fraunces-600-Italic.ttf',
  F9: 'Fraunces-900.ttf',
  C6: 'Caveat-600.ttf',
};

let fontsReady = false;
function registerFonts() {
  if (fontsReady) return;
  for (const [name, file] of Object.entries(FONTS)) {
    const p = path.join(FONT_DIR, file);
    if (!fs.existsSync(p)) throw new Error(`Fonte ausente: ${p}`);
    GlobalFonts.registerFromPath(p, name);
  }
  fontsReady = true;
}

const C = {
  cream: '#FDF8F2',
  creamDeep: '#F8EFE3',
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

const CONTENT = {
  markTop: 'Portfólio Escolar',
  headerMeta: 'Integral 2 · 2026',
  eyebrow: 'Um registro de aprendizagens e descobertas',
  title: 'PORTFÓLIO',
  turma: 'TURMA DO INTEGRAL 2',
  teacherLabel: 'PROFESSORA',
  teacher: 'Maria José Amaral Ferreira',
  quote: [
    'Cada página deste portfólio guarda uma descoberta:',
    'aprender é olhar o mundo com curiosidade e devolvê-lo com criatividade.',
  ],
  cta: 'Entrar no portfólio',
  ctaHint: 'próxima página',
  footerLeft: 'Turma do Integral 2 · ano letivo 2026',
  footerRight: 'Feito com carinho pela turma',
};

/* ------------------------------------------------------------------ */
/* utilitários                                                         */
/* ------------------------------------------------------------------ */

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
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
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
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = blur * 0.38;
}

function clearShadow(ctx) {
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

/* ------------------------------------------------------------------ */
/* fundo                                                               */
/* ------------------------------------------------------------------ */

function blob(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexToRgba(color, alpha));
  g.addColorStop(0.55, hexToRgba(color, alpha * 0.55));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawBackground(ctx, W, H) {
  ctx.fillStyle = C.cream;
  ctx.fillRect(0, 0, W, H);

  // manchas suaves de cor
  blob(ctx, W - 40, 40, 330, C.sun, 0.2);
  blob(ctx, 10, 470, 300, C.sage, 0.34);
  blob(ctx, W - 20, H - 90, 290, C.terraSoft, 0.34);
  blob(ctx, 90, 120, 190, C.sky, 0.16);

  // textura pontilhada discreta
  ctx.save();
  ctx.fillStyle = hexToRgba(C.forest, 0.055);
  for (let y = 26; y < H; y += 26) {
    for (let x = 26; x < W; x += 26) {
      const d = Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2);
      if (d > 0.92) continue;
      ctx.globalAlpha = 0.9 - d * 0.6;
      ctx.beginPath();
      ctx.arc(x, y, 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // arcos desenhados à mão (profundidade sutil)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = hexToRgba(C.forest, 0.11);
  ctx.lineWidth = 0.9;
  ctx.setLineDash([2.5, 7]);
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.46, 268, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = hexToRgba(C.terra, 0.16);
  ctx.beginPath();
  ctx.arc(W / 2, H * 0.5, 306, Math.PI * 1.17, Math.PI * 1.55);
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* ícones desenhados à mão                                             */
/* ------------------------------------------------------------------ */

function drawBook(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.25;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // capa/lombada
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
  // páginas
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

function drawPencil(ctx, x, y, s, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.lineWidth = 1.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  // corpo
  roundRect(ctx, -3.4, -16, 6.8, 24, 1.6);
  ctx.stroke();
  // faixa
  ctx.beginPath();
  ctx.moveTo(-3.4, 1.5);
  ctx.lineTo(3.4, 1.5);
  ctx.stroke();
  // ponta
  ctx.beginPath();
  ctx.moveTo(-3.4, 8);
  ctx.lineTo(0, 15.5);
  ctx.lineTo(3.4, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1.05, 12.6);
  ctx.lineTo(0, 15.5);
  ctx.lineTo(1.05, 12.6);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(C.terra, 0.85);
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, x, y, s, color, fill = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 10 : 4.4;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = color;
  if (fill) {
    ctx.fillStyle = hexToRgba(color, 0.22);
    ctx.fill();
  }
  ctx.stroke();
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

function drawLeaf(ctx, x, y, s, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.15;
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
  ctx.lineWidth = 0.85;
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

function drawPlane(ctx, x, y, s, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.lineTo(12, -7);
  ctx.lineTo(1.5, 11);
  ctx.lineTo(-2.5, 3.5);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2.5, 3.5);
  ctx.lineTo(12, -7);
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
  ctx.fill();
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* composição                                                          */
/* ------------------------------------------------------------------ */

function drawDecorations(ctx, W, H, scale) {
  const line = hexToRgba(C.forest, 0.5);
  ctx.save();
  ctx.lineCap = 'round';

  // livro no topo esquerdo
  withAlpha(ctx, 0.55, () => {
    drawBook(ctx, 92, 190, 1.5, line);
  });
  // estrela com preenchimento suave
  withAlpha(ctx, 0.5, () => {
    drawStar(ctx, W - 92, 178, 1.35, hexToRgba(C.sun, 0.95), true);
  });
  // lápis
  withAlpha(ctx, 0.45, () => {
    drawPencil(ctx, W - 64, 486, 1.45, 0.32, hexToRgba(C.terra, 0.85));
  });
  // folha
  withAlpha(ctx, 0.4, () => {
    drawLeaf(ctx, 68, 424, 1.45, 0.6, hexToRgba(C.forest, 0.8));
  });
  // brilhos
  withAlpha(ctx, 0.55, () => {
    drawSparkle(ctx, 148, 120, 0.9, hexToRgba(C.terra, 0.9));
    drawSparkle(ctx, W - 152, 470, 0.7, hexToRgba(C.forest, 0.6));
    drawSparkle(ctx, 210, 552, 0.55, hexToRgba(C.sun, 0.95));
  });
  // aviãozinho de papel
  withAlpha(ctx, 0.38, () => {
    drawPlane(ctx, W - 78, 640, 1.5, -0.22, hexToRgba(C.forestSoft, 0.95));
  });
  // pequenos círculos
  withAlpha(ctx, 0.5, () => {
    const dots = [
      [W / 2 - 186, 246, 2.1, C.terraSoft],
      [W / 2 + 186, 258, 2.6, C.sage],
      [W / 2 - 160, 582, 1.8, C.sun],
      [W / 2 + 168, 566, 2.2, C.terraSoft],
      [96, 690, 2.4, hexToRgba(C.forest, 0.35)],
    ];
    for (const [x, y, r, color] of dots) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  ctx.restore();
}

function drawHeader(ctx, W, pad) {
  const y = 62;
  // marca
  drawBook(ctx, pad + 9, y - 3.5, 0.72, hexToRgba(C.forest, 0.85));
  ctx.fillStyle = C.forest;
  ctx.font = '7.2px J7';
  drawTracked(ctx, CONTENT.markTop.toUpperCase(), pad + 24, y, 1.5);

  // pill à direita
  ctx.font = '6.6px J6';
  const label = CONTENT.headerMeta.toUpperCase();
  const sp = 1.35;
  const tw = measureTracked(ctx, label, sp);
  const pw = tw + 30;
  const ph = 21;
  const px = W - pad - pw;
  ctx.save();
  roundRect(ctx, px, y - 13.5, pw, ph, ph / 2);
  ctx.fillStyle = hexToRgba(C.white, 0.72);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(C.forest, 0.18);
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.fillStyle = C.forestSoft;
  drawTracked(ctx, label, px + 15, y + 1.6, sp);
  ctx.beginPath();
  ctx.fillStyle = C.sun;
  ctx.arc(px + 9.5, y - 3, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // fio do cabeçalho
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.forest, 0.14);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(pad, y + 22);
  ctx.lineTo(W - pad, y + 22);
  ctx.stroke();
  ctx.restore();
}

function drawEyebrow(ctx, cx, y) {
  ctx.save();
  ctx.font = '6.8px J6';
  const text = CONTENT.eyebrow.toUpperCase();
  const sp = 1.9;
  const tw = measureTracked(ctx, text, sp);
  ctx.fillStyle = C.terra;
  drawTracked(ctx, text, cx, y, sp, 'center');
  // riscos laterais
  ctx.strokeStyle = hexToRgba(C.terra, 0.35);
  ctx.lineWidth = 0.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - tw / 2 - 14, y - 2.2);
  ctx.lineTo(cx - tw / 2 - 34, y - 2.2);
  ctx.moveTo(cx + tw / 2 + 14, y - 2.2);
  ctx.lineTo(cx + tw / 2 + 34, y - 2.2);
  ctx.stroke();
  ctx.restore();
}

function drawTitle(ctx, W, y) {
  const maxW = W - 108;
  const size = fitFontSize(ctx, CONTENT.title, 'F9', maxW, 104);
  ctx.font = `${size}px F9`;
  ctx.textAlign = 'center';
  ctx.fillStyle = C.forest;

  // traço terracota "escrito à mão" sob o título
  const tw = ctx.measureText(CONTENT.title).width;
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = C.terra;
  ctx.lineCap = 'round';
  ctx.lineWidth = size * 0.045;
  ctx.beginPath();
  ctx.moveTo(W / 2 - tw / 2 + tw * 0.09, y + size * 0.145);
  ctx.bezierCurveTo(W / 2 - tw * 0.18, y + size * 0.2, W / 2 + tw * 0.12, y + size * 0.21, W / 2 + tw / 2 - tw * 0.075, y + size * 0.15);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  shadow(ctx, size * 0.06, hexToRgba(C.forest, 0.1));
  ctx.fillText(CONTENT.title, W / 2, y);
  ctx.restore();

  // estrelinha encostada no "O" final
  drawSparkle(ctx, W / 2 + ctx.measureText(CONTENT.title).width / 2 + 15, y - size * 0.64, size / 52, hexToRgba(C.sun, 0.95));

  ctx.textAlign = 'left';
  return { size, bottom: y };
}

function drawTurma(ctx, cx, y) {
  ctx.save();
  ctx.font = '15px J7';
  ctx.fillStyle = C.forest;
  const sp = 3.1;
  drawTracked(ctx, CONTENT.turma, cx, y, sp, 'center');
  const tw = measureTracked(ctx, CONTENT.turma, sp);

  // tracinhos com bolinhas
  const dotY = y - 5;
  const startL = cx - tw / 2 - 18;
  const startR = cx + tw / 2 + 18;
  ctx.strokeStyle = hexToRgba(C.forest, 0.3);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(startL - 26, dotY);
  ctx.lineTo(startL - 5, dotY);
  ctx.moveTo(startR + 5, dotY);
  ctx.lineTo(startR + 26, dotY);
  ctx.stroke();
  ctx.fillStyle = hexToRgba(C.terra, 0.7);
  ctx.beginPath();
  ctx.arc(startL - 1.5, dotY, 1.5, 0, Math.PI * 2);
  ctx.arc(startR + 1.5, dotY, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTeacherCard(ctx, cx, y, w) {
  const h = 68;
  const x = cx - w / 2;

  ctx.save();
  // sombra suave
  shadow(ctx, 26, hexToRgba(C.forest, 0.13));
  roundRect(ctx, x, y, w, h, 20);
  ctx.fillStyle = hexToRgba(C.white, 0.93);
  ctx.fill();
  clearShadow(ctx);
  ctx.strokeStyle = hexToRgba(C.forest, 0.12);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();

  // selo com iniciais
  const badgeR = 21;
  const bx = x + 22 + badgeR;
  const by = y + h / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
  ctx.fillStyle = hexToRgba(C.terraSoft, 0.75);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(C.terra, 0.45);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.fillStyle = C.forest;
  ctx.font = '8.4px J7';
  drawTracked(ctx, 'MJ', bx, by + 2.6, 1.1, 'center');
  ctx.restore();

  const tx = bx + badgeR + 16;
  ctx.save();
  ctx.fillStyle = C.terra;
  ctx.font = '5.9px J7';
  drawTracked(ctx, CONTENT.teacherLabel, tx, y + 25, 1.7);

  ctx.fillStyle = C.forest;
  const nameSize = fitFontSize(ctx, CONTENT.teacher, 'F6I', w - (tx - x) - 26, 16.5);
  ctx.font = `${nameSize}px F6I`;
  ctx.fillText(CONTENT.teacher, tx, y + 47);
  ctx.restore();

  return y + h;
}

function drawQuote(ctx, cx, y) {
  // aspas decorativas
  ctx.save();
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = C.sun;
  ctx.font = '40px F9';
  ctx.textAlign = 'center';
  ctx.fillText('“', cx, y + 2);
  ctx.textAlign = 'left';
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = C.forestSoft;
  ctx.font = '12.4px F6I';
  CONTENT.quote.forEach((line, i) => {
    ctx.fillText(line, cx, y + 24 + i * 20);
  });
  ctx.restore();

  return y + 24 + (CONTENT.quote.length - 1) * 20;
}

function drawCta(ctx, cx, y) {
  const w = 206;
  const h = 47;
  const x = cx - w / 2;

  ctx.save();
  shadow(ctx, 30, hexToRgba(C.forest, 0.32));
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = C.forest;
  ctx.fill();
  clearShadow(ctx);

  // brilho interno no topo
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(0.55, 'rgba(255,255,255,0)');
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.fillStyle = C.cream;
  ctx.font = '11.4px J6';
  const label = CONTENT.cta;
  const lw = ctx.measureText(label).width;
  const arrowW = 22;
  const startX = x + (w - (lw + arrowW + 8)) / 2;
  ctx.textAlign = 'left';
  ctx.fillText(label, startX, y + h / 2 + 4);

  // seta
  const ax = startX + lw + 12;
  const ay = y + h / 2;
  ctx.strokeStyle = hexToRgba(C.cream, 0.95);
  ctx.lineWidth = 1.35;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(ax + arrowW - 12, ay);
  ctx.moveTo(ax + arrowW - 18.5, ay - 4.2);
  ctx.lineTo(ax + arrowW - 11.5, ay);
  ctx.lineTo(ax + arrowW - 18.5, ay + 4.2);
  ctx.stroke();
  ctx.restore();

  // dica abaixo
  ctx.save();
  ctx.fillStyle = hexToRgba(C.muted, 0.95);
  ctx.font = '6.4px J6';
  drawTracked(ctx, CONTENT.ctaHint.toUpperCase(), cx, y + h + 17, 1.5, 'center');
  ctx.restore();

  return y + h;
}

function drawFooter(ctx, W, H, pad) {
  const y = H - 52;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.forest, 0.15);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(pad, y);
  ctx.lineTo(W - pad, y);
  ctx.stroke();

  ctx.fillStyle = C.forestSoft;
  ctx.font = '6.6px J6';
  drawTracked(ctx, CONTENT.footerLeft.toUpperCase(), pad, y + 18, 1.2);

  ctx.font = '8.6px C6';
  ctx.fillStyle = hexToRgba(C.forestSoft, 0.95);
  const text = CONTENT.footerRight;
  const tw = ctx.measureText(text).width;
  ctx.fillText(text, W - pad - tw - 12, y + 20);
  drawHeart(ctx, W - pad - 5, y + 17, 0.82, hexToRgba(C.terra, 0.8));
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* capa completa                                                       */
/* ------------------------------------------------------------------ */

function drawCover(ctx, W, H, opts = {}) {
  registerFonts();
  ctx.textBaseline = 'alphabetic';
  drawBackground(ctx, W, H);
  drawDecorations(ctx, W, H);
  drawHeader(ctx, W, 46);

  const cx = W / 2;
  drawEyebrow(ctx, cx, 246);
  const title = drawTitle(ctx, W, 346);
  drawTurma(ctx, cx, title.bottom + 52);

  const cardTop = title.bottom + 94;
  const cardBottom = drawTeacherCard(ctx, cx, cardTop, 344);

  const quoteBottom = drawQuote(ctx, cx, cardBottom + 58);
  drawCta(ctx, cx, quoteBottom + 42);
  drawFooter(ctx, W, H, 46);
}

module.exports = { drawCover, registerFonts, CONTENT, COLORS: C };
