'use strict';
/**
 * Gera o PDF do portfólio: capa + Árvore da Amizade + Projeto Cuidando de Mim.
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
const { drawCover, loadCoverImages, CONTENT } = require('./cover');
const { loadPageImages, drawPage2, drawPage3 } = require('./atividade');
const { loadPage4Images, drawPage4, drawPage5 } = require('./cuidando');
const { loadBrincarImages, drawPage6, drawPage7 } = require('./brincar');
const { loadPiaoImages, drawPage8 } = require('./piao');
const { loadFolcloreImages, drawPageFolclore, drawPageFolclore2 } = require('./folclore');
const { loadSetembroImages, drawPageSetembro } = require('./setembro');
const { loadPrimaveraImages, drawPagePrimavera } = require('./primavera');
const { loadCidadaniaImages, drawPageCidadania, drawPageCidadania2 } = require('./cidadania');
const { loadCriancasImages, drawPageCriancas, drawPageCriancas2 } = require('./criancas');
const { loadAfroImages, drawPageAfro, drawPageAfro2 } = require('./afro');
const { loadRepublicaImages, drawPageRepublica } = require('./republica');
const { drawPageFinal } = require('./final');
const { drawPageIdentificacao, drawPageApresentacao } = require('./abertura');
const { setBackgroundHook } = require('./ui');
const {
  themeFor,
  drawThemeBackground,
  drawReadingVeil,
  drawFrame,
  drawWatermark,
} = require('./temas');
const { loadDecor, drawThemeDecor, cornerCluster, sideColumn } = require('./decor');

const OUT_DIR = path.join(__dirname, '..', 'assets');
const W = 595.28; // A4 em pontos
const H = 841.89;

const PAGES = [
  { name: 'capa', draw: (ctx, w, h) => drawCover(ctx, w, h) },
  { name: 'identificação do portfólio', draw: (ctx, w, h) => drawPageIdentificacao(ctx, w, h) },
  { name: 'apresentação', draw: (ctx, w, h) => drawPageApresentacao(ctx, w, h) },
  { name: 'árvore da amizade — abertura', draw: (ctx, w, h) => drawPage2(ctx, w, h) },
  { name: 'árvore da amizade — registros', draw: (ctx, w, h) => drawPage3(ctx, w, h) },
  { name: 'cuidando de mim — corpo', draw: (ctx, w, h) => drawPage4(ctx, w, h) },
  { name: 'cuidando de mim — emoções', draw: (ctx, w, h) => drawPage5(ctx, w, h) },
  { name: 'semana do brincar — jogo da velha', draw: (ctx, w, h) => drawPage6(ctx, w, h) },
  { name: 'semana do brincar — bingo do alfabeto', draw: (ctx, w, h) => drawPage7(ctx, w, h) },
  { name: 'folclore — lendas e cultura popular', draw: (ctx, w, h) => drawPageFolclore(ctx, w, h) },
  { name: 'folclore — continuação (Nossa atividade na prática!)', draw: (ctx, w, h) => drawPageFolclore2(ctx, w, h) },
  { name: 'confecção do pião folclórico', draw: (ctx, w, h) => drawPage8(ctx, w, h) },
  { name: '7 de setembro — cobra-ilhoa', draw: (ctx, w, h) => drawPageSetembro(ctx, w, h) },
  { name: 'primavera e sustentabilidade', draw: (ctx, w, h) => drawPagePrimavera(ctx, w, h) },
  { name: 'cidadania no dia a dia', draw: (ctx, w, h) => drawPageCidadania(ctx, w, h) },
  { name: 'cidadania — registros', draw: (ctx, w, h) => drawPageCidadania2(ctx, w, h) },
  { name: 'dia das crianças — interclasse', draw: (ctx, w, h) => drawPageCriancas(ctx, w, h) },
  { name: 'dia das crianças — registros', draw: (ctx, w, h) => drawPageCriancas2(ctx, w, h) },
  { name: 'cultura afro-brasileira', draw: (ctx, w, h) => drawPageAfro(ctx, w, h) },
  { name: 'cultura afro-brasileira — registros', draw: (ctx, w, h) => drawPageAfro2(ctx, w, h) },
  { name: 'proclamação da república', draw: (ctx, w, h) => drawPageRepublica(ctx, w, h) },
  { name: 'considerações finais', draw: (ctx, w, h) => drawPageFinal(ctx, w, h) },
];

function buildPdf(file) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: [W, H],
      margin: 0,
      pdfVersion: '1.7',
      compress: true,
      info: {
        Title: 'Portfólio — Turma 2 do Integral',
        Author: 'Turma 2 do Integral',
        Subject: 'Portfólio escolar — Árvore da Amizade, Cuidando de Mim e Semana do Brincar',
        Keywords:
          'portfólio escolar; turma do integral 2; árvore da amizade; primeiro dia de aula; cuidando de mim; saúde; semana do brincar; jogo da velha; bingo do alfabeto; pião folclórico; folclore; boitatá; cultura popular; 7 de setembro; cobra-ilhoa; fauna brasileira; animais em extinção',
        Creator: 'Turma 2 do Integral',
        Producer: 'Turma 2 do Integral',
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

      // ---- tema visual desta página -------------------------------------
      const theme = themeFor(index + 1);

      setBackgroundHook(theme ? (c, w, h) => {
        drawThemeBackground(c, w, h, theme.palette);
        if (theme.veil !== false) drawReadingVeil(c, w, h, theme.palette.veil || {});
      } : null);

      page.draw(ctx, W, H);
      setBackgroundHook(null);

      if (theme) {
        // moldura editorial
        if (theme.frame !== false) drawFrame(ctx, W, H, '#1E4B3E');

        // recorte translúcido ao fundo, criando profundidade
        if (theme.watermark) {
          const wm = theme.watermark;
          drawWatermark(ctx, wm.x, wm.y, wm.group, wm.size, wm.alpha, wm.rot, index);
        }

        // arranjos de canto + colunas laterais
        if (theme.groups && theme.groups.length) {
          const g0 = theme.groups[0];
          const g1 = theme.groups[1] || theme.groups[0];
          const seed = index * 53 + 7;

          // arranjos de canto entram pela borda; colunas ficam entre o texto
          // e o rodapé, longe das fotografias (que ocupam o miolo)
          const slots = [
            // só nos cantos de baixo: o topo já tem os motivos desenhados
            // por cada atividade e o cabeçalho do portfólio
            ...cornerCluster(W, H, 'bl', g1, { base: 24, inset: 30, seed }),
            ...cornerCluster(W, H, 'br', g0, { base: 22, inset: 32, seed: seed + 3 }),
            ...sideColumn(W, H, 'l', g1, { top: 350, bottom: H - 150, count: 2, minSize: 16, maxSize: 24, seed }),
            ...sideColumn(W, H, 'r', g0, { top: 370, bottom: H - 140, count: 2, minSize: 16, maxSize: 25, seed: seed + 5 }),
          ];
          drawThemeDecor(ctx, W, H, slots, seed * 3 + 1);
        }
      }
      setBackgroundHook(null);
    });

    doc.end();
    stream.on('finish', () => resolve(file));
    stream.on('error', reject);
  });
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  await loadDecor();
  await loadCoverImages();
  await loadPageImages();
  await loadPage4Images();
  await loadBrincarImages();
  await loadFolcloreImages();
  await loadSetembroImages();
  await loadPrimaveraImages();
  await loadCidadaniaImages();
  await loadCriancasImages();
  await loadAfroImages();
  await loadRepublicaImages();
  await loadPiaoImages();
  const pdf = await buildPdf(path.join(OUT_DIR, 'portfolio-capa.pdf'));
  const kb = (fs.statSync(pdf).size / 1024).toFixed(0);
  console.log(`PDF pronto: ${path.relative(process.cwd(), pdf)} (${kb} KB, ${PAGES.length} páginas)`);
  PAGES.forEach((p, i) => console.log(`  ${i + 1}. ${p.name}`));
  console.log(`Capa preservada: "${CONTENT.title}" — ${CONTENT.turma}`);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
