'use strict';
/**
 * Identidade visual de cada página.
 *
 * Cada página recebe:
 *   • um fundo próprio (degradê + manchas), escolhido pelo tema da atividade;
 *   • um véu de leitura sobre a faixa do título e do texto;
 *   • recortes reais (letras, estrelas, flores, frutas, carinhas, bolas,
 *     X e O, elementos afro) distribuídos nas margens.
 *
 * O número é a posição final no PDF (22 páginas).
 */
const { drawThemeBackground, drawReadingVeil, drawThemeDecor } = require('./decor');

/* ------------------------------- paletas -------------------------------- */

const P = {
  capa: { from: '#FDF6EC', to: '#F8E7D2', bloomA: '#EFB64B', bloomB: '#E7B69B', bloomC: '#BBD2C2' },
  papel: { from: '#FBF6EE', to: '#F3EADB', bloomA: '#CBDCC9', bloomB: '#E7B69B', bloomC: '#EFD9A8' },
  amizade: { from: '#F3F7EC', to: '#E3EEDD', bloomA: '#CBDCC9', bloomB: '#EFB64B', bloomC: '#E7B69B' },
  corpo: { from: '#EEF6F1', to: '#DDEBE4', bloomA: '#A6C7D0', bloomB: '#CBDCC9', bloomC: '#EFD9A8' },
  emocao: { from: '#FBF0EE', to: '#F5E1E6', bloomA: '#E7B69B', bloomB: '#F6D7C4', bloomC: '#D9C7E8' },
  velha: { from: '#F0F6F6', to: '#DCEBEC', bloomA: '#7FC6C6', bloomB: '#A6C7D0', bloomC: '#EFD9A8' },
  alfabeto: { from: '#FBF4EC', to: '#F6E6D3', bloomA: '#EFB64B', bloomB: '#E7B69B', bloomC: '#A6C7D0' },
  folclore: { from: '#FCF3E6', to: '#F6E2C6', bloomA: '#EFB64B', bloomB: '#CB7148', bloomC: '#CBDCC9' },
  piao: { from: '#FCF2E9', to: '#F5DFCF', bloomA: '#CB7148', bloomB: '#EFB64B', bloomC: '#CBDCC9' },
  setembro: { from: '#EEF6EC', to: '#DCEBD8', bloomA: '#8FBF74', bloomB: '#EFB64B', bloomC: '#A6C7D0' },
  primavera: { from: '#FBF1F4', to: '#F1E6F1', bloomA: '#F2A7C3', bloomB: '#CBDCC9', bloomC: '#EFB64B' },
  cidadania: { from: '#EFF4F7', to: '#DEE9EF', bloomA: '#A6C7D0', bloomB: '#EFB64B', bloomC: '#CBDCC9' },
  criancas: { from: '#FBF2E8', to: '#F6E4D0', bloomA: '#EFB64B', bloomB: '#F2A7C3', bloomC: '#A6C7D0' },
  afro: { from: '#FCF2E4', to: '#F4E0C4', bloomA: '#CB7148', bloomB: '#EFB64B', bloomC: '#8FBF74' },
  republica: { from: '#F2F6EA', to: '#E2EDD9', bloomA: '#F2C230', bloomB: '#25408A', bloomC: '#1E7A45' },
  final: { from: '#FBF3EC', to: '#F3E7DA', bloomA: '#E7B69B', bloomB: '#CBDCC9', bloomC: '#EFB64B' },
};

/* --------------------- recortes por página (margens) --------------------- */

/**
 * Posições pensadas para as margens laterais (x entre 20 e 30 pt à esquerda,
 * W-30 à direita), longe do texto e das fotos.
 */
function sideSlots(W, entries) {
  return entries.map(([side, y, group, size, rot, alpha]) => ({
    group,
    x: side === 'l' ? 24 : W - 24,
    y,
    size,
    rot: rot || 0,
    alpha: alpha != null ? alpha : 0.9,
    jitter: 7,
    rotJitter: 0.22,
  }));
}

