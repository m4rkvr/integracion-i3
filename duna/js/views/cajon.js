/* ============================================================
   views/cajon.js — el panel lateral donde se abre la materia

   Desde un ejercicio, un chip «TCD 1.13» no te saca de la página: abre
   aquí el teorema entero (con su demostración) y sigues donde estabas.
   Dentro del cajón, una referencia se APILA: «←» vuelve a la anterior.
   «Leerlo en su etapa →» sí navega (y cierra el cajón).

   Es un diálogo no modal: foco al abrir, Esc cierra, y el foco vuelve a
   lo que lo abrió. En pantallas estrechas sube como hoja inferior (CSS).
   ============================================================ */

import { mdInline, tipografiar } from '../../../js/math.js';
import { bloqueHTML, chipsMateria } from '../../../js/views/bloques.js';
import { EJERCICIOS } from '../../../content/ejercicios.js';
import { resolver, ejercicioHTML } from './fichas.js';
import { pasoAPaso } from './demos.js';
import * as ui from '../sonido/interfaz.js';

let el = null, cuerpo = null, migas = null, pie = null, atras = null;
let pila = [];
let quienAbrio = null;
let cerrando = 0;

export function iniciarCajon(nodo) {
  el = nodo;
  el.innerHTML = `
    <div class="cajon-fondo"></div>
    <div class="cajon-panel">
      <header class="cajon-cab">
        <button class="cajon-atras" type="button" aria-label="Volver a la anterior" hidden>←</button>
        <div class="cajon-migas etq" id="cajonTit"></div>
        <button class="cajon-cerrar" type="button" aria-label="Cerrar (Esc)">✕</button>
      </header>
      <div class="cajon-cuerpo"></div>
      <footer class="cajon-pie"></footer>
    </div>`;
  cuerpo = el.querySelector('.cajon-cuerpo');
  migas = el.querySelector('.cajon-migas');
  pie = el.querySelector('.cajon-pie');
  atras = el.querySelector('.cajon-atras');

  el.querySelector('.cajon-cerrar').addEventListener('click', () => cerrarCajon());
  el.querySelector('.cajon-fondo').addEventListener('click', () => cerrarCajon());
  atras.addEventListener('click', () => {
    if (pila.length < 2) return;
    pila.pop();
    pintar(pila[pila.length - 1]);
    ui.clic();
  });

  // Dentro del cajón: las referencias se apilan; lo demás navega y cierra.
  el.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('a');
    if (!a || !el.contains(a)) return;
    const id = idDeEnlace(a);
    if (id && resolver(id)) { ev.preventDefault(); abrirCajon(id, { apilar: true }); return; }
    if ((a.getAttribute('href') || '').indexOf('#/') === 0) cerrarCajon(true);
  });
}

/** El id citable al que apunta un enlace, si apunta a uno. */
export function idDeEnlace(a) {
  if (!a) return null;
  if (a.dataset && a.dataset.ref) return a.dataset.ref;
  const href = a.getAttribute ? a.getAttribute('href') || '' : '';
  let m = href.match(/^#\/ref\/(.+)$/);
  if (m) return decodeURIComponent(m[1]);
  if (a.classList && a.classList.contains('xref-ej')) {
    m = href.match(/^#\/ejercicios\/(\d+)$/);
    if (m) return 'ej:' + m[1];
  }
  return null;
}

export function cajonAbierto() { return !!(el && !el.hidden && el.classList.contains('abierto')); }

export function abrirCajon(id, { apilar = false } = {}) {
  if (!el || !resolver(id)) return false;
  clearTimeout(cerrando);
  const yaAbierto = cajonAbierto();
  if (!yaAbierto) quienAbrio = document.activeElement || null;
  pila = apilar && yaAbierto ? pila.concat([id]) : [id];
  pintar(id);
  el.hidden = false;
  // Reflow síncrono y no requestAnimationFrame: con la pestaña en segundo plano
  // el navegador frena los fotogramas y el cajón no llegaba a abrirse.
  void el.offsetWidth;
  el.classList.add('abierto');
  if (!yaAbierto) ui.abrir(); else ui.clic();
  const cerrar = el.querySelector('.cajon-cerrar');
  if (cerrar && cerrar.focus) cerrar.focus({ preventScroll: true });
  return true;
}

export function cerrarCajon(silencio = false) {
  if (!el || el.hidden) return;
  el.classList.remove('abierto');
  pila = [];
  if (!silencio) ui.cerrar();
  cerrando = setTimeout(() => { el.hidden = true; cuerpo.innerHTML = ''; }, 320);
  if (quienAbrio && quienAbrio.focus && quienAbrio.isConnected) quienAbrio.focus({ preventScroll: true });
  quienAbrio = null;
}

function pintar(id) {
  const r = resolver(id);
  atras.hidden = pila.length < 2;
  if (r.tipo === 'ej') {
    const e = r.ej;
    migas.innerHTML = `Ejercicio ${e.n} · tema ${e.tema}`;
    cuerpo.innerHTML = ejercicioHTML(e, { chips: chipsMateria(e.usa) });
    pie.innerHTML = `<a class="cajon-ir" href="#/ejercicios/${e.n}">Ir al ejercicio en su tema →</a>`;
  } else {
    const p = r.parte;
    migas.innerHTML = `§${p.num} · ${mdInline(p.titulo)}`;
    const usan = EJERCICIOS.filter(e => (e.usa || []).indexOf(id) !== -1);
    cuerpo.innerHTML = bloqueHTML(r.bloque) + (usan.length ? `
      <div class="cajon-usan">
        <span class="etq">Lo usan</span>
        ${usan.map(e => `<a class="chip" href="#/ejercicios/${e.n}" data-ref="ej:${e.n}">Ejercicio ${e.n}</a>`).join('')}
      </div>` : '');
    pie.innerHTML = `<a class="cajon-ir" href="#/materia/${p.id}/${encodeURIComponent(id)}">Leerlo en su etapa (${p.num}) →</a>`;
    const demo = cuerpo.querySelector('details.b-demo');
    if (demo) demo.open = true;
    pasoAPaso(cuerpo);
  }
  if (cuerpo.scrollTo) cuerpo.scrollTo(0, 0);
  tipografiar([cuerpo, migas]);
}
