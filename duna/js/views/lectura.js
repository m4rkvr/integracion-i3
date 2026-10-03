/* ============================================================
   views/lectura.js — una etapa de la travesía

   Tres columnas en pantalla ancha:
     · el RIEL: la ruta de la etapa, un nodo por definición/resultado/
       ejemplo; se rellena con el scroll y marca el bloque que se lee;
     · el CUERPO: los bloques de siempre (views/bloques.js, el mismo HTML
       que la versión clásica) que emergen de la arena al entrar en
       pantalla, con las demostraciones paso a paso;
     · el CONTEXTO, que sigue al bloque activo: en qué se apoya (fichas
       con el enunciado) y qué ejercicios lo usan (se abren en el cajón).
   En pantalla estrecha el riel pasa a barra de progreso y el contexto
   se esconde (cada resultado ya lleva sus chips «Se apoya en»).
   ============================================================ */

import { mdInline, tipografiar } from '../../../js/math.js';
import { bloqueHTML } from '../../../js/views/bloques.js';
import { noEncontrado, resaltar } from '../../../js/views/comun.js';
import { PARTES, parte, REFS } from '../../../content/index.js';
import { EJERCICIOS } from '../../../content/ejercicios.js';
import { VISITADAS } from '../estado.js';
import { emerger, espiar, destapar } from '../revelar.js';
import { pasoAPaso } from './demos.js';
import { montarFiguras } from '../../../js/viz/figuras.js';
import { llenar, etiqueta } from './fichas.js';
import * as ui from '../sonido/interfaz.js';

function citables(p) {
  return p.bloques.filter(b => b.id && (b.t === 'def' || b.t === 'thm' || b.t === 'ejemplo' || b.t === 'fig'));
}

function nombreDe(b) {
  if (b.t === 'def') return b.nombre;
  if (b.t === 'ejemplo') return b.titulo;
  if (b.t === 'fig') return b.corto || b.titulo;
  return b.nombre || '';
}

/* En el riel, una visualización se anuncia como tal (no es un resultado del libro). */
function rotuloNodo(b) {
  return b.t === 'fig' ? 'Visualización' : etiqueta(b.id);
}

function ejerciciosDe(p) {
  const ids = new Set([p.id, ...p.bloques.filter(b => b.id).map(b => b.id)]);
  return EJERCICIOS.filter(e => (e.usa || []).some(u => ids.has(u)));
}

export function vistaLectura(host, id, ancla) {
  const p = parte(id);
  if (!p) {
    noEncontrado(host, {
      que: 'Esa etapa no existe',
      sub: `La travesía tiene ${PARTES.length} etapas, de la 1.1 a la ${PARTES[PARTES.length - 1].num}.`,
      volver: '#/materia', volverTxt: 'Ver la travesía'
    });
    return {};
  }
  VISITADAS.add(p.id);
  const i = PARTES.findIndex(x => x.id === id);
  const prev = PARTES[i - 1], sig = PARTES[i + 1];
  const sec = p.seccion;
  const nodos = citables(p);
  const ejs = ejerciciosDe(p);

  host.innerHTML = `
  <div class="le">
    <aside class="le-riel" aria-label="Ruta de la etapa">
      <a class="le-volver etq" href="#/materia">← La travesía</a>
      <div class="le-etapa">
        <span class="le-num">${p.num}</span>
        <span class="le-etapa-sec etq">§${sec.num} · ${mdInline(sec.titulo)}</span>
      </div>
      <div class="riel">
        <div class="riel-linea"><div class="riel-progreso"></div></div>
        <ol class="riel-lista">
          ${nodos.map(b => `<li><a class="riel-nodo" href="#/materia/${p.id}/${b.id}" data-ir="${b.id}">
            <span class="riel-punto" aria-hidden="true"></span>
            <span class="riel-txt"><span class="etq">${rotuloNodo(b)}</span>${nombreDe(b) ? `<span class="riel-nombre">${mdInline(nombreDe(b))}</span>` : ''}</span>
          </a></li>`).join('')}
        </ol>
      </div>
      <nav class="le-vecinas" aria-label="Etapas vecinas">
        ${prev ? `<a class="le-vecina" href="#/materia/${prev.id}"><span class="etq">← ${prev.num}</span>${mdInline(prev.corto || prev.titulo)}</a>` : '<span></span>'}
        ${sig ? `<a class="le-vecina sig" href="#/materia/${sig.id}"><span class="etq">${sig.num} →</span>${mdInline(sig.corto || sig.titulo)}</a>` : '<span></span>'}
      </nav>
    </aside>

    <article class="le-cuerpo">
      <header class="le-cab">
        <div class="etq le-miga">§${sec.num} · ${mdInline(sec.titulo)} · etapa ${i + 1} de ${PARTES.length}</div>
        <h1 class="le-titulo">${mdInline(p.titulo)}</h1>
        <p class="le-resumen">${mdInline(p.resumen)}</p>
      </header>
      <div class="le-bloques">
        ${p.bloques.map((b, k) => `<div class="le-bloque" data-k="${k}">${bloqueHTML(b)}</div>`).join('')}
      </div>
      <footer class="le-fin">
        ${ejs.length ? `<div class="le-fin-ejs">
          <div class="etq">Ejercicios del temario que pasan por aquí</div>
          <div class="le-fin-chips">${ejs.map(e => `<a class="chip" href="#/ejercicios/${e.n}" data-ref="ej:${e.n}">Ejercicio ${e.n} · ${mdInline(e.titulo)}</a>`).join('')}</div>
        </div>` : ''}
        ${sig
          ? `<a class="le-siguiente" href="#/materia/${sig.id}">
              <span class="etq">Siguiente etapa · ${sig.num}</span>
              <span class="le-siguiente-tit">${mdInline(sig.titulo)}</span>
              <span class="le-siguiente-flecha" aria-hidden="true">→</span>
            </a>`
          : `<a class="le-siguiente" href="#/ejercicios">
              <span class="etq">Fin de la travesía</span>
              <span class="le-siguiente-tit">A los ejercicios</span>
              <span class="le-siguiente-flecha" aria-hidden="true">→</span>
            </a>`}
      </footer>
    </article>

    <aside class="le-contexto" aria-label="Contexto del bloque que lees">
      <div class="ctx" aria-live="polite"></div>
    </aside>
  </div>`;

  pasoAPaso(host);
  const quitarFiguras = montarFiguras(host);
  const quitarEmerger = emerger(host, '.le-bloque', { alAparecer: () => ui.emerger() });

  // ---- riel y contexto: los sigue el bloque que se está leyendo
  const riel = [...host.querySelectorAll('.riel-nodo')];
  const ctx = host.querySelector('.ctx');
  const conId = nodos.map(b => host.querySelector('#' + (window.CSS && CSS.escape ? CSS.escape(b.id) : b.id))).filter(Boolean);
  let activo = null;
  const activar = (bid) => {
    if (bid === activo) return;
    activo = bid;
    riel.forEach(n => n.classList.toggle('activo', n.dataset.ir === bid));
    pintarContexto(ctx, bid, p);
  };
  const quitarEspia = espiar(conId, el => activar(el.id));
  if (nodos.length) activar(nodos[0].id);

  riel.forEach(n => n.addEventListener('click', ev => {
    ev.preventDefault();
    destapar(host, '.le-bloque');
    resaltar(host, n.dataset.ir);
    ui.clic();
  }));

  // ---- progreso del riel (y de la barra en móvil)
  const progreso = host.querySelector('.riel-progreso');
  const cuerpo = host.querySelector('.le-cuerpo');
  let pedido = 0;
  const medir = () => {
    pedido = 0;
    if (!cuerpo.getBoundingClientRect || !progreso.style) return;
    const r = cuerpo.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const f = Math.max(0, Math.min(1, (vh * 0.35 - r.top) / Math.max(1, r.height - vh * 0.5)));
    progreso.style.transform = `scaleY(${f.toFixed(4)})`;
    host.style && host.style.setProperty && host.style.setProperty('--progreso', f.toFixed(4));
  };
  const alScroll = () => { if (!pedido) pedido = requestAnimationFrame(medir) || 1; };
  window.addEventListener('scroll', alScroll, { passive: true });
  medir();

  const listo = tipografiar([host]).then(() => {
    if (ancla) { destapar(host, '.le-bloque'); resaltar(host, ancla); }
  });

  return {
    listo,
    irA(a) { destapar(host, '.le-bloque'); resaltar(host, a); },
    limpiar() {
      quitarEmerger(); quitarEspia(); quitarFiguras();
      window.removeEventListener('scroll', alScroll);
    }
  };
}

