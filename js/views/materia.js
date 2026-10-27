/* ============================================================
   views/materia.js — el índice del capítulo y el lector de partes

   Adaptado de casino-medida/js/views/page.js. Cómo se pinta cada bloque
   (y la separación libro / «Nota de estudio») vive en views/bloques.js,
   que comparte con la versión Duna.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { SECCIONES, PARTES, parte, KINDS, etiquetaCorta } from '../../content/index.js';
import { EJERCICIOS } from '../../content/ejercicios.js';
import { PASADAS, siglaPasada } from '../../content/pasadas.js';
import { noEncontrado, resaltar } from './comun.js';
import { bloqueHTML } from './bloques.js';
import { dibujo } from './dibujos.js';
import { montarFiguras } from '../viz/figuras.js';

/* ------------------------------------------------------------ índice */

/** Los resultados con número de una parte, para el índice y la cabecera. */
function citables(p) {
  return p.bloques.filter(b => (b.t === 'thm' || b.t === 'def') && b.id);
}

export function vistaMateria(host) {
  host.innerHTML = `
  <div class="pagina">
    <header class="cab-pagina">
      <div class="etq">Stein–Shakarchi · Cap. 3 (pp. 99–155) y Cap. 6 (§1 y §3.3)</div>
      <h1 class="titulo-display">Materia</h1>
      <p class="cab-bajada">El Cap. 3 en español y, en la §5, lo del Cap. 6 que pide el temario: ${SECCIONES.length} secciones y ${PARTES.length} partes. Cada resultado numerado conserva el número del libro, y los del Cap. 6 lo dicen; lo que no es del libro va marcado como <span class="marca-estudio">nota de estudio</span>.</p>
    </header>

    ${SECCIONES.map(sec => `
    <section class="ix-sec">
      <div class="ix-panel">
        ${dibujo(sec.dibujo)}
        <div class="ix-panel-pie"><span>§${sec.num}</span><span>${sec.temas.length ? 'Temas ' + sec.temas.join(' · ') : 'No entra en la I3'}</span></div>
      </div>
      <div class="ix-cuerpo">
        <div class="etq">Sección ${sec.num}${sec.cap ? ' · Cap. ' + sec.cap : ''}</div>
        <h2 class="ix-titulo">${mdInline(sec.titulo)}</h2>
        <div class="ix-bajada">${mdInline(sec.bajada)}</div>
        <div class="ix-resumen">${md(sec.resumen)}</div>
        <ol class="ix-partes">
          ${sec.partes.map(p => `
          <li>
            <a class="ix-parte" href="#/materia/${p.id}">
              <span class="ix-parte-num">${p.num}</span>
              <span class="ix-parte-tit">${mdInline(p.titulo)}</span>
              <span class="ix-parte-flecha" aria-hidden="true">→</span>
            </a>
            <div class="ix-parte-refs">${citables(p).filter(b => b.t === 'thm' && b.num)
              .map(b => `<a class="chip chip-mini" href="#/materia/${p.id}/${b.id}">${KINDS[b.kind].abrev} ${b.num}</a>`).join('')}${
              p.bloques.filter(b => b.t === 'fig').map(b => `<a class="chip chip-mini chip-fig" href="#/materia/${p.id}/${b.id}" title="Visualización">${mdInline(b.corto || b.titulo)}</a>`).join('')}</div>
          </li>`).join('')}
        </ol>
      </div>
    </section>`).join('')}
  </div>`;

  tipografiar([host]);
}

/* ------------------------------------------------------------ lector */

/** Ejercicios (del temario o de pruebas pasadas) que citan esta parte o algo que vive en ella. */
function citanA(p, lista) {
  const ids = new Set([p.id, ...p.bloques.filter(b => b.id).map(b => b.id)]);
  return lista.filter(e => (e.usa || []).some(u => ids.has(u)));
}

