/* ============================================================
   views/ejercicios.js — los campamentos: el temario y sus ejercicios,
   cada uno con su desarrollo por partes (plegado en su tarjeta)

   Una pestaña por tema, con un indicador que se desliza. Al
   cambiar de tema las fichas salen hacia un lado y entran las del otro,
   en la dirección del cambio; el hash se actualiza sin repintar la página
   (replaceState no dispara el router), así el enlace sigue siendo
   compartible: #/ejercicios/III abre el tercer campamento.

   Los chips «Materia que conviene tener delante» no sacan de la página:
   abren el teorema en el cajón (lo intercepta app.js).
   ============================================================ */

import { mdInline, tipografiar } from '../../../js/math.js';
import { chipsMateria } from '../../../js/views/bloques.js';
import { resaltar } from '../../../js/views/comun.js';
import { parte } from '../../../content/index.js';
import { TEMAS, CURSO, tema } from '../../../content/temario.js';
import { EJERCICIOS, ejercicio } from '../../../content/ejercicios.js';
import { ejercicioHTML } from './fichas.js';
import * as ui from '../sonido/interfaz.js';

function panelHTML(t) {
  const ejs = EJERCICIOS.filter(e => e.tema === t.id);
  return `<section class="ex-tema" data-tema="${t.id}" role="tabpanel" aria-labelledby="pestana-${t.id}" id="tema-${t.id}">
    <header class="ex-tema-cab">
      <div class="etq">Tema ${t.id} · ${t.fuente}</div>
      <h2 class="ex-tema-tit">${mdInline(t.titulo)}</h2>
      <div class="ex-tema-leer">
        <span class="etq">Leer antes</span>
        ${t.partes.map(id => parte(id)).filter(Boolean)
          .map(p => `<a class="chip chip-parte" href="#/materia/${p.id}">${p.num} · ${mdInline(p.corto || p.titulo)}</a>`).join('')}
      </div>
    </header>
    <div class="ex-rejilla">
      ${ejs.map(e => ejercicioHTML(e, { chips: chipsMateria(e.usa) })).join('') || '<p class="ex-vacio etq">Aún sin ejercicios: el profesor no los ha publicado.</p>'}
    </div>
  </section>`;
}

export function vistaEjercicios(host, destino) {
  const ej = destino && /^\d+$/.test(String(destino)) ? ejercicio(destino) : null;
  let actual = ej ? ej.tema : (tema(destino) ? destino : TEMAS[0].id);

  host.innerHTML = `
  <div class="ex">
    <header class="ex-cab">
      <div class="etq">${CURSO.sigla} · ${CURSO.nombre}</div>
      <h1 class="ex-titulo">Los campamentos</h1>
      <p class="ex-bajada">${CURSO.documento}. ${TEMAS.length} temas provisionales; los ejercicios del profesor aún no se han publicado y llegarán aquí con su desarrollo por partes.</p>
    </header>
    <div class="ex-pestanas" role="tablist" aria-label="Temas de la I3">
      ${TEMAS.map((t, k) => {
        const n = EJERCICIOS.filter(e => e.tema === t.id).length;
        return `<button class="ex-pestana" role="tab" type="button" id="pestana-${t.id}" data-tema="${t.id}" data-k="${k}"
            aria-selected="${t.id === actual}" aria-controls="tema-${t.id}">
          <span class="ex-pestana-id">${t.id}</span>
          <span class="ex-pestana-txt">${mdInline(t.corto)}</span>
          <span class="ex-pestana-n">${n}</span>
        </button>`;
      }).join('')}
      <span class="ex-indicador" aria-hidden="true"></span>
    </div>
    <div class="ex-escenario">${panelHTML(tema(actual))}</div>
  </div>`;

  const escenario = host.querySelector('.ex-escenario');
  const pestanas = [...host.querySelectorAll('.ex-pestana')];
  const indicador = host.querySelector('.ex-indicador');

  const moverIndicador = () => {
    const b = pestanas.find(x => x.dataset.tema === actual);
    if (!b || !indicador.style || !b.getBoundingClientRect) return;
    const base = b.parentElement ? b.parentElement.getBoundingClientRect() : { left: 0 };
    const r = b.getBoundingClientRect();
    const tira = b.parentElement;
    const izq = r.left - base.left + (tira ? tira.scrollLeft || 0 : 0);
    indicador.style.transform = `translateX(${izq.toFixed(1)}px)`;
    indicador.style.width = r.width.toFixed(1) + 'px';
    // En móvil la tira desborda: que la pestaña activa quede a la vista.
    if (tira && tira.scrollWidth > tira.clientWidth) {
      tira.scrollLeft = Math.max(0, izq - (tira.clientWidth - r.width) / 2);
    }
  };

  const cambiar = (nuevo) => {
    if (nuevo === actual) return;
    const de = TEMAS.findIndex(t => t.id === actual), a = TEMAS.findIndex(t => t.id === nuevo);
    const dir = a > de ? 1 : -1;
    actual = nuevo;
    pestanas.forEach(b => b.setAttribute('aria-selected', String(b.dataset.tema === actual)));
    moverIndicador();
    const viejo = escenario.firstElementChild;
    if (viejo && viejo.classList) viejo.classList.add(dir > 0 ? 'sale-izq' : 'sale-der');
    setTimeout(() => {
      escenario.innerHTML = panelHTML(tema(actual));
      const nuevoPanel = escenario.firstElementChild;
      if (nuevoPanel && nuevoPanel.classList) nuevoPanel.classList.add(dir > 0 ? 'entra-der' : 'entra-izq');
      tipografiar([escenario]);
    }, 220);
    ui.nota(a + 2);
    if (history.replaceState) history.replaceState(null, '', '#/ejercicios/' + actual);
  };

  pestanas.forEach(b => b.addEventListener('click', () => cambiar(b.dataset.tema)));
  // Teclado en la lista de pestañas: ← → como pide el patrón ARIA.
  pestanas.forEach(b => b.addEventListener('keydown', ev => {
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    ev.preventDefault();
    ev.stopPropagation();
    const k = TEMAS.findIndex(t => t.id === actual) + (ev.key === 'ArrowRight' ? 1 : -1);
    const t = TEMAS[(k + TEMAS.length) % TEMAS.length];
    cambiar(t.id);
    const nb = pestanas.find(x => x.dataset.tema === t.id);
    if (nb && nb.focus) nb.focus();
  }));
  moverIndicador();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(moverIndicador);
  window.addEventListener('resize', moverIndicador);

  const listo = tipografiar([host]).then(() => { if (ej) resaltar(host, 'ej-' + ej.n); });
  return { listo, limpiar() { window.removeEventListener('resize', moverIndicador); } };
}
