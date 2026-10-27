/* ============================================================
   viz/figuras.js — el registro de las figuras y su enganche con la página

   `{ t: 'fig', fig: 'vitali', titulo, md }` en content/ pinta un bloque
   (figuraHTML, desde views/bloques.js) que es solo la cáscara: título,
   pie con la explicación y un hueco. `montarFiguras(raiz)` —lo llaman la
   vista clásica y la de Duna después de pintar— rellena cada hueco con la
   figura de ese nombre cuando está cerca de la pantalla, y la reproduce una
   vez cuando se ve entera (si el lector admite movimiento).

   Las figuras NO son del libro: salen siempre como «Nota de estudio ·
   Visualización», en azul, igual que las ideas y los métodos.
   ============================================================ */

import { md, mdInline } from '../math.js';
import { montar } from './motor.js';
import { promedios } from './promedios.js';
import { maximal, aproximacion } from './maximal.js';
import { vitali, exhausto } from './vitali.js';
import { densidad, regular } from './densidad.js';
import { nucleos, convolucion, lema22 } from './nucleos.js';
import { variacion, bvOscilante, jordan, poligonales, tvariacion } from './variacion.js';
import { cantor, ac, saltos, cantorCurva } from './cantor.js';
import { solNaciente, dini, tfc } from './derivadas.js';
import { minkowski, rectangulos, isoperimetrica } from './curvas.js';
import { stieltjes } from './stieltjes.js';

export const FIGURAS = {
  promedios,
  maximal,
  aproximacion,
  vitali,
  exhausto,
  densidad,
  regular,
  nucleos,
  convolucion,
  lema22,
  variacion,
  bvOscilante,
  jordan,
  poligonales,
  tvariacion,
  cantor,
  ac,
  saltos,
  cantorCurva,
  solNaciente,
  dini,
  tfc,
  minkowski,
  rectangulos,
  isoperimetrica,
  stieltjes
};

export function figuraHTML(b) {
  return `<figure class="b-estudio b-fig tono-visual"${b.id ? ` id="${b.id}"` : ''} data-fig="${b.fig}">
    <div class="b-estudio-cab"><span class="etq">Nota de estudio · Visualización</span></div>
    <div class="b-estudio-tit">${mdInline(b.titulo)}</div>
    ${b.uso ? `<p class="fg-uso">${mdInline(b.uso)}</p>` : ''}
    <div class="fg-escena"><p class="fg-espera">Cargando la visualización…</p></div>
    <figcaption class="b-fig-pie">${md(b.md)}</figcaption>
  </figure>`;
}

/* Las figuras montadas, para depurar y para que las capturas puedan fijar estados. */
const VIVAS = [];
export function figurasActivas() { return VIVAS.slice(); }

/* Los grupos de montajes: una vista nueva retira los de la anterior. */
const GRUPOS = [];

function limpiarHuerfanos() {
  for (let i = GRUPOS.length - 1; i >= 0; i--) {
    const g = GRUPOS[i];
    if (g.raiz.isConnected === false) { g.quitar(); GRUPOS.splice(i, 1); }
  }
}

/**
 * Monta las figuras de `raiz`. Devuelve una función que las retira (paradas
 * las animaciones, soltados los observadores). `opciones.ya` monta todas de
 * golpe, sin esperar a que se vean (para pruebas y capturas).
 */
export function montarFiguras(raiz, opciones = {}) {
  limpiarHuerfanos();
  const huecos = [];
  raiz.querySelectorAll('[data-fig]').forEach(el => huecos.push(el));
  if (!huecos.length) return () => {};

  const mios = new Map();
  let ioMontar = null, ioVista = null;

  function montarUna(el) {
    if (mios.has(el)) return mios.get(el);
    const def = FIGURAS[el.dataset.fig];
    const escena = el.querySelector('.fg-escena');
    if (!def || !escena) return null;
    const m = montar(escena, def, opciones.montaje || {});
    mios.set(el, m);
    VIVAS.push(m);
    return m;
  }

  const hayIO = typeof IntersectionObserver === 'function' && !opciones.ya;
  if (!hayIO) {
    huecos.forEach(montarUna);
  } else {
    /* Se monta cuando está a una pantalla de distancia… */
    ioMontar = new IntersectionObserver(entradas => {
      for (const en of entradas) {
        if (!en.isIntersecting) continue;
        const m = montarUna(en.target);
        ioMontar.unobserve(en.target);
        if (m && ioVista) ioVista.observe(en.target);
      }
    }, { rootMargin: '600px 0px 600px 0px', threshold: 0 });
    /* …y se reproduce al verla casi entera; se para al salir. */
    ioVista = new IntersectionObserver(entradas => {
      const vh = window.innerHeight || 800;
      for (const en of entradas) {
        const m = mios.get(en.target);
        if (!m) continue;
        const visible = en.isIntersecting &&
          en.intersectionRect.height >= Math.min(en.boundingClientRect.height * 0.55, vh * 0.5);
        if (visible) m.autoplay();
        else if (!en.isIntersecting && m.jugando()) m.detener();
      }
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    huecos.forEach(el => ioMontar.observe(el));
  }

  const quitar = () => {
    if (ioMontar) ioMontar.disconnect();
    if (ioVista) ioVista.disconnect();
    mios.forEach(m => {
      m.destruir();
      const i = VIVAS.indexOf(m);
      if (i >= 0) VIVAS.splice(i, 1);
    });
    mios.clear();
  };
  GRUPOS.push({ raiz, quitar });
  return quitar;
}
