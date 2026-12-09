'use strict';
/**
 * Páginas 17 e 18 do portfólio — "CULTURA AFRO-BRASILEIRA".
 *
 * Projeto coletivo de cultura, diversidade e antirracismo: a turma construiu uma
 * maquete temática para a exposição, representando a culinária, os sabores e as
 * tradições afro-brasileiras — mandioca, coco, feijão preto, quiabo, milho, peixe
 * e camarão — junto à força das mulheres na tradição.
 *
 *   • 17. abertura — contextualização, título e a maquete em destaque
 *   • 18. continuação — só fotografias do trabalho coletivo
 *
 * Decoração: padrões geométricos inspirados em tecidos africanos, panelinha e
 * espiga de milho. Todas as fotos entram inteiras, na proporção original,
 * sem legenda.
 */
const {
  C,
  hexToRgba,
  drawSparkle,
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

const TEXTO_AFRO =
  'Por meio de um projeto coletivo, nossa turma confeccionou uma maquete temática para a ' +
  'exposição, representando a riqueza e a diversidade da cultura afro-brasileira. Com ' +
  'criatividade, dedicação e participação, as crianças exploraram elementos da culinária, ' +
  'sabores e tradições que fazem parte da nossa identidade cultural. A experiência ' +
  'proporcionou momentos de aprendizagem, valorização das raízes africanas e reflexão sobre ' +
  'o respeito às diferenças, fortalecendo atitudes antirracistas e o reconhecimento da ' +
  'importância da diversidade na construção da nossa sociedade.';

const PAGE_AFRO = {
  kicker: 'Projeto · Cultura, diversidade e antirracismo',
  title: 'Cultura Afro-Brasileira',
  subtitle: 'sabores, tradições e identidade',
  lead: 'Uma maquete coletiva para contar a força das raízes africanas na nossa cultura.',
  text: TEXTO_AFRO,
  main: { file: '50-afro-maquete.png' }, // retrato: a maquete pronta na mesa
  photos: [{ file: '51-afro-massinha.png' }],
  footer: 'Turma 2 do Integral · Cultura Afro-Brasileira',
  footerRight: 'diversidade e identidade',
};

const PAGE_AFRO_2 = {
  // continuação: apenas as fotografias, sem repetir a explicação do tema
  title: 'Nossa atividade na prática!',
  photos: [{ file: '52-afro-pintura.png' }, { file: '53-afro-grupo-pintando.png' }],
  footer: 'Turma 2 do Integral · Cultura Afro-Brasileira',
  footerRight: 'trabalho coletivo',
};

/* ------------------------- elementos decorativos ------------------------- */

/**
 * Faixa de padrão geométrico inspirada em tecidos africanos: triângulos
 * alternados entre duas linhas, usada como moldura discreta.
 */
function drawPatternBand(ctx, x, y, w, h, colorA, colorB, seed = 7) {
  let s = seed;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };

  // a quantidade de triângulos sai da largura, para nada escapar do retângulo
  const count = Math.max(1, Math.round(w / (h * 0.9)));
  const step = w / count;

  for (let i = 0; i < count; i++) {
    const bx = x + i * step;
    const up = rnd() > 0.5;
    ctx.beginPath();
    if (up) {
      ctx.moveTo(bx, y + h);
      ctx.lineTo(bx + step / 2, y);
      ctx.lineTo(bx + step, y + h);
    } else {
      ctx.moveTo(bx, y);
      ctx.lineTo(bx + step / 2, y + h);
      ctx.lineTo(bx + step, y);
    }
    ctx.closePath();
    ctx.fillStyle = up ? colorA : colorB;
    ctx.fill();
  }
}

