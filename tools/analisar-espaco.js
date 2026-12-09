'use strict';
/**
 * Mede o espaço livre de cada página do portfólio.
 *
 * Entrada: renders PNG de um build SEM decoração (/tmp/pg-N.png, 2x).
 * Saída:   tools/decor-slots.json — lista de áreas livres por página, já com
 *          posição, raio e tamanho máximo que cabe no lugar.
 *
 * Como funciona:
 *   1. marca como "ocupado" todo pixel com cor saturada (fotos, desenhos),
 *      gradient alto (texto, molduras, bordas) ou tom escuro;
 *   2. dilata a máscara para deixar respiro em volta do conteúdo;
 *   3. divide a página em células e escolhe as maiores áreas livres,
 *      preferindo as bordas (fora da coluna de texto);
 *   4. o tamanho do elemento é o maior que cabe naquela área com folga.
 *
 * Uso: node tools/analisar-espaco.js
 */
const fs = require('fs');
const path = require('path');
const { loadImage, createCanvas } = require('./canvas-lib');

const SKIP = new Set([1]); // capa tem desenho próprio
const OUT = path.join(__dirname, 'decor-slots.json');
const CELL = 8; // pt

function analyze(n) {
  const file = `/tmp/pg-${n}.png`;
  if (!fs.existsSync(file)) return null;

  return loadImage(file).then((img) => {
    const c = createCanvas(img.width, img.height);
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const W = c.width;
    const H = c.height;
    const px = g.getImageData(0, 0, W, H).data;
    const scale = W / 595.28; // pontos por pixel

    const raw = new Uint8Array(W * H);
    const at = (x, y) => (y * W + x) * 4;

    for (let y = 2; y < H - 2; y++) {
      for (let x = 2; x < W - 2; x++) {
        const i = at(x, y);
        const r = px[i], gg = px[i + 1], b = px[i + 2];
        const max = Math.max(r, gg, b);
        const min = Math.min(r, gg, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        const lum = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;

        // gradiente local (detecta texto, molduras, contornos)
        const j = at(x + 2, y), k = at(x, y + 2);
        const dg = Math.abs(lum - (0.299 * px[j] + 0.587 * px[j + 1] + 0.114 * px[j + 2]) / 255)
          + Math.abs(lum - (0.299 * px[k] + 0.587 * px[k + 1] + 0.114 * px[k + 2]) / 255);

        if (sat > 0.17 || dg > 0.07 || lum < 0.72) raw[y * W + x] = 1;
      }
    }

    // dilatação (respiro) ~ 7 pt
    const R = Math.round(7 * scale);
    const occ = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!raw[y * W + x]) continue;
        for (let dy = -R; dy <= R; dy += 2) {
          const yy = y + dy;
          if (yy < 0 || yy >= H) continue;
          for (let dx = -R; dx <= R; dx += 2) {
            const xx = x + dx;
            if (xx < 0 || xx >= W) continue;
            occ[yy * W + xx] = 1;
          }
        }
      }
    }

    // células livres
    const cw = Math.round(CELL * scale);
    const cols = Math.floor(W / cw);
    const rows = Math.floor(H / cw);
    const free = [];
    for (let r = 0; r < rows; r++) {
      for (let c2 = 0; c2 < cols; c2++) {
        let busy = 0;
        for (let y = r * cw; y < (r + 1) * cw; y += 3) {
          for (let x = c2 * cw; x < (c2 + 1) * cw; x += 3) if (occ[y * W + x]) { busy++; break; }
        }
        const total = Math.ceil(cw / 3) * Math.ceil(cw / 3);
        if (busy === 0) free.push([r, c2]);
      }
    }

    // agrupa células livres vizinhas em blocos retangulares
    const used = new Set();
    const blocks = [];
    const key = (r, c) => `${r},${c}`;
    const isFree = (r, c) => r >= 0 && c >= 0 && r < rows && c < cols
      && !used.has(key(r, c)) && freeSet.has(key(r, c));
    const freeSet = new Set(free.map(([r, c]) => key(r, c)));

    for (const [r0, c0] of free) {
      if (used.has(key(r0, c0))) continue;
      let w = 0;
      while (isFree(r0, c0 + w)) w++;
      let h = 0;
      let ok = true;
      while (ok) {
        for (let x = 0; x < w; x++) if (!isFree(r0 + h, c0 + x)) { ok = false; break; }
        if (ok) h++;
      }
      for (let y = r0; y < r0 + h; y++) for (let x = c0; x < c0 + w; x++) used.add(key(y, x));
      blocks.push({ r: r0, c: c0, h, w });
    }

    const pt = (v) => v * CELL;
    const slots = blocks
      .map((b) => {
        const cx = pt(b.c + b.w / 2);
        const cy = pt(b.r + b.h / 2);
        const side = cx < 297 ? 'l' : 'r';
        // prioriza bordas e a metade de baixo, onde a decoração não incomoda
        const edge = side === 'l' ? cx : 595 - cx;
        const score = Math.min(pt(b.w), pt(b.h)) * (cy > 400 ? 1.15 : 0.8) * (edge < 80 ? 1.25 : 0.75);
        return {
          x: +cx.toFixed(1),
          y: +cy.toFixed(1),
          w: +pt(b.w).toFixed(1),
          h: +pt(b.h).toFixed(1),
          size: +Math.min(pt(b.w), pt(b.h)).toFixed(1),
          side,
          score: +score.toFixed(1),
        };
      })
      .filter((s) => s.size >= 18 && s.x > 12 && s.x < 574 && s.y > 86 && s.y < 806)
      .sort((a, b) => b.score - a.score);

    return { page: n, slots };
  });
}

(async () => {
  const out = {};
  for (let n = 2; n <= 22; n++) {
    if (SKIP.has(n)) continue;
    const res = await analyze(n);
    if (!res) continue;
    out[n] = res.slots;
    console.log(`p.${n}: ${res.slots.length} áreas livres — maiores: ${res.slots.slice(0, 4).map((s) => `${s.size}pt@${s.x},${s.y}`).join(' ')}`);
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log('gravado em', path.relative(process.cwd(), OUT));
})();
