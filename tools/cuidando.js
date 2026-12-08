'use strict';
/**
 * Página 4 do portfólio — "Projeto Cuidando de Mim · Saúde e Cuidados com o Corpo".
 *
 * Mesma identidade visual das páginas anteriores (paleta, tipografia, cabeçalho e
 * rodapé), com detalhes de higiene, alimentação e bem-estar. A fotografia entra
 * inteira, na proporção original, emoldurada — é a protagonista da página.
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

const PAGE4 = {
  kicker: 'Projeto · saúde e cuidados com o corpo',
  title: 'Cuidando de Mim',
  subtitle: 'Saúde e cuidados com o corpo',
  lead: 'Cuidar de si também se aprende na escola.',
  text:
    'Aprendendo desde cedo a importância de cuidar de si! Por meio de atividades e ' +
    'descobertas, as crianças exploraram hábitos saudáveis de higiene, alimentação e ' +
    'bem-estar, reconhecendo a importância de cuidar do corpo, respeitar seus limites e ' +
    'cultivar atitudes que promovam uma vida mais saudável e feliz.',
  photo: {
    file: '09-cuidando-de-mim-turma.png',
    caption: 'A turma reunida, mostrando o que aprendeu sobre cuidar de si',
  },
  pillars: [
    { icon: 'drop', title: 'Higiene', note: 'cuidar do corpo todos os dias' },
    { icon: 'apple', title: 'Alimentação', note: 'escolhas que fazem bem' },
    { icon: 'sun', title: 'Bem-estar', note: 'respeitar os próprios limites' },
  ],
  footer: 'Turma do Integral 2 · Projeto Cuidando de Mim',
  footerRight: 'saúde e bem-estar',
};

/* ------------------------------- ícones -------------------------------- */

function drawPillarIcon(ctx, kind, x, y, scale) {
  const color = hexToRgba(C.forest, 0.72);
  if (kind === 'drop') drawDrop(ctx, x, y, scale * 0.62, color);
  else if (kind === 'apple') drawApple(ctx, x, y, scale * 0.6, hexToRgba(C.terra, 0.85), hexToRgba(C.forest, 0.6));
  else drawSun(ctx, x, y, scale * 0.58, hexToRgba(C.sun, 0.95));
}

/** três pilares (higiene · alimentação · bem-estar) em cartões delicados */
function drawPillars(ctx, W, y) {
  const cardW = 152;
  const gap = 16;
  const total = cardW * 3 + gap * 2;
  const startX = W / 2 - total / 2;
  const cardH = 56;

  PAGE4.pillars.forEach((pillar, i) => {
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
    drawPillarIcon(ctx, pillar.icon, x + 25, y + cardH / 2 - 1, 1.05);

    // texto
    ctx.save();
    ctx.fillStyle = C.forest;
    ctx.font = '8.6px J7';
    ctx.fillText(pillar.title, x + 44, y + 24);

    ctx.font = '6.4px J6';
    ctx.fillStyle = C.muted;
    const lines = wrapText(ctx, pillar.note, cardW - 50).slice(0, 2);
    lines.forEach((line, li) => ctx.fillText(line, x + 44, y + 37 + li * 8.2));
    ctx.restore();
  });

  return y + cardH;
}

/* ------------------------------ página 4 -------------------------------- */

async function loadPage4Images() {
  await preloadImages([PAGE4.photo.file]);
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

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE4.kicker,
    title: PAGE4.title,
    subtitle: PAGE4.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE4.lead, W / 2, leadY);
  ctx.restore();

  // texto da atividade — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE4.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // pilares do projeto
  const pillarsBottom = drawPillars(ctx, W, textBottom + 10);

  // ornamento
  const ornY = pillarsBottom + 18;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 28, ornY);
  ctx.lineTo(W / 2 - 7, ornY);
  ctx.moveTo(W / 2 + 7, ornY);
  ctx.lineTo(W / 2 + 28, ornY);
  ctx.stroke();
  drawHeart(ctx, W / 2, ornY - 2.5, 0.6, hexToRgba(C.terra, 0.55));
  ctx.restore();

  // fotografia principal (16:11, inteira, na proporção original)
  drawPhotoBlock(ctx, PAGE4.photo, ornY + 14, {
    maxWidth: W - pad * 2 - 22,
    maxHeight: 330,
    bottomLimit: 780,
    caption: PAGE4.photo.caption,
    centerX: W / 2,
    captionFont: '7px J6',
    captionLines: 1,
    frame: 5,
  });

  // folhinhas discretas
  drawLeaf(ctx, pad - 20, ornY + 120, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, ornY + 210, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE4.footer, PAGE4.footerRight);
}

module.exports = { drawPage4, loadPage4Images, PAGE4 };
