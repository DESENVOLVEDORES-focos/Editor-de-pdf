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

const GROUPS = [
  'letra', 'afro', 'estrela', 'futebol', 'velha', 'flor', 'carinha', 'fruta', 'transito',
];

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
function cornerCluster(W, H, corner, group, { inset = 34, base = 30, seed = 0, order } = {}) {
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
      pick: order && order.length ? order[(i + 1) % order.length] : Math.floor(rnd() * 14) + i * 4,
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
  top = 300, bottom = H - 90, count = 3, minSize = 18, maxSize = 30, seed = 0, alpha = 0.95, order,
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
      pick: order && order.length
        ? order[i % order.length]
        : Math.floor(rnd() * 20) + i * 5,
      jitter: 3,
    });
  }
  return slots;
}


/**
 * Converte as áreas livres medidas por `tools/analisar-espaco.js` em slots de
 * recorte. Cada elemento é centralizado em uma área livre, com tamanho que
 * respeita o espaço disponível — nada cobre fotografia, texto ou rodapé.
 */
function freeSlots(areas, opts = {}) {
  const {
    group, count = 4, minSize = 20, maxSize = 36, seed = 0,
    minGap = 74, order, preferSide, minY = 218, maxY = 792,
  } = opts;

  if (!areas || !areas.length) return [];
  const rnd = seeded(seed + 91);

  const candidate = areas
    // fora do cabeçalho (logo, título da seção, número da página) e do rodapé
    .filter((a) => a.size >= minSize && a.y >= minY && a.y <= maxY)
    .map((a) => {
      let score = a.score;
      if (preferSide && a.side === preferSide) score *= 1.35;
      // cantos inferiores são os lugares mais agradáveis para a decoração
      if (a.y > 620) score *= 1.25;
      return { ...a, score };
    })
    .sort((x, y) => y.score - x.score);

  const chosen = [];
  for (const a of candidate) {
    if (chosen.length >= count) break;
    if (chosen.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < minGap)) continue;
    chosen.push(a);
  }

  return chosen.map((a, i) => {
    const room = Math.min(a.size * 0.94, a.w * 0.96, a.h * 0.96);
    const size = Math.max(minSize, Math.min(maxSize, room));
    return {
      group,
      x: a.x + (rnd() - 0.5) * Math.min(8, Math.max(0, a.w - size)),
      y: a.y + (rnd() - 0.5) * Math.min(8, Math.max(0, a.h - size)),
      size,
      rot: (rnd() - 0.5) * 0.7,
      alpha: 0.96 - i * 0.05,
      pick: order && order.length ? order[i % order.length] : Math.floor(rnd() * 24) + i * 3,
      jitter: 3,
    };
  });
}


/**
 * Recortes na margem da página: usados quando a atividade ocupa quase toda a
 * largura e só sobra a moldura lateral. O elemento é alinhado à margem (fora
 * da coluna de texto e das fotografias), na altura de uma faixa livre medida.
 */
/**
 * Monta uma moldura de recortes nas laterais da página.
 *
 * Recebe as faixas livres medidas em `decor-strips.json` (trechos da margem em
 * que não há foto, texto nem moldura) e distribui os recortes ao longo delas,
 * de cima para baixo, alternando as laterais. Cada recorte fica inteiro dentro
 * de um espaço vazio real: a composição contorna o conteúdo em vez de cobri-lo.
 */
