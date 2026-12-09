'use strict';
/**
 * Identidade visual de cada página do portfólio (22 páginas).
 *
 * Cada página recebe:
 *   • paleta própria (degradê + manchas de cor) escolhida pelo assunto;
 *   • véu de leitura sobre a faixa do título/texto;
 *   • moldura fina;
 *   • um recorte grande e translúcido ao fundo (profundidade);
 *   • arranjos de canto e colunas laterais com recortes reais do tema.
 *
 * Os grupos de recortes vêm de assets/decor (letras, estrelas, flores, frutas,
 * carinhas, futebol, jogo da velha, cultura afro).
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

/* --------------------- decoração de cada página -------------------------- */

/**
 * Cada entrada define a paleta, o véu, o recorte de fundo (watermark) e os
 * grupos usados. As posições concretas são calculadas pelo build, com
 * `buildDecor`, para manter o mesmo padrão de composição em todas as páginas.
 */
const THEMES = {
  1: { palette: P.capa, frame: false, watermark: null },

  // 2-3 identificação e apresentação
  2: { palette: P.papel, groups: ['letra', 'flor'], watermark: { group: 'letra', size: 210, alpha: 0.055, x: 486, y: 700, rot: -0.2 } },
  3: { palette: P.papel, groups: ['letra', 'flor'], watermark: { group: 'flor', size: 200, alpha: 0.07, x: 108, y: 700, rot: 0.25 } },

  // 4-5 Árvore da Amizade
  4: { palette: P.amizade, groups: ['flor'], watermark: { group: 'flor', size: 180, alpha: 0.08, x: 500, y: 700, rot: 0.2 } },
  5: { palette: P.amizade, groups: ['flor'], watermark: { group: 'flor', size: 180, alpha: 0.08, x: 96, y: 700, rot: -0.3 } },

  // 6-7 Cuidando de Mim (alimentação / emoções)
  6: { palette: P.corpo, groups: ['fruta'], watermark: { group: 'fruta', size: 170, alpha: 0.09, x: 500, y: 706, rot: 0.15 } },
  7: { palette: P.emocao, groups: ['carinha'], watermark: { group: 'carinha', size: 175, alpha: 0.09, x: 96, y: 700, rot: -0.15 } },

  // 8-9 Semana do Brincar (jogo da velha / bingo do alfabeto)
  8: { palette: P.velha, groups: ['velha'], watermark: { group: 'velha', size: 170, alpha: 0.08, x: 500, y: 700, rot: 0.2 } },
  9: { palette: P.alfabeto, groups: ['letra'], watermark: { group: 'letra', size: 205, alpha: 0.07, x: 100, y: 700, rot: -0.2 } },

  // 10-11 Folclore (Boitatá)
  10: { palette: P.folclore, groups: ['estrela'], watermark: { group: 'estrela', size: 180, alpha: 0.08, x: 500, y: 700, rot: 0.3 } },
  11: { palette: P.folclore, groups: ['estrela'], watermark: { group: 'estrela', size: 180, alpha: 0.08, x: 96, y: 700, rot: -0.25 } },

  // 12 Pião Folclórico
  12: { palette: P.piao, groups: ['estrela', 'flor'], watermark: { group: 'estrela', size: 185, alpha: 0.08, x: 492, y: 694, rot: 0.2 } },

  // 13 7 de Setembro (Cobra-Ilhoa)
  13: { palette: P.setembro, groups: ['flor'], watermark: { group: 'flor', size: 185, alpha: 0.08, x: 96, y: 700, rot: 0.2 } },

  // 14 Primavera e Sustentabilidade
  14: { palette: P.primavera, groups: ['flor'], watermark: { group: 'flor', size: 205, alpha: 0.09, x: 496, y: 700, rot: -0.2 } },

  // 15-16 Cidadania no Dia a Dia
  15: { palette: P.cidadania, groups: ['velha', 'letra'], watermark: { group: 'velha', size: 175, alpha: 0.07, x: 494, y: 700, rot: 0.25 } },
  16: { palette: P.cidadania, groups: ['velha', 'letra'], watermark: { group: 'letra', size: 195, alpha: 0.07, x: 100, y: 700, rot: -0.2 } },

  // 17-18 Dia das Crianças
  17: { palette: P.criancas, groups: ['futebol'], watermark: { group: 'futebol', size: 165, alpha: 0.08, x: 498, y: 704, rot: 0.2 } },
  18: { palette: P.criancas, groups: ['futebol'], watermark: { group: 'futebol', size: 170, alpha: 0.08, x: 96, y: 700, rot: -0.25 } },

  // 19-20 Cultura Afro-Brasileira
  19: { palette: P.afro, groups: ['afro'], watermark: { group: 'afro', size: 190, alpha: 0.1, x: 496, y: 700, rot: 0.1 } },
  20: { palette: P.afro, groups: ['afro'], watermark: { group: 'afro', size: 185, alpha: 0.1, x: 100, y: 698, rot: -0.12 } },

  // 21 Proclamação da República
  21: { palette: P.republica, groups: ['estrela'], watermark: { group: 'estrela', size: 195, alpha: 0.1, x: 496, y: 700, rot: 0.3 } },

  // 22 Considerações finais
  22: { palette: P.final, groups: ['flor'], watermark: { group: 'flor', size: 175, alpha: 0.08, x: 490, y: 690, rot: 0.2 } },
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