/** cada linha: [grupos, montaSlots(W)] */
const THEMES = {
  1: { palette: P.capa, veil: false, slots: () => [] },
  2: { palette: P.papel, slots: (W) => sideSlots(W, [
        ['l', 300, 'letra', 20], ['r', 340, 'letra', 18],
        ['l', 620, 'letra', 22], ['r', 660, 'letra', 17],
      ]) },
  3: { palette: P.papel, slots: (W) => sideSlots(W, [
        ['l', 330, 'flor', 22], ['r', 380, 'letra', 19],
        ['l', 600, 'letra', 20], ['r', 640, 'flor', 20],
      ]) },
  // 4-5 Árvore da Amizade
  4: { palette: P.amizade, slots: (W) => sideSlots(W, [
        ['l', 320, 'flor', 21], ['r', 360, 'flor', 18],
        ['l', 660, 'flor', 19], ['r', 700, 'flor', 17],
      ]) },
  5: { palette: P.amizade, slots: (W) => sideSlots(W, [
        ['l', 300, 'flor', 19], ['r', 420, 'flor', 21], ['l', 680, 'flor', 18],
      ]) },
  // 6-7 Cuidando de Mim (corpo/alimentação e emoções)
  6: { palette: P.corpo, slots: (W) => sideSlots(W, [
        ['l', 300, 'fruta', 26], ['r', 330, 'fruta', 24],
        ['l', 640, 'fruta', 27], ['r', 690, 'fruta', 22],
      ]) },
  7: { palette: P.emocao, slots: (W) => sideSlots(W, [
        ['l', 300, 'carinha', 24], ['r', 330, 'carinha', 22],
        ['l', 640, 'carinha', 23], ['r', 670, 'carinha', 21],
      ]) },
  // 8-9 Semana do Brincar (jogo da velha / bingo do alfabeto)
  8: { palette: P.velha, slots: (W) => sideSlots(W, [
        ['l', 310, 'velha', 24], ['r', 350, 'velha', 21],
        ['l', 650, 'velha', 26], ['r', 690, 'velha', 20],
      ]) },
  9: { palette: P.alfabeto, slots: (W) => sideSlots(W, [
        ['l', 300, 'letra', 27], ['r', 320, 'letra', 24],
        ['l', 620, 'letra', 29], ['r', 660, 'letra', 25],
        ['l', 770, 'letra', 22],
      ]) },
  // 10-11 Folclore
  10: { palette: P.folclore, slots: (W) => sideSlots(W, [
        ['l', 310, 'estrela', 20], ['r', 350, 'estrela', 18],
        ['l', 660, 'estrela', 19], ['r', 700, 'estrela', 21],
      ]) },
  11: { palette: P.folclore, slots: (W) => sideSlots(W, [
        ['l', 330, 'estrela', 21], ['r', 380, 'estrela', 19], ['l', 680, 'estrela', 22],
      ]) },
  // 12 Pião Folclórico
  12: { palette: P.piao, slots: (W) => sideSlots(W, [
        ['l', 320, 'estrela', 20], ['r', 360, 'flor', 19],
        ['l', 660, 'flor', 18], ['r', 690, 'estrela', 21],
      ]) },
  // 13 7 de Setembro
  13: { palette: P.setembro, slots: (W) => sideSlots(W, [
        ['l', 310, 'flor', 22], ['r', 350, 'flor', 20],
        ['l', 650, 'flor', 21], ['r', 690, 'flor', 19],
      ]) },
  // 14 Primavera e Sustentabilidade
  14: { palette: P.primavera, slots: (W) => sideSlots(W, [
        ['l', 300, 'flor', 28], ['r', 330, 'flor', 25],
        ['l', 620, 'flor', 29], ['r', 660, 'flor', 26],
        ['l', 770, 'flor', 23],
      ]) },
  // 15-16 Cidadania
  15: { palette: P.cidadania, slots: (W) => sideSlots(W, [
        ['l', 320, 'velha', 20], ['r', 380, 'letra', 19], ['l', 690, 'letra', 21],
      ]) },
  16: { palette: P.cidadania, slots: (W) => sideSlots(W, [
        ['l', 310, 'velha', 21], ['r', 350, 'velha', 19], ['l', 680, 'letra', 20],
      ]) },
  // 17-18 Dia das Crianças
  17: { palette: P.criancas, slots: (W) => sideSlots(W, [
        ['l', 300, 'futebol', 24], ['r', 340, 'futebol', 22],
        ['l', 650, 'futebol', 25], ['r', 690, 'futebol', 21],
      ]) },
  18: { palette: P.criancas, slots: (W) => sideSlots(W, [
        ['l', 320, 'futebol', 22], ['r', 380, 'futebol', 24], ['l', 690, 'futebol', 20],
      ]) },
  // 19-20 Cultura Afro-Brasileira
  19: { palette: P.afro, slots: (W) => sideSlots(W, [
        ['l', 300, 'afro', 34], ['r', 350, 'afro', 30],
        ['l', 620, 'afro', 36], ['r', 660, 'afro', 28],
      ]) },
  20: { palette: P.afro, slots: (W) => sideSlots(W, [
        ['l', 330, 'afro', 32], ['r', 400, 'afro', 34], ['l', 690, 'afro', 30],
      ]) },
  // 21 Proclamação da República
  21: { palette: P.republica, slots: (W) => sideSlots(W, [
        ['l', 300, 'estrela', 26], ['r', 340, 'estrela', 23],
        ['l', 640, 'estrela', 28], ['r', 690, 'estrela', 22],
        ['l', 770, 'estrela', 20],
      ]) },
  // 22 Considerações finais
  22: { palette: P.final, slots: (W) => sideSlots(W, [
        ['l', 320, 'flor', 20], ['r', 360, 'flor', 18],
        ['l', 640, 'flor', 19], ['r', 680, 'flor', 17],
      ]) },
};

/* ------------------------------ aplicação -------------------------------- */

/** tema de uma página (ou null quando a página não tem tema próprio) */
function themeFor(page) {
  return THEMES[page] || null;
}

module.exports = {
  THEMES,
  P,
  themeFor,
  drawThemeBackground,
  drawReadingVeil,
  drawThemeDecor,
};
