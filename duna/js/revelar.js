/* ============================================================
   revelar.js — lo que aparece al hacer scroll, y dónde está el lector

   · `emerger`: cada bloque empieza enterrado (opacidad 0, más abajo,
     desenfocado) y sale de la arena al entrar en pantalla, escalonado
     con los que entran a la vez. Sin IntersectionObserver, o en quieto,
     todo se ve de entrada: la mejora no puede esconder contenido.
   · `espiar`: dice qué bloque se está leyendo (el primero, en orden del
     documento, que cruza la franja de lectura). Lo usan el riel y la
     columna de contexto.
   ============================================================ */

import { quieto } from './estado.js';

function hayIO() { return typeof IntersectionObserver === 'function'; }

export function emerger(raiz, selector, { alAparecer } = {}) {
  const els = [...raiz.querySelectorAll(selector)];
  if (!hayIO() || quieto()) {
    els.forEach(el => el.classList.add('visible'));
    return () => {};
  }
  let lote = 0, loteT = 0;
  const io = new IntersectionObserver(entradas => {
    const t = Date.now();
    if (t - loteT > 140) { lote = 0; loteT = t; }
    for (const en of entradas) {
      if (!en.isIntersecting) continue;
      const el = en.target;
      if (el.style && el.style.setProperty) el.style.setProperty('--retardo', Math.min(lote, 6) * 70 + 'ms');
      lote++;
      el.classList.add('visible');
      io.unobserve(el);
      if (alAparecer) alAparecer(el);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  els.forEach(el => { el.classList.add('emerge'); io.observe(el); });
  return () => io.disconnect();
}

/** Muestra de golpe todo lo que siga enterrado (antes de saltar a un ancla). */
export function destapar(raiz, selector) {
  raiz.querySelectorAll(selector).forEach(el => el.classList.add('visible'));
}

export function espiar(elementos, alCambiar) {
  if (!hayIO() || !elementos.length) return () => {};
  const visibles = new Map();
  let activo = null;
  const io = new IntersectionObserver(entradas => {
    for (const en of entradas) visibles.set(en.target, en.isIntersecting);
    const primero = elementos.find(el => visibles.get(el));
    if (primero && primero !== activo) { activo = primero; alCambiar(primero); }
  }, { rootMargin: '-28% 0px -62% 0px', threshold: 0 });
  elementos.forEach(el => io.observe(el));
  return () => io.disconnect();
}
