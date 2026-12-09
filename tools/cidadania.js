'use strict';
/**
 * Páginas 13 e 14 do portfólio — "CIDADANIA NO DIA A DIA".
 *
 * Educação para o trânsito, respeito às regras de circulação, descarte correto do
 * lixo e preservação dos espaços coletivos. A turma construiu uma maquete de
 * cidade — ruas, faixas de pedestres, placas e prédios — e produziu seus próprios
 * desenhos e recortes sobre o tema.
 *
 *   • 13. abertura — contextualização, título e as fotos da maquete pronta
 *   • 14. continuação — só fotografias, sem repetir a explicação
 *
 * Decoração: placas de sinalização, faixas de pedestre, lixeira seletiva, folhas
 * e bicicleta. Todas as fotos entram inteiras, na proporção original, sem legenda.
 */
const {
  C,
  hexToRgba,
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

const TEXTO_CIDADANIA =
  'Ao longo do tema, trabalhamos atitudes de cidadania presentes no cotidiano, abordando a ' +
  'educação para o trânsito, o respeito às regras de circulação, o descarte correto do lixo, ' +
  'a preservação dos espaços coletivos e a importância de pequenas atitudes para cuidar do ' +
  'meio ambiente. As propostas favoreceram a conscientização sobre responsabilidade, ' +
  'respeito, organização e convivência, incentivando a formação de cidadãos mais ' +
  'participativos e conscientes de seus direitos e deveres.';

const PAGE_CIDADANIA = {
  kicker: 'Projeto · Cidadania e convivência',
  title: 'Cidadania no Dia a Dia',
  subtitle: 'trânsito, respeito e sustentabilidade',
  lead: 'Uma cidade de papelão, placas de verdade e muitas atitudes para aprender a conviver.',
  text: TEXTO_CIDADANIA,
  main: { file: '39-transito-turma-maquete.png' }, // retrato: a turma com a maquete
  photos: [{ file: '37-transito-maquete.png' }, { file: '38-transito-maquete-placas.png' }],
  footer: 'Turma 2 do Integral · Cidadania no Dia a Dia',
  footerRight: 'trânsito e cidadania',
};

const PAGE_CIDADANIA_2 = {
  // continuação: apenas as fotografias, sem repetir a explicação do tema
  title: 'Nossa atividade na prática!',
  wide: [
    { file: '40-transito-construcao.png' },
    { file: '41-transito-desenho.png' },
    { file: '44-transito-pintura.png' },
  ],
  tall: [{ file: '42-transito-recorte.png' }, { file: '43-transito-caixa.png' }],
  footer: 'Turma 2 do Integral · Cidadania no Dia a Dia',
  footerRight: 'biodiversidade e convivência',
};

/* ------------------------- elementos decorativos ------------------------- */

/** placa de sinalização redonda (proibição) — contorno com barra */
function drawSignRound(ctx, x, y, s, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.arc(0, 0, 6.4, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4.2, 0);
  ctx.lineTo(4.2, 0);
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/** placa octogonal "PARE" — só o contorno, para não virar texto solto */
function drawSignStop(ctx, x, y, s, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);
  const r = 6.2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.7;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** semáforo em miniatura — três luzes na coluna */
function drawTrafficLight(ctx, x, y, s, housing, red, amber, green) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // haste
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 9.5);
  ctx.strokeStyle = housing;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  // caixa
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(-2.8, -9.6, 5.6, 12.4, 1.6) : ctx.rect(-2.8, -9.6, 5.6, 12.4);
  ctx.fillStyle = housing;
  ctx.fill();
  // luzes
  [[-6.9, red], [-3.5, amber], [-0.1, green]].forEach(([py, cor]) => {
    ctx.beginPath();
    ctx.arc(0, py, 1.35, 0, Math.PI * 2);
    ctx.fillStyle = cor;
    ctx.fill();
  });
  ctx.restore();
}

/** faixa de pedestres — barras curtas alinhadas */
function drawCrosswalk(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(i * 4.2, 0, 2.4, 8.2);
  }
  ctx.restore();
}