/** panelinha de barro com alça — referência à culinária de tradição */
function drawPot(ctx, x, y, s, body, rim) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // corpo
  ctx.beginPath();
  ctx.moveTo(-6.2, -3.0);
  ctx.bezierCurveTo(-6.6, 4.2, -3.4, 6.6, 0, 6.6);
  ctx.bezierCurveTo(3.4, 6.6, 6.6, 4.2, 6.2, -3.0);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  // boca
  ctx.beginPath();
  ctx.moveTo(-7.0, -3.4);
  ctx.lineTo(7.0, -3.4);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  ctx.stroke();
  // alças
  ctx.lineWidth = 1.2;
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(dir * 6.0, -1.6);
    ctx.quadraticCurveTo(dir * 8.6, 0.4, dir * 6.2, 2.6);
    ctx.stroke();
  });
  ctx.restore();
}

/** espiga de milho — um dos alimentos representados na maquete */
function drawCorn(ctx, x, y, s, husk, grain) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // palha
  ctx.beginPath();
  ctx.moveTo(-1.6, -6.6);
  ctx.bezierCurveTo(-5.6, -2.0, -4.4, 5.2, -1.2, 7.4);
  ctx.bezierCurveTo(0.4, 4.0, 1.2, -2.0, 1.6, -6.6);
  ctx.closePath();
  ctx.fillStyle = husk;
  ctx.fill();
  // grãos
  ctx.beginPath();
  ctx.moveTo(1.0, -5.4);
  ctx.bezierCurveTo(4.6, -1.0, 4.8, 4.6, 1.6, 7.0);
  ctx.bezierCurveTo(-0.4, 3.6, -0.6, -1.4, 1.0, -5.4);
  ctx.closePath();
  ctx.fillStyle = grain;
  ctx.fill();
  // marcas dos grãos
  ctx.strokeStyle = hexToRgba('#FFFFFF', 0.45);
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(0.2 + i * 0.28, -3.6 + i * 2.1);
    ctx.lineTo(3.4 - i * 0.1, -4.6 + i * 2.1);
    ctx.stroke();
  }
  ctx.restore();
}

/* ------------------------------ página 17 ------------------------------- */

async function loadAfroImages() {
  await preloadImages([...new Set([
    PAGE_AFRO.main.file,
    ...PAGE_AFRO.photos.map((p) => p.file),
    ...PAGE_AFRO_2.photos.map((p) => p.file),
  ])]);
}

function drawPageAfro(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Cultura Afro-Brasileira', 17);

  // faixas de padrão geométrico discretas no alto
  drawPatternBand(ctx, pad + 14, 96, 58, 11, hexToRgba(C.terra, 0.42), hexToRgba(C.sun, 0.5), 11);
  drawPatternBand(ctx, W - pad - 72, 96, 58, 11, hexToRgba(C.forest, 0.38), hexToRgba(C.terra, 0.4), 23);
  drawSparkle(ctx, pad + 44, 74, 0.34, hexToRgba(C.sun, 0.7));
  drawSparkle(ctx, W - pad - 48, 74, 0.3, hexToRgba(C.terra, 0.45));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_AFRO.kicker,
    title: PAGE_AFRO.title,
    subtitle: PAGE_AFRO.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_AFRO.lead, W / 2, leadY);
  ctx.restore();

  // texto de contextualização — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE_AFRO.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento: pequena faixa de padrão centralizada
  const ornY = textBottom + 15;
  drawPatternBand(ctx, W / 2 - 34, ornY - 5, 68, 9,
    hexToRgba(C.terra, 0.45), hexToRgba(C.sun, 0.45), 31);

  /* -------- a maquete em destaque e um registro da produção -------- */
  const photoTop = ornY + 16;
  const frame = 5;
  const gap = 20;
  const bottomLimit = 788;
  const maxW = W - pad * 2;

  // dois retratos lado a lado: a maquete pronta e as mãos na massinha
  const pair = [PAGE_AFRO.main, PAGE_AFRO.photos[0]];
  const availH = bottomLimit - photoTop;
  let h = availH;
  let widths = pair.map((p) => {
    const i = imageSize(p.file);
    return (i.width / i.height) * h;
  });
  let need = widths.reduce((a, w) => a + w + frame * 2, 0) + gap;
  if (need > maxW) {
    const k = maxW / need;
    h *= k;
    widths = widths.map((w) => w * k);
    need = maxW;
  }

  let cursor = W / 2 - need / 2;
  pair.forEach((photo, i) => {
    const blockW = widths[i] + frame * 2;
    drawPhotoBlock(ctx, photo, photoTop, {
      height: h,
      maxWidth: widths[i],
      bottomLimit,
      centerX: cursor + blockW / 2,
      frame,
    });
    cursor += blockW + gap;
  });

  // faixas de padrão discretas nas margens
  drawPatternBand(ctx, pad - 27, photoTop + 90, 33, 11,
    hexToRgba(C.forest, 0.2), hexToRgba(C.terra, 0.25), 5);
  drawPot(ctx, pad - 22, photoTop + 150, 0.85, hexToRgba(C.terra, 0.4), hexToRgba(C.forest, 0.3));
  drawCorn(ctx, W - pad + 22, photoTop + 300, 0.9, hexToRgba(C.forest, 0.28), hexToRgba(C.sun, 0.5));
  drawPatternBand(ctx, W - pad - 6, photoTop + 210, 33, 11,
    hexToRgba(C.terra, 0.25), hexToRgba(C.sun, 0.3), 9);

  drawPageFooter(ctx, W, H, pad, PAGE_AFRO.footer, PAGE_AFRO.footerRight);
}

