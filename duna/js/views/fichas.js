/* ============================================================
   views/fichas.js — la versión breve de cualquier cosa citable

   Un resultado, una definición, un ejemplo o un ejercicio, en tarjeta
   compacta: etiqueta, nombre y enunciado (sin demostración). La usan el
   avance flotante, la columna de contexto y los ejercicios.

   Los ids son los de siempre (`teo-1.13`, `def-soporte`…) más `ej:N`
   para los ejercicios — la misma convención que [[ej:N|…]] en el texto.

   Tipografiar con MathJax cuesta: la primera vez que se pinta una ficha
   se guarda su HTML ya tipografiado y las siguientes salen al instante.
   ============================================================ */

import { md, mdInline, tipografiar } from '../../../js/math.js';
import { REFS, KINDS } from '../../../content/index.js';
import { ejercicio } from '../../../content/ejercicios.js';
import { tema } from '../../../content/temario.js';
import { desarrolloHTML } from '../../../js/views/desarrollo.js';

/** ¿Qué es este id? `{ tipo: 'ref', bloque, parte }`, `{ tipo: 'ej', ej }` o null. */
export function resolver(id) {
  if (!id) return null;
  if (id.indexOf('ej:') === 0) {
    const e = ejercicio(id.slice(3));
    return e ? { tipo: 'ej', ej: e } : null;
  }
  const r = REFS.get(id);
  return r ? { tipo: 'ref', bloque: r.bloque, parte: r.parte } : null;
}

/** Etiqueta en mayúsculas pequeñas: «Teorema 1.13 · TCD», «Definición», «Ejercicio 7 · II». */
export function etiqueta(id) {
  const r = resolver(id);
  if (!r) return '';
  if (r.tipo === 'ej') return `Ejercicio ${r.ej.n} · tema ${r.ej.tema}`;
  const b = r.bloque;
  if (b.t === 'def') return 'Definición';
  if (b.t === 'ejemplo') return 'Ejemplo';
  const k = KINDS[b.kind] || KINDS.teorema;
  return `${k.et}${b.num ? ' ' + b.num : ''}${b.sigla && b.sigla !== b.nombre ? ' · ' + b.sigla : ''}`;
}

export function fichaHTML(id) {
  const r = resolver(id);
  if (!r) return '';
  if (r.tipo === 'ej') {
    return `<div class="fi fi-ej">
      <div class="etq fi-tag">${etiqueta(id)}</div>
      <div class="fi-nombre">${mdInline(r.ej.titulo)}</div>
      <div class="fi-cuerpo">${md(r.ej.md)}</div>
    </div>`;
  }
  const b = r.bloque;
  const nombre = b.t === 'def' ? b.nombre : b.t === 'ejemplo' ? b.titulo : (b.nombre || '');
  const cuerpo = b.t === 'thm' ? b.enunciado : b.md;
  return `<div class="fi fi-${b.t}">
    <div class="etq fi-tag">${etiqueta(id)}</div>
    ${nombre ? `<div class="fi-nombre">${mdInline(nombre)}</div>` : ''}
    <div class="fi-cuerpo">${md(cuerpo)}</div>
  </div>`;
}

/** La ficha de ejercicio completa (la de la pantalla de ejercicios y el cajón),
    con su desarrollo plegado al pie. */
export function ejercicioHTML(e, { chips = '' } = {}) {
  const t = tema(e.tema);
  return `<article class="exf" id="ej-${e.n}">
    <header class="exf-cab">
      <a class="exf-num" href="#/ejercicios/${e.n}" aria-label="Ejercicio ${e.n}">${String(e.n).padStart(2, '0')}</a>
      <div class="exf-cab-txt">
        <h3 class="exf-tit">${mdInline(e.titulo)}</h3>
        <div class="exf-meta">
          <span class="etq">${e.fuente ? e.fuente : 'Enunciado del temario'}</span>
          <span class="etq exf-tema">Tema ${e.tema}${t ? ' · ' + t.corto : ''}</span>
          ${e.puntos ? `<span class="etq exf-puntos">${e.puntos} pts</span>` : ''}
        </div>
      </div>
    </header>
    <div class="exf-enunciado">${md(e.md)}</div>
    ${e.pista ? `<details class="exf-pista">
      <summary><span class="etq">Indicación del libro</span></summary>
      <div class="exf-pista-cuerpo">${md(e.pista)}</div>
    </details>` : ''}
    ${chips ? `<footer class="exf-usa"><span class="etq">Materia que conviene tener delante</span><div class="exf-chips">${chips}</div></footer>` : ''}
    ${desarrolloHTML(e)}
  </article>`;
}

/* ------------------------------------------------------------ caché */

const cache = new Map();

/** Pone la ficha de `id` en `nodo`: del caché si ya se tipografió, si no la tipografía y la guarda. */
export function llenar(nodo, id) {
  if (cache.has(id)) { nodo.innerHTML = cache.get(id); return Promise.resolve(); }
  nodo.innerHTML = fichaHTML(id);
  return tipografiar([nodo]).then(() => {
    if (nodo.isConnected !== false && nodo.innerHTML.indexOf('mjx-container') !== -1) cache.set(id, nodo.innerHTML);
  });
}
