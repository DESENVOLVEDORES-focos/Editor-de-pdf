'use strict';
/**
 * Páginas 15 e 16 do portfólio — "DIA DAS CRIANÇAS".
 *
 * Semana dedicada aos jogos, brincadeiras e ao interclasse da turma: diversão,
 * integração, espírito de equipe, respeito às regras e socialização.
 *
 *   • 15. abertura — contextualização, título e as fotos dos jogos na quadra
 *   • 16. continuação — só fotografias, sem repetir a explicação
 *
 * Decoração: bola, bambolê, pipa, peão, estrelas e raios de movimento.
 * Todas as fotos entram inteiras, na proporção original, sem legenda.
 */
const {
  C,
  hexToRgba,
  drawSparkle,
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

const TEXTO_CRIANCAS =
  'Em comemoração ao Dia das Crianças, vivenciamos uma semana especial dedicada aos jogos, ' +
  'brincadeiras e atividades recreativas, por meio de interclasse que proporcionou momentos ' +
  'de diversão, integração e aprendizagem. As experiências estimularam o espírito de equipe, ' +
  'a cooperação, o respeito às regras, a socialização e a valorização das diferenças, ' +
  'fortalecendo vínculos e promovendo uma convivência saudável. A semana foi marcada por ' +
  'alegria, movimento e participação, valorizando o brincar como uma importante forma de ' +
  'interação, expressão e aprendizagem.';

const PAGE_CRIANCAS = {
  kicker: 'Projeto · Dia das Crianças e interclasse',
  title: 'Dia das Crianças',
  subtitle: 'jogos, brincadeiras e interclasse',
  lead: 'Uma semana de quadra cheia, times misturados e muita alegria para comemorar o brincar.',
  text: TEXTO_CRIANCAS,
  main: { file: '45-dia-criancas-grupo.png' }, // panorâmico: as cinco meninas pintadas para o interclasse
  photos: [{ file: '47-dia-criancas-maos-para-cima.png' }],
  footer: 'Turma 2 do Integral · Dia das Crianças',
  footerRight: 'jogos e brincadeiras',
};

const PAGE_CRIANCAS_2 = {
  // continuação: apenas as fotografias, sem repetir a explicação do tema
  title: 'Nossa atividade na prática!',
  tall: [{ file: '46-dia-criancas-corrida.png' }, { file: '49-dia-criancas-quadra.png' }],
  wide: [{ file: '48-dia-criancas-equipes.png' }],
  footer: 'Turma 2 do Integral · Dia das Crianças',
  footerRight: 'espírito de equipe',
};

/* ------------------------- elementos decorativos ------------------------- */

/** bola: círculo com as gomos desenhados por arcos */
function drawBall(ctx, x, y, s, line, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // gomos
  ctx.beginPath();
  ctx.moveTo(-6.2, 0);
  ctx.lineTo(6.2, 0);
  ctx.moveTo(0, -6.2);
  ctx.bezierCurveTo(-2.4, -2.0, -2.4, 2.0, 0, 6.2);
  ctx.moveTo(0, -6.2);
  ctx.bezierCurveTo(2.4, -2.0, 2.4, 2.0, 0, 6.2);
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.restore();
}

/** bambolê: dois círculos concêntricos, um deles em arco */
function drawHoop(ctx, x, y, s, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 6.0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, 4.3, 0.4, Math.PI * 1.25);
  ctx.stroke();
  ctx.restore();
}

/** peão: cone invertido com a ponta e duas faixas */
function drawSpinningTop(ctx, x, y, s, body, accent) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // corpo
  ctx.beginPath();
  ctx.moveTo(-5.0, -4.0);
  ctx.quadraticCurveTo(0, -5.4, 5.0, -4.0);
  ctx.quadraticCurveTo(3.0, 3.0, 0, 6.6);
  ctx.quadraticCurveTo(-3.0, 3.0, -5.0, -4.0);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  // faixas
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-4.3, -1.6);
  ctx.quadraticCurveTo(0, -0.2, 4.3, -1.6);
  ctx.moveTo(-3.2, 1.8);
  ctx.quadraticCurveTo(0, 3.0, 3.2, 1.8);
  ctx.stroke();
  // cabo
  ctx.beginPath();
  ctx.moveTo(0, -4.4);
  ctx.lineTo(0, -7.2);
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = body;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/** raios de movimento — pequenos arcos que sugerem energia */
function drawMotionMarks(ctx, x, y, s, color, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  [-3.2, 0, 3.2].forEach((off, i) => {
    ctx.beginPath();
    ctx.moveTo(off, -2.6 + i * 0.4);
    ctx.lineTo(off, 2.6 - i * 0.4);
    ctx.stroke();
  });
  ctx.restore();
}

