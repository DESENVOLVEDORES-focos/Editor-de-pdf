'use strict';
/**
 * Página 8 do portfólio — "ATIVIDADE DE FOLCLORE".
 *
 * Atividade independente, anterior à confecção do pião. A turma trabalhou o
 * Saci-Pererê: desenho, pintura e recorte em papel, com a turma reunida em volta
 * das mesas. As fotografias são as protagonistas e entram inteiras, na proporção
 * original, emolduradas — sem recorte, distorção ou retoque.
 *
 * Decoração: redemoinho do Saci, estrelinhas e folhinhas — discreta, nas margens.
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
  'Mergulhando no universo do folclore brasileiro, a turma conheceu o Saci-Pererê e ' +
  'outras lendas que atravessam gerações. Em rodas de conversa, as crianças ouviram as ' +
  'histórias, descobriram os personagens da nossa cultura popular e, com lápis de cor, ' +
  'papel e muita imaginação, deram vida ao seu próprio Saci: o gorro vermelho, o ' +
  'redemoinho e o jeito travesso de quem adora uma travessura.';

const PAGE_FOLCLORE = {
  kicker: 'Projeto · folclore e cultura popular',
  title: 'Folclore',
  subtitle: 'lendas, histórias e imaginação',
  lead: 'O Saci-Pererê saiu das histórias e ganhou as cores da turma.',
  text: TEXTO_FOLCLORE,
  photos: [
    {
      file: '31-folclore-menina-colorindo.png',
      caption: 'Colorindo o Saci com atenção e capricho',
    },
    {
      file: '26-folclore-saci-mesa.png',
      caption: 'O Saci desenhado pela turma',
    },
    {
      file: '27-folclore-saci-vermelho.png',
      caption: 'Gorro vermelho e redemoinho',
    },
  ],
  footer: 'Turma do Integral 2 · Folclore',
  footerRight: 'lendas e cultura popular',
};

const PAGE_FOLCLORE_2 = {
  kicker: 'Registros da atividade',
  title: 'O Saci de cada criança',
  intro:
    'Cada desenho trouxe um Saci diferente: o gorro vermelho, o redemoinho e o cenário ' +
    'que a criança imaginou. O resultado ficou exposto na sala, colorindo o folclore da turma.',
  photos: [
    {
      file: '28-folclore-saci-verde.png',
      caption: 'O cenário imaginado pela criança',
    },
    {
      file: '29-folclore-saci-sala.png',
      caption: 'A turma criando os personagens',
    },
    {
      file: '30-folclore-saci-estojo.png',
      caption: 'O Saci entre os lápis de cor',
    },
  ],
  closing: 'Recontar uma lenda é manter viva a nossa cultura — e a turma fez isso com cor.',
  footer: 'Turma do Integral 2 · Folclore',
  footerRight: 'cultura popular',
};

/* ------------------------- elementos decorativos ------------------------- */

/** redemoinho do Saci: espiral com tracinhos de vento */
function drawWhirlwind(ctx, x, y, s, color, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 70; i++) {
    const t = i / 70;
    const a = t * Math.PI * 3.2;
    const r = 0.9 + t * 8.5;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r * 0.72;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // tracinhos de vento saindo da espiral
  ctx.strokeStyle = accent || color;
  ctx.lineWidth = 0.75;
  for (let k = 0; k < 3; k++) {
    const yy = -3 + k * 3.4;
    ctx.beginPath();
    ctx.moveTo(9 + k * 0.8, yy);
    ctx.lineTo(13.4 + k * 1.2, yy - 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

/** gorro do Saci — pequeno motivo para o cabeçalho */
function drawSaciHat(ctx, x, y, s, color, band) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // cone inclinado
  ctx.beginPath();
  ctx.moveTo(-4.2, 3.4);
  ctx.quadraticCurveTo(-1.6, -1.2, 3.6, -6.4);
  ctx.quadraticCurveTo(3.2, -1.4, 4.2, 3.4);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(color, 0.92);
  ctx.fill();
  ctx.strokeStyle = hexToRgba(C.forest, 0.32);
  ctx.lineWidth = 0.5;
  ctx.stroke();
  // pompom
  ctx.beginPath();
  ctx.arc(3.9, -6.8, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = hexToRgba(band, 0.95);
  ctx.fill();
  // base
  ctx.beginPath();
  ctx.moveTo(-5.2, 3.6);
  ctx.lineTo(5.2, 3.6);
  ctx.strokeStyle = hexToRgba(color, 0.95);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

/* ---------------------------- grade de fotos ---------------------------- */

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

  drawWhirlwind(ctx, pad + 22, 104, 0.95, hexToRgba(C.forest, 0.24), hexToRgba(C.terra, 0.5));
  drawSaciHat(ctx, W - pad - 20, 102, 1.0, hexToRgba(C.terra, 0.55), hexToRgba(C.sun, 0.9));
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
  const mainW = 318;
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
  const rowH = 168;
  const frame = 4.6;
  const gap = 28;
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

  drawWhirlwind(ctx, pad + 22, 104, 0.9, hexToRgba(C.forest, 0.22), hexToRgba(C.terra, 0.45));
  drawSaciHat(ctx, W - pad - 20, 102, 0.92, hexToRgba(C.terra, 0.5), hexToRgba(C.sun, 0.85));
  drawSparkle(ctx, pad + 58, 148, 0.4, hexToRgba(C.sun, 0.8));
  drawSparkle(ctx, W - pad - 52, 146, 0.34, hexToRgba(C.terra, 0.5));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_FOLCLORE_2.kicker,
    title: PAGE_FOLCLORE_2.title,
    subtitle: 'gorro vermelho, redemoinho e cor',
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
  const photosTop = 366;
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
