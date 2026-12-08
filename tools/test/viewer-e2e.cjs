/**
 * Teste de ponta a ponta do visualizador (sem navegador de verdade).
 *
 * Usa jsdom + PDF.js simulado + o servidor real, e cobre:
 *   • navegação (botões, teclado, digitar página, zoom, ajustes)
 *   • atualização automática do PDF (detecção, recarga, estado preservado)
 *   • casos de borda (páginas reduzidas, arquivo corrompido, PDF inválido)
 *
 * Uso:  npm run test:viewer
 * Requisitos: servidor no ar (npm run dev) e jsdom instalado (npm install -D jsdom)
 */
// Teste de ponta a ponta: jsdom + PDF.js real + servidor real.
let JSDOM;
let VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = require('jsdom'));
} catch (err) {
  try {
    ({ JSDOM, VirtualConsole } = require('/tmp/node_modules/jsdom'));
  } catch (err2) {
    console.error('Instale o jsdom para rodar este teste: npm install --no-save jsdom');
    process.exit(1);
  }
}
const fs = require('fs');
const path = require('path');
const ROOT = require('path').resolve(__dirname, '..', '..');
process.chdir(ROOT);
const PDF = path.join(ROOT, 'assets/portfolio-capa.pdf');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(
  /<script src="vendor\/pdfjs\/pdf.min.js"><\/script>/,
  `<script>window.pdfjsLib = { GlobalWorkerOptions: {}, getDocument: (p) => ({ promise: window.__fakeGetDocument(p) }) };</script>`
);

const vc = new VirtualConsole();
vc.on('jsdomError', (e) => console.log('[jsdom error]', e.message));
vc.on('error', (...a) => console.log('[console.error]', ...a.map((x) => (x && x.message) || x)));
vc.on('warn', (...a) => console.log('[console.warn]', ...a.map((x) => (x && x.message) || x)));

const dom = new JSDOM(html, {
  url: 'http://127.0.0.1:3000/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
  resources: undefined,
  virtualConsole: vc,
  beforeParse(window) {
    // ---- window com tamanho e layout simulados
    Object.defineProperty(window, 'innerWidth', { value: 1440, writable: true });
    Object.defineProperty(window, 'innerHeight', { value: 900, writable: true });
    window.devicePixelRatio = 2;
    window.HTMLElement.prototype.scrollTo = function (opts) {
      this.scrollTop = typeof opts === 'object' ? opts.top : opts;
    };
    window.HTMLElement.prototype.scrollIntoView = function () {};
    Object.defineProperty(window.HTMLElement.prototype, 'offsetTop', {
      get() { return this.dataset.__top ? Number(this.dataset.__top) : 0; },
    });
    Object.defineProperty(window.HTMLElement.prototype, 'offsetHeight', {
      get() { return this.dataset.__h ? Number(this.dataset.__h) : 0; },
    });
    // canvas 2D falso
    window.HTMLCanvasElement.prototype.getContext = function () {
      return new Proxy({}, { get: () => () => ({ promise: Promise.resolve() }) });
    };
    // fontes de layout para o palco
    window.getComputedStyle = (el) => ({
      paddingLeft: '14px', paddingRight: '14px', paddingTop: '16px', paddingBottom: '16px',
    });
    Object.defineProperty(window.HTMLElement.prototype, 'clientWidth', { get() { return 1400; } });
    Object.defineProperty(window.HTMLElement.prototype, 'clientHeight', { get() { return 820; } });

    // ---- documento falso com 3 páginas (simula o PDF.js)
    let docsCreated = 0;
    window.__docs = [];
    window.__fakeGetDocument = (params) => {
      docsCreated += 1;
      const pages = window.__currentPageCount || 3;
      const doc = {
        numPages: pages,
        destroyed: false,
        getPage: async (n) => ({
          getViewport: ({ scale }) => ({ width: 595.28 * scale, height: 841.89 * scale }),
          render: () => ({ promise: Promise.resolve() }),
        }),
        destroy: async () => { doc.destroyed = true; },
      };
      window.__docs.push(doc);
      window.__lastParams = params;
      return doc;
    };
    window.__getDocsCreated = () => docsCreated;
    window.fetch = (url, opts) => {
      const full = new URL(String(url), 'http://127.0.0.1:3000/').href;
      return fetch(full, opts).then((r) => r).catch((e) => {
        console.log('[fetch falhou]', String(url).slice(0, 60), e.name, e.message);
        throw e;
      });
    };
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    window.requestAnimationFrame = (fn) => setTimeout(fn, 0);
  },
});

