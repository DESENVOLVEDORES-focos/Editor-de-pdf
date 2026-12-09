'use strict';
/**
 * Páginas 2 e 3 do portfólio — abertura institucional.
 *
 *   2. IDENTIFICAÇÃO — ficha do projeto: escola, professora, turma, anos e ano
 *      letivo, organizada como uma ficha escolar, sem texto de apresentação.
 *   3. APRESENTAÇÃO — o texto de abertura do portfólio, com destaque para a
 *      frase final "Sejam bem-vindos à nossa história!".
 *
 * As duas páginas são independentes: uma é ficha, a outra é texto.
 */
const {
  C,
  hexToRgba,
  drawTracked,
  measureTracked,
  drawSparkle,
  drawLeaf,
  drawHeart,
  drawBook,
  drawPageBackground,
  drawPageHeader,
  drawPageFooter,
  wrapText,
} = require('./ui');

/* -------------------------------- conteúdo ------------------------------- */

const IDENTIFICACAO = {
  kicker: 'Ficha do projeto',
  title: 'Identificação',
  subtitle: 'Portfólio escolar · Período Integral',
  fields: [
    { label: 'Projeto', value: 'Período Integral' },
    { label: 'Professora', value: 'Maria José' },
    { label: 'Turma', value: 'Turma 2 do Integral' },
    { label: 'Ano escolar', value: '2º e 3º ano' },
    { label: 'Instituição', value: 'Escola Marisa Aparecida Pendeza' },
    { label: 'Projeto', value: 'Ordin.' },
    { label: 'Ano', value: '2026' },
  ],
  footer: 'Turma 2 do Integral · ano letivo 2026',
  footerRight: 'período integral',
};

const APRESENTACAO = {
  kicker: 'Abertura',
  title: 'Apresentação',
  paragraphs: [
    'Este portfólio reúne registros de atividades, projetos e experiências vivenciadas pela ' +
      'Turma 2 do Integral ao longo do ano.',
    'Por meio de propostas lúdicas, artísticas, culturais e educativas, as crianças tiveram a ' +
      'oportunidade de explorar conhecimentos, desenvolver a criatividade, compartilhar ideias ' +
      'e participar de momentos de interação e aprendizagem.',
    'Cada registro representa um pouco da nossa caminhada, marcada por descobertas, desafios, ' +
      'brincadeiras e muitas experiências significativas.',
    'Mais do que reunir atividades, este portfólio tem como objetivo valorizar a participação ' +
      'das crianças, suas produções e as aprendizagens construídas durante esse percurso.',
  ],
  destaque: 'Sejam bem-vindos à nossa história!',
  footer: 'Turma 2 do Integral · ano letivo 2026',
  footerRight: 'apresentação',
};

/* ------------------------------ utilidades ------------------------------ */

/** título editorial centralizado, no mesmo desenho das páginas de atividade */
function drawOpeningTitle(ctx, W, pad, { kicker, title, subtitle }) {
  const cx = W / 2;

  ctx.save();
  ctx.font = '6.6px J6';
  const k = kicker.toUpperCase();
  const sp = 2;
  ctx.fillStyle = C.terra;
  drawTracked(ctx, k, cx, 128, sp, 'center');
  const kw = measureTracked(ctx, k, sp);
  ctx.strokeStyle = hexToRgba(C.terra, 0.3);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(cx - kw / 2 - 26, 126);
  ctx.lineTo(cx - kw / 2 - 9, 126);
  ctx.moveTo(cx + kw / 2 + 9, 126);
  ctx.lineTo(cx + kw / 2 + 26, 126);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '30px F9';
  ctx.fillStyle = C.forest;
  ctx.fillText(title, cx, 166);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.55);
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 58, 180);
  ctx.quadraticCurveTo(cx, 185, cx + 58, 179);
  ctx.stroke();
  ctx.restore();

  if (subtitle) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '11.4px F6I';
    ctx.fillStyle = C.forestSoft;
    ctx.fillText(subtitle, cx, 204);
    ctx.restore();
    return 208;
  }
  return 190;
}

/* ------------------------------ página 2 -------------------------------- */