/** lixeira seletiva — símbolo de reciclagem simplificado em três traços */
function drawRecycleBin(ctx, x, y, s, body, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // tampa
  ctx.beginPath();
  ctx.moveTo(-4.4, -5.4);
  ctx.lineTo(4.4, -5.4);
  ctx.strokeStyle = body;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.stroke();
  // corpo
  ctx.beginPath();
  ctx.moveTo(-3.6, -5.4);
  ctx.lineTo(-2.9, 5.6);
  ctx.lineTo(2.9, 5.6);
  ctx.lineTo(3.6, -5.4);
  ctx.lineWidth = 1.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  // setas de reciclagem
  ctx.beginPath();
  ctx.arc(0, 0.2, 1.9, Math.PI * 0.15, Math.PI * 1.15);
  ctx.lineWidth = 1.0;
  ctx.strokeStyle = accent;
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------ página 13 ------------------------------- */

async function loadCidadaniaImages() {
  await preloadImages([
    PAGE_CIDADANIA.main.file,
    ...PAGE_CIDADANIA.photos.map((p) => p.file),
    ...PAGE_CIDADANIA_2.wide.map((p) => p.file),
    ...PAGE_CIDADANIA_2.tall.map((p) => p.file),
  ]);
}

function drawPageCidadania(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Cidadania no Dia a Dia', 13);

  // motivos de trânsito e sustentabilidade nas margens
  drawSignRound(ctx, pad + 26, 104, 1.45, hexToRgba(C.terra, 0.7), -0.12);
  drawSignStop(ctx, W - pad - 28, 102, 1.4, hexToRgba(C.forest, 0.62), 0.1);
  drawTrafficLight(ctx, pad + 64, 118, 1.2, hexToRgba(C.forest, 0.5),
    hexToRgba(C.terra, 0.75), hexToRgba(C.sun, 0.8), hexToRgba(C.sage, 1));
  drawRecycleBin(ctx, W - pad - 66, 116, 1.25, hexToRgba(C.forest, 0.45), hexToRgba(C.forest, 0.6));
  drawSparkle(ctx, pad + 44, 76, 0.36, hexToRgba(C.sun, 0.7));
  drawSparkle(ctx, W - pad - 48, 74, 0.32, hexToRgba(C.terra, 0.45));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_CIDADANIA.kicker,
    title: PAGE_CIDADANIA.title,
    subtitle: PAGE_CIDADANIA.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_CIDADANIA.lead, W / 2, leadY);
  ctx.restore();

  // texto de contextualização — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE_CIDADANIA.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento: faixa de pedestres em miniatura
  const ornY = textBottom + 14;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.3);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 40, ornY); ctx.lineTo(W / 2 - 16, ornY);
  ctx.moveTo(W / 2 + 16, ornY); ctx.lineTo(W / 2 + 40, ornY);
  ctx.stroke();
  drawCrosswalk(ctx, W / 2 - 9, ornY - 5, 0.85, hexToRgba(C.terra, 0.5));
  ctx.restore();

  /* -------- fotografias: a maquete pronta e a turma com ela -------- */
  const photoTop = ornY + 15;
  const frame = 5;
  const gap = 18;
  const bottomLimit = 786;

  // 1) a turma reunida em volta da maquete (retrato, à esquerda)
  const mainH = 404;
  const mainInfo = imageSize(PAGE_CIDADANIA.main.file);
  const mainW = (mainInfo.width / mainInfo.height) * mainH;
  const rightW = 262;
  const leftEdge = W / 2 - (mainW + frame * 2 + gap + rightW + frame * 2) / 2;

  drawPhotoBlock(ctx, PAGE_CIDADANIA.main, photoTop, {
    height: mainH,
    maxWidth: mainW,
    bottomLimit,
    centerX: leftEdge + mainW / 2 + frame,
    frame,
  });

  // 2) coluna da direita preenchida de cima a baixo,
  //    com a mesma altura total do retrato grande
  const rightX = leftEdge + mainW + frame * 2 + gap;
  const rightCenter = rightX + rightW / 2 + frame;
  const columnH = mainH + frame * 2;

  const firstInfo = imageSize(PAGE_CIDADANIA.photos[0].file);
  const firstH = Math.min(
    (rightW * firstInfo.height) / firstInfo.width,
    columnH * 0.62
  );
  const firstBottom = drawPhotoBlock(ctx, PAGE_CIDADANIA.photos[0], photoTop, {
    height: firstH,
    maxWidth: rightW,
    bottomLimit,
    centerX: rightCenter,
    frame,
  });

  const secondInfo = imageSize(PAGE_CIDADANIA.photos[1].file);
  const secondTop = firstBottom + gap;
  const secondRoom = photoTop + columnH - secondTop;
  const secondH = Math.min((rightW * secondInfo.height) / secondInfo.width, secondRoom - frame * 2);
  drawPhotoBlock(ctx, PAGE_CIDADANIA.photos[1], secondTop, {
    height: secondH,
    maxWidth: (secondInfo.width / secondInfo.height) * secondH,
    bottomLimit,
    centerX: rightCenter,
    frame,
  });

  // folhinhas discretas nas margens
  drawLeaf(ctx, pad - 18, photoTop + 60, 0.85, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 190, 0.82, -0.5, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE_CIDADANIA.footer, PAGE_CIDADANIA.footerRight);
}

