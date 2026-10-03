/* ============================================================
   transiciones.js — cómo se pasa de una pantalla a otra

   Cuatro maneras, y quien navega no elige cuál: pide un TIPO y aquí se
   decide según lo que hay (API de View Transitions, movimiento reducido):

     tormenta   un muro de polvo cruza la pantalla; en el pico, con todo
                tapado, se cambia la vista; espera a MathJax (máx. 0,8 s)
                para no destapar TeX crudo; y pasa.
     viaje /    con View Transitions: la página vieja se va hacia un lado y
     metamorfosis  entra la nueva (viaje), o el hito del mapa vuela a la
                cabecera de la lectura (metamorfosis). Sin la API: una
                tormenta ligera.
     fundido    con movimiento reducido o «Calma»: 130 ms y listo.
     inmediata  la primera pantalla, o cambios dentro de la misma.

   Dos invariantes que las pruebas comprueban tras CADA navegación:
     1. la vista nueva se pinta EXACTAMENTE una vez;
     2. al terminar no queda la capa de la tormenta atrapando clics.

   Nada de promesas en el camino crítico: la tormenta es una máquina de
   estados sobre reloj.js, que las pruebas avanzan fotograma a fotograma.
   Y un VIGÍA con setTimeout remata cualquier transición que no termine
   (pestaña oculta sin requestAnimationFrame, un error en una vista): la
   navegación no se puede perder nunca.

   Si llega otra navegación en medio: si la tormenta aún no ha pintado,
   pintará la ÚLTIMA; si ya pintó, la nueva espera y sale al terminar.
   ============================================================ */

import { cada, ahora } from './reloj.js';
import { quieto } from './estado.js';
import { pintarTormenta } from './escena/tormenta.js';

export const DURACION = { tormenta: 1150, ligera: 720, fundido: 130 };
const ESPERA_MAX = 800;

let lienzo = null, ctx = null, host = null;
let ganchos = {};
let enCurso = null;
let pendiente = null;
let contador = 0;
let pintadas = 0;
let W = 0, H = 0, dpr = 1;

export function iniciarTransiciones({ capa, vista, alEmpezar, alPico, alTerminar }) {
  lienzo = capa; host = vista;
  ctx = lienzo && lienzo.getContext ? lienzo.getContext('2d') : null;
  ganchos = { alEmpezar, alPico, alTerminar };
  capaActiva(false);
}

/** Lo que miran las pruebas. */
export function estadisticas() {
  return { pintadas, enCurso: enCurso ? enCurso.tipo : null, pendiente: !!pendiente };
}

/**
 * Pide una transición.
 *   tipo:    'tormenta' | 'viaje' | 'metamorfosis' | 'inmediata'
 *   dir:     +1 adelante, −1 atrás
 *   pintar:  () → resultado   (pinta la vista nueva; se llama UNA vez)
 *   esperar: (resultado, avisar) → llama a avisar() cuando la vista está lista
 *   el resto (modo, gusano…) viaja tal cual hasta los ganchos.
 */
export function transicion(peticion) {
  if (enCurso) {
    if (enCurso.tipo === 'tormenta' && !enCurso.pintado) {
      // Aún tapando: se pintará lo último que se pidió.
      Object.assign(enCurso, { pintar: peticion.pintar, esperar: peticion.esperar, modo: peticion.modo });
      return;
    }
    pendiente = peticion;
    return;
  }
  empezar(peticion);
}

function elegir(tipo) {
  if (tipo === 'inmediata') return { tipo: 'inmediata' };
  if (quieto()) return { tipo: 'fundido' };
  const vt = typeof document !== 'undefined' && typeof document.startViewTransition === 'function';
  if (tipo === 'viaje' || tipo === 'metamorfosis') {
    return vt ? { tipo: 'vt', clase: tipo } : { tipo: 'tormenta', ligera: true };
  }
  if (tipo === 'ligera') return { tipo: 'tormenta', ligera: true };
  return { tipo: 'tormenta' };
}

function empezar(p) {
  const e = elegir(p.tipo);
  const tr = Object.assign({}, p, e, {
    id: ++contador,
    pedido: p.tipo,
    dir: p.dir || 1,
    pintado: false, listo: false,
    t0: ahora()
  });
  tr.dur = tr.tipo === 'tormenta' ? (tr.ligera ? DURACION.ligera : DURACION.tormenta) : DURACION.fundido;
  enCurso = tr;
  tr.vigia = setTimeout(() => { if (enCurso === tr) terminar(tr); }, tr.dur + ESPERA_MAX + 2500);
  avisarGancho('alEmpezar', tr);

  if (tr.tipo === 'inmediata') { pintarUna(tr); terminar(tr); return; }
  if (tr.tipo === 'fundido') { fundido(tr); return; }
  if (tr.tipo === 'vt') { conViewTransition(tr); return; }
  tormenta(tr);
}

