/* ==========================================================================
   Visualizador do PDF do portfólio.
   Responsabilidade única: abrir assets/portfolio-capa.pdf e exibi-lo.
   O documento é renderizado em <canvas> pelo PDF.js — continua estático,
   sem nada interativo dentro da arte.
   ========================================================================== */

(function () {
  'use strict';

  const PDF_URL = 'assets/portfolio-capa.pdf';
  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 5;
  const ZOOM_STEP = 1.2;
  const PIXEL_RATIO_LIMIT = 2.5;

  const stage = document.getElementById('stage');
  const pagesEl = document.getElementById('pages');
  const loader = document.getElementById('loader');
  const errorBox = document.getElementById('error');

  const zoomSelect = document.getElementById('zoom-level');
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomOutBtn = document.getElementById('zoom-out');
  const prevBtn = document.getElementById('prev-page');
  const nextBtn = document.getElementById('next-page');
  const pageInput = document.getElementById('page-number');
  const pageTotal = document.getElementById('page-total');
  const downloadBtn = document.getElementById('download');
  const fullscreenBtn = document.getElementById('fullscreen');

  /** estado do visualizador */
  const state = {
    doc: null,
    pageCount: 1,
    currentPage: 1,
    mode: 'auto', // 'auto' | 'page-width' | 'page-fit' | número
    pages: [], // { container, canvas, viewport(width/height em pt), rendered }
    baseSize: null, // tamanho da página 1 em pontos
    rendering: false,
    renderAgain: false,
  };

  /* ------------------------------ utilidades ----------------------------- */

  const pdfjs = window.pdfjsLib;
  if (!pdfjs) {
    showError();
    return;
  }
  pdfjs.GlobalWorkerOptions.workerSrc = 'vendor/pdfjs/pdf.worker.min.js';

  function showError() {
    if (loader) loader.classList.add('is-hidden');
    if (errorBox) errorBox.hidden = false;
  }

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

  /* -------------------------------- zoom --------------------------------- */

  /** Fator de escala (CSS px por ponto do PDF) para o modo atual. */
  function scaleForViewport(viewMode) {
    const pad = stagePadding();
    const availableW = Math.max(120, stage.clientWidth - pad.x);
    const availableH = Math.max(120, stage.clientHeight - pad.y);
    const pw = state.baseSize.width;
    const ph = state.baseSize.height;

    if (viewMode === 'page-fit') {
      return Math.min(availableW / pw, availableH / ph);
    }
    if (viewMode === 'page-width') {
      return availableW / pw;
    }
    // automático: cabe a largura e também a altura, sem estourar a tela
    return Math.min(availableW / pw, availableH / ph, 1.6);
  }

  function currentScale() {
    if (state.mode === 'auto' || state.mode === 'page-width' || state.mode === 'page-fit') {
      return scaleForViewport(state.mode);
    }
    return Number(state.mode);
  }

  function updateZoomLabel() {
    if (!zoomSelect) return;
    if (state.mode === 'auto' || state.mode === 'page-width' || state.mode === 'page-fit') {
      zoomSelect.value = state.mode;
    } else {
      const percent = Math.round(Number(state.mode) * 100);
      const existing = Array.from(zoomSelect.options).find((o) => Number(o.value) === Number(state.mode));
      if (existing) {
        zoomSelect.value = existing.value;
      } else {
        zoomSelect.value = String(state.mode);
        if (!zoomSelect.querySelector(`option[value="${state.mode}"]`)) {
          const opt = document.createElement('option');
          opt.value = String(state.mode);
          opt.textContent = percent + '%';
          zoomSelect.appendChild(opt);
          zoomSelect.value = String(state.mode);
        }
      }
    }
  }

  function pageCountLabel() {
    if (pageTotal) pageTotal.textContent = String(state.pageCount);
    if (pageInput) {
      pageInput.disabled = state.pageCount <= 1;
      prevBtn.disabled = state.currentPage <= 1;
      nextBtn.disabled = state.currentPage >= state.pageCount;
    }
  }

  /* ------------------------------ renderização --------------------------- */

  async function renderAll() {
    if (!state.doc) return;
    if (state.rendering) {
      state.renderAgain = true;
      return;
    }
    state.rendering = true;

    const scale = currentScale();
    const dpr = Math.min(window.devicePixelRatio || 1, PIXEL_RATIO_LIMIT);

    try {
      for (let i = 0; i < state.pages.length; i++) {
        const entry = state.pages[i];
        const page = await state.doc.getPage(i + 1);
        const viewport = page.getViewport({ scale: scale * dpr });

        entry.canvas.width = Math.floor(viewport.width);
        entry.canvas.height = Math.floor(viewport.height);
        entry.canvas.style.width = Math.floor(viewport.width / dpr) + 'px';
        entry.canvas.style.height = Math.floor(viewport.height / dpr) + 'px';

        await page.render({ canvasContext: entry.ctx, viewport }).promise;
        entry.container.classList.remove('page--pending');
      }
      updateZoomLabel();
    } catch (err) {
      console.error('Falha ao renderizar o PDF:', err);
      showError();
    } finally {
      state.rendering = false;
      if (state.renderAgain) {
        state.renderAgain = false;
        renderAll();
      }
    }
  }

  function buildPages() {
    pagesEl.innerHTML = '';
    state.pages = [];

    for (let i = 0; i < state.pageCount; i++) {
      const container = document.createElement('div');
      container.className = 'page page--pending';
      container.dataset.page = String(i + 1);

      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-label', `Página ${i + 1} de ${state.pageCount}`);
      canvas.setAttribute('role', 'img');
      container.appendChild(canvas);

      if (state.pageCount > 1) {
        const num = document.createElement('span');
        num.className = 'page__num';
        num.textContent = `${i + 1} / ${state.pageCount}`;
        container.appendChild(num);
      }

      pagesEl.appendChild(container);
      state.pages.push({ container, canvas, ctx: canvas.getContext('2d') });
    }
  }

  async function load() {
    try {
      state.doc = await pdfjs.getDocument({
        url: PDF_URL,
        cMapPacked: true,
        disableAutoFetch: false,
      }).promise;

      state.pageCount = state.doc.numPages;
      const first = await state.doc.getPage(1);
      const vp = first.getViewport({ scale: 1 });
      state.baseSize = { width: vp.width, height: vp.height };

      pageCountLabel();
      buildPages();
      await renderAll();

      if (loader) loader.classList.add('is-hidden');
      syncCurrentPage();
    } catch (err) {
      console.error('Falha ao carregar o PDF:', err);
      showError();
    }
  }

  /* --------------------------- página atual ------------------------------ */

  function syncCurrentPage() {
    if (!state.pages.length) return;
    const stageMid = stage.scrollTop + stage.clientHeight * 0.35;
    let best = 1;
    let bestDistance = Infinity;

    state.pages.forEach((entry, index) => {
      const top = entry.container.offsetTop;
      const distance = Math.abs(top - stageMid);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index + 1;
      }
    });

    if (best !== state.currentPage) {
      state.currentPage = best;
      if (pageInput) pageInput.value = String(best);
      pageCountLabel();
    }
  }

  function goToPage(number) {
    const target = clamp(Math.round(number), 1, state.pageCount);
    state.currentPage = target;
    if (pageInput) pageInput.value = String(target);
    const entry = state.pages[target - 1];
    if (entry) {
      entry.container.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    pageCountLabel();
  }

  /* -------------------------------- ações -------------------------------- */

  function setZoom(mode) {
    state.mode = mode;
    updateZoomLabel();
    renderAll();
  }

  function stepZoom(direction) {
    const next = clamp(currentScale() * (direction > 0 ? ZOOM_STEP : 1 / ZOOM_STEP), MIN_ZOOM, MAX_ZOOM);
    setZoom(Number(next.toFixed(3)));
  }

  zoomSelect.addEventListener('change', () => {
    const value = zoomSelect.value;
    if (value === 'auto' || value === 'page-width' || value === 'page-fit') {
      setZoom(value);
    } else {
      setZoom(Number(value));
    }
  });

  zoomInBtn.addEventListener('click', () => stepZoom(1));
  zoomOutBtn.addEventListener('click', () => stepZoom(-1));
  prevBtn.addEventListener('click', () => goToPage(state.currentPage - 1));
  nextBtn.addEventListener('click', () => goToPage(state.currentPage + 1));

  pageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      const value = parseInt(pageInput.value, 10);
      if (Number.isFinite(value)) goToPage(value);
      else pageInput.value = String(state.currentPage);
      pageInput.blur();
    }
    if (event.key === 'Escape') {
      pageInput.value = String(state.currentPage);
      pageInput.blur();
    }
  });

  pageInput.addEventListener('blur', () => {
    pageInput.value = String(state.currentPage);
  });

  downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = PDF_URL;
    link.download = 'portfolio-capa.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.();
    }
  });

  // duplo clique na área do documento: alterna entre página inteira e 100%
  stage.addEventListener('dblclick', (event) => {
    if (event.target.closest('.page__num')) return;
    const fit = state.mode === 'page-fit' || state.mode === 'auto';
    setZoom(fit ? 1 : 'page-fit');
  });

  // Ctrl/Cmd + roda do mouse: zoom do documento (sem zoom do navegador)
  stage.addEventListener(
    'wheel',
    (event) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      stepZoom(event.deltaY < 0 ? 1 : -1);
    },
    { passive: false }
  );

  // atalhos de teclado
  window.addEventListener('keydown', (event) => {
    const tag = (event.target && event.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (event.key === '+' || event.key === '=') stepZoom(1);
    else if (event.key === '-') stepZoom(-1);
    else if (event.key === '0') setZoom('page-fit');
    else if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      if (state.pageCount > 1) goToPage(state.currentPage + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      if (state.pageCount > 1) goToPage(state.currentPage - 1);
    } else if (event.key === 'f') {
      fullscreenBtn.click();
    }
  });

  stage.addEventListener('scroll', () => {
    window.requestAnimationFrame(syncCurrentPage);
  }, { passive: true });

  // re-renderiza no redimensionamento (mantendo a proporção da página na tela)
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.mode === 'auto' || state.mode === 'page-width' || state.mode === 'page-fit') {
        renderAll();
      }
    }, 180);
  });

  document.addEventListener('fullscreenchange', () => {
    if (state.mode === 'auto' || state.mode === 'page-fit' || state.mode === 'page-width') {
      setTimeout(renderAll, 120);
    }
  });

  /* ------------------------------- iniciar ------------------------------- */

  pageCountLabel();
  load();
})();
