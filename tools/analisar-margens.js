/**
 * Mede, para cada página, os trechos da margem esquerda e direita em que não
 * há fotografia, texto nem moldura — as "faixas livres" onde os recortes
 * decorativos podem ser acomodados sem cobrir o conteúdo.
 *
 * Uso: build sem decoração → render das páginas → node tools/analisar-margens.js
 * Grava tools/decor-strips.json.
 */
const fs = require('fs');
const path = require('path');
const { createCanvas, loadImage } = require('@napi-rs/canvas');

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const LEFT = [16, 54];   // faixa útil da margem esquerda (pt)
const RIGHT = [541, 579]; // idem, direita
const DARK = 205;        // luminância abaixo disso = conteúdo (foto, texto, recorte)
const MIN_RUN = 26;      // faixa livre mínima para valer (pt)

(async () => {
  const strips = {};
  for (let n = 1; n <= 22; n++) {
    const file = `/tmp/pg-${n}.png`;
    if (!fs.existsSync(file)) continue;
    const img = await loadImage(file);
    const scale = img.width / PAGE_W;
    const cv = createCanvas(img.width, img.height);
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const { data } = ctx.getImageData(0, 0, img.width, img.height);
    const W = img.width;

    const busyAt = (x, y) => {
      const i = (y * W + x) * 4;
      // luminância: o fundo do portfólio é claro, o conteúdo é escuro
      return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2] < DARK;
    };

    const run = (band) => {
      const x0 = Math.round(band[0] * scale);
      const x1 = Math.round(band[1] * scale);
      const out = [];
      let start = null;
      for (let y = 0; y < img.height; y++) {
        let busy = false;
        for (let x = x0; x < x1 && !busy; x++) if (busyAt(x, y)) busy = true;
        const yPt = y / scale;
        if (!busy && start === null) start = yPt;
        if (busy && start !== null) {
          if (yPt - start >= MIN_RUN) out.push([Math.round(start), Math.round(yPt)]);
          start = null;
        }
      }
      if (start !== null && PAGE_H - start >= MIN_RUN) out.push([Math.round(start), Math.round(PAGE_H)]);
      return out;
    };

    strips[n] = { left: run(LEFT), right: run(RIGHT) };
  }
  fs.writeFileSync(path.join(__dirname, 'decor-strips.json'), JSON.stringify(strips));
  for (const n of Object.keys(strips)) {
    console.log(`p.${n}  esq ${JSON.stringify(strips[n].left)}  dir ${JSON.stringify(strips[n].right)}`);
  }
})();
