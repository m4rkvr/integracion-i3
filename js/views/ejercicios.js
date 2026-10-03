/* ============================================================
   views/ejercicios.js — el temario de la I3, los 15 enunciados y sus desarrollos

   Una sola pantalla: primero los cinco temas tal como los da el curso,
   luego cada tema con sus ejercicios. #/ejercicios/7 baja al ejercicio 7
   y #/ejercicios/III al tema III; no hay pantalla por ejercicio porque
   leer los vecinos es parte de practicar. Cada ficha termina con su
   desarrollo por partes, plegado (views/desarrollo.js).
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { TEMAS, CURSO } from '../../content/temario.js';
import { EJERCICIOS } from '../../content/ejercicios.js';
import { parte } from '../../content/index.js';
import { resaltar } from './comun.js';
import { chipsMateria } from './bloques.js';
import { desarrolloHTML } from './desarrollo.js';

const dos = n => String(n).padStart(2, '0');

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
    ${desarrolloHTML(e)}
  </article>`;
}

export function vistaEjercicios(host, destino) {
  host.innerHTML = `
  <div class="pagina">
    <header class="cab-pagina">
      <div class="etq">${CURSO.sigla} · ${CURSO.nombre}</div>
      <h1 class="titulo-display">Ejercicios</h1>
      <p class="cab-bajada">${CURSO.documento}. ${EJERCICIOS.length ? `Los ${TEMAS.length} temas y sus ${EJERCICIOS.length} ejercicios, cada uno con su desarrollo por partes, plegado, para intentarlo antes.` : `Los ${TEMAS.length} temas siguen las secciones del capítulo; los ejercicios del profesor aún no se han publicado y se añadirán aquí, cada uno con su desarrollo por partes.`}</p>
    </header>

    <section class="temario esquinas" aria-label="Temario">
      <div class="etq temario-etq">Temario provisional · Interrogación 3</div>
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
        ${EJERCICIOS.filter(e => e.tema === t.id).map(fichaHTML).join('') || '<p class="tema-vacio etq">Aún sin ejercicios: el profesor no los ha publicado.</p>'}
      </div>
    </section>`).join('')}
  </div>`;

  tipografiar([host]).then(() => {
    if (!destino) return;
    const esTema = TEMAS.some(t => t.id === destino);
    resaltar(host, esTema ? `tema-${destino}` : `ej-${destino}`);
  });
}
