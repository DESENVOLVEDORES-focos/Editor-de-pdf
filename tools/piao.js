'use strict';
/**
 * Página 8 do portfólio — "CONFECÇÃO DO PIÃO FOLCLÓRICO".
 *
 * A atividade resgata brincadeiras tradicionais da cultura popular: as crianças
 * pintaram os seus piões de madeira. As fotografias são as protagonistas e entram
 * inteiras, na proporção original, emolduradas — sem recorte, distorção ou retoque.
 *
 * Decoração: piões desenhados em vetor e pequenas estrelas, na mesma paleta e
 * tipografia do restante do portfólio — discreta, só nas margens.
 */
const {
  C,
  hexToRgba,
  roundRect,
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

const TEXTO_PIAO =
  'Em uma experiência cheia de criatividade e aprendizado, as crianças participaram da ' +
  'confecção do pião folclórico, conhecendo um pouco mais sobre as brincadeiras ' +
  'tradicionais da nossa cultura popular. Durante a atividade, exploraram cores, formas e ' +
  'movimentos, desenvolvendo a coordenação motora, a criatividade e a imaginação. Um ' +
  'momento especial de valorização do folclore, resgatando brincadeiras que atravessam ' +
  'gerações.';

const PAGE8 = {
  kicker: 'Projeto · folclore e brincadeiras tradicionais',
  title: 'Confecção do Pião Folclórico',
  subtitle: 'cores, formas e movimento',
  lead: 'Brincadeiras que atravessam gerações, agora nas mãos da turma.',
  text: TEXTO_PIAO,
  photos: [
    {
      file: '23-piao-dupla-pintando.png',
      caption: 'Dupla escolhendo as cores do pião',
    },
    {
      file: '24-piao-menino-pintando.png',
      caption: 'Pintando o pião de madeira com cuidado',
    },
    {
      file: '25-piao-menino-verde.png',
      caption: 'Cada pião ganhou a cor escolhida pela criança',
    },
  ],
  closing: 'Do folclore para as mãos: brincar, criar e aprender com as tradições.',
  footer: 'Turma do Integral 2 · Confecção do Pião Folclórico',
  footerRight: 'folclore e tradição',
};

/* ------------------------- elementos decorativos ------------------------- */

/**
 * Pião (ou "piorra") desenhado em vetor: corpo cônico, faixa pintada e a ponta.
 * `color` é a cor do corpo, `band` a da faixa.
 */
function drawSpinningTop(ctx, x, y, s, color, band, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s, s);

  // corpo: cônico com o topo arredondado
  ctx.beginPath();
  ctx.moveTo(0, -8.2);
  ctx.quadraticCurveTo(4.6, -7.4, 4.6, -3.4);
  ctx.lineTo(1.5, 6.6);
  ctx.quadraticCurveTo(0.9, 8.4, 0, 9.2);
  ctx.quadraticCurveTo(-0.9, 8.4, -1.5, 6.6);
  ctx.lineTo(-4.6, -3.4);
  ctx.quadraticCurveTo(-4.6, -7.4, 0, -8.2);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(color, 0.9);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(C.forest, 0.35);
  ctx.lineWidth = 0.55;
  ctx.stroke();

  // faixa pintada
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-4.35, -1.4);
  ctx.lineTo(4.35, -1.4);
  ctx.lineTo(3.35, 1.8);
  ctx.lineTo(-3.35, 1.8);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(band, 0.85);
  ctx.fill();
  ctx.restore();

  // brilho discreto
  ctx.beginPath();
  ctx.moveTo(-2.4, -5.6);
  ctx.quadraticCurveTo(-2.9, -3.2, -2.2, -0.6);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // haste no topo
  ctx.beginPath();
  ctx.moveTo(0, -8.2);
  ctx.lineTo(0, -11.2);
  ctx.strokeStyle = hexToRgba(C.forest, 0.45);
  ctx.lineWidth = 0.85;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.restore();
}

