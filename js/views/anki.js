/* ============================================================
   views/anki.js — el Anki: ¿de dónde es este enunciado?

   Una tarjeta por ejercicio: al frente, SOLO el enunciado; al dorso, de
   dónde es —«Propuestos del profesor · P12», «I2 2020 · P3», «Examen
   2021 · P1 (c)»—, con su título, su gemelo si lo tiene y los enlaces a
   su desarrollo y a su gol. Como en Anki: «La sabía» la saca del mazo;
   «Otra vez» la devuelve unas cartas más atrás.

   Sin memoria: el mazo vive en este módulo mientras la pestaña está
   abierta (se puede ir a un desarrollo y volver sin perder la ronda) y
   nada se guarda; al recargar, se baraja desde cero. Tres mazos, cada uno
   con su ruta: #/anki (todos), #/anki/propuestos y #/anki/pasadas.
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { EJERCICIOS } from '../../content/ejercicios.js';
import { PASADAS, prueba, pasada } from '../../content/pasadas.js';
import { item, hrefGol } from './items.js';
import { noEncontrado } from './comun.js';

const PROPUESTOS = EJERCICIOS.map(e => 'ej:' + e.n);
const DE_PRUEBAS = PASADAS.map(p => 'pp:' + p.id);

export const MAZOS = [
  { id: 'todos', ruta: '#/anki', nombre: 'Todo el mazo', corto: 'Todos', refs: PROPUESTOS.concat(DE_PRUEBAS) },
  { id: 'propuestos', ruta: '#/anki/propuestos', nombre: 'Propuestos del profesor', corto: 'Propuestos', refs: PROPUESTOS },
  { id: 'pasadas', ruta: '#/anki/pasadas', nombre: 'Pruebas pasadas', corto: 'Pasadas', refs: DE_PRUEBAS }
];

/* La ronda en curso. «Otra vez» devuelve la tarjeta tantas cartas atrás. */
const ATRAS = 3;
const est = { mazo: null, cola: [], total: 0, primera: 0, costaron: new Set(), volteada: false };

