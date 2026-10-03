/* ============================================================
   views/avance.js — el enunciado que flota sobre una referencia

   Al pasar el ratón (o el foco) por «[[el Lema 1.2]]» o «Ejercicio 9»
   aparece, junto al enlace, la ficha de lo citado. El clic sigue
   navegando: el avance es para decidir si hace falta ir.

   En pantallas táctiles no hay «pasar por encima»: tocar una referencia
   abre el cajón en su lugar (y desde ahí se puede ir).
   ============================================================ */

import { tactil } from '../estado.js';
import { llenar, resolver } from './fichas.js';
import { idDeEnlace, abrirCajon } from './cajon.js';

let pop = null, cuerpo = null;
let temporizador = 0, actual = null, encima = false;

export function iniciarAvances(nodo) {
  pop = nodo;
  pop.innerHTML = '<div class="avance-cuerpo"></div>';
  cuerpo = pop.querySelector('.avance-cuerpo');
  pop.addEventListener('pointerenter', () => { encima = true; clearTimeout(temporizador); });
  pop.addEventListener('pointerleave', () => { encima = false; ocultarPronto(); });

  document.addEventListener('pointerover', ev => {
    if (ev.pointerType === 'touch') return;
    const a = enlace(ev.target);
    if (a) mostrarPronto(a);
  });
  document.addEventListener('pointerout', ev => { if (enlace(ev.target)) ocultarPronto(); });
  document.addEventListener('focusin', ev => { const a = enlace(ev.target); if (a) mostrar(a); });
  document.addEventListener('focusout', ev => { if (enlace(ev.target)) ocultarPronto(); });
  document.addEventListener('scroll', () => ocultar(), { passive: true });

  // Táctil: la referencia abre el cajón en vez de navegar.
  document.addEventListener('click', ev => {
    const a = enlace(ev.target);
    if (!a || !tactil()) return;
    const id = idDeEnlace(a);
    if (id && resolver(id)) { ev.preventDefault(); ocultar(); abrirCajon(id); }
  });
}

/** Las referencias del texto (no las del cajón: allí se apilan). */
function enlace(t) {
  const a = t && t.closest ? t.closest('a.xref') : null;
  if (!a || a.closest('#cajon') || a.closest('#avance')) return null;
  return a;
}

function mostrarPronto(a) {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => mostrar(a), 170);
}

function ocultarPronto() {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => { if (!encima) ocultar(); }, 140);
}

export function ocultar() {
  if (!pop) return;
  pop.classList.remove('visible');
  pop.hidden = true;
  actual = null;
}

function mostrar(a) {
  const id = idDeEnlace(a);
  if (!id || !resolver(id)) return;
  if (actual === a && !pop.hidden) return;
  actual = a;
  pop.hidden = false;
  llenar(cuerpo, id).then(() => { if (actual === a) colocar(a); });
  colocar(a);
  pop.classList.add('visible');
}

function colocar(a) {
  if (!a.getBoundingClientRect) return;
  const r = a.getBoundingClientRect();
  const vw = window.innerWidth || 1280, vh = window.innerHeight || 800;
  const ancho = Math.min(400, vw - 32);
  const izq = Math.max(16, Math.min(vw - ancho - 16, r.left + r.width / 2 - ancho / 2));
  const abajo = vh - r.bottom > 280 || r.top < 280;
  pop.style.width = ancho + 'px';
  pop.style.left = izq + 'px';
  pop.style.top = (abajo ? r.bottom + 10 : r.top - 10) + 'px';
  pop.classList.toggle('arriba', !abajo);
}
