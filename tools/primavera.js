'use strict';
/**
 * Página 12 do portfólio — "PRIMAVERA E SUSTENTABILIDADE".
 *
 * A chegada da primavera trabalhada pela arte: retratos 3D com flores de papel
 * crepom, pulseiras, borboletas pintadas e a descoberta do pólen e da polinização.
 *
 *   • uma única página: contextualização, título e as duas fotografias da turma
 *
 * Decoração: flores, borboletas, folhas e partículas de pólen. Todas as fotos
 * entram inteiras, na proporção original, sem legenda.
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

const TEXTO_PRIMAVERA =
  'Com a chegada da primavera, exploramos a beleza das flores e a importância da ' +
  'sustentabilidade por meio de atividades artísticas e educativas. A turma confeccionou ' +
  'retratos 3D com flores, pulseiras e borboletas e reconheceu a importância do pólen para ' +
  'a natureza e para a polinização. As propostas estimularam a criatividade, a consciência ' +
  'ambiental e a valorização da biodiversidade, despertando o cuidado e o respeito pelo ' +
  'meio ambiente.';

const PAGE_PRIMAVERA = {
  kicker: 'Projeto · Primavera e sustentabilidade',
  title: 'Primavera',
  subtitle: 'a arte, a natureza e a criatividade',
  lead: 'Flores de papel, asas coloridas e pólen no ar: a turma celebrou a estação das flores.',
  text: TEXTO_PRIMAVERA,
  photos: [{ file: '35-primavera-flores-crepom.png' }, { file: '36-primavera-borboletas.png' }],
  footer: 'Turma 2 do Integral · Primavera',
  footerRight: 'polinização',
};

/* ------------------------- elementos decorativos ------------------------- */

/** flor de cinco pétalas — motivo central da primavera */
function drawFlower(ctx, x, y, s, petal, middle, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-3.0, -2.6, -1.7, -6.0, 0, -6.6);
    ctx.bezierCurveTo(1.7, -6.0, 3.0, -2.6, 0, 0);
    ctx.closePath();
    ctx.fillStyle = petal;
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = middle;
  ctx.fill();
  ctx.restore();
}

/** borboleta de perfil aberto — asas em dois pares */
function drawButterfly(ctx, x, y, s, wing, body, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);

  [-1, 1].forEach((dir) => {
    // asa superior
    ctx.beginPath();
    ctx.moveTo(0, -0.4);
    ctx.bezierCurveTo(dir * 4.0, -8.2, dir * 10.2, -7.4, dir * 9.4, -2.2);
    ctx.bezierCurveTo(dir * 8.8, 0.9, dir * 3.6, 1.4, 0, -0.4);
    ctx.closePath();
    ctx.fillStyle = wing;
    ctx.fill();

    // asa inferior
    ctx.beginPath();
    ctx.moveTo(0, -0.2);
    ctx.bezierCurveTo(dir * 5.2, 1.4, dir * 8.0, 4.2, dir * 6.2, 7.0);
    ctx.bezierCurveTo(dir * 4.0, 8.4, dir * 1.0, 4.4, 0, -0.2);
    ctx.closePath();
    ctx.fillStyle = wing;
    ctx.fill();
  });

  // corpo
  ctx.beginPath();
  ctx.moveTo(0, -3.2);
  ctx.quadraticCurveTo(1.0, 0.6, 0, 5.0);
  ctx.quadraticCurveTo(-1.0, 0.6, 0, -3.2);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();

  // antenas
  ctx.strokeStyle = body;
  ctx.lineWidth = 0.75;
  ctx.lineCap = 'round';
  [-1, 1].forEach((dir) => {
    ctx.beginPath();
    ctx.moveTo(0, -3.0);
    ctx.quadraticCurveTo(dir * 2.0, -6.0, dir * 3.4, -7.2);
    ctx.stroke();
  });

  ctx.restore();
}