const ORIGINAL_PDF = fs.readFileSync(PDF); // cópia em memória do PDF original

/**
 * Simula uma gravação real do arquivo: pode escrever em partes (como um editor
 * salvando), garante que o mtime mude (resolução de 1 s em alguns sistemas).
 */
async function writePdfLikeEditor(buffer, { chunks = 1 } = {}) {
  // mtime tem resolução de 1 s em alguns sistemas: garante que o "segundo" vire
  const previousMtime = fs.statSync(PDF).mtimeMs;
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 120));
    const probe = Date.now();
    if (Math.floor(probe / 1000) > Math.floor(previousMtime / 1000)) break;
  }
  if (chunks <= 1) {
    fs.writeFileSync(PDF, buffer);
  } else {
    fs.writeFileSync(PDF, Buffer.alloc(0));
    const part = Math.ceil(buffer.length / chunks);
    for (let i = 0; i < chunks; i++) {
      fs.appendFileSync(PDF, buffer.subarray(i * part, (i + 1) * part));
      await new Promise((r) => setTimeout(r, 120));
    }
  }
  lastWriteAt = Date.now();
}
let lastWriteAt = 0;
function restore() {
  try { fs.writeFileSync(PDF, ORIGINAL_PDF); } catch (e) { console.log('FALHA ao restaurar o PDF:', e.message); }
}
process.on('exit', restore);
process.on('uncaughtException', (e) => { console.log('EXCEÇÃO:', e.message); restore(); process.exit(1); });

