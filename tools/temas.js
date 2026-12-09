'use strict';
/**
 * Identidade visual de cada página do portfólio (22 páginas).
 *
 * REGRA DE OURO: cada página só recebe recortes que tenham a ver com a
 * atividade registrada nela. Quando não existe recorte adequado, a página
 * fica sem enfeites — o fundo suave e a moldura continuam dando cor.
 *
 * Os grupos vêm de assets/decor (letras, estrelas, flores, frutas, carinhas,
 * futebol, jogo da velha, cultura afro, placas de trânsito).
 */
const {
  drawThemeBackground,
  drawReadingVeil,
  drawFrame,
  drawWatermark,
} = require('./decor');

/* ------------------------------- paletas -------------------------------- */

const P = {
  capa: { from: '#FDF6EC', to: '#F8E7D2', bloomA: '#EFB64B', bloomB: '#E7B69B', bloomC: '#BBD2C2' },
  papel: { from: '#FDF7F0', to: '#F4EADA', bloomA: '#CBDCC9', bloomB: '#E7B69B', bloomC: '#EFD9A8' },
  amizade: { from: '#F4F8EE', to: '#DFEDD9', bloomA: '#A8CE9A', bloomB: '#EFB64B', bloomC: '#E7B69B' },
  corpo: { from: '#EFF7F2', to: '#DAEBE2', bloomA: '#A6C7D0', bloomB: '#A8CE9A', bloomC: '#F2D98F' },
  emocao: { from: '#FDF1EF', to: '#F6DDE3', bloomA: '#F0AE9E', bloomB: '#F6D7C4', bloomC: '#D9C7E8' },
  velha: { from: '#F1F7F7', to: '#D9EAEB', bloomA: '#7FC6C6', bloomB: '#A6C7D0', bloomC: '#F2D98F' },
  alfabeto: { from: '#FCF4EB', to: '#F6E3CC', bloomA: '#EFB64B', bloomB: '#E7B69B', bloomC: '#A6C7D0' },
  folclore: { from: '#FDF4E5', to: '#F7DFBF', bloomA: '#EFB64B', bloomB: '#CB7148', bloomC: '#CBDCC9' },
  piao: { from: '#FDF3EA', to: '#F6DCC9', bloomA: '#CB7148', bloomB: '#EFB64B', bloomC: '#CBDCC9' },
  setembro: { from: '#EFF7EC', to: '#D8EBD3', bloomA: '#8FBF74', bloomB: '#EFB64B', bloomC: '#A6C7D0' },
  primavera: { from: '#FDF2F6', to: '#F2E3F1', bloomA: '#F2A7C3', bloomB: '#A8CE9A', bloomC: '#F2D98F' },
  cidadania: { from: '#F0F5F8', to: '#DCE8EF', bloomA: '#A6C7D0', bloomB: '#EFB64B', bloomC: '#A8CE9A' },
  criancas: { from: '#FDF3E9', to: '#F7E2CB', bloomA: '#EFB64B', bloomB: '#F2A7C3', bloomC: '#A6C7D0' },
  afro: { from: '#FDF3E3', to: '#F5DDBE', bloomA: '#CB7148', bloomB: '#EFB64B', bloomC: '#8FBF74' },
  republica: { from: '#F3F7EA', to: '#DEEBD5', bloomA: '#F2C230', bloomB: '#4A67B0', bloomC: '#2E9A5C' },
  final: { from: '#FDF4ED', to: '#F4E5D6', bloomA: '#E7B69B', bloomB: '#CBDCC9', bloomC: '#EFB64B' },
};

/**
 * Decoração por página.
 *
 * `decor: null`  → página sem nenhum recorte (pedido explícito da usuária).
 * `decor: {...}` → grupos, quantos por lado, faixa de tamanho e cantos.
 * O `watermark` só existe quando o grupo tem relação com a atividade.
 */
