'use strict';
/**
 * Página 19 do portfólio — "PROCLAMAÇÃO DA REPÚBLICA".
 *
 * Viagem pela história do Brasil: os símbolos nacionais e a Proclamação da
 * República trabalhados pela arte — bandeiras em mosaico de papel picado e
 * barquinhos de origami.
 *
 *   • uma única página: contextualização, título e as duas produções da turma
 *
 * Decoração: bandeira em mosaico, losango, estrela e um barquinho de papel.
 * Paleta tirada da bandeira — verde, amarelo, azul e branco.
 * Todas as fotos entram inteiras, na proporção original, sem legenda.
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

const TEXTO_REPUBLICA =
  'Nossa turma embarcou em uma viagem pela história do Brasil, explorando os símbolos e ' +
  'acontecimentos importantes da Proclamação da República. Por meio de produções artísticas, ' +
  'as crianças confeccionaram a bandeira nacional em mosaico, com papel picado e realizaram ' +
  'dobraduras de barquinhos em origami. As atividades proporcionaram momentos de criatividade, ' +
  'descoberta e aprendizagem, valorizando a expressão artística, a identidade nacional e o ' +
  'conhecimento histórico, construído de forma lúdica e significativa.';

const PAGE_REPUBLICA = {
  kicker: 'Projeto · História do Brasil e símbolos nacionais',
  title: 'Proclamação da República',
  subtitle: 'arte, história e criatividade',
  lead: 'Papel picado, dobraduras e as cores da bandeira para conhecer a história do Brasil.',
  text: TEXTO_REPUBLICA,
  photos: [
    { file: '54-republica-bandeiras-mosaico.png' },
    { file: '55-republica-barquinhos-origami.png' },
  ],
  footer: 'Turma 2 do Integral · Proclamação da República',
  footerRight: 'identidade nacional',
};

/* ------------------- paleta própria: cores da bandeira ------------------- */

const BR = {
  green: '#1E7A45',
  greenSoft: '#2E9A5C',
  yellow: '#F2C230',
  yellowSoft: '#F7D877',
  blue: '#25408A',
  blueSoft: '#4A67B0',
};

/* ------------------------- elementos decorativos ------------------------- */

/** bandeira estilizada em mosaico: retângulo verde, losango amarelo, círculo azul */
function drawFlagMosaic(ctx, x, y, s, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);

  // fundo verde
  ctx.fillStyle = hexToRgba(BR.green, 0.32);
  ctx.fillRect(-11, -7.4, 22, 14.8);

  // losango amarelo
  ctx.beginPath();
  ctx.moveTo(0, -6.4);
  ctx.lineTo(9.6, 0);
  ctx.lineTo(0, 6.4);
  ctx.lineTo(-9.6, 0);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(BR.yellow, 0.5);
  ctx.fill();

  // círculo azul
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = hexToRgba(BR.blue, 0.5);
  ctx.fill();

  // faixa branca
  ctx.beginPath();
  ctx.moveTo(-3.2, 0.9);
  ctx.quadraticCurveTo(0, -0.4, 3.2, 0.9);
  ctx.strokeStyle = hexToRgba('#FFFFFF', 0.85);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.restore();
}

/** losango solto — só o contorno, para as margens */
function drawDiamond(ctx, x, y, s, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, -7.4);
  ctx.lineTo(6.0, 0);
  ctx.lineTo(0, 7.4);
  ctx.lineTo(-6.0, 0);
  ctx.closePath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/** barquinho de papel em traço — referência ao origami da turma */
function drawPaperBoat(ctx, x, y, s, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // casco
  ctx.beginPath();
  ctx.moveTo(-8.4, 1.2);
  ctx.lineTo(8.4, 1.2);
  ctx.lineTo(4.6, 6.0);
  ctx.lineTo(-4.6, 6.0);
  ctx.closePath();
  ctx.stroke();

  // vela triangular
  ctx.beginPath();
  ctx.moveTo(0, 0.2);
  ctx.lineTo(0, -8.2);
  ctx.lineTo(5.6, 0.2);
  ctx.closePath();
  ctx.stroke();

  // segunda vela
  ctx.beginPath();
  ctx.moveTo(0, -8.2);
  ctx.lineTo(-4.6, 0.2);
  ctx.stroke();

  ctx.restore();
}