function edgeSlots(areas, opts = {}) {
  const {
    group, W = 595.28, H = 841.89, size = [30, 38], order, seed = 0,
    strips, inset = 34, count = 6, minY = 195, maxY = 795, gap = 30,
    rot = 0.14, minArea = 26,
  } = opts;
  const rnd = seeded(seed + 137);

  // faixas livres de cada margem, dentro da área útil da página
  const bands = { l: [], r: [] };
  const push = (side, a, b) => {
    const top = Math.max(a, minY);
    const bot = Math.min(b, maxY);
    if (bot - top >= Math.min(size[0], minArea)) bands[side].push([top, bot]);
  };
  for (const [a, b] of (strips && strips.left) || []) push('l', a, b);
  for (const [a, b] of (strips && strips.right) || []) push('r', a, b);

  // áreas livres que encostam na margem entram como faixas curtas
  for (const a of areas || []) {
    if (a.size < minArea) continue;
    const side = a.x < W / 2 ? 'l' : 'r';
    push(side, a.y - a.size / 2, a.y + a.size / 2);
  }
  for (const side of ['l', 'r']) {
    bands[side].sort((p, q) => p[0] - q[0]);
    // junta faixas que se sobrepõem
    const merged = [];
    for (const b of bands[side]) {
      const last = merged[merged.length - 1];
      if (last && b[0] <= last[1] + 4) last[1] = Math.max(last[1], b[1]);
      else merged.push([b[0], b[1]]);
    }
    bands[side] = merged;
  }
  if (!bands.l.length && !bands.r.length) return [];

  // metas verticais espalhadas de ponta a ponta da margem: assim os recortes
  // formam uma moldura, e não um aglomerado no alto da página
  const allBands = [...bands.l, ...bands.r];
  const yTop = Math.min(...allBands.map((b) => b[0]));
  const yBot = Math.max(...allBands.map((b) => b[1]));
  const n = Math.max(1, Math.min(count, 8));
  const targets = [];
  for (let i = 0; i < n; i++) {
    targets.push(yTop + ((yBot - yTop) * (i + 0.5)) / n);
  }

  const slots = [];
  const used = { l: [], r: [] };
  const fits = (side, y, s) => used[side].every((u) => Math.abs(u - y) >= s + 16);

  const placeAt = (side, target) => {
    const s = size[0] + rnd() * (size[1] - size[0]);
    const opts2 = bands[side]
      .map(([top, bot]) => {
        if (bot - top < s) return null;
        const y = Math.min(Math.max(target, top + s / 2 + 2), bot - s / 2 - 2);
        return { y, dist: Math.abs(y - target) };
      })
      .filter(Boolean)
      .sort((a, b) => a.dist - b.dist);
    for (const o of opts2) {
      if (fits(side, o.y, s)) {
        used[side].push(o.y);
        return { y: o.y, s };
      }
    }
    return null;
  };

  let side = 'l';
  for (const target of targets) {
    const first = side;
    for (const cand of [first, first === 'l' ? 'r' : 'l']) {
      const hit = placeAt(cand, target);
      if (hit) {
        slots.push({
          group,
          x: cand === 'l' ? inset : W - inset,
          y: hit.y,
          size: hit.s,
          rot: (rnd() - 0.5) * 2 * rot,
          alpha: 0.98 - rnd() * 0.06,
          pick: order && order.length
            ? order[slots.length % order.length]
            : Math.floor(rnd() * 24),
        });
        side = cand === 'l' ? 'r' : 'l';
        break;
      }
    }
  }

  // ordena de cima para baixo para que a alternância de motivos seja estável
  return slots.sort((a, b) => a.y - b.y || a.x - b.x);
}

function edgeSlotsBand(areas, opts = {}) {
  const {
    group, W = 595.28, band = [230, 410], size = [26, 30], order, seed = 0,
    inset = 24, count = 3, spacing = 58,
  } = opts;
  const rnd = seeded(seed + 137);
  const minSize = size[0];

  // áreas livres que encostam na margem (o elemento fica centrado na margem)
  const rows = (areas || [])
    .filter((a) => a.y >= band[0] && a.y <= band[1] && a.size >= Math.min(minSize, 24))
    .sort((a, b) => a.y - b.y);

  const perSide = (side) => {
    const out = [];
    for (const a of rows.filter((r) => r.side === side)) {
      if (out.length >= count) break;
      if (out.every((b) => Math.abs(b.y - a.y) >= spacing)) out.push(a);
    }
    return out;
  };
  const left = perSide('l');
  const right = perSide('r');

  const slots = [];
  const build = (a, side, i) => ({
    group,
    x: side === 'l' ? inset : W - inset,
    y: a.y,
    size: Math.min(size[1], Math.max(size[0], Math.min(a.size * 0.9, size[1]))),
    rot: (rnd() - 0.5) * 0.5,
    alpha: 0.95 - i * 0.05,
    pick: order && order.length ? order[slots.length % order.length] : Math.floor(rnd() * 20),
    jitter: 2,
  });

  const max = Math.max(left.length, right.length);
  for (let i = 0; i < max; i++) {
    if (left[i]) slots.push(build(left[i], 'l', i));
    if (right[i]) slots.push(build(right[i], 'r', i));
  }
  return slots;
}

module.exports = {
  edgeSlotsBand,
  loadDecor,
  loadGroup,
  listGroup,
  drawThemeBackground,
  drawReadingVeil,
  drawFrame,
  drawWatermark,
  drawThemeDecor,
  freeSlots,
  edgeSlots,
  cornerCluster,
  sideColumn,
  seeded,
};
