'use strict';
/**
 * Decoração temática do portfólio — camada visual de cada página.
 *
 * Composição em quatro tempos:
 *
 *   1. `drawThemeBackground` — fundo rico: degradê diagonal, manchas de cor,
 *      faixas suaves e grão de papel.
 *   2. `drawFrame` — moldura fina dupla, dando acabamento editorial.
 *   3. `drawWatermark` — recorte grande e translúcido ao fundo, criando
 *      profundidade atrás das fotografias sem competir com elas.
 *   4. `drawThemeDecor` — grupos de recortes (aranjos de canto + colunas
 *      laterais), com tamanho, rotação e opacidade controlados.
 *
 * Os recortes vêm de `assets/decor/`, gerados por `tools/segmentar-decor.js`
 * a partir das folhas de referência — nunca a imagem inteira.
 */
const fs = require('fs');
const path = require('path');
const { loadImage } = require('./canvas-lib');
const { hexToRgba } = require('./ui');

const DECOR_DIR = path.join(__dirname, '..', 'assets', 'decor');
const cache = new Map();

/* ------------------------------ carregamento ----------------------------- */

function listGroup(group) {
  if (!fs.existsSync(DECOR_DIR)) return [];
  return fs
    .readdirSync(DECOR_DIR)
    .filter((f) => f.startsWith(`${group}-`) && f.endsWith('.png'))
    .sort();
}

async function loadGroup(group) {
  if (cache.has(group)) return cache.get(group);
  const items = [];
  for (const f of listGroup(group)) {
    const image = await loadImage(path.join(DECOR_DIR, f));
    items.push({
      image,
      ratio: image.width / image.height,
      w: image.width,
      h: image.height,
    });
  }
  cache.set(group, items);
  return items;
}

const GROUPS = ['letra', 'afro', 'estrela', 'futebol', 'velha', 'flor', 'carinha', 'fruta'];

async function loadDecor() {
  for (const g of GROUPS) await loadGroup(g);
}

/* --------------------------- gerador determinístico ---------------------- */

