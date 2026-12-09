'use strict';
/**
 * Página 11 do portfólio — "7 DE SETEMBRO · COBRA-ILHOA".
 *
 * Desfile cívico com o tema Animais em Extinção, tendo como destaque a Cobra-Ilhoa
 * (Bothrops insularis), serpente brasileira ameaçada de extinção. Tema de fauna e
 * preservação — nada de folclore.
 *
 *   • uma única página: contextualização, título e as três fotografias da atividade
 *
 * Todas as fotos entram inteiras, na proporção original, sem legenda.
 */
const {
  C,
  hexToRgba,
  wrapText,
  measureTracked,
  drawTracked,
  drawSparkle,
  drawLeaf,
  drawHeart,
  drawPageBackground,
  drawPageHeader,
  drawPageFooter,
} = require('./ui');

const {
  preloadImages,
  imageSize,
  drawPhotoBlock,
  drawTitleBlock,
  drawParagraph,
} = require('./atividade');

/* -------------------------------- textos -------------------------------- */

const TEXTO_SETE =
  'Em comemoração ao 7 de Setembro, nossa turma participou do desfile cívico com o tema ' +
  'Animais em Extinção, destacando a importância da preservação da fauna brasileira e da ' +
  'conscientização sobre as espécies ameaçadas. Uma experiência que promoveu o respeito à ' +
  'natureza, o cuidado com o meio ambiente e a valorização da biodiversidade do nosso país.';

const PAGE_SETEMBRO = {
  kicker: 'Projeto · 7 de setembro e preservação',
  title: 'Cobra-Ilhoa',
  subtitle: 'preservando a fauna brasileira',
  lead: 'O desfile cívico da turma levou à avenida um alerta pela fauna em extinção.',
  text: TEXTO_SETE,
  photo: { file: '32-sete-setembro-desfile.png' },
  footer: 'Turma 2 do Integral · 7 de Setembro',
  footerRight: 'fauna brasileira',
};

const PAGE_SETEMBRO_2 = {
  // registros complementares da mesma página (sem segunda página: são 3 fotos)
  photos: [{ file: '33-sete-setembro-cobra-ilhoa.png' }, { file: '34-cobra-ilhoa-fantasia.png' }],
};

/* ------------------------- elementos decorativos ------------------------- */

/**
 * Cobra-Ilhoa estilizada: serpente em S com a cabeça marcada por uma faixa clara
 * — traço inspirado na espécie, sem qualquer referência a folclore.
 */
function drawCobraIlhoa(ctx, x, y, s, color, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // corpo em S
  ctx.beginPath();
  ctx.moveTo(-13, 4.6);
  ctx.bezierCurveTo(-8.4, -2.2, -3.2, 5.8, 1.8, 0.2);
  ctx.bezierCurveTo(5.6, -4.2, 9.4, 0.4, 12.4, -3.2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.stroke();

  // losangos sugerindo o padrão da pele
  ctx.fillStyle = accent;
  [[-8.6, 2.2], [-3.4, 2.6], [1.4, 0.4], [6.4, -2.2]].forEach(([px, py]) => {
    ctx.beginPath();
    ctx.moveTo(px, py - 1.1);
    ctx.lineTo(px + 1.0, py);
    ctx.lineTo(px, py + 1.1);
    ctx.lineTo(px - 1.0, py);
    ctx.closePath();
    ctx.fill();
  });

  // cabeça
  ctx.beginPath();
  ctx.moveTo(10.2, -5.4);
  ctx.quadraticCurveTo(15.2, -7.8, 18.0, -4.6);
  ctx.quadraticCurveTo(16.4, -0.8, 12.2, -1.2);
  ctx.quadraticCurveTo(10.2, -2.8, 10.2, -5.4);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // olho
  ctx.beginPath();
  ctx.arc(15.0, -4.9, 0.62, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(253, 248, 242, 0.95)';
  ctx.fill();

  ctx.restore();
}

/**
 * Taça de Mata Atlântica: uma ilha com duas palmeiras, referência ao habitat
 * da Cobra-Ilhoa (Ilha da Queimada Grande).
 */
function drawIslandMotif(ctx, x, y, s, ground, leaf) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // ilha
  ctx.beginPath();
  ctx.moveTo(-13, 6.6);
  ctx.bezierCurveTo(-6, 1.2, 6, 1.2, 13, 6.6);
  ctx.strokeStyle = ground;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.stroke();
  // marcas de areia
  ctx.beginPath();
  ctx.moveTo(-4.4, 5.4);
  ctx.quadraticCurveTo(-2.2, 4.2, 0, 5.0);
  ctx.moveTo(3.0, 4.9);
  ctx.quadraticCurveTo(5.0, 4.0, 7.0, 5.2);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // palmeiras
  [-4.6, 3.2].forEach((px, i) => {
    const h = 10.2 - i * 1.8;
    ctx.beginPath();
    ctx.moveTo(px, 6.0);
    ctx.quadraticCurveTo(px + 0.9, 6.0 - h * 0.6, px + 0.4, 6.0 - h);
    ctx.strokeStyle = ground;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // folhas
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 1.35;
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.moveTo(px + 0.4, 6.0 - h);
      ctx.quadraticCurveTo(px + 0.4 + k * 3.6, 6.0 - h - 3.0, px + 0.4 + k * 5.6, 6.0 - h - 1.2);
      ctx.stroke();
    }
  });

  ctx.restore();
}