/** grão de pólen — pontinhos dourados suspensos no ar */
function drawPollen(ctx, W, seed) {
  let s = seed;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < 26; i++) {
    const x = 40 + rnd() * (W - 80);
    const y = 92 + rnd() * 690;
    const r = 0.7 + rnd() * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = hexToRgba(C.sun, 0.16 + rnd() * 0.3);
    ctx.fill();
  }
}

/* ------------------------------ página 12 ------------------------------- */

async function loadPrimaveraImages() {
  await preloadImages([...PAGE_PRIMAVERA.photos.map((p) => p.file)]);
}

function drawPagePrimavera(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Primavera', 14);

  // pólen suspenso ao fundo
  drawPollen(ctx, W, 20261);

  // motivos da estação nas margens superiores
  drawFlower(ctx, pad + 24, 108, 1.15, hexToRgba(C.terraSoft, 0.85), hexToRgba(C.sun, 0.9), 0.3);
  drawButterfly(ctx, W - pad - 26, 106, 1.25, hexToRgba(C.sage, 1), hexToRgba(C.forest, 0.55), -0.22);
  drawLeaf(ctx, pad - 16, 168, 0.8, 0.55, hexToRgba(C.forest, 0.18));
  drawLeaf(ctx, W - pad + 14, 170, 0.78, -0.5, hexToRgba(C.sage, 1));
  drawSparkle(ctx, pad + 62, 78, 0.4, hexToRgba(C.sun, 0.75));
  drawSparkle(ctx, W - pad - 64, 82, 0.34, hexToRgba(C.terra, 0.5));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_PRIMAVERA.kicker,
    title: PAGE_PRIMAVERA.title,
    subtitle: PAGE_PRIMAVERA.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_PRIMAVERA.lead, W / 2, leadY);
  ctx.restore();

  // texto de contextualização — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE_PRIMAVERA.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento: florzinha entre traços
  const ornY = textBottom + 16;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.32);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 34, ornY); ctx.lineTo(W / 2 - 11, ornY);
  ctx.moveTo(W / 2 + 11, ornY); ctx.lineTo(W / 2 + 34, ornY);
  ctx.stroke();
  drawFlower(ctx, W / 2, ornY - 1, 0.62, hexToRgba(C.terra, 0.6), hexToRgba(C.sun, 0.9), 0.2);
  ctx.restore();

  /* -------- as duas fotografias, empilhadas e amplas, sem legendas -------- */
  const photoTop = ornY + 16;
  const frame = 5;
  const gap = 18;
  const bottomLimit = 786;

  // espaço útil na vertical: as duas imagens são panorâmicas (16:9),
  // então cada uma ocupa a mesma altura e a largura é derivada da proporção
  const availH = bottomLimit - photoTop;
  const eachH = (availH - gap) / 2;
  const maxW = W - pad * 2;
  let eachW = (eachH * 16) / 9;
  let h = eachH;
  if (eachW > maxW) {
    eachW = maxW;
    h = (eachW * 9) / 16;
  }

  PAGE_PRIMAVERA.photos.forEach((photo, i) => {
    const info = imageSize(photo.file);
    const w = eachW;
    drawPhotoBlock(ctx, photo, photoTop + i * (h + gap), {
      height: (info.height / info.width) * w,
      maxWidth: w,
      bottomLimit,
      centerX: W / 2,
      frame,
    });
  });

  // raminhos discretos nas laterais da coluna de fotos
  drawLeaf(ctx, pad - 18, photoTop + 40, 0.85, 0.5, hexToRgba(C.forest, 0.22));
  drawLeaf(ctx, W - pad + 16, photoTop + 250, 0.85, -0.5, hexToRgba(C.sage, 1));
  drawFlower(ctx, pad - 20, photoTop + 330, 0.62, hexToRgba(C.terraSoft, 0.55), hexToRgba(C.sun, 0.85), 0.3);

  drawPageFooter(ctx, W, H, pad, PAGE_PRIMAVERA.footer, PAGE_PRIMAVERA.footerRight);
}

module.exports = {
  drawPagePrimavera,
  loadPrimaveraImages,
  PAGE_PRIMAVERA,
  TEXTO_PRIMAVERA,
};
