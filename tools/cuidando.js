'use strict';
/**
 * Páginas 4 e 5 do portfólio — "Projeto Cuidando de Mim".
 *
 * A parte final foi organizada em dois movimentos, dentro do mesmo projeto:
 *   4. Saúde e cuidados com o corpo  — hábitos, alimentação e bem-estar
 *   5. Cuidado com as emoções       — reconhecer, compreender e expressar
 *
 * A fotografia da turma (09-cuidando-de-mim-turma.png) aparece por ÚLTIMO,
 * como encerramento do projeto. Todas as fotos entram inteiras, na proporção
 * original, emolduradas — nada de recorte, esticamento ou retoque.
 */
const {
  C,
  hexToRgba,
  wrapText,
  drawTracked,
  drawSparkle,
  drawLeaf,
  drawHeart,
  drawApple,
  drawDrop,
  drawBubbles,
  drawSun,
  drawPageBackground,
  drawPageHeader,
  drawPageFooter,
} = require('./ui');

const {
  preloadImages,
  drawPhotoBlock,
  drawTitleBlock,
  drawParagraph,
} = require('./atividade');

/* -------------------------------- textos -------------------------------- */

const TEXTO_CORPO =
  'Aprendendo desde cedo a importância de cuidar de si! Por meio de atividades e ' +
  'descobertas, as crianças exploraram hábitos saudáveis de higiene, alimentação e ' +
  'bem-estar, reconhecendo a importância de cuidar do corpo, respeitar seus limites e ' +
  'cultivar atitudes que promovam uma vida mais saudável e feliz.';

const TEXTO_EMOCOES =
  'Também dedicamos um momento especial ao cuidado com as emoções, aprendendo a ' +
  'reconhecer, compreender e expressar nossos sentimentos. Afinal, cuidar de si é ' +
  'também cuidar daquilo que sentimos, desenvolvendo o autoconhecimento, o respeito e ' +
  'o bem-estar emocional.';

const PAGE4 = {
  kicker: 'Projeto · saúde e cuidados com o corpo',
  title: 'Cuidando de Mim',
  subtitle: 'Saúde e cuidados com o corpo',
  lead: 'Cuidar de si também se aprende na escola.',
  text: TEXTO_CORPO,
  photo: {
    file: '10-cuidando-de-mim-montagem.png',
    caption: 'Lendo juntos e descobrindo, na prática, o que faz bem ao corpo',
  },
  pillars: [
    { icon: 'drop', title: 'Higiene', note: 'cuidar do corpo todos os dias' },
    { icon: 'apple', title: 'Alimentação', note: 'escolhas que fazem bem' },
    { icon: 'sun', title: 'Bem-estar', note: 'respeitar os próprios limites' },
  ],
  footer: 'Turma do Integral 2 · Projeto Cuidando de Mim',
  footerRight: 'saúde e bem-estar',
};

const PAGE5 = {
  kicker: 'Projeto · cuidado com as emoções',
  title: 'Cuidar do que sentimos',
  subtitle: 'reconhecer, compreender e expressar',
  lead: 'Saúde também é aquilo que a gente sente.',
  text: TEXTO_EMOCOES,
  marks: [
    { icon: 'heart', title: 'Reconhecer', note: 'dar nome ao que se sente' },
    { icon: 'sparkle', title: 'Compreender', note: 'entender o que acontece' },
    { icon: 'sun', title: 'Expressar', note: 'falar sobre isso com carinho' },
  ],
  photo: {
    file: '09-cuidando-de-mim-turma.png',
    caption: 'A turma reunida, mostrando o que aprendeu sobre cuidar de si',
  },
  closing: 'Cuidar do corpo, da mente e do coração: foi assim que a turma aprendeu a cuidar de si.',
  footer: 'Turma do Integral 2 · Projeto Cuidando de Mim',
  footerRight: 'corpo, mente e coração',
};

/* ------------------------------- ícones -------------------------------- */

function drawMarkIcon(ctx, kind, x, y, scale) {
  if (kind === 'drop') drawDrop(ctx, x, y, scale * 0.62, hexToRgba(C.forest, 0.72));
  else if (kind === 'apple')
    drawApple(ctx, x, y, scale * 0.6, hexToRgba(C.terra, 0.85), hexToRgba(C.forest, 0.6));
  else if (kind === 'heart') drawHeart(ctx, x, y, scale * 0.85, hexToRgba(C.terra, 0.7));
  else if (kind === 'sparkle') drawSparkle(ctx, x, y, scale * 0.95, hexToRgba(C.sun, 0.95));
  else drawSun(ctx, x, y, scale * 0.58, hexToRgba(C.sun, 0.95));
}

/* ------------------------- cartões (pilares / marcas) ------------------- */

