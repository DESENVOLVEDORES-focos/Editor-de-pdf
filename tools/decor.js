'use strict';
/**
 * Decoração temática do portfólio.
 *
 * Duas camadas, aplicadas em volta do conteúdo de cada página:
 *
 *   • `drawThemeBackground` — fundo suave em degradê, sem o papel em branco,
 *     com uma máscara de cor que deixa o texto sempre legível.
 *   • `drawThemeDecor` — recortes reais (letras, estrelas, flores, frutas,
 *     carinhas, bolas, X e O...) distribuídos nas margens, com tamanhos e
 *     rotações variados e opacidade controlada.
 *
 * Os recortes vêm de `assets/decor/`, gerados por `tools/segmentar-decor.js`
 * a partir das folhas de referência — nunca a imagem inteira.
 */
const fs = require('fs');
const path = require('path');
const { loadImage } = require('./canvas-lib');
const { hexToRgba } = require('./ui');

const DECOR_DIR = path.join(__dirname, '..', 'assets', 'decor');

/** cada grupo tem seu papel na composição */
const GROUPS = {
  letra: { alpha: 0.95 },
  afro: { alpha: 0.95 },
  estrela: { alpha: 0.95 },
  futebol: { alpha: 0.95 },
  velha: { alpha: 0.95 },
  flor: { alpha: 0.95 },
  carinha: { alpha: 0.95 },
  fruta: { alpha: 0.95 },
};

/* ------------------------------ carregamento ----------------------------- */

const cache = new Map(); // "grupo" -> [ { image, ratio } ]

/** índice dos arquivos disponíveis por grupo */
function listGroup(group) {
  if (!fs.existsSync(DECOR_DIR)) return [];
  return fs
    .readdirSync(DECOR_DIR)
    .filter((f) => f.startsWith(`${group}-`) && f.endsWith('.png'))
    .sort();
}

/** carrega todos os recortes de um grupo (uma única vez) */
async function loadGroup(group) {
  if (cache.has(group)) return cache.get(group);
  const files = listGroup(group);
  const items = [];
  for (const f of files) {
    const image = await loadImage(path.join(DECOR_DIR, f));
    items.push({ image, ratio: image.width / image.height, file: f });
  }
  cache.set(group, items);
  return items;
}

/** carrega os grupos usados pelo portfólio inteiro */
async function loadDecor() {
  for (const g of Object.keys(GROUPS)) await loadGroup(g);
}

/* --------------------------- gerador aleatório --------------------------- */

/** gerador determinístico — a mesma página sai igual em todo build */
function seeded(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* --------------------------------- fundos -------------------------------- */

/**
 * Fundo em degradê diagonal com dois tons do tema.
 * `strength` controla o quanto a cor toma a página (0..1).
 */
function drawThemeBackground(ctx, W, H, theme) {
  const { from, to, strength = 0.5 } = theme;

  ctx.save();

  // base
  const g = ctx.createLinearGradient(0, 0, W * 0.65, H);
  g.addColorStop(0, from);
  g.addColorStop(0.55, to);
  g.addColorStop(1, from);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // manchas suaves nos cantos, dando profundidade
  const blobs = [
    { x: W - 40, y: 40, r: 210, color: theme.bloomA },
    { x: 10, y: H * 0.62, r: 230, color: theme.bloomB },
    { x: W - 20, y: H - 30, r: 200, color: theme.bloomC },
  ];
  blobs.forEach((b) => {
    if (!b.color) return;
    const rg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    rg.addColorStop(0, hexToRgba(b.color, 0.34 * strength + 0.16));
    rg.addColorStop(0.6, hexToRgba(b.color, 0.12 * strength));
    rg.addColorStop(1, hexToRgba(b.color, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  });

  // textura de pontos discretos, mantendo o ar de papel
  ctx.fillStyle = hexToRgba(theme.ink || '#1E4B3E', 0.035);
  for (let y = 24; y < H; y += 26) {
    for (let x = 24; x < W; x += 26) {
      const d = Math.hypot(x - W / 2, y - H / 2) / Math.hypot(W / 2, H / 2);
      if (d > 0.98) continue;
      ctx.globalAlpha = 0.9 - d * 0.6;
      ctx.beginPath();
      ctx.arc(x, y, 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  ctx.restore();
}

/**
 * Véu de leitura: clareia a faixa central onde ficam título e texto, para o
 * fundo colorido não atrapalhar a legibilidade.
 */
function drawReadingVeil(ctx, W, H, { top = 88, bottom = 360, color = '#FFFFFF', strength = 0.72 }) {
  ctx.save();
  const g = ctx.createLinearGradient(0, top - 30, 0, bottom + 40);
  g.addColorStop(0, hexToRgba(color, 0));
  g.addColorStop(0.18, hexToRgba(color, strength));
  g.addColorStop(0.82, hexToRgba(color, strength));
  g.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(0, top - 30, W, bottom - top + 70);
  ctx.restore();
}

/* ------------------------------- recortes -------------------------------- */

/**
 * Distribui recortes pelas margens da página.
 *
 * `slots` são posições pensadas para não brigar com título, texto e fotos:
 * cada slot é { x, y, size, rot, alpha, group, pick }.
 * O tamanho é sempre relativo à página (`size` em pontos), então tudo fica
 * proporcional em A4.
 */
function drawThemeDecor(ctx, W, H, slots, seed = 1) {
  const rnd = seeded(seed);

  slots.forEach((slot) => {
    const items = cache.get(slot.group);
    if (!items || !items.length) return;

    // variação determinística dentro do slot
    const jitterX = (rnd() - 0.5) * (slot.jitter || 6);
    const jitterY = (rnd() - 0.5) * (slot.jitter || 6);
    const index = slot.pick != null
      ? slot.pick % items.length
      : Math.floor(rnd() * items.length);
    const item = items[index];

    const size = slot.size;
    const w = item.ratio >= 1 ? size : size * item.ratio;
    const h = item.ratio >= 1 ? size / item.ratio : size;
    const rot = (slot.rot || 0) + (rnd() - 0.5) * (slot.rotJitter || 0.14);
    const alpha = slot.alpha != null ? slot.alpha : (GROUPS[slot.group] ? GROUPS[slot.group].alpha : 0.95);

    const cx = slot.x + jitterX;
    const cy = slot.y + jitterY;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.drawImage(item.image, -w / 2, -h / 2, w, h);
    ctx.restore();
  });
}

/**
 * Kit de margens: gera slots automáticos e equilibrados em volta da área útil,
 * alternando tamanhos. Usado quando não vale a pena posicionar à mão.
 */
function marginSlots(W, H, groups, options = {}) {
  const {
    pad = 44,
    top = 96,
    bottom = H - 70,
    count = 8,
    minSize = 16,
    maxSize = 26,
    alpha = 0.9,
    seed = 3,
  } = options;

  const rnd = seeded(seed);
  const slots = [];
  const left = pad - 20;
  const right = W - pad + 20;

  for (let i = 0; i < count; i++) {
    const useLeft = i % 2 === 0;
    const t = (Math.floor(i / 2) + 1) / (Math.ceil(count / 2) + 1);
    const y = top + (bottom - top) * t;
    const x = useLeft ? left : right;
    const size = minSize + rnd() * (maxSize - minSize);
    slots.push({
      group: groups[Math.floor(rnd() * groups.length)],
      x,
      y,
      size,
      rot: (rnd() - 0.5) * 0.5,
      alpha,
      jitter: 8,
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
  drawThemeDecor,
  marginSlots,
  seeded,
};