export function vistaParte(host, id, ancla) {
  const p = parte(id);
  if (!p) {
    return noEncontrado(host, {
      que: 'Esa parte no existe',
      sub: `La materia tiene ${PARTES.length} partes, de la 1.1 a la ${PARTES[PARTES.length - 1].num}.`,
      volver: '#/materia', volverTxt: 'Ver el índice'
    });
  }

  const i = PARTES.findIndex(x => x.id === id);
  const prev = PARTES[i - 1];
  const sig = PARTES[i + 1];
  const sec = p.seccion;
  const refs = citables(p);
  const figs = p.bloques.filter(b => b.t === 'fig');
  const ejs = citanA(p, EJERCICIOS);
  const pps = citanA(p, PASADAS);

  host.innerHTML = `
  <div class="pagina lectura">
    <header class="cab-parte">
      <a class="etq cab-miga" href="#/materia">§${sec.num} · ${mdInline(sec.titulo)}</a>
      <div class="cab-parte-fila">
        <span class="cab-parte-num">${p.num}</span>
        <h1 class="cab-parte-tit">${mdInline(p.titulo)}</h1>
      </div>
      <p class="cab-bajada">${mdInline(p.resumen)}</p>
      ${refs.length ? `<nav class="cab-toc" aria-label="En esta parte">
        <span class="etq">En esta parte</span>
        <div class="cab-toc-chips">${refs.map(b => `<a class="chip${b.t === 'def' ? ' chip-def' : ''}" href="#/materia/${p.id}/${b.id}" data-ir="${b.id}">${
          mdInline(etiquetaCorta(b.id))
        }</a>`).join('')}</div>
      </nav>` : ''}
      ${figs.length ? `<nav class="cab-toc cab-figs" aria-label="Visualizaciones de esta parte">
        <span class="etq">Visualizaciones</span>
        <div class="cab-toc-chips">${figs.map(b => `<a class="chip chip-fig" href="#/materia/${p.id}/${b.id}" data-ir="${b.id}">${mdInline(b.corto || b.titulo)}</a>`).join('')}</div>
      </nav>` : ''}
    </header>

    <div class="cuerpo-parte">
      ${p.bloques.map(bloqueHTML).join('')}
    </div>

    ${ejs.length ? `
    <section class="parte-ejercicios">
      <div class="etq">Ejercicios del temario que usan esta parte</div>
      <div class="parte-ejercicios-lista">
        ${ejs.map(e => `<a class="parte-ej" href="#/ejercicios/${e.n}">
          <span class="parte-ej-n">${String(e.n).padStart(2, '0')}</span>
          <span class="parte-ej-t">${mdInline(e.titulo)}</span>
          <span class="parte-ej-tema">${e.tema}</span>
        </a>`).join('')}
      </div>
    </section>` : ''}

    ${pps.length ? `
    <section class="parte-ejercicios">
      <div class="etq">Problemas de pruebas pasadas que usan esta parte</div>
      <div class="parte-ejercicios-lista">
        ${pps.map(q => `<a class="parte-ej" href="#/pasadas/${q.id}">
          <span class="parte-ej-n">${q.num}</span>
          <span class="parte-ej-t">${mdInline(q.titulo)}</span>
          <span class="parte-ej-tema">${siglaPasada(q)}</span>
        </a>`).join('')}
      </div>
    </section>` : ''}

    <nav class="parte-nav" aria-label="Anterior y siguiente">
      ${prev ? `<a class="parte-nav-a" href="#/materia/${prev.id}">
        <span class="etq">← Anterior · ${prev.num}</span><span>${mdInline(prev.titulo)}</span></a>` : '<span></span>'}
      ${sig ? `<a class="parte-nav-a sig" href="#/materia/${sig.id}">
        <span class="etq">Siguiente · ${sig.num} →</span><span>${mdInline(sig.titulo)}</span></a>`
            : `<a class="parte-nav-a sig" href="#/ejercicios">
        <span class="etq">Fin de la materia →</span><span>A los ejercicios</span></a>`}
    </nav>
  </div>`;

  montarFiguras(host);

  // Los chips del índice de la parte hacen scroll en sitio, sin tocar el hash
  // (si lo tocaran, el router repintaría la vista y se perdería el scroll).
  host.querySelectorAll('[data-ir]').forEach(a => {
    a.addEventListener('click', ev => {
      ev.preventDefault();
      resaltar(host, a.dataset.ir);
    });
  });

  tipografiar([host]).then(() => {
    if (ancla) resaltar(host, ancla);
  });
}
