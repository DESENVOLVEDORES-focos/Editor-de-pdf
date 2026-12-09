'use strict';
/**
 * Páginas 2 e 3 do portfólio — "Árvore da Amizade · Primeiro dia de aula".
 *
 * As fotografias são as protagonistas: entram no tamanho original (sem corte,
 * sem esticar e sem retoque de rostos), com molduras delicadas. O texto
 * complementa os registros e o restante são detalhes de natureza (folhas,
 * corações, árvore) na mesma identidade visual da capa.
 */
const path = require('path');
const { loadImage } = require('./canvas-lib');
const {
  C,
  hexToRgba,
  roundRect,
  drawTracked,
  measureTracked,
  fitFontSize,
  wrapText,
  drawSparkle,
  drawLeaf,
  drawHeart,
  drawHeartOutline,
  drawTree,
  drawPageBackground,
  drawPageHeader,
  drawPageFooter,
} = require('./ui');

const FOTO_DIR = path.join(__dirname, '..', 'assets', 'fotos');

/* -------------------------------- textos -------------------------------- */

const TEXTO_ATIVIDADE =
  'Começando nossa jornada com carinho, acolhimento e novas amizades. Por meio da ' +
  'construção da Árvore da Amizade, fortalecendo os laços da união, respeito e ' +
  'cooperação. Celebrando juntos o início de um novo ano repleto de descobertas, ' +
  'aprendizados e momentos especiais.';

const PAGE2 = {
  kicker: 'Atividade · integração e acolhimento',
  title: 'Árvore da Amizade',
  subtitle: 'Primeiro dia de aula',
  lead: 'A primeira atividade do ano começou com uma árvore feita de corações.',
  text: TEXTO_ATIVIDADE,
  foto1: { file: '07-painel-arvore-da-amizade.jpg', caption: 'Árvore da Amizade, construída pela turma' },
  foto2: { file: '03-dupla-frente-a-arvore.jpg', caption: 'Dupla de amigos diante da Árvore da Amizade' },
  footer: 'Turma 2 do Integral · Árvore da Amizade',
  footerRight: 'corações e abraços',
};

const PAGE3 = {
  kicker: 'Registros da atividade',
  title: 'Laços que a turma construiu',
  intro:
    'Cada coração colado na árvore levou o nome e o carinho de uma criança. No fim da ' +
    'atividade, a amizade virou abraço.',
  photos: [
    { file: '02-menina-com-coracoes-turma.jpg', caption: 'Apresentando a árvore à turma' },
    { file: '06-abraco-das-meninas.jpg', caption: 'O abraço que selou a atividade' },
    { file: '05-menina-segurando-coracoes.jpg', caption: 'Corações feitos à mão' },
    { file: '01-abraco-dos-meninos.jpg', caption: 'Amizades do primeiro dia' },
  ],
  closing: 'União, respeito e cooperação: foi assim que a turma plantou a sua Árvore da Amizade.',
  footer: 'Turma 2 do Integral · Árvore da Amizade',
  footerRight: 'Feito com carinho pela turma',
};

/* ------------------------------- imagens -------------------------------- */

const imageCache = new Map();

/** tamanho original de cada foto (detectado na primeira carga) */
function imageSize(file) {
  const info = imageCache.get(file);
  if (info) return info;
  throw new Error(`Imagem não carregada: ${file}`);
}

async function preloadImages(files) {
  for (const file of files) {
    if (imageCache.has(file)) continue;
    const image = await loadImage(path.join(FOTO_DIR, file));
    imageCache.set(file, { image, width: image.width, height: image.height });
  }
}

/* ------------------------------ fotos ----------------------------------- */

function captionFontSize(font) {
  const m = /^([\d.]+)px/.exec(font);
  return m ? parseFloat(m[1]) : 7.2;
}

/**
 * Monta a moldura (papel fotográfico branco + sombra suave) e a foto.
 * `x` é calculado aqui quando não informado, deixando o bloco centralizado.
 */