/** cartões delicados em uma linha: higiene · alimentação · bem-estar */
function drawCards(ctx, W, y, items) {
  const cardW = 152;
  const gap = 16;
  const total = cardW * items.length + gap * (items.length - 1);
  const startX = W / 2 - total / 2;
  const cardH = 56;

  items.forEach((item, i) => {
    const x = startX + i * (cardW + gap);

    // cartão
    ctx.save();
    ctx.beginPath();
    const r = 14;
    const x2 = x + cardW;
    const y2 = y + cardH;
    ctx.moveTo(x + r, y);
    ctx.lineTo(x2 - r, y);
    ctx.quadraticCurveTo(x2, y, x2, y + r);
    ctx.lineTo(x2, y2 - r);
    ctx.quadraticCurveTo(x2, y2, x2 - r, y2);
    ctx.lineTo(x + r, y2);
    ctx.quadraticCurveTo(x, y2, x, y2 - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fill();
    ctx.strokeStyle = hexToRgba(C.forest, 0.12);
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();

    // ícone à esquerda
    drawMarkIcon(ctx, item.icon, x + 25, y + cardH / 2 - 1, 1.05);

    // texto
    ctx.save();
    ctx.fillStyle = C.forest;
    ctx.font = '8.6px J7';
    ctx.fillText(item.title, x + 44, y + 24);

    ctx.font = '6.4px J6';
    ctx.fillStyle = C.muted;
    const lines = wrapText(ctx, item.note, cardW - 50).slice(0, 2);
    lines.forEach((line, li) => ctx.fillText(line, x + 44, y + 37 + li * 8.2));
    ctx.restore();
  });

  return y + cardH;
}

/** fio fino com coração ao centro — separa texto e fotografia */
function drawOrnament(ctx, W, y) {
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 28, y);
  ctx.lineTo(W / 2 - 7, y);
  ctx.moveTo(W / 2 + 7, y);
  ctx.lineTo(W / 2 + 28, y);
  ctx.stroke();
  drawHeart(ctx, W / 2, y - 2.5, 0.6, hexToRgba(C.terra, 0.55));
  ctx.restore();
}

/* ------------------------- cabeçalho de página -------------------------- */

function drawOpening(ctx, W, page, { kicker, title, subtitle, lead, pad }) {
  const afterTitle = drawTitleBlock(ctx, W, pad, { kicker, title, subtitle });

  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(lead, W / 2, leadY);
  ctx.restore();

  return leadY;
}

/* ------------------------------ página 4 -------------------------------- */

async function loadPage4Images() {
  await preloadImages([PAGE4.photo.file, PAGE5.photo.file]);
}

function drawPage4(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Projeto Cuidando de Mim', 4);

  // detalhes de saúde e bem-estar nas margens
  drawDrop(ctx, pad + 20, 100, 0.62, hexToRgba(C.sky, 1));
  drawBubbles(ctx, W - pad - 26, 96, 0.75, hexToRgba(C.sky, 0.85));
  drawApple(ctx, W - pad - 22, 146, 0.52, hexToRgba(C.terra, 0.7), hexToRgba(C.forest, 0.55));
  drawSparkle(ctx, pad + 44, 140, 0.42, hexToRgba(C.sun, 0.85));

  const leadY = drawOpening(ctx, W, 4, { ...PAGE4, pad });

  // texto da atividade — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE4.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // pilares do projeto
  const cardsBottom = drawCards(ctx, W, textBottom + 10, PAGE4.pillars);

  drawOrnament(ctx, W, cardsBottom + 18);

  // fotografia — a montagem completa, inteira, na proporção original
  const photoTop = cardsBottom + 32;
  drawPhotoBlock(ctx, PAGE4.photo, photoTop, {
    maxWidth: W - pad * 2 - 22,
    maxHeight: 392,
    bottomLimit: 776,
    caption: PAGE4.photo.caption,
    centerX: W / 2,
    captionFont: '7px J6',
    captionLines: 1,
    frame: 5,
  });

  // folhinhas discretas
  drawLeaf(ctx, pad - 20, photoTop + 60, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 210, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE4.footer, PAGE4.footerRight);
}

/* ------------------------------ página 5 -------------------------------- */

function drawPage5(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Projeto Cuidando de Mim', 5);

  // detalhes afetivos nas margens
  drawHeart(ctx, pad + 18, 104, 0.78, hexToRgba(C.terra, 0.42));
  drawSparkle(ctx, W - pad - 24, 100, 0.6, hexToRgba(C.sun, 0.9));
  drawSparkle(ctx, W - pad - 44, 142, 0.4, hexToRgba(C.terra, 0.65));
  drawBubbles(ctx, pad + 40, 140, 0.6, hexToRgba(C.sky, 0.7));

  const leadY = drawOpening(ctx, W, 5, { ...PAGE5, pad });

  // texto das emoções — integral, sem resumo
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE5.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // três marcas do cuidado com as emoções
  const cardsBottom = drawCards(ctx, W, textBottom + 10, PAGE5.marks);

  drawOrnament(ctx, W, cardsBottom + 18);

  // encerramento: a foto da turma por último, em destaque
  const photoTop = cardsBottom + 32;
  drawPhotoBlock(ctx, PAGE5.photo, photoTop, {
    maxWidth: W - pad * 2 - 22,
    maxHeight: 336,
    bottomLimit: 750,
    caption: PAGE5.photo.caption,
    centerX: W / 2,
    captionFont: '7px J6',
    captionLines: 1,
    frame: 5,
  });

  // frase final
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '9.4px F6I';
  ctx.fillStyle = C.forestSoft;
  const y = 772;
  const closingW = ctx.measureText(PAGE5.closing).width;
  ctx.fillText(PAGE5.closing, W / 2, y);
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - closingW / 2 - 30, y - 3);
  ctx.lineTo(W / 2 - closingW / 2 - 9, y - 3);
  ctx.moveTo(W / 2 + closingW / 2 + 9, y - 3);
  ctx.lineTo(W / 2 + closingW / 2 + 30, y - 3);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.restore();

  drawLeaf(ctx, pad - 20, photoTop + 70, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 180, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE5.footer, PAGE5.footerRight);
}

module.exports = {
  drawPage4,
  drawPage5,
  loadPage4Images,
  PAGE4,
  PAGE5,
  TEXTOS: { TEXTO_CORPO, TEXTO_EMOCOES },
};