/* ------------------------------ página 18 ------------------------------- */

function drawPageAfro2(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Cultura Afro-Brasileira', 18);

  drawPatternBand(ctx, pad + 6, 96, 52, 10, hexToRgba(C.terra, 0.35), hexToRgba(C.sun, 0.4), 15);
  drawPatternBand(ctx, W - pad - 58, 96, 52, 10, hexToRgba(C.forest, 0.3), hexToRgba(C.terra, 0.35), 27);
  drawSparkle(ctx, W / 2 - 140, 100, 0.32, hexToRgba(C.sun, 0.6));
  drawSparkle(ctx, W / 2 + 140, 100, 0.28, hexToRgba(C.terra, 0.38));

  // título curto da continuação
  const titleY = 124;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '17px F9';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_AFRO_2.title, W / 2, titleY);
  ctx.restore();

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

  /* -------- as duas fotografias do trabalho coletivo, empilhadas -------- */
  const top = 168;
  const frame = 5;
  const gap = 20;
  const bottomLimit = 788;
  const maxW = W - pad * 2;

  const availH = bottomLimit - top;
  const eachH = (availH - gap) / 2;
  let eachW = (eachH * 16) / 9;
  let h = eachH;
  if (eachW > maxW) {
    eachW = maxW;
    h = (eachW * 9) / 16;
  }

  PAGE_AFRO_2.photos.forEach((photo, i) => {
    const info = imageSize(photo.file);
    drawPhotoBlock(ctx, photo, top + i * (h + gap), {
      height: (info.height / info.width) * eachW,
      maxWidth: eachW,
      bottomLimit,
      centerX: W / 2,
      frame,
    });
  });

  // faixas de padrão nas margens
  drawPatternBand(ctx, pad - 27, top + 140, 33, 11,
    hexToRgba(C.forest, 0.18), hexToRgba(C.terra, 0.22), 3);
  drawPatternBand(ctx, W - pad - 6, top + 300, 33, 11,
    hexToRgba(C.terra, 0.22), hexToRgba(C.sun, 0.26), 8);

  drawPageFooter(ctx, W, H, pad, PAGE_AFRO_2.footer, PAGE_AFRO_2.footerRight);
}

module.exports = {
  drawPageAfro,
  drawPageAfro2,
  loadAfroImages,
  PAGE_AFRO,
  PAGE_AFRO_2,
  TEXTO_AFRO,
};
