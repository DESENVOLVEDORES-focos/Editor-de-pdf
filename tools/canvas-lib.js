'use strict';
/**
 * Carrega uma implementação de canvas 2D (SKIA) para a passada de medição.
 * Instale com: npm install
 */
let lib;
try {
  lib = require('@napi-rs/canvas');
} catch (err) {
  throw new Error(
    'Para regerar o PDF é preciso instalar as dependências de desenvolvimento:\n  npm install\n\n' +
      '(o PDF já gerado em assets/portfolio-capa.pdf não depende disso)'
  );
}
module.exports = lib;
