/* ==========================================================================
   Visualizador do PDF do portfólio.

   • Abre assets/portfolio-capa.pdf e renderiza em <canvas> (PDF.js local).
   • Navegação: botões, teclado, contador editável, rolagem suave, zoom e ajustes.
   • Atualização automática: consulta /api/pdf-info, detecta o PDF regravado,
     espera a gravação terminar, recarrega e mantém página, zoom e rolagem.
   O documento em si continua estático — nada interativo é desenhado sobre ele.
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------- constantes ---------------------------- */

  const PDF_URL = 'assets/portfolio-capa.pdf?v=23';
  const INFO_URL = 'api/pdf-info';

  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 5;
  const ZOOM_STEP = 1.15;
  const PIXEL_RATIO_LIMIT = 2.5;

  // atualização automática
  const POLL_INTERVAL = 2000; // consulta a versão do PDF a cada 2 s
  const POLL_INTERVAL_HIDDEN = 15000; // com a aba em segundo plano
  const CHECK_TIMEOUT = 6000; // desiste de uma consulta travada
  const SETTLE_MS = 450; // arquivo parado por esse tempo = gravação concluída
  const SETTLE_TIMEOUT = 8000; // espera máxima pela gravação
  const MIN_RELOAD_GAP = 1500; // intervalo mínimo entre recarregamentos
  const MAX_NETWORK_FAILURES = 3; // falhas seguidas antes de avisar

  /* --------------------------------- DOM -------------------------------- */

  const stage = document.getElementById('stage');
  const pagesEl = document.getElementById('pages');
  const loader = document.getElementById('loader');
  const errorBox = document.getElementById('error');

  const zoomSelect = document.getElementById('zoom-level');
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomOutBtn = document.getElementById('zoom-out');
  const fitPageBtn = document.getElementById('fit-page');
  const fitWidthBtn = document.getElementById('fit-width');
  const prevBtn = document.getElementById('prev-page');
  const nextBtn = document.getElementById('next-page');
  const pageInput = document.getElementById('page-number');
  const pageTotal = document.getElementById('page-total');
  const downloadBtn = document.getElementById('download');
  const fullscreenBtn = document.getElementById('fullscreen');
  const updateChip = document.getElementById('update-status');
  const updateText = document.getElementById('update-text');
  const pagerPrev = document.getElementById('pager-prev');
  const pagerNext = document.getElementById('pager-next');
  const pagerLabel = document.getElementById('pager-label');

  const pdfjs = window.pdfjsLib;
  if (!pdfjs) {
    showError();
    return;
  }
  pdfjs.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';

  /* -------------------------------- estado ------------------------------- */

  const state = {
    doc: null,
    pageCount: 1,
    currentPage: 1,
    mode: 'auto', // 'auto' | 'page-width' | 'page-fit' | número
    pages: [], // { container, canvas, ctx, rendered }
    baseSize: null,
    renderToken: 0,
    updating: false,
    lastVersion: null, // { etag, size, mtimeMs }
    lastReloadAt: 0,
    failures: 0,
    updateFailures: 0,
    nextUpdateAttemptAt: 0,
    pollTimer: null,
    statusTimer: null,
  };

  /* ------------------------------ utilidades ----------------------------- */

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function stagePadding() {
    const cs = getComputedStyle(stage);
    return {
      x: parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight),
      y: parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom),
    };
  }

  function showError() {
    if (loader) loader.classList.add('is-hidden');
    if (errorBox) errorBox.hidden = false;
  }

  function hideError() {
    if (errorBox) errorBox.hidden = true;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function setStatus(message, tone) {
    if (!updateChip) return;
    clearTimeout(state.statusTimer);
    if (!message) {
      updateChip.removeAttribute('data-state');
      updateChip.hidden = true;
      return;
    }
    updateChip.hidden = false;
    updateChip.dataset.state = tone || 'info';
    if (updateText) updateText.textContent = message;
    if (tone === 'done') {
      state.statusTimer = setTimeout(() => setStatus(''), 2600);
    }
  }

  /* --------------------------------- zoom -------------------------------- */

  function scaleForViewport(mode) {
    if (!state.baseSize) return 1; // antes de o documento carregar
    const pad = stagePadding();
    const availableW = Math.max(120, stage.clientWidth - pad.x);
    const availableH = Math.max(120, stage.clientHeight - pad.y);
    const pw = state.baseSize.width;
    const ph = state.baseSize.height;

    if (mode === 'page-width') return availableW / pw;
    if (mode === 'page-fit') return Math.min(availableW / pw, availableH / ph);
    return Math.min(availableW / pw, availableH / ph, 1.6); // automático
  }

  function isFitMode() {
    return state.mode === 'auto' || state.mode === 'page-width' || state.mode === 'page-fit';
  }

  function currentScale() {
    return isFitMode() ? scaleForViewport(state.mode) : Number(state.mode);
  }

  function updateZoomLabel() {
    if (!zoomSelect) return;
    if (isFitMode()) {
      zoomSelect.value = state.mode;
      return;
    }
    const value = String(state.mode);
    if (!zoomSelect.querySelector(`option[value="${value}"]`)) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = `${Math.round(Number(state.mode) * 100)}%`;
      zoomSelect.appendChild(opt);
    }
    zoomSelect.value = value;
  }

  /* ------------------------------ renderização --------------------------- */

  function updatePageUI() {
    if (pageTotal) pageTotal.textContent = String(state.pageCount);
    if (pageInput) {
      pageInput.disabled = state.pageCount <= 1;
      if (document.activeElement !== pageInput) pageInput.value = String(state.currentPage);
    }
    if (prevBtn) prevBtn.disabled = state.currentPage <= 1;
    if (nextBtn) nextBtn.disabled = state.currentPage >= state.pageCount;
    if (pagerPrev) pagerPrev.disabled = state.currentPage <= 1;
    if (pagerNext) pagerNext.disabled = state.currentPage >= state.pageCount;
    if (pagerLabel) pagerLabel.textContent = `${state.currentPage} / ${state.pageCount}`;
    if (state.baseSize) {
      const scale = currentScale();
      if (zoomInBtn) zoomInBtn.disabled = scale >= MAX_ZOOM - 0.001;
      if (zoomOutBtn) zoomOutBtn.disabled = scale <= MIN_ZOOM + 0.001;
    }
    if (fitPageBtn) fitPageBtn.setAttribute('aria-pressed', String(state.mode === 'page-fit'));
    if (fitWidthBtn) fitWidthBtn.setAttribute('aria-pressed', String(state.mode === 'page-width'));
  }

  /** cria as "folhas" (uma por página) — reaproveita as existentes */
  function buildPages() {
    const needed = state.pageCount;
    const have = state.pages.length;

    for (let i = have; i < needed; i++) {
      const container = document.createElement('div');
      container.className = 'page page--pending';
      container.dataset.page = String(i + 1);

      const canvas = document.createElement('canvas');
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', `Página ${i + 1} de ${needed}`);
      container.appendChild(canvas);

      const num = document.createElement('span');
      num.className = 'page__num';
      num.textContent = `${i + 1} / ${needed}`;
      container.appendChild(num);

      pagesEl.appendChild(container);
      state.pages.push({ container, canvas, ctx: canvas.getContext('2d'), rendered: false });
    }

    // se o documento diminuiu, remove as folhas extras
    while (state.pages.length > needed) {
      const extra = state.pages.pop();
      extra.container.remove();
    }

    state.pages.forEach((entry, i) => {
      entry.container.dataset.page = String(i + 1);
      const num = entry.container.querySelector('.page__num');
      if (num) num.textContent = `${i + 1} / ${needed}`;
      const canvas = entry.canvas;
      canvas.setAttribute('aria-label', `Página ${i + 1} de ${needed}`);
    });
  }

  /** renderiza todas as páginas na escala atual (com cancelamento por token) */
  async function renderAll() {
    if (!state.doc) return;
    const token = ++state.renderToken;
    const scale = currentScale();
    const dpr = Math.min(window.devicePixelRatio || 1, PIXEL_RATIO_LIMIT);

    for (let i = 0; i < state.pages.length; i++) {
      if (token !== state.renderToken) return; // uma renderização mais nova assumiu
      const entry = state.pages[i];
      try {
        const page = await state.doc.getPage(i + 1);
        const viewport = page.getViewport({ scale: scale * dpr });

        const width = Math.floor(viewport.width);
        const height = Math.floor(viewport.height);
        if (entry.canvas.width !== width || entry.canvas.height !== height) {
          entry.canvas.width = width;
          entry.canvas.height = height;
        }
        entry.canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
        entry.canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;

        await page.render({ canvasContext: entry.ctx, viewport }).promise;
        if (token !== state.renderToken) return;

        entry.container.classList.remove('page--pending');
        entry.rendered = true;
      } catch (err) {
        if (token !== state.renderToken) return;
        console.error(`Falha ao renderizar a página ${i + 1}:`, err);
      }
    }

    updateZoomLabel();
    updatePageUI();
  }

  /* ---------------------------- página atual ----------------------------- */

  /** posição da rolagem como fração da altura da página atual (para preservar) */
  function currentAnchor() {
    const entry = state.pages[state.currentPage - 1];
    if (!entry) return { page: state.currentPage, ratio: 0 };
    const top = entry.container.offsetTop;
    const height = Math.max(1, entry.container.offsetHeight);
    return {
      page: state.currentPage,
      ratio: clamp((stage.scrollTop - top) / height, 0, 1),
    };
  }

  function applyAnchor(anchor) {
    const pageNumber = clamp(anchor.page, 1, state.pageCount);
    const entry = state.pages[pageNumber - 1];
    if (!entry) return;
    const target = entry.container.offsetTop + entry.container.offsetHeight * anchor.ratio;
    stage.scrollTop = Math.max(0, target);
    state.currentPage = pageNumber;
    updatePageUI();
  }

  function syncCurrentPage() {
    if (!state.pages.length) return;
    const probe = stage.scrollTop + Math.min(stage.clientHeight * 0.35, 260);
    let best = 1;
    let bestDistance = Infinity;

    state.pages.forEach((entry, index) => {
      const top = entry.container.offsetTop;
      const bottom = top + entry.container.offsetHeight;
      const distance = probe < top ? top - probe : probe > bottom ? probe - bottom : 0;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index + 1;
      }
    });

    if (best !== state.currentPage) {
      state.currentPage = best;
      updatePageUI();
    }
  }

  function goToPage(number, smooth = true) {
    const target = clamp(Math.round(number), 1, state.pageCount);
    state.currentPage = target;
    updatePageUI();
    const entry = state.pages[target - 1];
    if (!entry) return;
    const top = entry.container.offsetTop;
    if (smooth && !prefersReducedMotion()) {
      stage.scrollTo({ top, behavior: 'smooth' });
    } else {
      stage.scrollTop = top;
    }
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ------------------------------ atualização ---------------------------- */

  /**
   * Consulta a versão do PDF. Usa /api/pdf-info; se a rota não existir
   * (servidor estático qualquer), cai para um HEAD no próprio PDF.
   */
  async function fetchVersion() {
    try {
      const response = await fetchWithTimeout(INFO_URL, { cache: 'no-store' });
      if (response.ok) {
        const data = await response.json();
        if (data && data.ok !== false && data.etag) {
          return { etag: data.etag, size: data.size, mtimeMs: data.mtimeMs };
        }
      }
    } catch (err) {
      // segue para o fallback
    }

    try {
      const response = await fetchWithTimeout(PDF_URL, { method: 'HEAD', cache: 'no-store' });
      if (!response.ok) return null;
      const etag = response.headers.get('ETag') || response.headers.get('Last-Modified');
      const size = Number(response.headers.get('Content-Length')) || 0;
      // servidores sem ETag: usa tamanho + data como assinatura
      return { etag: etag || `${size}-${response.headers.get('Date') || ''}`, size, mtimeMs: 0 };
    } catch (err) {
      return null;
    }
  }

  async function fetchWithTimeout(url, options = {}) {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      if (controller) controller.abort();
    }, CHECK_TIMEOUT);

    try {
      return await fetch(url, controller ? { ...options, signal: controller.signal } : options);
    } catch (err) {
      // se o abort não foi por tempo, tenta de novo sem signal (ambientes
      // que não aceitam AbortSignal, por exemplo)
      if (!timedOut) return await fetch(url, options);
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  function sameVersion(a, b) {
    if (!a || !b) return false;
    return a.etag === b.etag && a.size === b.size;
  }

  /** espera o arquivo parar de mudar (evita ler um PDF no meio da gravação) */
  async function waitUntilStable() {
    const started = Date.now();
    let last = await fetchVersion();
    if (!last) return null;

    for (;;) {
      await sleep(SETTLE_MS);
      const next = await fetchVersion();
      if (next && sameVersion(last, next)) return next; // estável
      last = next;
      if (Date.now() - started > SETTLE_TIMEOUT) return last; // desiste com o que tem
    }
  }

  /** valida que o PDF baixado abre de verdade antes de trocar a tela */
  async function openDocument(data) {
    const params = { cMapPacked: true, disableAutoFetch: false };
    if (data) {
      // cópia própria: o PDF.js transfere ownership do buffer
      params.data = data.slice(0);
    } else {
      params.url = PDF_URL;
      params.cacheBust = true;
    }
    const task = pdfjs.getDocument(params);
    return task.promise;
  }

  async function downloadPdf() {
    const response = await fetchWithTimeout(`${PDF_URL}?v=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const buffer = await response.arrayBuffer();
    if (buffer.byteLength < 1024) throw new Error('arquivo vazio ou incompleto');
    return buffer;
  }

  /**
   * Recarrega o documento preservando página, zoom e posição de rolagem.
   * Não reinicia o visualizador: as folhas existentes são reaproveitadas.
   */
  async function applyUpdate(reason) {
    if (state.updating) return;
    state.updating = true;
    setStatus('Nova versão detectada · atualizando…', 'busy');

    const previousVersion = state.lastVersion;
    const anchor = currentAnchor();
    const mode = state.mode;

    try {
      const version = await waitUntilStable();
      if (!version) throw new Error('não foi possível ler a versão do arquivo');
      if (previousVersion && sameVersion(previousVersion, version)) {
        state.updating = false;
        setStatus('');
        return;
      }

      const data = await downloadPdf();
      const newDoc = await openDocument(data);

      // substitui o documento (fecha o anterior)
      const oldDoc = state.doc;
      const oldCount = state.pageCount;

      state.doc = newDoc;
      state.pageCount = newDoc.numPages;
      if (oldDoc) {
        try {
          await oldDoc.destroy();
        } catch (err) {
          /* ignore */
        }
      }

      // mantém a página; se ela não existe mais, vai para a última disponível
      const wantedPage = anchor.page <= state.pageCount ? anchor.page : state.pageCount;
      state.currentPage = wantedPage;

      buildPages();
      updatePageUI();
      state.mode = mode; // zoom preservado
      await renderAll();

      // devolve a posição de rolagem relativa à página
      applyAnchor({ page: wantedPage, ratio: anchor.ratio });

      state.lastVersion = version;
      state.lastReloadAt = Date.now();
      state.failures = 0;
      state.updateFailures = 0;
      state.nextUpdateAttemptAt = 0;
      hideError();

      const pageNote =
        oldCount !== state.pageCount
          ? ` · ${state.pageCount} ${state.pageCount === 1 ? 'página' : 'páginas'}`
          : '';
      setStatus(`Atualizado${pageNote}`, 'done');
    } catch (err) {
      console.error('Falha ao atualizar o PDF:', err);
      // espera um pouco mais a cada tentativa (evita recarregar sem parar)
      state.updateFailures += 1;
      const backoff = Math.min(2000 * 2 ** (state.updateFailures - 1), 30000);
      state.nextUpdateAttemptAt = Date.now() + backoff;
      setStatus(
        state.updateFailures > 2
          ? 'Documento em atualização · tentando de novo'
          : 'Não foi possível atualizar · tentando de novo',
        'error'
      );
    } finally {
      state.updating = false;
    }
  }

  /** verifica periodicamente se o arquivo mudou */
  async function checkVersion() {
    if (state.updating) return;

    const version = await fetchVersion();
    if (!version) {
      state.failures += 1;
      if (state.failures >= MAX_NETWORK_FAILURES && state.doc) {
        setStatus('Documento indisponível · aguardando…', 'error');
      }
      return;
    }
    state.failures = 0;

    if (!state.lastVersion) {
      state.lastVersion = version;
      return;
    }
    if (sameVersion(state.lastVersion, version)) return;

    // respeita o backoff após falhas e evita recarregamentos em sequência
    if (Date.now() < state.nextUpdateAttemptAt) return;

    const sinceLast = Date.now() - state.lastReloadAt;
    if (sinceLast < MIN_RELOAD_GAP) {
      setTimeout(checkVersion, MIN_RELOAD_GAP - sinceLast);
      return;
    }

    await applyUpdate('versão alterada');
  }

  function schedulePoll() {
    clearTimeout(state.pollTimer);
    const interval = document.hidden ? POLL_INTERVAL_HIDDEN : POLL_INTERVAL;
    state.pollTimer = setTimeout(async () => {
      try {
        await checkVersion();
      } finally {
        schedulePoll();
      }
    }, interval);
  }

  /* -------------------------------- carregar ----------------------------- */

  async function load() {
    try {
      state.doc = await openDocument();
      state.pageCount = state.doc.numPages;

      const first = await state.doc.getPage(1);
      const vp = first.getViewport({ scale: 1 });
      state.baseSize = { width: vp.width, height: vp.height };

      buildPages();
      updatePageUI();
      await renderAll();

      if (loader) loader.classList.add('is-hidden');
      hideError();
      syncCurrentPage();

      // versão de partida (base para detectar mudanças)
      state.lastVersion = await fetchVersion();
      state.lastReloadAt = Date.now();
      schedulePoll();
    } catch (err) {
      console.error('Falha ao carregar o PDF:', err);
      showError();
      // mesmo com erro, continua tentando: o arquivo pode voltar
      schedulePoll();
    }
  }

  /* -------------------------------- ações -------------------------------- */

  function setZoom(mode) {
    state.mode = mode;
    updateZoomLabel();
    updatePageUI();
    const anchor = currentAnchor();
    renderAll().then(() => applyAnchor(anchor));
  }

  function stepZoom(direction) {
    const next = clamp(
      currentScale() * (direction > 0 ? ZOOM_STEP : 1 / ZOOM_STEP),
      MIN_ZOOM,
      MAX_ZOOM
    );
    setZoom(Number(next.toFixed(3)));
  }

  if (zoomSelect) {
    zoomSelect.addEventListener('change', () => {
      const value = zoomSelect.value;
      setZoom(value === 'auto' || value === 'page-width' || value === 'page-fit' ? value : Number(value));
    });
  }
  if (zoomInBtn) zoomInBtn.addEventListener('click', () => stepZoom(1));
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => stepZoom(-1));
  if (fitPageBtn) fitPageBtn.addEventListener('click', () => setZoom('page-fit'));
  if (fitWidthBtn) fitWidthBtn.addEventListener('click', () => setZoom('page-width'));
  if (prevBtn) prevBtn.addEventListener('click', () => goToPage(state.currentPage - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToPage(state.currentPage + 1));
  if (pagerPrev) pagerPrev.addEventListener('click', () => goToPage(state.currentPage - 1));
  if (pagerNext) pagerNext.addEventListener('click', () => goToPage(state.currentPage + 1));

  if (pageInput) {
    pageInput.addEventListener('focus', () => pageInput.select());
    pageInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        const value = parseInt(pageInput.value, 10);
        if (Number.isFinite(value)) goToPage(value);
        else pageInput.value = String(state.currentPage);
        pageInput.blur();
      } else if (event.key === 'Escape') {
        pageInput.value = String(state.currentPage);
        pageInput.blur();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        goToPage(state.currentPage - 1);
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        goToPage(state.currentPage + 1);
      }
    });
    pageInput.addEventListener('blur', () => {
      pageInput.value = String(state.currentPage);
    });
    pageInput.addEventListener('input', () => {
      pageInput.value = pageInput.value.replace(/[^\d]/g, '');
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = `${PDF_URL}?v=${Date.now()}`;
      link.download = 'portfolio-capa.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
    });
  }

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.();
      }
    });
  }

  // duplo clique na área do documento alterna página inteira ↔ 100%
  stage.addEventListener('dblclick', () => {
    setZoom(currentScale() < 1.02 ? 1 : 'page-fit');
  });

  // Ctrl/⌘ + roda do mouse: zoom do documento
  stage.addEventListener(
    'wheel',
    (event) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      stepZoom(event.deltaY < 0 ? 1 : -1);
    },
    { passive: false }
  );

  // teclado
  window.addEventListener('keydown', (event) => {
    const tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    switch (event.key) {
      case 'ArrowRight':
      case 'PageDown':
      case 'ArrowDown':
      case ' ':
        if (event.key === ' ' && event.shiftKey) {
          goToPage(state.currentPage - 1);
        } else {
          goToPage(state.currentPage + 1);
        }
        event.preventDefault();
        break;
      case 'ArrowLeft':
      case 'PageUp':
      case 'ArrowUp':
        goToPage(state.currentPage - 1);
        event.preventDefault();
        break;
      case 'Home':
        goToPage(1);
        event.preventDefault();
        break;
      case 'End':
        goToPage(state.pageCount);
        event.preventDefault();
        break;
      case '+':
      case '=':
        stepZoom(1);
        break;
      case '-':
      case '_':
        stepZoom(-1);
        break;
      case '0':
        setZoom('page-fit');
        break;
      case 'w':
      case 'W':
        setZoom('page-width');
        break;
      case 'f':
      case 'F':
        fullscreenBtn?.click();
        break;
      default:
        break;
    }
  });

  stage.addEventListener(
    'scroll',
    () => {
      window.requestAnimationFrame(syncCurrentPage);
    },
    { passive: true }
  );

  // redimensionamento: refaz o encaixe e mantém a posição
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!isFitMode()) return;
      const anchor = currentAnchor();
      renderAll().then(() => applyAnchor(anchor));
    }, 160);
  });

  document.addEventListener('fullscreenchange', () => {
    if (!isFitMode()) return;
    setTimeout(() => {
      const anchor = currentAnchor();
      renderAll().then(() => applyAnchor(anchor));
    }, 120);
  });

  // aba voltando ao foco: checa na hora
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    checkVersion();
    schedulePoll();
  });

  /* ------------------------------- iniciar ------------------------------- */

  updatePageUI();
  if (updateChip) updateChip.hidden = true;
  load();
})();
