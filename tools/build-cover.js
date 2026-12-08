'use strict';
/**
 * Gera os arquivos de saída da capa do portfólio:
 *   - assets/portfolio-capa.png  (preview e capa do site)
 *   - assets/portfolio-capa.pdf  (PDF A4 com fontes embutidas)
 */
const fs = require('fs');
const path = require('path');
const { createCanvas } = require('@napi-rs/canvas');
const PDFDocument = require('pdfkit');
const { drawCover } = require('./cover');

const OUT_DIR = path.join(__dirname, '..', 'assets');
const W = 595;
const H = 842;

function makePng(file, scale = 4) {
  const canvas = createCanvas(Math.round(W * scale), Math.round(H * scale));
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  drawCover(ctx, W, H);
  fs.writeFileSync(file, canvas.toBuffer('image/png'));
  return file;
}

function makePdf(pngFile, pdfFile) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [W, H],
      margin: 0,
      pdfVersion: '1.7',
      info: {
        Title: 'Portfólio — Turma do Integral 2',
        Author: 'Turma do Integral 2',
        Subject: 'Portfólio escolar — capa de apresentação',
        Keywords: 'portfólio escolar, aprendizagem, criatividade, Integral 2',
      },
    });
    const stream = fs.createWriteStream(pdfFile);
    doc.pipe(stream);
    doc.image(pngFile, 0, 0, { width: W, height: H });
    doc.end();
    stream.on('finish', () => resolve(pdfFile));
    stream.on('error', reject);
  });
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const png = makePng(path.join(OUT_DIR, 'portfolio-capa.png'));
  const pdf = await makePdf(png, path.join(OUT_DIR, 'portfolio-capa.pdf'));
  const kb = (f) => (fs.statSync(f).size / 1024).toFixed(0) + ' KB';
  console.log(`PNG ${png} — ${kb(png)}`);
  console.log(`PDF ${pdf} — ${kb(pdf)}`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