const THEMES = {
  1: { palette: P.capa, frame: false },

  // 2 Identificação e 3 Apresentação — preservadas, sem enfeites
  2: { palette: P.papel, decor: null },
  3: { palette: P.papel, decor: null },

  // 4-5 Árvore da Amizade — sem florzinhas (não combinavam com a atividade)
  4: { palette: P.amizade, decor: null },
  5: { palette: P.amizade, decor: null },

  // 6 Cuidando de Mim — frutas (alimentação saudável)
  6: {
    palette: P.corpo,
    // frutas: moldura nas laterais, tamanhos e posições variados
    decor: { group: 'fruta', edge: true, size: [32, 42], slotsY: [0.19, 0.35, 0.52, 0.69, 0.82], count: 7, perSide: 4, maxTop: 210, minY: 135, order: [0, 6, 16, 10, 21, 24] },
    watermark: { group: 'fruta', size: 175, alpha: 0.09, x: 500, y: 706, rot: 0.15 },
  },

  // 7 Cuidar do que sentimos — carinhas das emoções
  7: {
    palette: P.emocao,
    // carinhas: alegria, amor, surpresa, tranquilidade, confusão, tristeza, raiva
    decor: { group: 'carinha', edge: true, size: [30, 38], slotsY: [0.19, 0.34, 0.49, 0.64, 0.79], count: 7, perSide: 4, maxTop: 210, minY: 135, order: [0, 14, 6, 15, 17, 8, 7] },
    watermark: { group: 'carinha', size: 180, alpha: 0.09, x: 96, y: 700, rot: -0.15 },
  },

  // 8 Jogo da Velha — X e O (composição aprovada, mantida)
  8: {
    palette: P.velha,
    // X e O alternados, somente nas margens
    decor: { group: 'velha', edge: true, size: [30, 36], slotsY: [0.24, 0.4, 0.56, 0.72, 0.84], count: 6, perSide: 3, maxTop: 260, minY: 150, order: [12, 3, 13, 4, 14, 5] },
    watermark: { group: 'velha', size: 170, alpha: 0.08, x: 500, y: 700, rot: 0.2 },
  },

  // 9 Bingo do Alfabeto — letras (com algumas a mais)
  9: {
    palette: P.alfabeto,
    // letras diferentes (A a H), formando uma moldura educativa
    decor: { group: 'letra', edge: true, size: [30, 38], slotsY: [0.16, 0.3, 0.44, 0.58, 0.72, 0.85], count: 8, perSide: 4, maxTop: 210, minY: 118, order: [44, 14, 6, 0, 20, 11, 1, 24] },
    watermark: { group: 'letra', size: 205, alpha: 0.07, x: 100, y: 700, rot: -0.2 },
  },

  // 10-11 Folclore — sem enfeites: nenhum recorte disponível corresponde ao Boitatá
  10: { palette: P.folclore, decor: null },
  11: { palette: P.folclore, decor: null },

  // 12 Pião folclórico — sem enfeites alheios ao brinquedo
  12: { palette: P.piao, decor: null },

  // 13 Cobra-Ilhoa (fauna em extinção) — sem flores
  13: { palette: P.setembro, decor: null },

  // 14 Primavera — flores em maior quantidade
  14: {
    palette: P.primavera,
    decor: { group: 'flor', count: 7, size: [30, 46], gap: 58 },
    watermark: { group: 'flor', size: 205, alpha: 0.09, x: 496, y: 700, rot: -0.2 },
  },

  // 15-16 Cidadania no dia a dia — placas de trânsito
  15: {
    palette: P.cidadania,
    decor: { group: 'transito', edge: true, band: [216, 404], size: [28, 32], count: 3, order: [2, 0, 10, 4, 12, 6] },
  },
  16: {
    palette: P.cidadania,
    decor: { group: 'transito', edge: true, band: [220, 420], size: [28, 32], count: 3, order: [12, 3, 0, 9, 6, 1] },
  },

  // 17-18 Dia das Crianças — futebol, um pouco maiores
  17: {
    palette: P.criancas,
    decor: {
      group: 'futebol', edge: true, size: [34, 44], count: 5,
      slotsY: [0.25, 0.4, 0.55, 0.7, 0.85], perSide: 3, maxTop: 260, minY: 150,
      order: [0, 5, 11, 3, 17],
    },
    watermark: { group: 'futebol', size: 175, alpha: 0.08, x: 498, y: 704, rot: 0.2 },
  },
  18: {
    palette: P.criancas,
    decor: {
      group: 'futebol', edge: true, size: [34, 44], count: 5,
      slotsY: [0.25, 0.4, 0.55, 0.7, 0.85], perSide: 3, maxTop: 260, minY: 150,
      order: [7, 2, 13, 9, 20],
    },
    watermark: { group: 'futebol', size: 175, alpha: 0.08, x: 96, y: 700, rot: -0.25 },
  },

  // 19-20 Cultura Afro-Brasileira — recortes novos (culinária, tambores, indumentária)
  19: {
    palette: P.afro,
    decor: { group: 'afro', edge: true, band: [240, 430], size: [30, 36], count: 2, order: [17, 18, 16, 15, 12, 10] },
  },
  20: {
    palette: P.afro,
    decor: { group: 'afro', edge: true, band: [230, 430], size: [30, 36], count: 2, order: [18, 15, 17, 14, 12, 10] },
  },

  // 21 Proclamação da República — estrelas verde/amarelo/azul (aprovado)
  21: {
    palette: P.republica,
    decor: { group: 'estrela', count: 5, size: [26, 36] },
    watermark: { group: 'estrela', size: 195, alpha: 0.1, x: 496, y: 700, rot: 0.3 },
  },

  // 22 Considerações finais — só flores, sem estrelas
  22: {
    palette: P.final,
    decor: { group: 'flor', count: 5, size: [26, 36] },
    watermark: { group: 'flor', size: 175, alpha: 0.08, x: 490, y: 690, rot: 0.2 },
  },
};

/** tema de uma página (ou null) */
function themeFor(page) {
  return THEMES[page] || null;
}

module.exports = {
  THEMES,
  P,
  themeFor,
  drawThemeBackground,
  drawReadingVeil,
  drawFrame,
  drawWatermark,
};