/**
 * Desenha foto + moldura + legenda. `top` é o topo da moldura.
 * Retorna o Y abaixo do bloco (moldura + legenda), para empilhar.
 */
function drawPhotoBlock(ctx, entry, top, options = {}) {
  const {
    maxWidth = 300,
    maxHeight = 400,
    bottomLimit = 786,
    caption = '',
    captionColor = C.forestSoft,
    captionFont = '7.2px J6',
    centerX = 297.64,
    gap = 7.5,
    captionLines = 2,
    frame = 4.5,
    radius = 6,
    shadowTint = C.forest,
  } = options;

  // REGRA DO PORTFÓLIO: as fotografias não levam legenda individual.
  // O texto fica só no título e no parágrafo geral da atividade.
  const showCaption = false;
  const captionText = showCaption ? caption : '';

  const info = imageSize(entry.file);
  const capSize = captionFontSize(captionFont);
  const captionBox = captionText ? capSize * captionLines * 1.32 + 2 : 0;
  const aspect = info.width / info.height;

  // tamanho da foto: altura fixa (se informada) ou limitada pelos máximos
  let h;
  let w;
  if (options.height) {
    h = options.height;
    w = aspect * h;
    if (w > maxWidth) {
      w = maxWidth;
      h = w / aspect;
    }
  } else {
    w = maxWidth;
    h = (info.height / info.width) * w;
    if (h > maxHeight) {
      h = maxHeight;
      w = aspect * h;
    }
  }
  const limit = bottomLimit - captionBox - gap - frame * 2;
  if (top + h > limit) {
    h = Math.max(40, limit - top);
    w = (info.width / info.height) * h;
  }

  const frameW = w + frame * 2;
  const frameH = h + frame * 2;
  const x = centerX - frameW / 2;
  const y = top;

  // sombra (forma) + papel fotográfico
  roundRect(ctx, x + 0.4, y + 2.4, frameW, frameH, radius);
  ctx.fillStyle = hexToRgba(shadowTint, 0.06);
  ctx.fill();

  roundRect(ctx, x, y, frameW, frameH, radius);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(C.forest, 0.12);
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // a foto, inteira, sem distorção
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + frame, y + frame, w, h);
  ctx.clip();
  ctx.drawImage(info.image, x + frame, y + frame, w, h);
  ctx.restore();

  // filete interno delicado
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.forest, 0.1);
  ctx.lineWidth = 0.5;
  ctx.strokeRect(x + frame - 0.4, y + frame - 0.4, w + 0.8, h + 0.8);
  ctx.restore();

  // legenda
  let bottom = y + frameH;
  if (captionText) {
    ctx.save();
    ctx.font = captionFont;
    ctx.fillStyle = captionColor;
    ctx.textAlign = 'center';
    const lines = wrapText(ctx, captionText, frameW + 6).slice(0, captionLines);
    lines.forEach((line, i) => {
      ctx.fillText(line, centerX, bottom + gap + capSize * 0.85 + i * capSize * 1.32);
    });
    ctx.textAlign = 'left';
    ctx.restore();
    bottom += gap + capSize * lines.length * 1.32;
  }

  return bottom + 2;
}

/* --------------------------- bloco de título ---------------------------- */

