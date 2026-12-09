/**
 * Recorta elementos individuais das folhas de referência enviadas pela usuária.
 *
 * Cada folha é uma "cartela" de recortes (letras, estrelas, flores, frutas,
 * emojis...). O script:
 *   1. lê os pixels com @napi-rs/canvas;
 *   2. identifica o fundo por preenchimento a partir das bordas (funciona com
 *      fundo branco ou cinza-claro, e preserva elementos brancos internos);
 *   3. separa os objetos por componentes conexos;
 *   4. descarta restos pequenos e recortes que encostam na borda;
 *   5. grava cada objeto como PNG com transparência, em assets/decor/.
 *
 * Uso: node tools/segmentar-decor.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { loadImage, createCanvas } = require('./canvas-lib');

const SRC = '/tmp/arena-coding-uploads';
const OUT = path.join(__dirname, '..', 'assets', 'decor');

/** folhas de referência: nome do grupo e arquivo */
const SHEETS = [
  { group: 'letra', file: 'image-37.png' },
  { group: 'afro', file: '6bda41c7-dfde-4255-bcee-32eb4a486e1a.jpg' },
  { group: 'transito', file: '37d1dd0c-15a0-47d6-8b85-db022611b9b2.jpg' },
  { group: 'estrela', file: 'b72d2ef8-7105-4961-969b-c961b5325c8b.jpg' },
  { group: 'futebol', file: '8f9c1f3f-671a-4934-8600-e5e6a0a23706.jpg' },
  { group: 'velha', file: 'fb893a09-30f4-49cc-9249-fefd2a1f82df.jpg' },
  { group: 'flor', file: '8186de87-d4fc-4697-a8ca-7c546a6f1911.jpg' },
  { group: 'carinha', file: 'be523f1c-13a8-4635-9a51-b9fc54c6d0b9.jpg' },
  { group: 'fruta', file: '5c752f50-f598-4f02-b8ef-39b5d696f5e5.jpg' },
];

const BG_TOL = 40; // distância de cor para considerar "fundo"
const MIN_AREA_RATIO = 0.00045; // área mínima relativa à folha
const MAX_PER_GROUP = 60;

function dist(r1, g1, b1, r2, g2, b2) {
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
}

/** marca o fundo por inundação a partir das bordas */
function backgroundMask(data, w, h) {
  // cor de fundo estimada pelos quatro cantos
  const corners = [
    0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + w - 1) * 4,
  ];
  let r = 0, g = 0, b = 0;
  corners.forEach((i) => { r += data[i]; g += data[i + 1]; b += data[i + 2]; });
  r /= 4; g /= 4; b /= 4;

  const bg = new Uint8Array(w * h);
  const stack = [];
  const push = (x, y) => {
    const p = y * w + x;
    if (bg[p]) return;
    const i = p * 4;
    if (dist(data[i], data[i + 1], data[i + 2], r, g, b) > BG_TOL) return;
    bg[p] = 1;
    stack.push(p);
  };

  for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
  for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }

  while (stack.length) {
    const p = stack.pop();
    const x = p % w;
    const y = (p - x) / w;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }
  return bg;
}

/** componentes conexos 4-vizinhos sobre os pixels que não são fundo */
function components(data, bg, w, h) {
  const label = new Int32Array(w * h).fill(-1);
  const comps = [];
  const stack = [];

  for (let start = 0; start < w * h; start++) {
    if (bg[start] || label[start] !== -1) continue;
    const id = comps.length;
    const comp = { id, minX: w, minY: h, maxX: 0, maxY: 0, area: 0, touchEdge: false };
    label[start] = id;
    stack.push(start);

    while (stack.length) {
      const p = stack.pop();
      const x = p % w;
      const y = (p - x) / w;
      comp.area++;
      if (x < comp.minX) comp.minX = x;
      if (x > comp.maxX) comp.maxX = x;
      if (y < comp.minY) comp.minY = y;
      if (y > comp.maxY) comp.maxY = y;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) comp.touchEdge = true;

      const nbrs = [];
      if (x > 0) nbrs.push(p - 1);
      if (x < w - 1) nbrs.push(p + 1);
      if (y > 0) nbrs.push(p - w);
      if (y < h - 1) nbrs.push(p + w);
      for (const n of nbrs) {
        if (bg[n] || label[n] !== -1) continue;
        label[n] = id;
        stack.push(n);
      }
    }
    comps.push(comp);
  }
  return { comps, label };
}

async function run() {
  fs.mkdirSync(OUT, { recursive: true });

  for (const sheet of SHEETS) {
    const file = path.join(SRC, sheet.file);
    if (!fs.existsSync(file)) {
      console.log(`  (faltou ${sheet.file})`);
      continue;
    }
    const img = await loadImage(file);
    const w = img.width;
    const h = img.height;
    const canvas = createCanvas(w, h);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);

    const bg = backgroundMask(data, w, h);
    const { comps, label } = components(data, bg, w, h);

    const minArea = w * h * MIN_AREA_RATIO;
    const keep = comps
      .filter((c) => {
        if (c.area < minArea) return false;
        // encostar na borda só é aceitável em elementos grandes (padrões de canto)
        if (c.touchEdge) {
          const w = c.maxX - c.minX;
          const h = c.maxY - c.minY;
          return w > w * 0 + 90 && h > 90 && c.area > w * h * 0.22;
        }
        return true;
      })
      .sort((a, b) => b.area - a.area)
      .slice(0, MAX_PER_GROUP);

    let n = 0;
    for (const comp of keep) {
      const pad = 2;
      const x0 = Math.max(0, comp.minX - pad);
      const y0 = Math.max(0, comp.minY - pad);
      const x1 = Math.min(w - 1, comp.maxX + pad);
      const y1 = Math.min(h - 1, comp.maxY + pad);
      const cw = x1 - x0 + 1;
      const ch = y1 - y0 + 1;

      const out = createCanvas(cw, ch);
      const octx = out.getContext('2d');
      const outData = octx.createImageData(cw, ch);

      for (let y = 0; y < ch; y++) {
        for (let x = 0; x < cw; x++) {
          const sp = (y0 + y) * w + (x0 + x);
          const dp = (y * cw + x) * 4;
          if (label[sp] === comp.id) {
            outData.data[dp] = data[sp * 4];
            outData.data[dp + 1] = data[sp * 4 + 1];
            outData.data[dp + 2] = data[sp * 4 + 2];
            outData.data[dp + 3] = 255;
          }
        }
      }
      octx.putImageData(outData, 0, 0);

      n++;
      const name = `${sheet.group}-${String(n).padStart(2, '0')}.png`;
      fs.writeFileSync(path.join(OUT, name), out.toBuffer('image/png'));
    }
    console.log(`${sheet.group}: ${n} recortes (${w}×${h})`);
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