/** estrela de cinco pontas — as estrelas da bandeira */
function drawStar(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 5.4 : 2.3;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

/* ------------------------------ página 19 ------------------------------- */

async function loadRepublicaImages() {
  await preloadImages([...PAGE_REPUBLICA.photos.map((p) => p.file)]);
}

function drawPageRepublica(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Proclamação da República', 21);

  // motivos da bandeira e do origami nas margens superiores
  drawFlagMosaic(ctx, pad + 28, 106, 1.35, -0.04);
  drawPaperBoat(ctx, W - pad - 30, 108, 1.25, hexToRgba(BR.blue, 0.55), 0.05);
  drawDiamond(ctx, pad + 78, 100, 0.85, hexToRgba(BR.yellow, 0.75), 0.15);
  drawStar(ctx, W - pad - 76, 96, 0.85, hexToRgba(BR.yellow, 0.7));
  drawSparkle(ctx, pad + 44, 76, 0.34, hexToRgba(BR.yellow, 0.7));
  drawSparkle(ctx, W - pad - 48, 74, 0.3, hexToRgba(BR.blue, 0.35));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_REPUBLICA.kicker,
    title: PAGE_REPUBLICA.title,
    subtitle: PAGE_REPUBLICA.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_REPUBLICA.lead, W / 2, leadY);
  ctx.restore();

  // texto de contextualização — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE_REPUBLICA.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento: pequeno losango entre traços
  const ornY = textBottom + 15;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.3);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 38, ornY); ctx.lineTo(W / 2 - 14, ornY);
  ctx.moveTo(W / 2 + 14, ornY); ctx.lineTo(W / 2 + 38, ornY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(W / 2, ornY - 3.6);
  ctx.lineTo(W / 2 + 3.6, ornY);
  ctx.lineTo(W / 2, ornY + 3.6);
  ctx.lineTo(W / 2 - 3.6, ornY);
  ctx.closePath();
  ctx.fillStyle = hexToRgba(BR.yellow, 0.8);
  ctx.fill();
  ctx.restore();

  /* -------- as duas produções da turma, empilhadas e amplas -------- */
  const photoTop = ornY + 16;
  const frame = 5;
  const gap = 18;
  const bottomLimit = 788;
  const maxW = W - pad * 2;

  const availH = bottomLimit - photoTop;
  const eachH = (availH - gap) / 2;

  PAGE_REPUBLICA.photos.forEach((photo, i) => {
    const info = imageSize(photo.file);
    // largura derivada da proporção, limitada pela margem
    let w = (info.width / info.height) * eachH;
    let h = eachH;
    if (w > maxW) {
      w = maxW;
      h = (info.height / info.width) * w;
    }
    drawPhotoBlock(ctx, photo, photoTop + i * (h + gap), {
      height: h,
      maxWidth: w,
      bottomLimit,
      centerX: W / 2,
      frame,
    });
  });

  // motivos discretos nas margens
  drawDiamond(ctx, pad - 24, photoTop + 120, 0.8, hexToRgba(BR.greenSoft, 0.35), 0.1);
  drawStar(ctx, W - pad + 20, photoTop + 260, 0.8, hexToRgba(BR.yellow, 0.45));
  drawPaperBoat(ctx, pad - 24, photoTop + 400, 0.8, hexToRgba(BR.blue, 0.3), -0.1);

  drawPageFooter(ctx, W, H, pad, PAGE_REPUBLICA.footer, PAGE_REPUBLICA.footerRight);
}

module.exports = {
  drawPageRepublica,
  loadRepublicaImages,
  PAGE_REPUBLICA,
  TEXTO_REPUBLICA,
};
