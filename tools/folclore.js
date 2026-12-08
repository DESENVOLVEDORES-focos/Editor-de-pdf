'use strict';
/**
 * Página 8 do portfólio — "ATIVIDADE DE FOLCLORE".
 *
 * Atividade independente, anterior à confecção do pião. A turma trabalhou o
 * Boitatá, a grande serpente de fogo do folclore brasileiro: desenho, pintura e
 * recorte em papel, com a turma reunida em volta das mesas. As fotografias são as protagonistas e entram inteiras, na proporção
 * original, emolduradas — sem recorte, distorção ou retoque.
 *
 * Decoração: labaredas e a serpente de fogo, sempre na mesma paleta — discreta,
 * nas margens, sem nenhum elemento de outros personagens folclóricos.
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

const TEXTO_FOLCLORE =
  'Mergulhando no universo do folclore brasileiro, a turma conheceu o Boitatá, a grande ' +
  'serpente de fogo que, segundo a lenda, protege os campos e as matas. Em rodas de ' +
  'conversa, as crianças ouviram as histórias, descobriram os personagens da nossa cultura ' +
  'popular e, com lápis de cor, papel e muita imaginação, deram vida ao seu próprio ' +
  'Boitatá: o corpo de serpente, as chamas em volta e o brilho que ilumina a noite.';

const PAGE_FOLCLORE = {
  kicker: 'Projeto · folclore e cultura popular',
  title: 'Folclore',
  subtitle: 'lendas, histórias e imaginação',
  lead: 'O Boitatá saiu das histórias e ganhou as cores da turma.',
  text: TEXTO_FOLCLORE,
  photos: [
    {
      file: '31-folclore-menina-colorindo.png',
      caption: 'Colorindo o Boitatá com atenção e capricho',
    },
    {
      file: '26-folclore-boitata-mesa.png',
      caption: 'O Boitatá desenhado pela turma',
    },
    {
      file: '27-folclore-boitata-vermelho.png',
      caption: 'Serpente de fogo e chamas',
    },
  ],
  footer: 'Turma do Integral 2 · Folclore',
  footerRight: 'lendas e cultura popular',
};

const PAGE_FOLCLORE_2 = {
  kicker: 'Registros da atividade',
  title: 'O Boitatá de cada criança',
  intro:
    'Cada desenho trouxe um Boitatá diferente: a serpente de fogo, as chamas e a natureza ' +
    'ao redor, do jeito que a criança imaginou. O resultado ficou exposto na sala, colorindo ' +
    'o folclore da turma.',
  photos: [
    {
      file: '28-folclore-boitata-verde.png',
      caption: 'A natureza ao redor do Boitatá',
    },
    {
      file: '29-folclore-boitata-sala.png',
      caption: 'A turma criando as suas serpentes de fogo',
    },
    {
      file: '30-folclore-boitata-estojo.png',
      caption: 'O Boitatá entre os lápis de cor',
    },
  ],
  closing: 'Recontar uma lenda é manter viva a nossa cultura — e a turma fez isso com cor.',
  footer: 'Turma do Integral 2 · Folclore',
  footerRight: 'cultura popular',
};

/* ------------------------- elementos decorativos ------------------------- */

/**
 * Labareda do Boitatá: chama estilizada, com uma língua interna mais clara.
 * Desenhada em vetor — nada de fumaça, gorro ou cachimbo.
 */
