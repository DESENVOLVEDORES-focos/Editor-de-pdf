'use strict';
/**
 * Gera o PDF do portfólio: capa + páginas da atividade "Árvore da Amizade".
 *
 *   node tools/build-pdf.js        -> assets/portfolio-capa.pdf
 *
 * A capa é desenhada exatamente pelo mesmo código de `tools/cover.js`
 * (nenhuma alteração no desenho). As páginas 2 e 3 vêm de `tools/atividade.js`,
 * com as fotografias originais de assets/fotos/.
 */
const fs = require('fs');
const path = require('path');

const { PdfContext, PDFDocument, FONT_DATA } = require('./pdf-context');
const { drawCover, CONTENT } = require('./cover');
const { loadPageImages, drawPage2, drawPage3 } = require('./atividade');

const OUT_DIR = path.join(__dirname, '..', 'assets');
const W = 595.28; // A4 em pontos
const H = 841.89;

const PAGES = [
  { name: 'capa', draw: (ctx, w, h) => drawCover(ctx, w, h) },
  { name: 'árvore da amizade — abertura', draw: (ctx, w, h) => drawPage2(ctx, w, h) },
  { name: 'árvore da amizade — registros', draw: (ctx, w, h) => drawPage3(ctx, w, h) },
];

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
        Subject: 'Portfólio escolar — capa e atividade Árvore da Amizade',
        Keywords: 'portfólio escolar; turma do integral 2; árvore da amizade; primeiro dia de aula',
        Creator: 'Turma do Integral 2',
        Producer: 'Turma do Integral 2',
      },
    });

    // fontes embutidas (subconjunto) com nomes legíveis no PDF
    const fontMap = {};
    for (const [alias, name] of Object.entries(FONT_DATA.pdfNames)) {
      doc.registerFont(name, path.join(FONT_DATA.dir, FONT_DATA.files[alias]));
      fontMap[alias] = name;
    }

    const stream = fs.createWriteStream(file);
    doc.pipe(stream);

    PAGES.forEach((page, index) => {
      if (index > 0) doc.addPage({ size: [W, H], margin: 0 });
      const ctx = new PdfContext(doc, fontMap);
      page.draw(ctx, W, H);
    });

    doc.end();
    stream.on('finish', () => resolve(file));
    stream.on('error', reject);
  });
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await loadPageImages();
  const pdf = await buildPdf(path.join(OUT_DIR, 'portfolio-capa.pdf'));
  const kb = (fs.statSync(pdf).size / 1024).toFixed(0);
  console.log(`PDF pronto: ${path.relative(process.cwd(), pdf)} (${kb} KB, ${PAGES.length} páginas)`);
  PAGES.forEach((p, i) => console.log(`  ${i + 1}. ${p.name}`));
  console.log(`Capa preservada: "${CONTENT.title}" — ${CONTENT.turma}`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
