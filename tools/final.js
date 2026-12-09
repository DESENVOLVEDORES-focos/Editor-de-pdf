'use strict';
/**
 * Página 20 (última) do portfólio — "CONSIDERAÇÕES FINAIS".
 *
 * Encerramento afetivo do portfólio: uma caminhada de descobertas e memórias.
 * Como a página não recebe fotografias, a composição é tipográfica — centrada,
 * arejada e mais delicada que as páginas de atividade, com um arco de ramos
 * acima e uma coroa de folhas abaixo, envolvendo a assinatura da professora.
 */
const {
  C,
  hexToRgba,
  drawTracked,
  measureTracked,
  drawSparkle,
  drawLeaf,
  drawHeart,
  drawPageBackground,
  drawPageHeader,
  drawPageFooter,
  wrapText,
} = require('./ui');

/* -------------------------------- textos -------------------------------- */

const TITULO = 'Considerações finais';
const SUBTITULO = 'Turma 2 do Integral — Uma caminhada de descobertas e memórias.';

const PARAGRAFOS = [
  'Cada atividade, cada brincadeira e cada experiência vivida ao longo deste ano deixou ' +
    'marcas especiais em nossa trajetória.',
  'Entre desafios, descobertas, criatividade e momentos de alegria, construímos juntos ' +
    'lembranças que vão muito além das páginas deste portfólio.',
  'Cada criança, com seu jeito único de aprender, criar e participar, fez parte dessa história.',
  'Encerramos este ciclo com carinho, gratidão e a certeza de que cada vivência contribuiu ' +
    'para tornar nossa caminhada ainda mais significativa.',
  'Que nossas memórias continuem florescendo e que novas descobertas nos esperem pelo caminho.',
];

const ASSINATURA = 'Com carinho, professora Maria José.';

/* ------------------------- elementos decorativos ------------------------- */

/** ramo florido: uma haste curva com folhas alternadas e uma flor na ponta */
function drawBranch(ctx, x, y, s, angle, stem, leafColor, petal, heart) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(angle);

  // haste
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(10, -4, 22, -6, 34, -12);
  ctx.strokeStyle = stem;
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.stroke();

  // folhas ao longo da haste
  for (let i = 0; i < 4; i++) {
    const t = 0.22 + i * 0.2;
    const px = t * 34;
    const py = -t * 12 + Math.sin(t * 3) * 1.2;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(i % 2 === 0 ? -0.85 : 0.85);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(2.6, -1.8, 4.4, -0.6, 4.8, 0.6);
    ctx.bezierCurveTo(3.4, 2.4, 1.2, 2.0, 0, 0);
    ctx.closePath();
    ctx.fillStyle = leafColor;
    ctx.fill();
    ctx.restore();
  }

  // flor na ponta
  ctx.save();
  ctx.translate(34, -12);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / 5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-1.9, -1.6, -1.1, -3.9, 0, -4.3);
    ctx.bezierCurveTo(1.1, -3.9, 1.9, -1.6, 0, 0);
    ctx.closePath();
    ctx.fillStyle = petal;
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
  ctx.fillStyle = heart;
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/* ------------------------------ página 20 ------------------------------- */