/** mola/espiral delicada — sugere o giro do pião */
function drawSpinSwirl(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const a = t * Math.PI * 2.6;
    const r = 1.2 + t * 7.5;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r * 0.82;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

/** pequeno pião repetido em três tamanhos — motivo de margem */
function drawTopsMotif(ctx, cx, cy, color, band) {
  drawSpinningTop(ctx, cx, cy, 0.62, color, band, -0.12);
  drawSpinningTop(ctx, cx + 13, cy + 4, 0.42, band, color, 0.2);
  drawSpinningTop(ctx, cx - 12, cy + 6, 0.36, color, band, -0.28);
}

/* ------------------------------ página 8 -------------------------------- */

async function loadPiaoImages() {
  await preloadImages(PAGE8.photos.map((p) => p.file));
}

function drawPage8(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Confecção do Pião Folclórico', 8);

  // detalhes folclóricos nas margens
  drawTopsMotif(ctx, pad + 24, 104, hexToRgba(C.terra, 0.5), hexToRgba(C.sun, 0.75));
  drawSpinSwirl(ctx, W - pad - 26, 104, 0.95, hexToRgba(C.forest, 0.22));
  drawSparkle(ctx, pad + 60, 150, 0.42, hexToRgba(C.sun, 0.85));
  drawSparkle(ctx, W - pad - 56, 152, 0.38, hexToRgba(C.terra, 0.6));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE8.kicker,
    title: PAGE8.title,
    subtitle: PAGE8.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE8.lead, W / 2, leadY);
  ctx.restore();

  // texto da atividade — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE8.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento
  const ornY = textBottom + 12;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 28, ornY); ctx.lineTo(W / 2 - 7, ornY);
  ctx.moveTo(W / 2 + 7, ornY); ctx.lineTo(W / 2 + 28, ornY);
  ctx.stroke();
  drawHeart(ctx, W / 2, ornY - 2.5, 0.6, hexToRgba(C.terra, 0.55));
  ctx.restore();

  // composição: a foto da dupla (paisagem) inteira em cima e as duas em pé abaixo
  const photoTop = ornY + 14;

  // 1) foto panorâmica — ocupa a largura útil, inteira e sem corte
  const wideW = 292;
  const wideInfo = imageSize(PAGE8.photos[0].file);
  const wideBottom = drawPhotoBlock(ctx, PAGE8.photos[0], photoTop, {
    height: (wideInfo.height / wideInfo.width) * wideW,
    maxWidth: wideW,
    bottomLimit: 792,
    caption: PAGE8.photos[0].caption,
    centerX: W / 2,
    captionFont: '7px J6',
    captionLines: 1,
    frame: 5,
  });

  // 2) as duas fotos em pé, lado a lado, logo abaixo
  const tallH = 152;
  const frame = 4.6;
  const tallGap = 26;
  const tallWidths = PAGE8.photos.slice(1).map((photo) => {
    const info = imageSize(photo.file);
    return (info.width / info.height) * tallH;
  });
  const tallTotal = tallWidths.reduce((acc, w) => acc + w + frame * 2, 0) + tallGap;
  let cursor = W / 2 - tallTotal / 2;
  PAGE8.photos.slice(1).forEach((photo, i) => {
    const blockW = tallWidths[i] + frame * 2;
    drawPhotoBlock(ctx, photo, wideBottom + 10, {
      height: tallH,
      maxWidth: tallWidths[i],
      bottomLimit: 792,
      caption: photo.caption,
      centerX: cursor + blockW / 2,
      captionFont: '6.6px J6',
      captionLines: 2,
      frame,
    });
    cursor += blockW + tallGap;
  });

  // frase de encerramento
  const closeY = 790;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '9.4px F6I';
  ctx.fillStyle = C.forestSoft;
  const closingW = ctx.measureText(PAGE8.closing).width;
  ctx.fillText(PAGE8.closing, W / 2, closeY);
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - closingW / 2 - 30, closeY - 3);
  ctx.lineTo(W / 2 - closingW / 2 - 9, closeY - 3);
  ctx.moveTo(W / 2 + closingW / 2 + 9, closeY - 3);
  ctx.lineTo(W / 2 + closingW / 2 + 30, closeY - 3);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.restore();

  // folhinhas discretas
  drawLeaf(ctx, pad - 20, photoTop + 70, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 200, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE8.footer, PAGE8.footerRight);
}

module.exports = {
  drawPage8,
  loadPiaoImages,
  PAGE8,
  TEXTO_PIAO,
};
