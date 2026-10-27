/* ============================================================
   views/bloques.js — cómo se pinta un bloque de la materia

   Lo comparten las dos versiones de la app: la clásica (views/materia.js,
   views/ejercicios.js) y la de Duna (../duna/), que re-viste este mismo
   HTML con su CSS y lo mejora con JS. Por eso vive aparte: Duna importa
   esto y nada más de las vistas clásicas.

   La regla que se protege aquí: lo que dice el libro y lo que añadimos
   nosotros no se mezclan. `idea`, `trampa` y los bloques `nota` salen
   SIEMPRE como «Nota de estudio», en azul, para que nadie los cite en una
   prueba creyendo que son de Stein–Shakarchi.
   ============================================================ */

import { md, mdInline } from '../math.js';
import { REFS, parte, KINDS, etiquetaCorta, etiquetaRef } from '../../content/index.js';
import { figuraHTML } from '../viz/figuras.js';

const TONOS = {
  idea:    'Idea',
  trampa:  'Dónde se falla',
  metodo:  'Método',
  visual:  'Visualización'
};

function notaEstudio(tono, titulo, cuerpoHTML) {
  return `<aside class="b-estudio tono-${tono}">
    <div class="b-estudio-cab"><span class="etq">Nota de estudio · ${TONOS[tono] || 'Idea'}</span></div>
    ${titulo ? `<div class="b-estudio-tit">${mdInline(titulo)}</div>` : ''}
    <div class="b-estudio-cuerpo">${cuerpoHTML}</div>
  </aside>`;
}

function tablaHTML(b) {
  return `<div class="b-tabla-wrap">
    <table class="b-tabla">
      <thead><tr>${b.cols.map(c => `<th>${mdInline(c)}</th>`).join('')}</tr></thead>
      <tbody>${b.filas.map(f => `<tr>${f.map(c => `<td>${mdInline(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  </div>`;
}

/* ------------------------------------------------------------ bloques */

export function bloqueHTML(b) {
  switch (b.t) {

    case 'h':
      return `<h2 class="b-h2"><span class="b-h2-destello" aria-hidden="true">✦</span>${mdInline(b.txt)}</h2>`;

    case 'p':
      return `<div class="b-p">${md(b.md)}</div>`;

    case 'quote':
      return `<blockquote class="b-cita">
        ${md(b.md)}
        ${b.autor ? `<cite>— ${mdInline(b.autor)}</cite>` : ''}
      </blockquote>`;

    case 'def':
      return `<article class="b-def" id="${b.id}">
        <header class="b-cab">
          <a class="etq b-tag" href="#/ref/${b.id}">Definición</a>
          <h3 class="b-nombre">${mdInline(b.nombre)}</h3>
        </header>
        <div class="b-cuerpo">${md(b.md)}</div>
      </article>`;

    case 'thm': {
      const k = KINDS[b.kind] || KINDS.teorema;
      // Los del Cap. 6 (§5) dicen su capítulo: su número choca con los del 3.
      const tag = `${k.et}${b.num ? ' ' + b.num : ''}${b.cap ? ' · Cap. ' + b.cap : ''}`;
      return `<article class="b-thm esquinas k-${b.kind}" id="${b.id}">
        <header class="b-cab">
          <a class="etq b-tag" href="#/ref/${b.id}">${tag}</a>
          ${b.nombre ? `<h3 class="b-nombre">${mdInline(b.nombre)}</h3>` : ''}
        </header>
        <div class="b-cuerpo">${md(b.enunciado)}</div>
        ${b.demo && b.demo.length ? `
        <details class="b-demo">
          <summary><span class="b-demo-flecha" aria-hidden="true">▸</span><span class="etq">Demostración</span>
            <span class="b-demo-n">${b.demo.length} ${b.demo.length === 1 ? 'paso' : 'pasos'}</span></summary>
          <ol class="b-demo-pasos">${b.demo.map(p => `<li>${md(p)}</li>`).join('')}</ol>
        </details>` : ''}
        ${b.idea ? notaEstudio('idea', '', md(b.idea)) : ''}
        ${b.trampa ? notaEstudio('trampa', '', md(b.trampa)) : ''}
        ${b.usa && b.usa.length ? `<footer class="b-usa"><span class="etq">Se apoya en</span>${chipsMateria(b.usa)}</footer>` : ''}
      </article>`;
    }

    case 'ejemplo':
      return `<article class="b-ejemplo" ${b.id ? `id="${b.id}"` : ''}>
        <header class="b-cab">
          <span class="etq b-tag">Ejemplo</span>
          <h3 class="b-nombre">${mdInline(b.titulo)}</h3>
        </header>
        <div class="b-cuerpo">${md(b.md)}</div>
      </article>`;

    case 'nota':
      return notaEstudio(b.tono, b.titulo, md(b.md));

    case 'fig':
      return figuraHTML(b);

    case 'tabla':
      return b.estudio ? notaEstudio('metodo', b.titulo || '', tablaHTML(b)) : tablaHTML(b);

    default:
      return '';
  }
}

/**
 * Chips hacia la materia. Aceptan ids de REFS ('teo-1.13') o de partes
 * ('1-3'); lo que no resuelve se descarta (y la prueba de contenido
 * falla antes de que llegue aquí).
 */
export function chipsMateria(ids) {
  return (ids || []).map(id => {
    if (REFS.has(id)) {
      return `<a class="chip" href="#/ref/${id}" data-ref="${id}" title="${etiquetaRef(id).replace(/\$/g, '')}">${mdInline(etiquetaCorta(id))}</a>`;
    }
    const p = parte(id);
    if (p) return `<a class="chip chip-parte" href="#/materia/${p.id}" data-parte="${p.id}">§${p.num} ${mdInline(p.titulo)}</a>`;
    return '';
  }).join('');
}
