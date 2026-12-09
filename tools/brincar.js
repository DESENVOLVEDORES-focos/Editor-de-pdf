'use strict';
/**
 * Páginas 6 e 7 do portfólio — "SEMANA DO BRINCAR".
 *
 * A seção tem duas brincadeiras, cada uma com sua própria página e o seu próprio
 * conjunto de fotografias — nada é misturado:
 *   6. Jogo da Velha  — raciocínio lógico, atenção e respeito às regras
 *   7. Bingo           — percepção, números e concentração
 *
 * Todas as fotos entram inteiras, na proporção original, emolduradas — sem
 * recorte, esticamento ou retoque de rostos.
 */
const {
  C,
  hexToRgba,
  roundRect,
  wrapText,
  drawTracked,
  measureTracked,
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

const TEXTO_VELHA =
  'Por meio do jogo da velha, vivenciamos momentos de diversão e aprendizagem, ' +
  'estimulando o raciocínio lógico, a atenção, a concentração e o respeito às regras. ' +
  'Brincando juntos, aprendemos a compartilhar, esperar nossa vez e desenvolver ' +
  'estratégias de maneira divertida.';

const TEXTO_BINGO =
  'Por meio do Bingo do Alfabeto, as crianças tiveram a oportunidade de reconhecer e ' +
  'identificar as letras, desenvolvendo a percepção visual, a atenção e a associação entre ' +
  'letras e palavras. De forma lúdica e divertida, a atividade estimulou o aprendizado do ' +
  'alfabeto, contribuindo para o desenvolvimento da linguagem e o contato inicial com a ' +
  'leitura e a escrita.';

const PAGE6 = {
  kicker: 'Projeto · brincadeiras e convivência',
  title: 'Semana do Brincar',
  subtitle: 'Jogo da Velha e Bingo',
  lead: 'Brincar também é aprender — e a turma descobriu isso jogando.',
  heading: 'Jogo da Velha',
  text: TEXTO_VELHA,
  photos: [
    {
      file: '17-velha-dupla-menino.jpg',
      caption: 'Duas duplas concentradas nas primeiras partidas',
    },
    {
      file: '18-velha-dupla-meninas.jpg',
      caption: 'Cada dupla com o seu tabuleiro',
    },
    {
      file: '19-velha-outra-dupla.jpg',
      caption: 'Atenção e estratégia a cada jogada',
    },
  ],
  footer: 'Turma 2 do Integral · Semana do Brincar',
  footerRight: 'jogo da velha',
};

const PAGE7 = {
  kicker: 'Semana do Brincar · segunda brincadeira',
  title: 'Bingo do Alfabeto',
  subtitle: 'letras, atenção e primeiras leituras',
  lead: 'Cada letra sorteada era uma descoberta — e uma comemoração.',
  heading: 'Bingo do Alfabeto',
  text: TEXTO_BINGO,
  photos: [
    {
      file: '20-bingo-turma-jogando.jpg',
      caption: 'A turma reunida, atenta às letras sorteadas',
      role: 'wide',
    },
    {
      file: '21-bingo-cartela-menina.jpg',
      caption: 'Cartela com letras e marcadores prontos para a rodada',
      role: 'tall',
    },
    {
      file: '22-bingo-turma-atenta.jpg',
      caption: 'Concentração para reconhecer cada letra do alfabeto',
      role: 'tall',
    },
  ],
  footer: 'Turma 2 do Integral · Semana do Brincar',
  footerRight: 'bingo do alfabeto',
};

/* ------------------- elementos decorativos de brincadeira ---------------- */

/** tabuleiro de jogo da velha, com X e O desenhados */
function drawVelhaIcon(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  ctx.lineCap = 'round';
  // grade
  ctx.beginPath();
  ctx.moveTo(-3.2, -5); ctx.lineTo(-3.2, 5);
  ctx.moveTo(3.2, -5); ctx.lineTo(3.2, 5);
  ctx.moveTo(-5.2, -3.2); ctx.lineTo(5.2, -3.2);
  ctx.moveTo(-5.2, 3.2); ctx.lineTo(5.2, 3.2);
  ctx.stroke();
  // X
  ctx.beginPath();
  ctx.moveTo(-5.4, -5.4); ctx.lineTo(-1.2, -1.4);
  ctx.moveTo(-1.2, -5.4); ctx.lineTo(-5.4, -1.4);
  ctx.stroke();
  // O
  ctx.beginPath();
  ctx.arc(3.2, 3.2, 1.9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Cartela de bingo do alfabeto: grade de cartelinha com letras (A, B, C) e
 * marcadores redondos. Reforça que a brincadeira é com letras, não com números.
 */
function drawBingoIcon(ctx, x, y, s, color, dotColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.85;
  // cartela
  roundRect(ctx, -6.2, -6.6, 12.4, 13.2, 1.8);
  ctx.stroke();
  // grade 3 × 3
  ctx.lineWidth = 0.5;
  for (let k = 1; k < 3; k++) {
    ctx.beginPath();
    ctx.moveTo(-6.2 + (12.4 / 3) * k, -6.6);
    ctx.lineTo(-6.2 + (12.4 / 3) * k, 6.6);
    ctx.moveTo(-6.2, -6.6 + (13.2 / 3) * k);
    ctx.lineTo(6.2, -6.6 + (13.2 / 3) * k);
    ctx.stroke();
  }
  // letras em três casas + marcadores nas outras
  ctx.fillStyle = color;
  ctx.font = '3.4px J7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cell = 4.13;
  const cx = (c) => -6.2 + cell * (c + 0.5);
  const cy = (r) => -6.6 + (13.2 / 3) * (r + 0.5);
  ctx.fillText('A', cx(0), cy(0) + 0.2);
  ctx.fillText('B', cx(1), cy(1) + 0.2);
  ctx.fillText('C', cx(2), cy(2) + 0.2);
  if (dotColor) {
    ctx.fillStyle = dotColor;
    [[2, 0], [0, 1], [1, 2]].forEach(([c, r]) => {
      ctx.beginPath();
      ctx.arc(cx(c), cy(r), 1.55, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

/** dado */
function drawDiceIcon(ctx, x, y, s, color, pipColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.9;
  roundRect(ctx, -5, -5, 10, 10, 2.2);
  ctx.stroke();
  ctx.fillStyle = pipColor || color;
  const pip = (px, py) => {
    ctx.beginPath();
    ctx.arc(px, py, 1.15, 0, Math.PI * 2);
    ctx.fill();
  };
  pip(-2.2, -2.2); pip(2.2, -2.2); pip(0, 0); pip(-2.2, 2.2); pip(2.2, 2.2);
  ctx.restore();
}

/** confete discreto: pontinhos e tracinhos coloridos */
function drawConfetti(ctx, cx, cy, radius, seedShift = 0, alpha = 0.5) {
  const palette = [C.terra, C.sun, C.sage, C.sky];
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const a = ((i * 137.5 + seedShift) % 360) * (Math.PI / 180);
    const rr = radius * (0.45 + ((i * 37) % 100) / 130);
    const px = cx + Math.cos(a) * rr;
    const py = cy + Math.sin(a) * rr * 0.62;
    const color = palette[i % palette.length];
    ctx.fillStyle = hexToRgba(color, alpha * (0.55 + ((i * 13) % 60) / 100));
    if (i % 3 === 0) {
      // tracinho
      const ang = a + 0.7;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(ang);
      ctx.fillRect(-1.3, -0.45, 2.6, 0.9);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(px, py, 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* --------------------------- subtítulo interno --------------------------- */

/**
 * Cabeçalho de brincadeira: ícone + nome em versalete, entre dois fios finos.
 * Retorna o Y abaixo do bloco.
 */
function drawSubheading(ctx, W, y, label, kind) {
  ctx.save();
  ctx.font = '9.6px J7';
  const text = label.toUpperCase();
  const sp = 2.6;
  const tw = measureTracked(ctx, text, sp);
  const iconW = 15;
  const iconGap = 10;
  const total = iconW + iconGap + tw;
  const startX = W / 2 - total / 2;

  if (kind === 'velha') drawVelhaIcon(ctx, startX + iconW / 2, y - 3.4, 1.25, hexToRgba(C.forest, 0.8));
  else drawBingoIcon(ctx, startX + iconW / 2, y - 3.4, 1.2, hexToRgba(C.forest, 0.8), hexToRgba(C.terra, 0.75));

  ctx.fillStyle = C.forest;
  drawTracked(ctx, text, startX + iconW + iconGap, y, sp);

  // fios laterais
  ctx.strokeStyle = hexToRgba(C.terra, 0.3);
  ctx.lineWidth = 0.7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(startX - 12, y - 2.6); ctx.lineTo(startX - 30, y - 2.6);
  ctx.moveTo(startX + total + 12, y - 2.6); ctx.lineTo(startX + total + 30, y - 2.6);
  ctx.stroke();
  ctx.restore();

  return y + 8;
}

/* ------------------------------- imagens --------------------------------- */

async function loadBrincarImages() {
  await preloadImages([...PAGE6.photos.map((p) => p.file), ...PAGE7.photos.map((p) => p.file)]);
}

/* ------------------------------- página 6 -------------------------------- */

function drawPage6(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Semana do Brincar', 8);

  // detalhes de jogos e infância nas margens
  drawConfetti(ctx, pad + 22, 108, 46, 10, 0.55);
  drawDiceIcon(ctx, W - pad - 20, 104, 0.95, hexToRgba(C.forest, 0.42), hexToRgba(C.terra, 0.6));
  drawSparkle(ctx, pad + 62, 152, 0.46, hexToRgba(C.sun, 0.85));
  drawSparkle(ctx, W - pad - 52, 156, 0.38, hexToRgba(C.terra, 0.6));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE6.kicker,
    title: PAGE6.title,
    subtitle: PAGE6.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE6.lead, W / 2, leadY);
  ctx.restore();

  // primeira brincadeira
  const subY = leadY + 30;
  drawSubheading(ctx, W, subY, PAGE6.heading, 'velha');

  const textTop = subY + 24;
  const textWidth = W - pad * 2 - 30;
  const textBottom = drawParagraph(ctx, PAGE6.text, pad + 15, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // composição fotográfica: a principal em destaque + duas logo abaixo
  const photoTop = textBottom + 20;

  const mainW = 366;
  const mainInfo = imageSize(PAGE6.photos[0].file);
  const mainH = (mainInfo.height / mainInfo.width) * mainW;
  const mainBottom = drawPhotoBlock(ctx, PAGE6.photos[0], photoTop, {
    height: mainH,
    maxWidth: mainW,
    bottomLimit: 790,
    caption: PAGE6.photos[0].caption,
    centerX: W / 2,
    captionFont: '7px J6',
    captionLines: 1,
    frame: 5,
  });

  const smallW = 214;
  const smallGap = 16;
  const frame = 4.6;
  const smallTotal = (smallW + frame * 2) * 2 + smallGap;
  const smallStartX = W / 2 - smallTotal / 2;
  [PAGE6.photos[1], PAGE6.photos[2]].forEach((photo, i) => {
    const info = imageSize(photo.file);
    drawPhotoBlock(ctx, photo, mainBottom + 6, {
      height: (info.height / info.width) * smallW,
      maxWidth: smallW,
      bottomLimit: 790,
      caption: photo.caption,
      centerX: smallStartX + i * (smallW + frame * 2 + smallGap) + (smallW + frame * 2) / 2,
      captionFont: '6.8px J6',
      captionLines: 1,
      frame,
    });
  });

  // folhinhas discretas
  drawLeaf(ctx, pad - 20, photoTop + 70, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 210, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE6.footer, PAGE6.footerRight);
}

/* ------------------------------- página 7 -------------------------------- */

function drawPage7(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Semana do Brincar', 9);

  // detalhes de jogos e infância nas margens
  drawBingoIcon(ctx, pad + 20, 106, 1.05, hexToRgba(C.forest, 0.45), hexToRgba(C.terra, 0.7));
  drawConfetti(ctx, W - pad - 24, 108, 44, 55, 0.5);
  drawSparkle(ctx, pad + 58, 152, 0.42, hexToRgba(C.sun, 0.85));
  drawSparkle(ctx, W - pad - 54, 154, 0.38, hexToRgba(C.terra, 0.6));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE7.kicker,
    title: PAGE7.title,
    subtitle: PAGE7.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE7.lead, W / 2, leadY);
  ctx.restore();

  // texto da brincadeira — integral
  const textTop = leadY + 24;
  const textWidth = W - pad * 2 - 30;
  const textBottom = drawParagraph(ctx, PAGE7.text, pad + 15, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento com coração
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

  // a foto da turma inteira (panorâmica) abre a composição
  const photoTop = ornY + 14;
  const wideW = 348;
  const wideInfo = imageSize(PAGE7.photos[0].file);
  const wideBottom = drawPhotoBlock(ctx, PAGE7.photos[0], photoTop, {
    height: (wideInfo.height / wideInfo.width) * wideW,
    maxWidth: wideW,
    bottomLimit: 790,
    caption: PAGE7.photos[0].caption,
    centerX: W / 2,
    captionFont: '7px J6',
    captionLines: 1,
    frame: 5,
  });

  // as duas fotos em pé, lado a lado, logo abaixo
  const tallH = 236;
  const tallGap = 26;
  const tallFrame = 4.6;
  const tallWidths = PAGE7.photos.slice(1).map((p) => {
    const info = imageSize(p.file);
    return (info.width / info.height) * tallH;
  });
  const tallTotal = tallWidths.reduce((a, b) => a + b + tallFrame * 2, 0) + tallGap;
  let cursor = W / 2 - tallTotal / 2;
  PAGE7.photos.slice(1).forEach((photo, i) => {
    const blockW = tallWidths[i] + tallFrame * 2;
    drawPhotoBlock(ctx, photo, wideBottom + 8, {
      height: tallH,
      maxWidth: tallWidths[i],
      bottomLimit: 790,
      caption: photo.caption,
      centerX: cursor + blockW / 2,
      captionFont: '6.8px J6',
      captionLines: 2,
      frame: tallFrame,
    });
    cursor += blockW + tallGap;
  });

  // folhinhas discretas
  drawLeaf(ctx, pad - 20, photoTop + 60, 0.9, 0.5, hexToRgba(C.forest, 0.2));
  drawLeaf(ctx, W - pad + 16, photoTop + 195, 0.85, -0.55, hexToRgba(C.sage, 1));

  drawPageFooter(ctx, W, H, pad, PAGE7.footer, PAGE7.footerRight);
}

module.exports = {
  drawPage6,
  drawPage7,
  loadBrincarImages,
  PAGE6,
  PAGE7,
  TEXTOS: { TEXTO_VELHA, TEXTO_BINGO },
};