/** muda de árvore — motivo de preservação para as margens */
function drawSapling(ctx, x, y, s, stem, leaf) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = stem;
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 7);
  ctx.quadraticCurveTo(0.6, 1.4, 0, -4.4);
  ctx.stroke();
  ctx.fillStyle = leaf;
  [[-3.4, -3.2, -0.5], [3.2, -4.2, 0.5], [-2.6, 1.0, -0.3], [2.8, 1.6, 0.4]].forEach(([px, py, rot]) => {
    ctx.save();
    ctx.translate(px * 0.55, py);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse ? null : null;
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(2.6, -1.8, 4.2, -0.6, 4.6, 0.6);
    ctx.bezierCurveTo(3.4, 2.4, 1.2, 2.0, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

/* ------------------------------ página 11 ------------------------------- */

async function loadSetembroImages() {
  await preloadImages([
    PAGE_SETEMBRO.photo.file,
    ...PAGE_SETEMBRO_2.photos.map((p) => p.file),
  ]);
}

function drawPageSetembro(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · 7 de Setembro', 11);

  // detalhes de fauna e preservação nas margens
  drawCobraIlhoa(ctx, pad + 30, 100, 1.55, hexToRgba(C.forest, 0.55), hexToRgba(C.terra, 0.7));
  drawIslandMotif(ctx, W - pad - 34, 98, 1.7, hexToRgba(C.forest, 0.5), hexToRgba(C.forest, 0.38));
  drawSparkle(ctx, pad + 58, 146, 0.4, hexToRgba(C.sun, 0.8));
  drawSparkle(ctx, W - pad - 52, 144, 0.34, hexToRgba(C.terra, 0.5));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_SETEMBRO.kicker,
    title: PAGE_SETEMBRO.title,
    subtitle: PAGE_SETEMBRO.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_SETEMBRO.lead, W / 2, leadY);
  ctx.restore();

  // texto de contextualização — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE_SETEMBRO.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento
  const ornY = textBottom + 14;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 28, ornY); ctx.lineTo(W / 2 - 7, ornY);
  ctx.moveTo(W / 2 + 7, ornY); ctx.lineTo(W / 2 + 28, ornY);
  ctx.stroke();
  drawHeart(ctx, W / 2, ornY - 2.5, 0.6, hexToRgba(C.terra, 0.55));
  ctx.restore();

  /* -------- as três fotografias da atividade, sem legendas -------- */
  const photoTop = ornY + 14;
  const frame = 5;

  // 1) o desfile, em registro panorâmico
  const mainW = 458;
  const info = imageSize(PAGE_SETEMBRO.photo.file);
  const mainBottom = drawPhotoBlock(ctx, PAGE_SETEMBRO.photo, photoTop, {
    height: (info.height / info.width) * mainW,
    maxWidth: mainW,
    bottomLimit: 786,
    centerX: W / 2,
    frame,
  });

  // 2) as duas fotografias da Cobra-Ilhoa, lado a lado
  const rowH = 168;
  const gap = 22;
  const widths = PAGE_SETEMBRO_2.photos.map((p) => {
    const i = imageSize(p.file);
    return (i.width / i.height) * rowH;
  });
  const total = widths.reduce((acc, w) => acc + w + frame * 2, 0) + gap;
  let cursor = W / 2 - total / 2;
  PAGE_SETEMBRO_2.photos.forEach((photo, i) => {
    const blockW = widths[i] + frame * 2;
    drawPhotoBlock(ctx, photo, mainBottom + 10, {
      height: rowH,
      maxWidth: widths[i],
      bottomLimit: 786,
      centerX: cursor + blockW / 2,
      frame,
    });
    cursor += blockW + gap;
  });

  // folhinhas discretas
  drawLeaf(ctx, pad - 20, photoTop + 60, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 200, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE_SETEMBRO.footer, PAGE_SETEMBRO.footerRight);
}

module.exports = {
  drawPageSetembro,
  loadSetembroImages,
  PAGE_SETEMBRO,
  PAGE_SETEMBRO_2,
  TEXTO_SETE,
};