function drawPageIdentificacao(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Identificação', 2);

  const cx = W / 2;

  // livrinho e folhagens discretas abrindo a ficha
  drawBook(ctx, pad + 26, 104, 0.72, hexToRgba(C.forest, 0.35));
  drawLeaf(ctx, W - pad - 18, 106, 0.9, -0.45, hexToRgba(C.sage, 1));
  drawSparkle(ctx, pad + 62, 78, 0.36, hexToRgba(C.sun, 0.7));
  drawSparkle(ctx, W - pad - 54, 76, 0.32, hexToRgba(C.terra, 0.5));

  const top = drawOpeningTitle(ctx, W, pad, IDENTIFICACAO);

  /* ------------- ficha: cartão branco com os campos empilhados ------------- */
  const cardW = 372;
  const cardX = cx - cardW / 2;
  const rowH = 52;
  const cardTop = top + 56;
  const cardH = rowH * IDENTIFICACAO.fields.length + 38;

  ctx.save();
  // sombra suave
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(cardX + 0.8, cardTop + 3.6, cardW, cardH, 16);
  else ctx.rect(cardX + 0.8, cardTop + 3.6, cardW, cardH);
  ctx.fillStyle = hexToRgba(C.forest, 0.05);
  ctx.fill();

  // cartão
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(cardX, cardTop, cardW, cardH, 16);
  else ctx.rect(cardX, cardTop, cardW, cardH);
  ctx.fillStyle = C.white;
  ctx.fill();
  ctx.strokeStyle = hexToRgba(C.forest, 0.13);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();

  // fita de cor no topo do cartão
  ctx.save();
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(cardX + 26, cardTop - 1.6, cardW - 52, 3.2, 1.6);
  else ctx.rect(cardX + 26, cardTop - 1.6, cardW - 52, 3.2);
  ctx.fillStyle = hexToRgba(C.terra, 0.55);
  ctx.fill();
  ctx.restore();

  IDENTIFICACAO.fields.forEach((field, i) => {
    const y = cardTop + 38 + i * rowH;

    // rótulo
    ctx.save();
    ctx.fillStyle = C.terra;
    ctx.font = '5.9px J7';
    drawTracked(ctx, field.label.toUpperCase(), cardX + 30, y, 1.6);
    ctx.restore();

    // valor
    ctx.save();
    ctx.fillStyle = C.forest;
    const size = field.value.length > 28 ? 13.4 : 16.4;
    ctx.font = `${size}px ${i === 0 ? 'F6I' : 'F9'}`;
    ctx.fillText(field.value, cardX + 30, y + 19);
    ctx.restore();

    // fio separador entre os campos
    if (i < IDENTIFICACAO.fields.length - 1) {
      ctx.save();
      ctx.strokeStyle = hexToRgba(C.forest, 0.1);
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(cardX + 30, y + 33);
      ctx.lineTo(cardX + cardW - 30, y + 33);
      ctx.stroke();
      ctx.restore();
    }
  });

  // marca discreta no pé do cartão
  const sealY = cardTop + cardH + 56;
  drawHeart(ctx, cx, sealY - 14, 0.66, hexToRgba(C.terra, 0.5));
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '9.6px F6I';
  ctx.fillStyle = hexToRgba(C.forestSoft, 0.95);
  ctx.fillText('Escola Marisa Aparecida Pendeza · 2026', cx, sealY + 2);
  ctx.restore();

  // folhagens nas margens, acompanhando o cartão
  drawLeaf(ctx, pad - 16, cardTop + 60, 0.85, 0.5, hexToRgba(C.forest, 0.16));
  drawLeaf(ctx, W - pad + 14, cardTop + 220, 0.85, -0.5, hexToRgba(C.sage, 0.95));

  drawPageFooter(ctx, W, H, pad, IDENTIFICACAO.footer, IDENTIFICACAO.footerRight);
}

/* ------------------------------ página 3 -------------------------------- */

function drawPageApresentacao(ctx, W, H) {
  const pad = 44;
  drawPageBackground(ctx, W, H);
  drawPageHeader(ctx, W, pad, 'Portfólio Escolar · Apresentação', 3);

  const cx = W / 2;

  // motivos de infância e aprendizagem
  drawBook(ctx, pad + 26, 104, 0.72, hexToRgba(C.forest, 0.35));
  drawLeaf(ctx, W - pad - 18, 106, 0.9, -0.45, hexToRgba(C.sage, 1));
  drawSparkle(ctx, pad + 62, 78, 0.36, hexToRgba(C.sun, 0.7));
  drawSparkle(ctx, W - pad - 54, 76, 0.32, hexToRgba(C.terra, 0.5));

  const top = drawOpeningTitle(ctx, W, pad, { kicker: APRESENTACAO.kicker, title: APRESENTACAO.title });

  // texto da apresentação — centralizado, com respiro entre os parágrafos
  const textW = 412;
  let y = top + 64;

  ctx.save();
  ctx.textAlign = 'center';
  APRESENTACAO.paragraphs.forEach((par, i) => {
    ctx.font = i === 0 ? '11.2px F6' : '10.6px F6';
    ctx.fillStyle = i === 0 ? C.forest : C.forestSoft;
    const lines = wrapText(ctx, par, textW);
    const lh = i === 0 ? 20.6 : 19.6;
    lines.forEach((line, k) => ctx.fillText(line, cx, y + k * lh));
    y += lines.length * lh + (i === 0 ? 22 : 20);
  });
  ctx.restore();

  /* ------------------ destaque: sejam bem-vindos ------------------ */
  const boxY = y + 40;

  // fio duplo abrindo o destaque
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.34);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(cx - 54, boxY - 10);
  ctx.lineTo(cx + 54, boxY - 10);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '20px F6I';
  ctx.fillStyle = C.forest;
  ctx.fillText(APRESENTACAO.destaque, cx, boxY + 22);
  ctx.restore();

  // sublinhado terracota sob o destaque
  ctx.save();
  ctx.strokeStyle = hexToRgba(C.terra, 0.5);
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 92, boxY + 34);
  ctx.quadraticCurveTo(cx, boxY + 39, cx + 92, boxY + 33);
  ctx.stroke();
  ctx.restore();

  drawSparkle(ctx, cx - 132, boxY + 12, 0.4, hexToRgba(C.sun, 0.75));
  drawSparkle(ctx, cx + 132, boxY + 12, 0.36, hexToRgba(C.terra, 0.5));
  drawHeart(ctx, cx, boxY + 56, 0.72, hexToRgba(C.terra, 0.45));

  // folhagens nas margens
  drawLeaf(ctx, pad - 16, 320, 0.9, 0.5, hexToRgba(C.forest, 0.16));
  drawLeaf(ctx, W - pad + 14, 400, 0.88, -0.5, hexToRgba(C.sage, 0.95));
  drawLeaf(ctx, pad - 14, 620, 0.82, 0.55, hexToRgba(C.sage, 0.8));

  drawPageFooter(ctx, W, H, pad, APRESENTACAO.footer, APRESENTACAO.footerRight);
}

module.exports = {
  drawPageIdentificacao,
  drawPageApresentacao,
  IDENTIFICACAO,
  APRESENTACAO,
};
