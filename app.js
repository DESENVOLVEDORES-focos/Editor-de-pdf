/* Portfólio — Turma do Integral 2 | interações da capa */

(function () {
  'use strict';

  /* botão "Entrar no portfólio" — a próxima página ainda não existe */
  const cta = document.getElementById('enter');
  const toast = document.getElementById('toast');
  let toastTimer;

  function showToast() {
    if (!toast) return;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3800);
  }

  if (cta) {
    cta.addEventListener('click', (event) => {
      // enquanto a próxima página não existe, avisa em vez de navegar
      if (cta.getAttribute('href') === '#proxima-pagina') {
        event.preventDefault();
        showToast();
      }
    });
  }

  /* leve parallax das decorações (apenas mouse, sem custo em telas viradas para toque) */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const items = Array.from(document.querySelectorAll('.deco__item'));

  if (finePointer.matches && !reduced.matches && items.length) {
    let raf = null;
    let targetX = 0;
    let targetY = 0;

    window.addEventListener('pointermove', (event) => {
      targetX = event.clientX / window.innerWidth - 0.5;
      targetY = event.clientY / window.innerHeight - 0.5;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = null;
        items.forEach((item, i) => {
          const depth = ((i % 3) + 1) * 3.2;
          item.style.translate = `${(-targetX * depth).toFixed(2)}px ${(-targetY * depth).toFixed(2)}px`;
        });
      });
    });
  }

  /* ano letivo automático no rodapé, mantendo o texto em português */
  const year = new Date().getFullYear();
  const footerNote = document.querySelector('.footer p');
  if (footerNote && year > 2026) {
    footerNote.textContent = `Turma do Integral 2 · ano letivo ${year}`;
  }

  /* esconde o aviso ao navegar por teclado para fora do botão */
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toast) toast.classList.remove('is-visible');
  });
})();