const { window } = dom;
// mesmo realm do fetch do Node (o jsdom traz o seu próprio, que não conversa)
window.AbortController = AbortController;
const $ = (id) => window.document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // carrega o viewer.js manualmente (o jsdom não busca recursos externos)
  const viewer = fs.readFileSync(path.join(ROOT, 'viewer.js'), 'utf8');
  window.eval(viewer);

  await wait(800);
  const results = [];
  const check = (name, ok, extra = '') => {
    results.push({ name, ok, extra });
    console.log(`${ok ? 'PASS' : 'FALHA'} · ${name}${extra ? ' — ' + extra : ''}`);
  };

  // layout fake: define altura/topo das folhas conforme o tamanho renderizado
  function layoutPages() {
    const pages = [...window.document.querySelectorAll('.page')];
    pages.forEach((p, i) => {
      const h = 820;
      p.dataset.__top = String(i * (h + 20));
      p.dataset.__h = String(h);
    });
  }
  layoutPages();

  check('documento carregado (3 páginas)', $('page-total').textContent === '3', `total=${$('page-total').textContent}`);
  check('folhas criadas', window.document.querySelectorAll('.page').length === 3);
  check('loader oculto após carregar', $('loader').classList.contains('is-hidden'));

  // --- navegação por botão
  $('next-page').click();
  await wait(50);
  check('botão próxima → página 2', $('page-number').value === '2', `contador=${$('page-number').value}`);
  $('next-page').click();
  await wait(50);
  check('botão próxima → página 3', $('page-number').value === '3');
  check('próxima desabilitada na última', $('next-page').disabled === true);

  // --- digitar página
  $('page-number').value = '1';
  $('page-number').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await wait(50);
  check('digitar página 1 → página 1', $('page-number').value === '1');

  // --- teclado
  window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await wait(50);
  check('tecla → avança', $('page-number').value === '2');

  // --- zoom
  const zoomBefore = $('zoom-level').value;
  $('zoom-in').click();
  await wait(100);
  check('zoom + altera nível', $('zoom-level').value !== zoomBefore, `de ${zoomBefore} para ${$('zoom-level').value}`);
  $('fit-width').click();
  await wait(100);
  check('botão largura completa', $('zoom-level').value === 'page-width', `valor=${$('zoom-level').value}`);
  check('botão largura marcado (aria-pressed)', $('fit-width').getAttribute('aria-pressed') === 'true');
  $('fit-page').click();
  await wait(100);
  check('botão página à tela', $('zoom-level').value === 'page-fit');

  // --- estado antes da atualização: página 2 + zoom 125%
  window.eval(`(function(){})()`);
  $('zoom-level').value = '1.25';
  $('zoom-level').dispatchEvent(new window.Event('change', { bubbles: true }));
  await wait(120);
  window.eval(`(function(){ const s=document.getElementById('stage'); s.scrollTop = 840; })()`);
  await wait(120);
  const pageBefore = $('page-number').value;
  const zoomBeforeUpdate = $('zoom-level').value;
  console.log(`\n(estado antes da atualização: página ${pageBefore}, zoom ${zoomBeforeUpdate})\n`);

  // === ATUALIZAÇÃO AUTOMÁTICA: regrava o PDF (4 páginas simuladas) ===
  const docsBefore = window.__getDocsCreated();
  window.__currentPageCount = 4;
  const buf = fs.readFileSync(PDF);
  await writePdfLikeEditor(buf, { chunks: 3 }); // gravação em partes, como um editor salvando
  check('PDF em disco íntegro antes do teste', buf.length > 500000, `${buf.length} bytes`);

  // espera o polling detectar + gravação estabilizar + download + render
  await wait(9000);

  check('detectou a nova versão (novo documento)', window.__getDocsCreated() > docsBefore, `docs=${window.__getDocsCreated()}`);
  check('documento anterior destruído', window.__docs[0].destroyed === true);
  check('total atualizado para 4 páginas', $('page-total').textContent === '4', `total=${$('page-total').textContent}`);
  check('folhas atualizadas', window.document.querySelectorAll('.page').length === 4);
  check('página preservada', $('page-number').value === pageBefore, `antes=${pageBefore} depois=${$('page-number').value}`);
  check('zoom preservado', $('zoom-level').value === zoomBeforeUpdate, `antes=${zoomBeforeUpdate} depois=${$('zoom-level').value}`);
  check('não voltou para a página 1', $('page-number').value !== '1');
  check('chip de atualização exibiu confirmação', /Atualizado/.test($('update-text').textContent), `texto="${$('update-text').textContent}"`);

  // === arquivo encolhe: página atual deixa de existir → vai para a última ===
  $('next-page').click(); $('next-page').click();
  await wait(100);
  const lastPage = $('page-number').value;
  console.log(`\n(página ${lastPage} selecionada; nova versão terá só 2 páginas)\n`);
  window.__currentPageCount = 2;
  await writePdfLikeEditor(buf);
  await wait(7000);
  check('página inexistente → última disponível', $('page-number').value === '2', `valor=${$('page-number').value} (total ${$('page-total').textContent})`);
  check('total reduzido para 2', $('page-total').textContent === '2');

  // === PDF inválido/corrompido: não deve quebrar o visualizador ===
  window.__currentPageCount = 2;
  await writePdfLikeEditor(Buffer.from('lixo parcial...'));
  await wait(5000);
  const pagesAfterCorrupt = window.document.querySelectorAll('.page').length;
  check('arquivo corrompido não destrói as páginas já exibidas', pagesAfterCorrupt === 2, `páginas=${pagesAfterCorrupt}`);

  // restaura o PDF original (sempre)
  restore();

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} verificações passaram`);
  if (failed.length) console.log('FALHAS:', failed.map((f) => f.name).join(' | '));
  process.exit(failed.length ? 1 : 0);
})();