function seeded(seed) {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* --------------------------------- fundos -------------------------------- */

/** fundo completo da página: degradê, manchas, faixas e grão */
function drawThemeBackground(ctx, W, H, theme) {
  const { from, to, bloomA, bloomB, bloomC, ink = '#1E4B3E', strength = 0.55 } = theme;

  ctx.save();

  // 1) degradê diagonal
  const g = ctx.createLinearGradient(0, 0, W * 0.75, H);
  g.addColorStop(0, from);
  g.addColorStop(0.5, to);
  g.addColorStop(1, from);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 2) manchas de cor (dão profundidade e tiram o ar de "papel branco")
  const blobs = [
    { x: W - 30, y: 30, r: 240, color: bloomA, a: 0.5 },
    { x: -10, y: H * 0.45, r: 250, color: bloomB, a: 0.4 },
    { x: W - 20, y: H - 20, r: 220, color: bloomC, a: 0.45 },
    { x: 40, y: H - 60, r: 180, color: bloomA, a: 0.25 },
  ];
  blobs.forEach((b) => {
    if (!b.color) return;
    const rg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    rg.addColorStop(0, hexToRgba(b.color, b.a * strength + 0.18));
    rg.addColorStop(0.55, hexToRgba(b.color, b.a * strength * 0.45));
    rg.addColorStop(1, hexToRgba(b.color, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  });

  // 3) faixas diagonais bem suaves, como papel artesanal
  ctx.save();
  ctx.globalAlpha = 0.028;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 30;
  for (let i = -H; i < W + H; i += 112) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H * 0.55, H);
    ctx.stroke();
  }
  ctx.restore();

  // 4) grão de papel (pontinhos que somem no centro, onde fica o texto)
  ctx.fillStyle = hexToRgba(ink, 0.05);
  for (let y = 20; y < H; y += 22) {
    for (let x = 20; x < W; x += 22) {
      const d = Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2);
      if (d > 1) continue;
      ctx.globalAlpha = 0.95 - d * 0.75;
      ctx.beginPath();
      ctx.arc(x, y, 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

/**
 * Véu de leitura: clareia a faixa do título e do texto, garantindo contraste
 * em qualquer fundo.
 */
function drawReadingVeil(ctx, W, H, opts = {}) {
  const { top = 84, bottom = 350, color = '#FFFFFF', strength = 0.7 } = opts;
  ctx.save();
  const g = ctx.createLinearGradient(0, top - 40, 0, bottom + 50);
  g.addColorStop(0, hexToRgba(color, 0));
  g.addColorStop(0.2, hexToRgba(color, strength));
  g.addColorStop(0.78, hexToRgba(color, strength * 0.92));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, top - 40, W, bottom - top + 90);
  ctx.restore();
}

/** moldura fina dupla, dando acabamento de publicação */
function drawFrame(ctx, W, H, color) {
  ctx.save();
  ctx.strokeStyle = hexToRgba(color, 0.1);
  ctx.lineWidth = 0.7;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.restore();
}

/** recorte grande e translúcido ao fundo, para profundidade */
function drawWatermark(ctx, x, y, group, size, alpha, rot = 0, pick = 0) {
  const items = cache.get(group);
  if (!items || !items.length) return;
  const item = items[pick % items.length];
  const w = item.ratio >= 1 ? size : size * item.ratio;
  const h = item.ratio >= 1 ? size / item.ratio : size;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.drawImage(item.image, -w / 2, -h / 2, w, h);
  ctx.restore();
}

/* ------------------------------- recortes -------------------------------- */

/**
 * Desenha uma lista de slots. Cada slot:
 *   { group, x, y, size, rot, alpha, pick, jitter }
 * `size` é sempre em pontos, então tudo fica proporcional em A4.
 */
function drawThemeDecor(ctx, W, H, slots, seed = 1) {
  const rnd = seeded(seed);

  slots.forEach((slot) => {
    const items = cache.get(slot.group);
    if (!items || !items.length) return;

    const jitter = slot.jitter != null ? slot.jitter : 4;
    const jx = (rnd() - 0.5) * jitter;
    const jy = (rnd() - 0.5) * jitter;
    const pick = slot.pick != null ? slot.pick % items.length : Math.floor(rnd() * items.length);
    const item = items[pick];

    const size = slot.size;
    const w = item.ratio >= 1 ? size : size * item.ratio;
    const h = item.ratio >= 1 ? size / item.ratio : size;

    ctx.save();
    ctx.globalAlpha = slot.alpha != null ? slot.alpha : 0.95;
    ctx.translate(slot.x + jx, slot.y + jy);
    ctx.rotate((slot.rot || 0) + (slot.rotJitter != null ? (rnd() - 0.5) * slot.rotJitter : 0));
    ctx.drawImage(item.image, -w / 2, -h / 2, w, h);
    ctx.restore();
  });
}

/**
 * Arranjo de canto: 3 recortes em leque (um maior, dois menores), sempre
 * afastado do texto.
 * `corner`: 'tl' | 'tr' | 'bl' | 'br'
 */
function cornerCluster(W, H, corner, group, { inset = 34, base = 30, seed = 0 } = {}) {
  const rnd = seeded(seed + 17);
  const left = corner === 'tl' || corner === 'bl';
  const ox = left ? inset : W - inset;
  // nos cantos de baixo o leque sobe, para não encostar no rodapé
  const oy = corner === 'tl' || corner === 'tr' ? inset : H - inset - 46;

  // o leque abre para dentro da página; no alto, começa abaixo do cabeçalho
  const dirX = left ? 1 : -1;
  const dirY = corner === 'tl' || corner === 'tr' ? 1 : -1;

  const slots = [];
  for (let i = 0; i < 3; i++) {
    const size = base * (1 - i * 0.32) * (0.9 + rnd() * 0.3);
    slots.push({
      group,
      x: ox + dirX * (i * base * 0.5 + rnd() * 2),
      y: oy + dirY * (i * base * 0.52 + rnd() * 2),
      size,
      rot: (rnd() - 0.5) * 0.9,
      alpha: 0.96 - i * 0.09,
      pick: Math.floor(rnd() * 14) + i * 4,
      jitter: 2,
    });
  }
  return slots;
}

/**
 * Coluna lateral: recortes distribuídos na vertical, alternando tamanhos.
 * `side`: 'l' | 'r'
 */
function sideColumn(W, H, side, group, {
  top = 300, bottom = H - 90, count = 3, minSize = 18, maxSize = 30, seed = 0, alpha = 0.95,
} = {}) {
  const rnd = seeded(seed + 41);
  const x = side === 'l' ? 20 : W - 20;
  const slots = [];
  for (let i = 0; i < count; i++) {
    const t = (i + 1) / (count + 1);
    const y = top + (bottom - top) * t + (rnd() - 0.5) * 18;
    const size = minSize + rnd() * (maxSize - minSize);
    slots.push({
      group,
      x: x + (rnd() - 0.5) * 4,
      y,
      size,
      rot: (rnd() - 0.5) * 0.85,
      alpha,
      pick: Math.floor(rnd() * 20) + i * 5,
      jitter: 3,
    });
  }
  return slots;
}

module.exports = {
  loadDecor,
  loadGroup,
  listGroup,
  drawThemeBackground,
  drawReadingVeil,
  drawFrame,
  drawWatermark,
  drawThemeDecor,
  cornerCluster,
  sideColumn,
  seeded,
};