/* ------------------------------ página 15 ------------------------------- */

async function loadCriancasImages() {
  await preloadImages([
    PAGE_CRIANCAS.main.file,
    ...PAGE_CRIANCAS.photos.map((p) => p.file),
    ...PAGE_CRIANCAS_2.tall.map((p) => p.file),
    ...PAGE_CRIANCAS_2.wide.map((p) => p.file),
  ]);
}

function drawPageCriancas(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Dia das Crianças', 17);

  // motivos de brinquedo nas margens superiores
  drawBall(ctx, pad + 26, 104, 1.5, hexToRgba(C.terra, 0.7), hexToRgba(C.terraSoft, 0.35));
  drawHoop(ctx, W - pad - 28, 104, 1.5, hexToRgba(C.forest, 0.5), 0.2);
  drawSpinningTop(ctx, pad + 66, 112, 1.15, hexToRgba(C.sun, 0.55), hexToRgba(C.terra, 0.6));
  drawSparkle(ctx, W - pad - 66, 82, 0.42, hexToRgba(C.sun, 0.85));
  drawMotionMarks(ctx, W - pad - 62, 116, 1.1, hexToRgba(C.sage, 1), Math.PI / 2);
  drawSparkle(ctx, pad + 44, 76, 0.34, hexToRgba(C.terra, 0.5));

  const afterTitle = drawTitleBlock(ctx, W, pad, {
    kicker: PAGE_CRIANCAS.kicker,
    title: PAGE_CRIANCAS.title,
    subtitle: PAGE_CRIANCAS.subtitle,
  });

  // frase de abertura
  const leadY = afterTitle + 12;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '13.2px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_CRIANCAS.lead, W / 2, leadY);
  ctx.restore();

  // texto de contextualização — integral
  const textTop = leadY + 22;
  const textWidth = W - pad * 2 - 26;
  const textBottom = drawParagraph(ctx, PAGE_CRIANCAS.text, pad + 13, textTop, textWidth, {
    font: '9.6px F6',
    color: C.forestSoft,
    lineHeight: 15.2,
  });

  // ornamento: bolinha entre traços
  const ornY = textBottom + 14;
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.3);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 34, ornY); ctx.lineTo(W / 2 - 12, ornY);
  ctx.moveTo(W / 2 + 12, ornY); ctx.lineTo(W / 2 + 34, ornY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, ornY, 3.4, 0, Math.PI * 2);
  ctx.fillStyle = hexToRgba(C.terra, 0.5);
  ctx.fill();
  ctx.restore();

  /* -------- fotografias: o grupo em destaque + dois jogos na quadra -------- */
  const photoTop = ornY + 15;
  const frame = 5;
  const bottomLimit = 786;

  // 1) as cinco meninas da turma, em registro largo e centralizado
  const mainW = 332;
  const mainInfo = imageSize(PAGE_CRIANCAS.main.file);
  const mainH = Math.min((mainInfo.height / mainInfo.width) * mainW, 344);
  const mainBottom = drawPhotoBlock(ctx, PAGE_CRIANCAS.main, photoTop, {
    height: mainH,
    maxWidth: mainW,
    bottomLimit,
    centerX: W / 2,
    frame,
  });

  // 2) um registro largo dos jogos, centralizado na base da página
  const rowTop = mainBottom + 16;
  const rowW = 404;
  const rowInfo = imageSize(PAGE_CRIANCAS.photos[0].file);
  const rowH = Math.min(
    (rowInfo.height / rowInfo.width) * rowW,
    bottomLimit - rowTop - frame * 2
  );
  drawPhotoBlock(ctx, PAGE_CRIANCAS.photos[0], rowTop, {
    height: rowH,
    maxWidth: (rowInfo.width / rowInfo.height) * rowH,
    bottomLimit,
    centerX: W / 2,
    frame,
  });

  // bolinha e bambolê discretos nas margens
  drawBall(ctx, pad - 20, photoTop + 250, 0.85, hexToRgba(C.forest, 0.2), 'rgba(0,0,0,0)');
  drawHoop(ctx, W - pad + 16, photoTop + 120, 0.8, hexToRgba(C.sage, 1), -0.3);

  drawPageFooter(ctx, W, H, pad, PAGE_CRIANCAS.footer, PAGE_CRIANCAS.footerRight);
}

