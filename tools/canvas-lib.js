'use strict';
/**
 * Canvas 2D (SKIA) usado para medir textos e carregar as fotografias.
 * Instale com: npm install
 */
let lib;
try {
  lib = require('@napi-rs/canvas');
} catch (err) {
  throw new Error(
    'Para regerar o PDF é preciso instalar as dependências:\n  npm install\n\n' +
      '(o PDF em assets/portfolio-capa.pdf pode ser aberto sem isso)'
  );
}

const { loadImage: loadImageBase } = lib;

/**
 * Carrega a imagem para medir e desenhar no canvas e guarda a origem (caminho)
 * para o PDF embutir o arquivo original, sem recompressão.
 */
async function loadImage(file) {
  const image = await loadImageBase(file);
  Object.defineProperty(image, '__source', { value: file, enumerable: false });
  return image;
}

module.exports = Object.assign({}, lib, { loadImage });