function drawTitleBlock(ctx, W, pad, { kicker, title, subtitle }) {
  let y = 108;

  // kicker com traços
  ctx.save();
  ctx.font = '6.6px J6';
  const kickerText = kicker.toUpperCase();
  const sp = 2;
  const kw = measureTracked(ctx, kickerText, sp);
  ctx.fillStyle = C.terra;
  drawTracked(ctx, kickerText, W / 2, y, sp, 'center');
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W / 2 - kw / 2 - 12, y - 2.2);
  ctx.lineTo(W / 2 - kw / 2 - 30, y - 2.2);
  ctx.moveTo(W / 2 + kw / 2 + 12, y - 2.2);
  ctx.lineTo(W / 2 + kw / 2 + 30, y - 2.2);
  ctx.stroke();
  ctx.restore();

  // título em serifa
  y += 34;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = C.forest;
  const size = fitFontSize(ctx, title, 'F9', W - pad * 2 - 56, 36);
  ctx.font = `${size}px F9`;
  ctx.fillText(title, W / 2, y);
  const tw = ctx.measureText(title).width;

  // traço terracota sob o título
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = C.terra;
  ctx.lineCap = 'round';
  ctx.lineWidth = size * 0.035;
  ctx.beginPath();
  ctx.moveTo(W / 2 - tw / 2 + tw * 0.08, y + size * 0.15);
  ctx.bezierCurveTo(
    W / 2 - tw * 0.15, y + size * 0.22,
    W / 2 + tw * 0.1, y + size * 0.23,
    W / 2 + tw / 2 - tw * 0.06, y + size * 0.16
  );
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.restore();

  // subtítulo
  y += 30;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = C.forestSoft;
  ctx.font = '11px J6';
  const subSp = 2.6;
  drawTracked(ctx, subtitle.toUpperCase(), W / 2, y, subSp, 'center');
  const sw = measureTracked(ctx, subtitle.toUpperCase(), subSp);

  // bolinhas nas laterais
  ctx.fillStyle = hexToRgba(C.terra, 0.55);
  ctx.beginPath();
  ctx.arc(W / 2 - sw / 2 - 9, y - 3.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W / 2 + sw / 2 + 9, y - 3.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.restore();

  return y + 14;
}

/* ----------------------------- texto de apoio --------------------------- */

function drawParagraph(ctx, text, x, y, width, options = {}) {
  const {
    font = '9.4px F6',
    color = C.forestSoft,
    lineHeight = 15.2,
    align = 'left',
  } = options;

  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align === 'center' ? 'center' : 'left';
  const cx = align === 'center' ? x + width / 2 : x;
  const lines = wrapText(ctx, text, width);
  lines.forEach((line, i) => ctx.fillText(line, cx, y + i * lineHeight));
  ctx.textAlign = 'left';
  ctx.restore();
  return y + lines.length * lineHeight;
}

/* -------------------------------- páginas ------------------------------- */

async function loadPageImages() {
  await preloadImages([PAGE2.foto1.file, PAGE2.foto2.file, ...PAGE3.photos.map((p) => p.file)]);
}

function drawPage2(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Árvore da Amizade', 4);

  // detalhes de natureza
  drawTree(ctx, pad + 22, 100, 0.72, hexToRgba(C.forest, 0.26), hexToRgba(C.forest, 0.18));
  drawSparkle(ctx, W - pad - 26, 98, 0.62, hexToRgba(C.sun, 0.9));
  drawSparkle(ctx, W - pad - 46, 140, 0.42, hexToRgba(C.terra, 0.7));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE2.kicker,
    title: PAGE2.title,
    subtitle: PAGE2.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE2.lead, W / 2, leadY);
  ctx.restore();

  // texto original — integral, sem resumo
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  drawParagraph(ctx, PAGE2.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.6,
  });

  // pequeno ornamento entre texto e fotos
  const ornY = textTop + 4 * 15.6 + 14;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.35);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 26, ornY);
  ctx.lineTo(W / 2 - 6, ornY);
  ctx.moveTo(W / 2 + 6, ornY);
  ctx.lineTo(W / 2 + 26, ornY);
  ctx.stroke();
  drawHeart(ctx, W / 2, ornY - 2.5, 0.62, hexToRgba(C.terra, 0.55));
  ctx.restore();

  // fotografias: o painel em destaque + a dupla diante da árvore
  const photoTop = ornY + 20;
  const colGap = 26;
  const photoH = 374;
  const frame = 5;
  const infoL = imageSize(PAGE2.foto1.file);
  const infoR = imageSize(PAGE2.foto2.file);
  const wL = (infoL.width / infoL.height) * photoH;
  const wR = (infoR.width / infoR.height) * photoH;
  const total = wL + colGap + wR;
  const startX = W / 2 - total / 2;

  // painel (esquerda) — registro principal
  drawPhotoBlock(ctx, PAGE2.foto1, photoTop, {
    height: photoH,
    maxWidth: wL,
    bottomLimit: 764,
    caption: PAGE2.foto1.caption,
    centerX: startX + (wL + frame * 2) / 2,
    captionFont: '7px J6',
    captionLines: 2,
    frame,
  });

  // dupla (direita)
  drawPhotoBlock(ctx, PAGE2.foto2, photoTop, {
    height: photoH,
    maxWidth: wR,
    bottomLimit: 764,
    caption: PAGE2.foto2.caption,
    centerX: startX + wL + frame * 2 + colGap + (wR + frame * 2) / 2,
    captionFont: '7px J6',
    captionLines: 2,
    frame,
  });

  // folhinhas discretas nas margens (fora das fotos)
  drawLeaf(ctx, pad - 22, photoTop + 60, 0.95, 0.5, hexToRgba(C.forest, 0.22));
  drawLeaf(ctx, W - pad + 18, photoTop + 250, 0.9, -0.55, hexToRgba(C.forest, 0.2));

  drawPageFooter(ctx, W, H, pad, PAGE2.footer, PAGE2.footerRight);
}

