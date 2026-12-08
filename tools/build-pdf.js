'use strict';
/**
 * Gera a capa do portfólio como UM único PDF estático, vetorial e com as
 * fontes embutidas (texto nítido, ótimo para visualizar, imprimir e compartilhar).
 *
 *   node tools/build-pdf.js        -> assets/portfolio-capa.pdf
 *
 * Entrega: apenas o PDF. Nada de site, links ou interação.
 */
const fs = require('fs');
const path = require('path');

const { PdfContext, PDFDocument, FONT_DATA } = require('./pdf-context');
const { drawCover, CONTENT, COLORS } = require('./cover');

const OUT_DIR = path.join(__dirname, '..', 'assets');
const W = 595.28; // A4 em pontos
const H = 841.89;

function buildPdf(file) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [W, H],
      margin: 0,
      pdfVersion: '1.7',
      compress: true,
      info: {
        Title: 'Portfólio — Turma do Integral 2',
        Author: 'Turma do Integral 2',
        Subject: 'Portfólio escolar — capa de apresentação',
        Keywords: 'portfólio escolar; turma do integral 2; aprendizagem; criatividade',
        Creator: 'Turma do Integral 2',
        Producer: 'Turma do Integral 2',
      },
    });

    // fontes embutidas (subconjunto) com nomes legíveis no PDF
    const map = {};
    for (const [alias, name] of Object.entries(FONT_DATA.pdfNames)) {
      doc.registerFont(name, path.join(FONT_DATA.dir, FONT_DATA.files[alias]));
      map[alias] = name;
    }

    const stream = fs.createWriteStream(file);
    doc.pipe(stream);

    const ctx = new PdfContext(doc, map);
    drawCover(ctx, W, H);

    // Conteúdo estático: nenhum link, formulário, anotação, áudio/vídeo ou
    // JavaScript é criado — só a página desenhada.
    doc.end();
    stream.on('finish', () => resolve(file));
    stream.on('error', reject);
  });
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const pdf = await buildPdf(path.join(OUT_DIR, 'portfolio-capa.pdf'));
  const kb = (fs.statSync(pdf).size / 1024).toFixed(0);
  console.log(`PDF pronto: ${path.relative(process.cwd(), pdf)} (${kb} KB)`);
  console.log(`Capa: "${CONTENT.title}" — ${CONTENT.turma} — prof. ${CONTENT.teacher}`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