/* ------------------------------ página 14 ------------------------------- */

function drawPageCidadania2(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Cidadania no Dia a Dia', 14);

  // margens: bicicleta em traço + faixa de pedestres
  drawCrosswalk(ctx, pad - 8, 96, 0.75, hexToRgba(C.terra, 0.35));
  drawCrosswalk(ctx, W - pad + 8 - 21 * 0.75, 96, 0.75, hexToRgba(C.sage, 1));
  drawSparkle(ctx, W / 2 - 150, 100, 0.34, hexToRgba(C.sun, 0.6));
  drawSparkle(ctx, W / 2 + 150, 100, 0.3, hexToRgba(C.terra, 0.4));

  // título curto da continuação
  const titleY = 122;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '17px F9';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_CIDADANIA_2.title, W / 2, titleY);
  ctx.restore();

  // sublinhado terracota
  const tw = 176;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.5);
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W / 2 - tw / 2, titleY + 9);
  ctx.quadraticCurveTo(W / 2, titleY + 12, W / 2 + tw / 2, titleY + 8);
  ctx.stroke();
  ctx.restore();

  /* -------- fotografias em três faixas harmônicas -------- */
  const top = 158;
  const frame = 5;
  const bottomLimit = 788;
  const maxW = W - pad * 2;

  // 1) faixa 1 — um panorama largo (a construção da maquete)
  const leadW = 344;
  const leadInfo = imageSize(PAGE_CIDADANIA_2.wide[0].file);
  const leadBottom = drawPhotoBlock(ctx, PAGE_CIDADANIA_2.wide[0], top, {
    height: (leadInfo.height / leadInfo.width) * leadW,
    maxWidth: leadW,
    bottomLimit,
    centerX: W / 2,
    frame,
  });

  // 2) faixa 2 — os dois retratos lado a lado
  const tallTop = leadBottom + 16;
  const tallH = 236;
  const tallGap = 30;
  const tallWidths = PAGE_CIDADANIA_2.tall.map((p) => {
    const i = imageSize(p.file);
    return (i.width / i.height) * tallH;
  });
  const tallTotal = tallWidths.reduce((a, w) => a + w + frame * 2, 0) + tallGap;
  let cursor = W / 2 - tallTotal / 2;
  PAGE_CIDADANIA_2.tall.forEach((photo, i) => {
    const blockW = tallWidths[i] + frame * 2;
    drawPhotoBlock(ctx, photo, tallTop, {
      height: tallH,
      maxWidth: tallWidths[i],
      bottomLimit,
      centerX: cursor + blockW / 2,
      frame,
    });
    cursor += blockW + tallGap;
  });

  // 3) faixa 3 — dois panorâmicos lado a lado fechando a página
  const pairTop = tallTop + tallH + frame * 2 + 16;
  const pairGap = 18;
  const pairW = (maxW - pairGap) / 2;
  PAGE_CIDADANIA_2.wide.slice(1).forEach((photo, i) => {
    const info = imageSize(photo.file);
    const h = (info.height / info.width) * pairW;
    drawPhotoBlock(ctx, photo, pairTop, {
      height: h,
      maxWidth: pairW,
      bottomLimit,
      centerX: pad + pairW / 2 + i * (pairW + pairGap) + frame,
      frame,
    });
  });

  drawLeaf(ctx, pad - 18, top + 90, 0.82, 0.5, hexToRgba(C.forest, 0.18));
  drawLeaf(ctx, W - pad + 16, top + 330, 0.8, -0.5, hexToRgba(C.sage, 1));
  drawSignRound(ctx, pad - 16, top + 400, 0.9, hexToRgba(C.terra, 0.35), 0.1);

  drawPageFooter(ctx, W, H, pad, PAGE_CIDADANIA_2.footer, PAGE_CIDADANIA_2.footerRight);
}

module.exports = {
  drawPageCidadania,
  drawPageCidadania2,
  loadCidadaniaImages,
  PAGE_CIDADANIA,
  PAGE_CIDADANIA_2,
  TEXTO_CIDADANIA,
};