/* ------------------------------ página 16 ------------------------------- */

function drawPageCriancas2(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Dia das Crianças', 18);

  // margens: bola e peão em traço
  drawBall(ctx, pad - 10, 100, 0.9, hexToRgba(C.terra, 0.35), 'rgba(0,0,0,0)');
  drawSpinningTop(ctx, W - pad + 8, 102, 1.0, hexToRgba(C.sage, 1), hexToRgba(C.forest, 0.3));
  drawSparkle(ctx, W / 2 - 140, 100, 0.34, hexToRgba(C.sun, 0.65));
  drawSparkle(ctx, W / 2 + 140, 100, 0.3, hexToRgba(C.terra, 0.4));

  // título curto da continuação
  const titleY = 122;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '17px F9';
  ctx.fillStyle = C.forest;
  ctx.fillText(PAGE_CRIANCAS_2.title, W / 2, titleY);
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

  /* -------- um registro largo no topo e os dois retratos abaixo -------- */
  const top = 164;
  const frame = 5;
  const gap = 18;
  const bottomLimit = 786;
  const maxW = W - pad * 2;

  // 1) as equipes reunidas, em faixa larga
  const leadW = 392;
  const leadInfo = imageSize(PAGE_CRIANCAS_2.wide[0].file);
  const leadH = (leadInfo.height / leadInfo.width) * leadW;
  const leadBottom = drawPhotoBlock(ctx, PAGE_CRIANCAS_2.wide[0], top, {
    height: leadH,
    maxWidth: leadW,
    bottomLimit,
    centerX: W / 2,
    frame,
  });

  // 2) os dois retratos, grandes, lado a lado
  const pairTop = leadBottom + 16;
  const availH = bottomLimit - pairTop - frame * 2;
  const tallH = Math.min(320, availH);
  const widths = PAGE_CRIANCAS_2.tall.map((p) => {
    const i = imageSize(p.file);
    return (i.width / i.height) * tallH;
  });
  const need = widths.reduce((a, w) => a + w + frame * 2, 0) + gap;
  const scale = Math.min(1, maxW / need);
  const h = tallH * scale;
  const ws = widths.map((w) => w * scale);
  const total = ws.reduce((a, w) => a + w + frame * 2, 0) + gap;
  let cursor = W / 2 - total / 2;

  PAGE_CRIANCAS_2.tall.forEach((photo, i) => {
    const blockW = ws[i] + frame * 2;
    drawPhotoBlock(ctx, photo, pairTop, {
      height: h,
      maxWidth: ws[i],
      bottomLimit,
      centerX: cursor + blockW / 2,
      frame,
    });
    cursor += blockW + gap;
  });

  // motivos discretos
  drawHoop(ctx, pad - 18, top + 200, 0.85, hexToRgba(C.forest, 0.22), 0.2);
  drawMotionMarks(ctx, W - pad + 14, top + 120, 1.0, hexToRgba(C.terra, 0.3), Math.PI / 2);
  drawBall(ctx, W - pad + 14, top + 340, 0.85, hexToRgba(C.sun, 0.6), 'rgba(0,0,0,0)');

  drawPageFooter(ctx, W, H, pad, PAGE_CRIANCAS_2.footer, PAGE_CRIANCAS_2.footerRight);
}

module.exports = {
  drawPageCriancas,
  drawPageCriancas2,
  loadCriancasImages,
  PAGE_CRIANCAS,
  PAGE_CRIANCAS_2,
  TEXTO_CRIANCAS,
};