function barajar(xs) {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function nuevaRonda(refs) {
  est.cola = barajar(refs);
  est.total = refs.length;
  est.primera = 0;
  est.costaron = new Set();
  est.volteada = false;
}

/* ------------------------------------------------------------ la respuesta */

/** De dónde es: { origen: 'I2 2020', num: 'P3', detalle }. */
function respuesta(ref) {
  const it = item(ref);
  if (it.tipo === 'ej') {
    return { origen: 'Propuestos del profesor', num: 'P' + it.obj.n,
      detalle: `Ejercicio ${it.obj.n} del temario · tema (${it.tema})` };
  }
  const p = it.obj;
  const pr = prueba(p.prueba);
  return { origen: pr.corto.replace(' · ', ' '), num: p.num + (p.parte ? ' ' + p.parte : ''),
    detalle: `${pr.nombre} · ${pr.semestre} · ${p.puntos} pts` };
}

/** El gemelo (el mismo problema en el temario y en una prueba), o null. */
function gemeloDe(ref) {
  if (ref.indexOf('ej:') === 0) {
    const p = PASADAS.find(x => x.gemelo === Number(ref.slice(3)));
    return p ? 'pp:' + p.id : null;
  }
  const p = pasada(ref.slice(3));
  return p && p.gemelo ? 'ej:' + p.gemelo : null;
}

const sinEspacios = s => String(s).replace(/\s+/g, '');

/** Si el gemelo dice LO MISMO, palabra por palabra, valen las dos respuestas. */
function gemeloHTML(ref) {
  const g = gemeloDe(ref);
  if (!g) return '';
  const r = respuesta(g);
  const quien = `<b>${r.origen} · ${r.num}</b>`;
  return sinEspacios(item(g).obj.md) === sinEspacios(item(ref).obj.md)
    ? `<p class="anki-gemelo">El mismo enunciado, palabra por palabra, es también ${quien}: valen las dos respuestas.</p>`
    : `<p class="anki-gemelo">Gemelo: ${quien}, el mismo problema con otra redacción.</p>`;
}

/* ------------------------------------------------------------ la tarjeta */

/** La tarjeta de un ejercicio, con sus dos caras (la de atrás, oculta). */
export function cartaHTML(ref) {
  const it = item(ref);
  const r = respuesta(ref);
  return `<div class="anki-carta esquinas">
    <div class="anki-carta-in">
      <section class="anki-cara anki-frente" aria-label="El enunciado">
        <div class="anki-cara-etq">¿De dónde es este enunciado?</div>
        <div class="anki-enunciado">${md(it.obj.md)}</div>
        <div class="anki-pista">Clic o espacio: dar vuelta</div>
      </section>
      <section class="anki-cara anki-dorso" aria-label="De dónde es" aria-hidden="true">
        <div class="anki-cara-etq">Es de</div>
        <div class="anki-origen">${r.origen}</div>
        <div class="anki-num">${r.num}</div>
        <div class="anki-tit">${mdInline(it.titulo)}</div>
        <div class="anki-detalle">${r.detalle}</div>
        ${gemeloHTML(ref)}
        <div class="anki-enlaces">
          <a class="anki-ir" href="${it.href}">Enunciado y desarrollo →</a>
          <a class="anki-ir" href="${hrefGol(ref)}">Su gol en la memoria →</a>
        </div>
      </section>
    </div>
  </div>
  <div class="anki-acciones">
    <button class="btn lleno anki-voltear" type="button">Dar vuelta</button>
    <button class="btn anki-otra" type="button">↺ Otra vez</button>
    <button class="btn lleno anki-sabia" type="button">✓ La sabía</button>
  </div>`;
}

function finHTML() {
  const c = est.costaron.size;
  const resto = !c ? '¡Todas a la primera!'
    : c === 1 ? 'Una costó: la repetiste hasta saberla.'
    : `${c} costaron: las repetiste hasta saberlas.`;
  return `<div class="anki-fin esquinas">
    <div class="etq">Mazo terminado · a la primera</div>
    <div class="anki-fin-num">${est.primera}<span>/${est.total}</span></div>
    <p class="anki-fin-txt">${resto}</p>
    <div class="anki-acciones">
      <button class="btn lleno anki-barajar" type="button">Barajar de nuevo</button>
      ${c ? `<button class="btn anki-repasar" type="button">Solo las que costaron · ${c}</button>` : ''}
    </div>
  </div>`;
}

/* Con espacios que no parten: «costaron» no queda en una línea y su número en otra. */
function cuentaTexto() {
  const nb = '\u00a0';
  if (!est.cola.length) return `${est.total} de${nb}${est.total} hechas`;
  return `Quedan${nb}${est.cola.length} · a la primera${nb}${est.primera} · costaron${nb}${est.costaron.size}`;
}

/* ------------------------------------------------------------ jugar */

function voltear(raiz) {
  const mesa = raiz.querySelector('.anki-mesa');
  if (!mesa || !est.cola.length) return;
  est.volteada = !est.volteada;
  mesa.classList.toggle('volteada', est.volteada);
  const frente = mesa.querySelector('.anki-frente');
  const dorso = mesa.querySelector('.anki-dorso');
  if (frente) frente.setAttribute('aria-hidden', String(est.volteada));
  if (dorso) dorso.setAttribute('aria-hidden', String(!est.volteada));
}

function otraVez(raiz) {
  if (!est.volteada || !est.cola.length) return;
  const ref = est.cola.shift();
  est.costaron.add(ref);
  est.cola.splice(Math.min(ATRAS, est.cola.length), 0, ref);
  pintarMesa(raiz, true);
}

function laSabia(raiz) {
  if (!est.volteada || !est.cola.length) return;
  const ref = est.cola.shift();
  if (!est.costaron.has(ref)) est.primera++;
  pintarMesa(raiz, true);
}

function deNuevo(raiz, refs) {
  nuevaRonda(refs);
  pintarMesa(raiz, true);
}

function pintarMesa(raiz, mover) {
  est.volteada = false;
  const mesa = raiz.querySelector('.anki-mesa');
  const cuenta = raiz.querySelector('.anki-cuenta');
  if (cuenta) cuenta.textContent = cuentaTexto();
  if (!mesa) return;
  mesa.classList.remove('volteada');
  mesa.innerHTML = est.cola.length ? cartaHTML(est.cola[0]) : finHTML();

  const en = (sel, fn) => mesa.querySelectorAll(sel).forEach(b => b.addEventListener('click', fn));
  en('.anki-carta', ev => {
    // Un enlace del dorso navega; y si se está seleccionando texto, no se gira.
    if (ev.target && ev.target.closest && ev.target.closest('a')) return;
    const sel = window.getSelection && window.getSelection();
    if (sel && String(sel).length) return;
    voltear(raiz);
  });
  en('.anki-voltear', () => voltear(raiz));
  en('.anki-otra', () => otraVez(raiz));
  en('.anki-sabia', () => laSabia(raiz));
  en('.anki-barajar', () => deNuevo(raiz, mazoActual().refs));
  en('.anki-repasar', () => deNuevo(raiz, [...est.costaron]));

  tipografiar([mesa]);
  if (mover) {
    mesa.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const primero = mesa.querySelector('.anki-voltear') || mesa.querySelector('.anki-barajar');
    if (primero) primero.focus({ preventScroll: true });
  }
}

const mazoActual = () => MAZOS.find(m => m.id === est.mazo) || MAZOS[0];

/* Las teclas se ponen una vez y solo actúan si el Anki está en pantalla.
   Espacio no se toca sobre un botón o un enlace: ahí ya hace lo suyo. */
let conTeclas = false;
function ponerTeclas() {
  if (conTeclas) return;
  conTeclas = true;
  window.addEventListener('keydown', ev => {
    const raiz = document.querySelector('.anki');
    if (!raiz || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const t = ev.target;
    const tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || (t && t.isContentEditable)) return;
    if (ev.key === ' ' && tag !== 'BUTTON' && tag !== 'A') { ev.preventDefault(); voltear(raiz); }
    else if (ev.key === 'ArrowLeft' && est.volteada) { ev.preventDefault(); otraVez(raiz); }
    else if (ev.key === 'ArrowRight' && est.volteada) { ev.preventDefault(); laSabia(raiz); }
  });
}

/* ------------------------------------------------------------ la pantalla */

export function vistaAnki(host, id) {
  const mazo = MAZOS.find(m => m.id === (id || 'todos'));
  if (!mazo) {
    return noEncontrado(host, {
      que: 'Ese mazo no existe',
      sub: `Hay ${MAZOS.length} mazos: ${MAZOS.map(m => m.nombre.toLowerCase()).join(', ')}.`,
      volver: '#/anki', volverTxt: 'Ir al Anki'
    });
  }
  // Otro mazo, ronda nueva; el mismo, se sigue donde se quedó.
  if (est.mazo !== mazo.id) {
    est.mazo = mazo.id;
    nuevaRonda(mazo.refs);
  }

  host.innerHTML = `
  <div class="pagina anki">
    <header class="cab-pagina">
      <div class="etq">Anki · ${PROPUESTOS.length} propuestos y ${DE_PRUEBAS.length} de pruebas pasadas · nada se guarda</div>
      <h1 class="titulo-display">Anki</h1>
      <p class="cab-bajada">Te muestro un enunciado y tú dices de dónde es —«Propuestos del profesor · P12», «I2 2020 · P3», «Examen 2021 · P1 (c)»— antes de dar vuelta la tarjeta. Si la sabías, sale del mazo; si no, vuelve unas cartas después. Sin memoria: nada se guarda, y al recargar la página el mazo se baraja desde cero.</p>
    </header>

    <div class="anki-barra">
      <nav class="anki-mazos" aria-label="Mazos">
        ${MAZOS.map(m => `<a class="anki-mazo${m.id === mazo.id ? ' activa' : ''}" href="${m.ruta}">${m.corto} · ${m.refs.length}</a>`).join('')}
      </nav>
      <button class="btn anki-barajar" type="button">Barajar</button>
    </div>

    <div class="etq anki-cuenta" aria-live="polite">${cuentaTexto()}</div>
    <div class="anki-mesa"></div>

    <p class="anki-atajos"><kbd>Espacio</kbd> dar vuelta · <kbd>←</kbd> otra vez · <kbd>→</kbd> la sabía</p>
  </div>`;

  const raiz = host.querySelector('.anki');
  if (!raiz) return;
  const barajarBtn = raiz.querySelector('.anki-barra .anki-barajar');
  if (barajarBtn) barajarBtn.addEventListener('click', () => deNuevo(raiz, mazo.refs));
  pintarMesa(raiz, false);
  ponerTeclas();
}
