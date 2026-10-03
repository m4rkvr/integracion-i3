/* ============================================================
   sonido/interfaz.js — lo que suena al tocar algo

   Toda la melodía sale de UNA escala: Re frigio dominante
   (Re Mi♭ Fa♯ Sol La Si♭ Do), el modo que el oído asocia con el desierto.
   Recorrer el mapa con el ratón o ir abriendo los pasos de una
   demostración toca una melodía que sube, siempre dentro del modo.

   El timbre es de cuerda pulsada, con el cuerpo de la `nota()` de
   casino-medida: ataque de ~9 ms (por debajo de 8 ms el oído lo lee como
   un golpe), armónicos flojos y un lowpass que se cierra deprisa, como
   se apaga el brillo de una cuerda. El clic es arena más un golpe grave:
   madera, nunca metal.

   Todo pasa por M.pedirVoz(): una ráfaga de clics no amontona sonidos.
   ============================================================ */

import * as M from './motor.js';

const RE = 146.83;                              // Re3
export const MODO = [0, 1, 4, 5, 7, 8, 10];      // semitonos sobre Re

/** Frecuencia del grado `i` del modo (sube de octava al pasarse; admite negativos). */
export function grado(i) {
  const n = MODO.length;
  const oct = Math.floor(i / n);
  return RE * Math.pow(2, (MODO[((i % n) + n) % n] + 12 * oct) / 12);
}

function panear(nodo, pan, bus) {
  const ctx = M.contexto();
  if (pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    nodo.connect(p); p.connect(M.bus(bus));
  } else nodo.connect(M.bus(bus));
}

/** Cuerda pulsada. */
function pulso({ freq, t0 = 0, dur = 1.1, gain = 0.05, brillo = 1, rev = 0.35, pan = 0, bus = 'interfaz' }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const salida = ctx.createGain();
  salida.gain.setValueAtTime(0.0001, t);
  salida.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.009);
  salida.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(Math.min(9000, freq * 9 * brillo), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(200, freq * 1.4), t + dur * 0.45);

  const o1 = ctx.createOscillator();
  o1.type = 'triangle';
  o1.frequency.setValueAtTime(freq * 1.006, t);           // la cuerda se asienta
  o1.frequency.exponentialRampToValueAtTime(freq, t + 0.05);

  const o2 = ctx.createOscillator();
  o2.type = 'sawtooth'; o2.frequency.value = freq * 1.002;
  const g2 = ctx.createGain();
  g2.gain.setValueAtTime(0.22, t);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.6);

  const o3 = ctx.createOscillator();
  o3.type = 'sine'; o3.frequency.value = freq * 2;
  const g3 = ctx.createGain();
  g3.gain.setValueAtTime(0.12, t);
  g3.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.3);

  o1.connect(lp); o2.connect(g2); g2.connect(lp); o3.connect(g3); g3.connect(lp);
  lp.connect(salida);
  panear(salida, pan, bus);
  M.aReverb(salida, rev);
  for (const o of [o1, o2, o3]) { o.start(t); o.stop(t + dur + 0.05); }
}