function drawPage3(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Árvore da Amizade', 5);

  drawTree(ctx, W - pad - 22, 102, 0.7, hexToRgba(C.forest, 0.24), hexToRgba(C.forest, 0.17));
  drawSparkle(ctx, pad + 26, 98, 0.6, hexToRgba(C.sun, 0.9));
  drawSparkle(ctx, pad + 46, 138, 0.4, hexToRgba(C.terra, 0.65));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE3.kicker,
    title: PAGE3.title,
    subtitle: 'corações, nomes e abraços',
  });

  // texto de abertura
  const introBottom = drawParagraph(ctx, PAGE3.intro, pad + 60, afterTitle + 10, W - pad * 2 - 120, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.4,
    align: 'center',
  });

  // grade de 4 fotos (2 × 2), cada uma com sua moldura e legenda curta
  const gridTop = introBottom + 24;
  const photoH = 246;
  const frame = 4.6;
  const colGap = 40;
  const rowGap = 30;
  const photoW = (900 / 1600) * photoH; // todas as fotos da grade têm a mesma proporção
  const blockW = photoW + frame * 2;
  const gridW = blockW * 2 + colGap;
  const startX = W / 2 - gridW / 2;

  let gridBottom = gridTop;
  PAGE3.photos.forEach((photo, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const bottom = drawPhotoBlock(ctx, photo, gridTop + row * (photoH + frame * 2 + rowGap), {
      height: photoH,
      maxWidth: photoW,
      bottomLimit: 764,
      caption: photo.caption,
      centerX: startX + col * (blockW + colGap) + blockW / 2,
      captionFont: '6.8px J6',
      captionLines: 1,
      frame,
    });
    gridBottom = Math.max(gridBottom, bottom);
  });

  // encerramento delicado, em uma linha
  // encerramento: uma linha em itálico sob a grade, entre dois fios finos
  const closeY = Math.min(770, gridBottom + 24);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '9.4px F6I';
  ctx.fillStyle = C.forestSoft;
  const closingText = PAGE3.closing;
  const closingW = ctx.measureText(closingText).width;
  ctx.fillText(closingText, W / 2, closeY + 3);
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - closingW / 2 - 34, closeY - 0.5);
  ctx.lineTo(W / 2 - closingW / 2 - 10, closeY - 0.5);
  ctx.moveTo(W / 2 + closingW / 2 + 10, closeY - 0.5);
  ctx.lineTo(W / 2 + closingW / 2 + 34, closeY - 0.5);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.restore();

  drawPageFooter(ctx, W, H, pad, PAGE3.footer, PAGE3.footerRight);
}

module.exports = {
  loadPageImages,
  drawPage2,
  drawPage3,
  // helpers reaproveitados por outras páginas do portfólio
  imageSize,
  preloadImages,
  drawPhotoBlock,
  drawTitleBlock,
  drawParagraph,
  TEXTOS: { PAGE2, PAGE3, TEXTO_ATIVIDADE },
};
