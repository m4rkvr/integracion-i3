/* ============================================================
   views/ejercicios.js — el temario de la I3, los 16 enunciados y sus desarrollos

   Una sola pantalla: primero los cuatro temas tal como los da el curso,
   luego cada tema con sus ejercicios. #/ejercicios/7 baja al ejercicio 7
   y #/ejercicios/III al tema III; no hay pantalla por ejercicio porque
   leer los vecinos es parte de practicar. Cada ficha termina con su
   desarrollo por partes, plegado (views/desarrollo.js).
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { TEMAS, CURSO } from '../../content/temario.js';
import { EJERCICIOS } from '../../content/ejercicios.js';
import { parte } from '../../content/index.js';
import { PASADAS, etiquetaPasada } from '../../content/pasadas.js';
import { grupoDe } from '../../content/memoria.js';
import { resaltar } from './comun.js';
import { chipsMateria } from './bloques.js';
import { desarrolloHTML } from './desarrollo.js';
import { compactoPlegadoHTML } from './compacto.js';
import { hrefGol } from './items.js';

const dos = n => String(n).padStart(2, '0');

/** El puente a las secciones de repaso: su tarjeta de gol y, si salió en
    una prueba con el mismo enunciado, ese problema (en la I3, ninguno). */
function repasoHTML(e) {
  const g = grupoDe('ej:' + e.n);
  const salio = PASADAS.filter(p => p.gemelo === e.n);
  if (!g && !salio.length) return '';
  return `<footer class="ej-memoria">
    <span class="etq">Repaso</span>
    ${g ? `<a class="chip chip-parte" href="${hrefGol('ej:' + e.n)}">Su gol · grupo ${g.id}, ${g.nombre}</a>` : ''}
    ${salio.map(p => `<a class="chip chip-parte" href="#/pasadas/${p.id}">Salió en ${etiquetaPasada(p)} · ${p.puntos} pts</a>`).join('')}
  </footer>`;
}

function fichaHTML(e) {
  return `<article class="ej esquinas" id="ej-${e.n}">
    <header class="ej-cab">
      <a class="ej-num" href="#/ejercicios/${e.n}" aria-label="Ejercicio ${e.n}">${dos(e.n)}</a>
      <div class="ej-cab-txt">
        <h3 class="ej-tit">${mdInline(e.titulo)}</h3>
        <div class="ej-meta">
          <span class="etq ej-fuente">${e.fuente ? e.fuente : 'Enunciado del temario'}</span>
          ${e.puntos ? `<span class="etq ej-puntos">${e.puntos} pts</span>` : ''}
        </div>
      </div>
    </header>
    <div class="ej-enunciado">${md(e.md)}</div>
    ${e.pista ? `<details class="ej-pista">
      <summary><span class="b-demo-flecha" aria-hidden="true">▸</span><span class="etq">Indicación del libro</span></summary>
      <div class="ej-pista-cuerpo">${md(e.pista)}</div>
    </details>` : ''}
    ${e.usa && e.usa.length ? `<footer class="ej-usa">
      <span class="etq">Materia que conviene tener delante</span>
      <div class="ej-usa-chips">${chipsMateria(e.usa)}</div>
    </footer>` : ''}
    ${repasoHTML(e)}
    ${compactoPlegadoHTML('ej:' + e.n)}
    ${desarrolloHTML(e)}
  </article>`;
}

export function vistaEjercicios(host, destino) {
  host.innerHTML = `
  <div class="pagina">
    <header class="cab-pagina">
      <div class="etq">${CURSO.sigla} · ${CURSO.nombre}</div>
      <h1 class="titulo-display">Ejercicios</h1>
      <p class="cab-bajada">${CURSO.documento}: los ${TEMAS.length} temas que evalúa la Interrogación 3 y sus ${EJERCICIOS.length} ejercicios. Los que el temario solo cita del libro están traducidos enteros. Cada uno trae su desarrollo por partes, con los teoremas que usa, y el desarrollo compacto; van plegados, para intentarlo antes.</p>
    </header>

    <section class="temario esquinas" aria-label="Temario">
      <div class="etq temario-etq">Temario · La Interrogación 3 evaluará</div>
      <ol class="temario-lista">
        ${TEMAS.map(t => {
          const n = EJERCICIOS.filter(e => e.tema === t.id).length;
          return `<li class="temario-item">
            <a class="temario-num" href="#/ejercicios/${t.id}">(${t.id})</a>
            <div class="temario-txt">
              <div class="temario-tit">${mdInline(t.titulo)}</div>
              <div class="temario-meta">
                <span class="etq">${t.fuente}</span>
                <span class="etq">${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}</span>
              </div>
            </div>
          </li>`;
        }).join('')}
      </ol>
    </section>

    ${TEMAS.map(t => `
    <section class="tema" id="tema-${t.id}">
      <header class="tema-cab">
        <span class="tema-id">${t.id}</span>
        <div>
          <div class="etq">Ejercicios sobre el tema (${t.id})</div>
          <h2 class="tema-tit">${mdInline(t.titulo)}</h2>
          <div class="tema-materia">
            <span class="etq">Leer antes</span>
            ${t.partes.map(id => parte(id)).filter(Boolean)
              .map(p => `<a class="chip chip-parte" href="#/materia/${p.id}">§${p.num} ${mdInline(p.titulo)}</a>`).join('')}
          </div>
        </div>
      </header>
      <div class="tema-ejercicios">
        ${EJERCICIOS.filter(e => e.tema === t.id).map(fichaHTML).join('')}
      </div>
    </section>`).join('')}
  </div>`;

  tipografiar([host]).then(() => {
    if (!destino) return;
    const esTema = TEMAS.some(t => t.id === destino);
    resaltar(host, esTema ? `tema-${destino}` : `ej-${destino}`);
  });
}