/** Arena: ruido por un LOWPASS que se cierra (aire, no chapa). */
function arena({ t0 = 0, dur = 0.05, gain = 0.02, desde = 1800, hasta = 500, bus = 'interfaz', pan = 0 }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const s = ctx.createBufferSource();
  s.buffer = M.ruido('blanco');
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 0.6;
  lp.frequency.setValueAtTime(desde, t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(80, hasta), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(0.008, dur * 0.4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(lp); lp.connect(g);
  panear(g, pan, bus);
  s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.03);
}

/** Golpe grave y corto: el «cuerpo» de un clic. */
function golpe({ t0 = 0, f = 150, f2 = 95, dur = 0.09, gain = 0.04, bus = 'interfaz' }) {
  const ctx = M.contexto();
  const t = M.t(t0);
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(M.bus(bus));
  o.start(t); o.stop(t + dur + 0.03);
}

/* ------------------------------------------------------------ sonidos */

export function clic(t0 = 0) {
  if (!M.pedirVoz(t0)) return;
  arena({ t0, gain: 0.045 });
  golpe({ t0, gain: 0.08 });
}

/** Paso `i` de una demostración: el grado `i` del modo. */
export function paso(i, t0 = 0) {
  if (!M.pedirVoz(t0)) return;
  pulso({ t0, freq: grado(i), gain: 0.11, dur: 1.2 });
}

/** Pasar por un hito del mapa. Una octava arriba, suave, con mucha sala. */
let ultimoHito = -1;
export function hito(i, t0 = 0) {
  if (!M.vivo()) return;
  const ahora = M.t(t0);
  if (ahora - ultimoHito < 0.07) return;
  ultimoHito = ahora;
  if (!M.pedirVoz(t0)) return;
  pulso({ t0, freq: grado(i + 7), gain: 0.06, dur: 0.8, rev: 0.5, brillo: 0.8 });
}

/** Una nota suelta del modo (pestañas, avisos). */
export function nota(i, { t0 = 0, gain = 0.075, dur = 0.9 } = {}) {
  if (!M.pedirVoz(t0)) return;
  pulso({ t0, freq: grado(i), gain, dur });
}

/**
 * El soplo de una transición: ruido por un bandpass que barre, con el
 * paneo cruzando en la dirección del viaje (dir = +1: de derecha a
 * izquierda, como el muro de polvo). Dura lo mismo que la tormenta.
 */
export function soplo(dir = 1, ms = 1100, fuerte = true, t0 = 0) {
  if (!M.vivo()) return;
  const ctx = M.contexto();
  const t = M.t(t0), d = ms / 1000;
  const mezcla = ctx.createGain(); mezcla.gain.value = 1;
  const b = ctx.createBufferSource(); b.buffer = M.ruido('blanco'); b.loop = true;
  const m = ctx.createBufferSource(); m.buffer = M.ruido('marron'); m.loop = true;
  const gb = ctx.createGain(); gb.gain.value = 0.55;
  b.connect(gb); gb.connect(mezcla); m.connect(mezcla);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass'; bp.Q.value = 0.7;
  bp.frequency.setValueAtTime(280, t);
  bp.frequency.exponentialRampToValueAtTime(1700, t + d * 0.48);
  bp.frequency.exponentialRampToValueAtTime(420, t + d);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(fuerte ? 0.42 : 0.22, t + d * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  mezcla.connect(bp); bp.connect(g);

  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.setValueAtTime(0.9 * dir, t);
    p.pan.linearRampToValueAtTime(-0.9 * dir, t + d);
    g.connect(p); p.connect(M.bus('efectos'));
  } else g.connect(M.bus('efectos'));
  M.aReverb(g, 0.3);
  b.start(t, Math.random()); m.start(t, Math.random() * 3);
  b.stop(t + d + 0.05); m.stop(t + d + 0.05);

  if (fuerte) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 52;
    const go = ctx.createGain();
    go.gain.setValueAtTime(0.0001, t);
    go.gain.exponentialRampToValueAtTime(0.1, t + d * 0.5);
    go.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(go); go.connect(M.bus('efectos'));
    o.start(t); o.stop(t + d + 0.05);
  }
  M.agachar(3, d);
}

export function abrir(t0 = 0) {
  if (!M.pedirVoz(t0)) return;
  arena({ t0, gain: 0.05, dur: 0.22, desde: 900, hasta: 2400 });
  pulso({ t0: t0 + 0.04, freq: grado(4), gain: 0.065, dur: 0.9, rev: 0.45 });
}

export function cerrar(t0 = 0) {
  if (!M.pedirVoz(t0)) return;
  arena({ t0, gain: 0.045, dur: 0.2, desde: 2200, hasta: 600 });
  pulso({ t0: t0 + 0.02, freq: grado(0), gain: 0.055, dur: 0.7, rev: 0.4 });
}

/** Bloques que emergen al hacer scroll: un siseo muy bajo, como mucho uno cada 160 ms. */
let ultimoEmerger = -1;
export function emerger(t0 = 0) {
  if (!M.vivo()) return;
  const ahora = M.t(t0);
  if (ahora - ultimoEmerger < 0.16) return;
  ultimoEmerger = ahora;
  if (!M.pedirVoz(t0)) return;
  arena({ t0, gain: 0.014, dur: 0.14, desde: 2600, hasta: 900 });
}

/** «Entrar»: Re, La, Re, Fa♯ subiendo despacio, con mucha sala. */
export function entrar(t0 = 0) {
  if (!M.vivo()) return;
  [0, 4, 7, 9].forEach((gr, k) => {
    pulso({ t0: t0 + k * 0.18, freq: grado(gr), gain: 0.09, dur: 2.4, rev: 0.6, pan: (k - 1.5) * 0.25 });
  });
}