function drawPageFinal(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Considerações finais', 20);

  const cx = W / 2;

  // arco de ramos acima do título, abrindo a página como um abraço
  drawBranch(ctx, cx - 68, 194, 1.25, 0.06, hexToRgba(C.forest, 0.42), hexToRgba(C.sage, 1),
    hexToRgba(C.terraSoft, 0.9), hexToRgba(C.sun, 0.95));
  drawBranch(ctx, cx + 68, 194, 1.25, Math.PI - 0.06, hexToRgba(C.forest, 0.42), hexToRgba(C.sage, 1),
    hexToRgba(C.terraSoft, 0.9), hexToRgba(C.sun, 0.95));
  drawSparkle(ctx, cx - 148, 160, 0.44, hexToRgba(C.sun, 0.75));
  drawSparkle(ctx, cx + 148, 160, 0.38, hexToRgba(C.terra, 0.5));

  // kicker
  ctx.save();
  ctx.font = '6.6px J6';
  const kicker = 'ENCERRAMENTO · ANO LETIVO 2026';
  const sp = 2;
  ctx.fillStyle = C.terra;
  drawTracked(ctx, kicker, cx, 246, sp, 'center');
  const kw = measureTracked(ctx, kicker, sp);
  ctx.strokeStyle = hexToRgba(C.terra, 0.3);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(cx - kw / 2 - 26, 244);
  ctx.lineTo(cx - kw / 2 - 9, 244);
  ctx.moveTo(cx + kw / 2 + 9, 244);
  ctx.lineTo(cx + kw / 2 + 26, 244);
  ctx.stroke();
  ctx.restore();

  // título
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '28px F9';
  ctx.fillStyle = C.forest;
  ctx.fillText(TITULO, cx, 290);
  ctx.restore();

  // traço terracota sob o título
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.55);
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 70, 306);
  ctx.quadraticCurveTo(cx, 312, cx + 70, 304);
  ctx.stroke();
  ctx.restore();

  // subtítulo — o nome da turma em destaque
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '12.6px F6I';
  ctx.fillStyle = C.forestSoft;
  ctx.fillText(SUBTITULO, cx, 336);
  ctx.restore();

  // divisor delicado
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.forest, 0.16);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(cx - 44, 364);
  ctx.lineTo(cx + 44, 364);
  ctx.stroke();
  drawHeart(ctx, cx, 362.6, 0.64, hexToRgba(C.terra, 0.5));
  ctx.restore();

  /* ----------------------- os parágrafos, centrados ----------------------- */
  const textW = 408;
  let y = 408;

  ctx.save();
  ctx.textAlign = 'center';
  PARAGRAFOS.forEach((par, i) => {
    ctx.font = i === 0 ? '11.2px F6' : '10.6px F6';
    ctx.fillStyle = i === 0 ? C.forest : C.forestSoft;
    const lines = wrapText(ctx, par, textW);
    const lh = i === 0 ? 20.2 : 19.4;
    lines.forEach((line, k) => {
      ctx.fillText(line, cx, y + k * lh);
    });
    y += lines.length * lh + (i === 0 ? 20 : 17);
  });
  ctx.restore();

  /* ------------------------- assinatura, com carinho ------------------------ */
  const sigY = y + 34;

  // pequeno coração acima da assinatura
  drawHeart(ctx, cx, sigY - 30, 0.9, hexToRgba(C.terra, 0.55));

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '14px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(ASSINATURA, cx, sigY);
  ctx.restore();

  // coroa de folhas fechando a assinatura
  drawBranch(ctx, cx - 96, sigY + 20, 0.78, -0.12, hexToRgba(C.forest, 0.3), hexToRgba(C.sage, 0.9),
    hexToRgba(C.terraSoft, 0.7), hexToRgba(C.sun, 0.7));
  drawBranch(ctx, cx + 96, sigY + 20, 0.78, Math.PI + 0.12, hexToRgba(C.forest, 0.3), hexToRgba(C.sage, 0.9),
    hexToRgba(C.terraSoft, 0.7), hexToRgba(C.sun, 0.7));

  drawSparkle(ctx, cx - 186, sigY + 6, 0.36, hexToRgba(C.sun, 0.6));
  drawSparkle(ctx, cx + 186, sigY + 6, 0.32, hexToRgba(C.terra, 0.4));

  // folhagens discretas nas margens, lembrando crescimento
  drawLeaf(ctx, pad - 16, 300, 0.95, 0.5, hexToRgba(C.forest, 0.16));
  drawLeaf(ctx, W - pad + 14, 360, 0.9, -0.5, hexToRgba(C.sage, 0.9));
  drawLeaf(ctx, pad - 14, 620, 0.85, 0.55, hexToRgba(C.sage, 0.8));
  drawLeaf(ctx, W - pad + 12, 680, 0.9, -0.55, hexToRgba(C.forest, 0.14));

  drawPageFooter(ctx, W, H, pad, 'Turma 2 do Integral · ano letivo 2026', 'com gratidão');
}

module.exports = { drawPageFinal, TITULO, SUBTITULO, PARAGRAFOS, ASSINATURA };