function drawFlame(ctx, x, y, s, color, inner) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // chama externa
  ctx.beginPath();
  ctx.moveTo(0, -9.5);
  ctx.bezierCurveTo(3.2, -5.4, 5.4, -3.2, 5.4, 0.6);
  ctx.bezierCurveTo(5.4, 4.4, 2.9, 7.2, 0, 7.2);
  ctx.bezierCurveTo(-2.9, 7.2, -5.4, 4.4, -5.4, 0.6);
  ctx.bezierCurveTo(-5.4, -2.6, -2.4, -4.6, 0, -9.5);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  // língua interna
  if (inner) {
    ctx.beginPath();
    ctx.moveTo(0, -2.6);
    ctx.bezierCurveTo(1.9, 0.2, 3.1, 1.6, 3.1, 3.4);
    ctx.bezierCurveTo(3.1, 5.5, 1.7, 6.8, 0, 6.8);
    ctx.bezierCurveTo(-1.7, 6.8, -3.1, 5.5, -3.1, 3.4);
    ctx.bezierCurveTo(-3.1, 1.6, -1.8, 0.4, 0, -2.6);
    ctx.closePath();
    ctx.fillStyle = inner;
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Serpente de fogo — o Boitatá. Corpo ondulado com escamas sugeridas e uma
 * crista de chamas ao longo do dorso. Sem qualquer traço antropomórfico.
 */
function drawBoitata(ctx, x, y, s, body, flame, scale2) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // crista de chamas atrás do corpo
  for (let i = 0; i < 5; i++) {
    const fx = -7.4 + i * 3.7;
    const fy = -2.2 - Math.sin((i / 4) * Math.PI) * 2.4;
    drawFlame(ctx, fx, fy, 0.42 + (i % 2) * 0.1, flame, 'rgba(239, 182, 75, 0.95)');
  }

  // corpo ondulado — passa desenhando duas vezes para firmar a cor
  for (const fator of [1, 0.72]) {
    ctx.beginPath();
    ctx.moveTo(-10.5, 3.4);
    ctx.bezierCurveTo(-6.5, -1.6, -3.2, 4.2, 1.2, 0.4);
    ctx.bezierCurveTo(4.6, -2.6, 7.4, 1.4, 10.6, -1.2);
    ctx.strokeStyle = body;
    ctx.lineWidth = 3.2 * fator;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // linha clara no dorso deixa a serpente legível
  ctx.beginPath();
  ctx.moveTo(-9.6, 2.6);
  ctx.bezierCurveTo(-6.2, -1.0, -3.2, 3.4, 1.2, -0.4);
  ctx.bezierCurveTo(4.4, -2.9, 7.2, 0.8, 10.0, -1.6);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // cabeça
  ctx.beginPath();
  ctx.moveTo(9.4, -3.4);
  ctx.quadraticCurveTo(12.4, -5.2, 14.6, -3.0);
  ctx.quadraticCurveTo(13.6, -0.4, 11.2, -0.2);
  ctx.quadraticCurveTo(9.4, -1.2, 9.4, -3.4);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();

  // olho
  ctx.beginPath();
  ctx.arc(12.1, -2.7, 0.62, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(30, 75, 62, 0.8)';
  ctx.fill();

  // língua de fogo na ponta
  drawFlame(ctx, 14.4, -3.6, 0.3, flame, null);

  // escamas discretas ao longo do corpo
  if (scale2) {
    ctx.fillStyle = scale2;
    [[-7.2, 2.2], [-3.4, 1.6], [0.6, 0.6], [4.4, -0.4], [7.8, -1.0]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, py, 0.7, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

/** motivo do cabeçalho: uma pequena serpente de fogo */
function drawBoitataMotif(ctx, x, y, s, body, flame) {
  drawBoitata(ctx, x, y, s, body, flame, C.terra);
}

/* ------------------------------ página 8 -------------------------------- */

async function loadFolcloreImages() {
  await preloadImages([
    ...PAGE_FOLCLORE.photos.map((p) => p.file),
    ...PAGE_FOLCLORE_2.photos.map((p) => p.file),
  ]);
}

/** cabeçalho editorial comum às duas páginas do folclore */
function drawFolcloreOpening(ctx, W, pad, page, pageNumber) {
  drawPageBackground(ctx, W, 841.89);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Folclore', pageNumber);

  drawFlame(ctx, pad + 22, 104, 1.15, hexToRgba(C.sun, 0.55), hexToRgba(C.terra, 0.45));
  drawBoitataMotif(ctx, W - pad - 40, 106, 1.05, hexToRgba(C.forest, 0.5), hexToRgba(C.terra, 0.55));
  drawSparkle(ctx, pad + 60, 148, 0.42, hexToRgba(C.sun, 0.85));
  drawSparkle(ctx, W - pad - 54, 148, 0.36, hexToRgba(C.terra, 0.55));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: page.kicker,
    title: page.title,
    subtitle: page.subtitle,
  });

  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(page.lead, W / 2, leadY);
  ctx.restore();

  return leadY;
}

/** fio fino com coração ao centro */
function drawOrnament(ctx, W, y) {
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 28, y); ctx.lineTo(W / 2 - 7, y);
  ctx.moveTo(W / 2 + 7, y); ctx.lineTo(W / 2 + 28, y);
  ctx.stroke();
  drawHeart(ctx, W / 2, y - 2.5, 0.6, hexToRgba(C.terra, 0.55));
  ctx.restore();
}

function drawPageFolclore(ctx, W, H) {
  const pad = 44;
  const leadY = drawFolcloreOpening(ctx, W, pad, PAGE_FOLCLORE, 8);

  // texto — integral
  const textTop = leadY + 20;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE_FOLCLORE.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  drawOrnament(ctx, W, textBottom + 12);

  // foto deitada em destaque
  const photoTop = textBottom + 26;
  const mainW = 340;
  const mainInfo = imageSize(PAGE_FOLCLORE.photos[0].file);
  const mainBottom = drawPhotoBlock(ctx, PAGE_FOLCLORE.photos[0], photoTop, {
    height: (mainInfo.height / mainInfo.width) * mainW,
    maxWidth: mainW,
    bottomLimit: 790,
    caption: PAGE_FOLCLORE.photos[0].caption,
    centerX: W / 2,
    captionFont: '7px J6',
    captionLines: 1,
    frame: 5,
  });

  // dois retratos lado a lado
  const rowH = 196;
  const frame = 4.6;
  const gap = 30;
  const widths = PAGE_FOLCLORE.photos.slice(1).map((p) => {
    const info = imageSize(p.file);
    return (info.width / info.height) * rowH;
  });
  const total = widths.reduce((acc, w) => acc + w + frame * 2, 0) + gap;
  let cursor = W / 2 - total / 2;
  PAGE_FOLCLORE.photos.slice(1).forEach((photo, i) => {
    const blockW = widths[i] + frame * 2;
    drawPhotoBlock(ctx, photo, mainBottom + 10, {
      height: rowH,
      maxWidth: widths[i],
      bottomLimit: 790,
      caption: photo.caption,
      centerX: cursor + blockW / 2,
      captionFont: '6.8px J6',
      captionLines: 1,
      frame,
    });
    cursor += blockW + gap;
  });

  // folhinhas discretas
  drawLeaf(ctx, pad - 20, photoTop + 70, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 215, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE_FOLCLORE.footer, PAGE_FOLCLORE.footerRight);
}

/* ------------------------------ página 9 -------------------------------- */

function drawPageFolclore2(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Folclore', 9);

  drawFlame(ctx, pad + 22, 104, 1.1, hexToRgba(C.sun, 0.5), hexToRgba(C.terra, 0.4));
  drawBoitataMotif(ctx, W - pad - 40, 104, 1.0, hexToRgba(C.forest, 0.45), hexToRgba(C.terra, 0.5));
  drawSparkle(ctx, pad + 58, 148, 0.4, hexToRgba(C.sun, 0.8));
  drawSparkle(ctx, W - pad - 52, 146, 0.34, hexToRgba(C.terra, 0.5));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_FOLCLORE_2.kicker,
    title: PAGE_FOLCLORE_2.title,
    subtitle: 'serpente de fogo, chamas e cor',
  });

  const introBottom = drawParagraph(
    ctx,
    PAGE_FOLCLORE_2.intro,
    pad + 62,
    afterTitle + 10,
    W - pad * 2 - 124,
    {
      font: '9.6px F6',
      color: C.forestSoft,
      lineHeight: 15.4,
      align: 'center',
    }
  );

  drawOrnament(ctx, W, introBottom + 12);

  // composição editorial: uma foto grande à direita e duas empilhadas à esquerda
  const frame = 5;
  const photosTop = 372;
  const leftW = 148;
  const rightW = 244;
  const leftH = 186;

  const leftPhotos = [PAGE_FOLCLORE_2.photos[0], PAGE_FOLCLORE_2.photos[1]];
  leftPhotos.forEach((photo, i) => {
    drawPhotoBlock(ctx, photo, photosTop + i * (leftH + 30), {
      height: leftH,
      maxWidth: leftW,
      bottomLimit: 792,
      caption: photo.caption,
      centerX: pad + frame + leftW / 2,
      captionFont: '6.4px J6',
      captionLines: 1,
      frame,
    });
  });

  // foto grande à direita
  const rightInfo = imageSize(PAGE_FOLCLORE_2.photos[2].file);
  const rightH = (rightInfo.height / rightInfo.width) * rightW;
  drawPhotoBlock(ctx, PAGE_FOLCLORE_2.photos[2], photosTop + 4, {
    height: rightH,
    maxWidth: rightW,
    bottomLimit: 772,
    caption: PAGE_FOLCLORE_2.photos[2].caption,
    centerX: W - pad - frame - rightW / 2,
    captionFont: '6.8px J6',
    captionLines: 1,
    frame,
  });

  // encerramento da atividade
  const closeY = 806;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '9.4px F6I';
  ctx.fillStyle = C.forestSoft;
  const closingW = ctx.measureText(PAGE_FOLCLORE_2.closing).width;
  ctx.fillText(PAGE_FOLCLORE_2.closing, W / 2, closeY);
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

  drawLeaf(ctx, pad - 20, 420, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, 560, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE_FOLCLORE_2.footer, PAGE_FOLCLORE_2.footerRight);
}

module.exports = {
  drawPageFolclore,
  drawPageFolclore2,
  loadFolcloreImages,
  PAGE_FOLCLORE,
  PAGE_FOLCLORE_2,
  TEXTO_FOLCLORE,
};