function avisarGancho(nombre, tr) {
  if (!ganchos[nombre]) return;
  try { ganchos[nombre](tr); } catch (e) { console.error(e); }
}

function pintarUna(tr) {
  if (tr.pintado) return;
  tr.pintado = true;
  pintadas++;
  try { tr.resultado = tr.pintar ? tr.pintar() : null; }
  catch (e) { console.error(e); }
  if (tr.esperar) {
    try { tr.esperar(tr.resultado, () => { tr.listo = true; }); }
    catch (e) { tr.listo = true; }
  } else tr.listo = true;
  avisarGancho('alPico', tr);
}

/* ------------------------------------------------------------ tormenta */

function medir() {
  W = (typeof window !== 'undefined' && window.innerWidth) || 1280;
  H = (typeof window !== 'undefined' && window.innerHeight) || 800;
  dpr = Math.min(1.5, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  if (!lienzo) return;
  lienzo.width = Math.round(W * dpr);
  lienzo.height = Math.round(H * dpr);
  if (lienzo.style) { lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px'; }
}

function capaActiva(si) {
  if (!lienzo) return;
  lienzo.classList.toggle('activa', si);
  if (lienzo.style) lienzo.style.pointerEvents = si ? 'auto' : 'none';
  if (!si && ctx) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, lienzo.width || 0, lienzo.height || 0); }
}

/** Pinta un fotograma de la tormenta con progreso p (lo usa también la depuración). */
export function dibujarTormenta(p, dir, s) {
  if (!ctx) return;
  if (!W) medir();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  pintarTormenta(ctx, W, H, p, dir, s);
}

function tormenta(tr) {
  medir();
  capaActiva(true);
  const T = tr.dur;
  let pico = null;
  let parado = 0;                   // ms que se ha retenido en el pico
  tr.quitar = cada((t) => {
    if (enCurso !== tr) return false;
    const e = t - tr.t0 - parado;
    if (!tr.pintado && e >= T / 2) { pintarUna(tr); pico = t; }
    // Retener en el pico mientras la vista no esté lista (máx. ESPERA_MAX).
    if (pico != null && !tr.listo && t - pico < ESPERA_MAX) parado = t - tr.t0 - T / 2;
    const p = Math.max(0, Math.min(1, (t - tr.t0 - parado) / T));
    dibujarTormenta(p, tr.dir, t / 1000);
    if (p >= 1) { terminar(tr); return false; }
    return true;
  });
}

/* ------------------------------------------------------------ fundido */

function fundido(tr) {
  if (host) host.classList.add('fundiendo');
  setTimeout(() => {
    if (enCurso !== tr) return;
    pintarUna(tr);
    if (host) host.classList.remove('fundiendo');
    setTimeout(() => { if (enCurso === tr) terminar(tr); }, 150);
  }, DURACION.fundido);
}

/* ------------------------------------------------------------ View Transitions */

function esperarListo(tr, max) {
  return new Promise(res => {
    const t0 = Date.now();
    (function mirar() {
      if (tr.listo || Date.now() - t0 > max) return res();
      setTimeout(mirar, 40);
    })();
  });
}

function conViewTransition(tr) {
  const raiz = document.documentElement;
  raiz.dataset.viaje = tr.clase === 'metamorfosis' ? 'morf' : (tr.dir > 0 ? 'adelante' : 'atras');
  const fin = () => { delete raiz.dataset.viaje; if (enCurso === tr) terminar(tr); };
  let vt = null;
  try {
    vt = document.startViewTransition(() => { pintarUna(tr); return esperarListo(tr, ESPERA_MAX); });
  } catch (e) {
    pintarUna(tr); fin(); return;
  }
  // Si el navegador SALTA la transición (pestaña oculta, otra en curso), `ready`
  // se rechaza: se atiende para que no quede un rechazo suelto; `finished`
  // se cumple igual y remata.
  if (vt && vt.ready && vt.ready.catch) vt.ready.catch(() => {});
  if (vt && vt.finished && vt.finished.then) vt.finished.then(fin, fin);
  else fin();
}

/* ------------------------------------------------------------ final */

function terminar(tr) {
  if (enCurso !== tr) return;
  clearTimeout(tr.vigia);
  if (!tr.pintado) pintarUna(tr);                  // el vigía remata: nunca se pierde una navegación
  if (tr.quitar) tr.quitar();
  capaActiva(false);
  if (host) host.classList.remove('fundiendo');
  enCurso = null;
  avisarGancho('alTerminar', tr);
  if (pendiente) {
    const p = pendiente;
    pendiente = null;
    empezar(Object.assign({}, p, { tipo: p.tipo === 'inmediata' ? 'inmediata' : 'ligera' }));
  }
}
