/* ============================================================
   views/pasadas.js — las pruebas pasadas que caen en la I3, resueltas

   Una sola pantalla, como la de ejercicios: arriba, qué entra de cada
   prueba (en puntos); luego cada prueba con sus problemas —enunciado de la
   prueba y desarrollo nuestro, plegado— y al pie lo que no entra, con el
   motivo. #/pasadas/ex-2020 baja a una prueba y #/pasadas/ex-2020-p2 a un
   problema.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { PRUEBAS, PASADAS, FUERA, prueba, pasada } from '../../content/pasadas.js';
import { ejercicio } from '../../content/ejercicios.js';
import { tema } from '../../content/temario.js';
import { grupoDe } from '../../content/memoria.js';
import { chipsMateria } from './bloques.js';
import { desarrolloDeHTML } from './desarrollo.js';
import { compactoPlegadoHTML } from './compacto.js';
import { resaltar } from './comun.js';
import { hrefGol } from './items.js';

const deLaPrueba = id => PASADAS.filter(p => p.prueba === id);
const fueraDe = id => FUERA.filter(f => f.prueba === id);
const suma = (xs) => xs.reduce((s, x) => s + (x.puntos || 0), 0);

/** Los puntos de un problema de varias partes cuentan una vez por parte. */
function resumenHTML() {
  return `<section class="temario pp-resumen esquinas" aria-label="Qué entra de cada prueba">
    <div class="etq temario-etq">Qué entra de cada prueba en esta I3</div>
    <ol class="temario-lista">
      ${PRUEBAS.map(pr => {
        const dentro = suma(deLaPrueba(pr.id));
        const n = deLaPrueba(pr.id).length;
        const pct = Math.round((100 * dentro) / pr.total);
        return `<li class="temario-item">
          <a class="temario-num pp-resumen-sigla" href="#/pasadas/${pr.id}">${pr.sigla}</a>
          <div class="temario-txt">
            <div class="temario-tit">${pr.nombre} · ${pr.semestre}</div>
            <div class="pp-barra" aria-hidden="true"><i style="width:${pct}%"></i></div>
            <div class="temario-meta">
              <span class="etq">${n} ${n === 1 ? 'problema' : 'problemas'}</span>
              <span class="etq">${dentro} de ${pr.total} pts</span>
            </div>
          </div>
        </li>`;
      }).join('')}
    </ol>
  </section>`;
}

function fichaHTML(p) {
  const t = tema(p.tema);
  const gem = p.gemelo ? ejercicio(p.gemelo) : null;
  const g = grupoDe('pp:' + p.id);
  /* El veredicto de un «cierto o falso» NO va en la cabecera: es la
     respuesta, y va dentro del desarrollo plegado. */
  return `<article class="ej esquinas" id="pp-${p.id}">
    <header class="ej-cab">
      <a class="ej-num pp-num" href="#/pasadas/${p.id}" aria-label="Problema ${p.num}${p.parte ? ' ' + p.parte : ''}">${p.num}${p.parte ? `<span class="pp-num-parte">${p.parte}</span>` : ''}</a>
      <div class="ej-cab-txt">
        <h3 class="ej-tit">${mdInline(p.titulo)}</h3>
        <div class="ej-meta">
          <span class="etq ej-fuente">${prueba(p.prueba).corto} · ${p.num}${p.parte ? ' ' + p.parte : ''}</span>
          <span class="etq ej-puntos">${p.puntos} pts</span>
          ${t ? `<a class="etq pp-tema" href="#/ejercicios/${t.id}">Tema (${t.id}) · ${mdInline(t.corto)}</a>` : ''}
        </div>
      </div>
    </header>
    <div class="ej-enunciado">${md(p.md)}</div>
    ${p.usa && p.usa.length ? `<footer class="ej-usa">
      <span class="etq">Materia que conviene tener delante</span>
      <div class="ej-usa-chips">${chipsMateria(p.usa)}</div>
    </footer>` : ''}
    <footer class="ej-memoria">
      <span class="etq">Repaso</span>
      ${g ? `<a class="chip chip-parte" href="${hrefGol('pp:' + p.id)}">Su gol · grupo ${g.id}, ${g.nombre}</a>` : ''}
      ${gem ? `<a class="chip chip-parte" href="#/ejercicios/${gem.n}">Mismo enunciado: Ejercicio ${gem.n}</a>` : ''}
    </footer>
    ${compactoPlegadoHTML('pp:' + p.id)}
    ${desarrolloDeHTML(p.des, 'pp-' + p.id)}
  </article>`;
}

function fueraHTML(id) {
  const fs = fueraDe(id);
  if (!fs.length) return '';
  return `<aside class="pp-fuera" aria-label="Lo que no entra">
    <div class="etq">No entra en esta I3 · ${suma(fs)} pts</div>
    <ul class="pp-fuera-lista">
      ${fs.map(f => `<li>
        <span class="pp-fuera-num">${f.num}${f.parte ? ' ' + f.parte : ''}</span>
        <span class="pp-fuera-tit">${mdInline(f.titulo)} <span class="pp-fuera-pts">${f.puntos} pts</span></span>
        <span class="pp-fuera-por">${f.porque}</span>
      </li>`).join('')}
    </ul>
  </aside>`;
}

function pruebaHTML(pr) {
  const ps = deLaPrueba(pr.id);
  return `<section class="tema" id="prueba-${pr.id}">
    <header class="tema-cab">
      <span class="tema-id pp-id">${pr.sigla.replace('·', '<br>')}</span>
      <div>
        <div class="etq">${pr.nombre} · ${pr.semestre}</div>
        <h2 class="tema-tit">${pr.corto}: ${ps.length} ${ps.length === 1 ? 'problema entra' : 'problemas entran'} en esta I3</h2>
        <div class="tema-materia">
          <span class="etq">${suma(ps)} de ${pr.total} pts</span>
          ${ps.map(p => `<a class="chip chip-mini" href="#/pasadas/${p.id}">${p.num}${p.parte ? ' ' + p.parte : ''}</a>`).join('')}
        </div>
      </div>
    </header>
    <div class="tema-ejercicios">${ps.map(fichaHTML).join('')}</div>
    ${fueraHTML(pr.id)}
  </section>`;
}

export function vistaPasadas(host, destino) {
  const total = PASADAS.length;
  host.innerHTML = `
  <div class="pagina">
    <header class="cab-pagina">
      <div class="etq">Pruebas pasadas · I2 y exámenes de 2020 y 2021</div>
      <h1 class="titulo-display">Pasadas</h1>
      <p class="cab-bajada">De las I2 y los exámenes de 2020 y 2021, los ${total} problemas cuyo contenido evalúa esta I3 (Cap. 3.1 y 3.3, Cap. 6.1 y 6.3), con el enunciado de la prueba y un desarrollo por partes, plegado. Ninguno repite un enunciado del temario, pero varios son primos de un ejercicio (ver la memoria). Lo que es de otros capítulos queda al pie de cada prueba, con el motivo. Los desarrollos son <span class="marca-estudio">notas de estudio</span>: no son la pauta del profesor.</p>
    </header>

    ${resumenHTML()}

    ${PRUEBAS.map(pruebaHTML).join('')}
  </div>`;

  tipografiar([host]).then(() => {
    if (!destino) return;
    if (prueba(destino)) resaltar(host, `prueba-${destino}`);
    else if (pasada(destino)) resaltar(host, `pp-${destino}`);
  });
}