/* ------------------------------------------------------------ contexto */

function pintarContexto(ctx, bid, p) {
  if (!ctx) return;
  /* Una visualización: no cita nada del libro; se dice qué es y qué hacer con ella. */
  const fig = p && p.bloques.find(b => b.t === 'fig' && b.id === bid);
  if (fig) {
    ctx.classList.remove('entra');
    ctx.innerHTML = `
      <div class="etq ctx-etq">Ahora lees</div>
      <div class="ctx-actual"><span class="etq">Visualización</span><span class="ctx-nombre">${mdInline(fig.titulo)}</span></div>
      <p class="ctx-nada">Una nota de estudio, no del libro.${fig.uso ? ' ' + mdInline(fig.uso) : ''}</p>`;
    tipografiar([ctx]);
    void ctx.offsetWidth;
    ctx.classList.add('entra');
    return;
  }
  const e = REFS.get(bid);
  if (!e) return;
  const b = e.bloque;
  const apoyos = (b.usa || []).filter(u => REFS.has(u));
  const usan = EJERCICIOS.filter(x => (x.usa || []).indexOf(bid) !== -1);
  ctx.classList.remove('entra');
  ctx.innerHTML = `
    <div class="etq ctx-etq">Ahora lees</div>
    <div class="ctx-actual"><span class="etq">${etiqueta(bid)}</span>${nombreDe(b) ? `<span class="ctx-nombre">${mdInline(nombreDe(b))}</span>` : ''}</div>
    ${apoyos.length ? `<div class="ctx-seccion">
      <div class="etq ctx-etq">Se apoya en</div>
      ${apoyos.map(u => `<div class="ctx-ficha" role="button" tabindex="0" data-ref="${u}" aria-label="Abrir en el cajón"><div class="ctx-ficha-cuerpo" data-ficha="${u}"></div></div>`).join('')}
    </div>` : '<p class="ctx-nada">No cita nada anterior de este capítulo.</p>'}
    ${usan.length ? `<div class="ctx-seccion">
      <div class="etq ctx-etq">Lo usan</div>
      <div class="ctx-chips">${usan.map(x => `<a class="chip" href="#/ejercicios/${x.n}" data-ref="ej:${x.n}">Ejercicio ${x.n}</a>`).join('')}</div>
    </div>` : ''}`;
  ctx.querySelectorAll('[data-ficha]').forEach(n => llenar(n, n.dataset.ficha));
  tipografiar([ctx.querySelector('.ctx-actual')]);
  void ctx.offsetWidth;                     // reflow: que la transición arranque desde el estado de salida
  ctx.classList.add('entra');
}
