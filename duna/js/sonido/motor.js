/* ============================================================
   sonido/motor.js — el grafo de audio de la versión Duna

   Cero archivos: todo son osciladores, ruido, filtros y envolventes.

   El grafo:
       ambiente ─► agache ─┐
       interfaz ───────────┼─► master ─► limitador ─► medidor ─► salida
       efectos ────────────┤
       reverb ─► nivel ────┘      (la reverb recibe envíos de cualquiera)

   · Tres BUSES para que cada familia tenga su volumen y para que las
     pruebas puedan comprobar que la interfaz no se cuela en el ambiente.
   · Una REVERB larga y oscura con impulso sintético (ruido estéreo con
     caída exponencial y un lowpass de un polo): el vacío del desierto.
   · Un LIMITADOR al final: nada pasa de −1 dBFS aunque coincidan el
     gusano, una tormenta y diez clics.
   · El contexto es INYECTABLE: `preparar(ctx)` monta el grafo sobre un
     OfflineAudioContext para medir niveles sin altavoces.

   Nada suena antes de `despertar()`, que tiene que llamarse desde un
   gesto del usuario (política de autoplay de los navegadores).
   ============================================================ */

import { AJUSTES, emitir } from '../estado.js';

let ctx = null;
let g = null;
const buffers = new Map();       // ruido por contexto: se genera una vez

/** Monta el grafo sobre un contexto dado (el real o uno offline). */
export function preparar(contexto) {
  ctx = contexto;
  buffers.clear();
  construir();
  return ctx;
}

/** Crea el contexto real (si hace falta) y lo reanuda. Desde un gesto. */
export function despertar() {
  if (!AJUSTES.sonido) return false;
  if (!ctx) {
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AC) return false;
    try { preparar(new AC()); } catch (e) { return false; }
    emitir('sonido:listo');
  }
  if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
  return true;
}

export function contexto() { return ctx; }

/** ¿Se puede sonar ahora? */
export function vivo() {
  return !!(ctx && g && AJUSTES.sonido && ctx.state !== 'closed');
}

/** Tiempo de audio con un desfase en segundos. */
export function t(off = 0) { return ctx.currentTime + off; }

function ganancia(v) {
  const n = ctx.createGain();
  n.gain.value = v;
  return n;
}

function construir() {
  g = {};
  g.master = ganancia(AJUSTES.sonido ? AJUSTES.volumen : 0);

  g.limitador = ctx.createDynamicsCompressor();
  g.limitador.threshold.value = -6;
  g.limitador.knee.value = 4;
  g.limitador.ratio.value = 20;
  g.limitador.attack.value = 0.002;
  g.limitador.release.value = 0.22;

  g.medidor = ctx.createAnalyser ? ctx.createAnalyser() : null;
  if (g.medidor) g.medidor.fftSize = 512;

  g.master.connect(g.limitador);
  if (g.medidor) { g.limitador.connect(g.medidor); g.medidor.connect(ctx.destination); }
  else g.limitador.connect(ctx.destination);

  g.ambiente = ganancia(1);
  g.agache = ganancia(1);
  g.ambiente.connect(g.agache);
  g.agache.connect(g.master);

  g.interfaz = ganancia(1);
  g.interfaz.connect(g.master);

  g.efectos = ganancia(1);
  g.efectos.connect(g.master);

  g.reverb = ctx.createConvolver();
  g.reverb.buffer = impulso(3.4, 0.95);
  g.reverbNivel = ganancia(0.5);
  g.reverb.connect(g.reverbNivel);
  g.reverbNivel.connect(g.master);
}

/**
 * Respuesta al impulso sintética: ruido estéreo (canales distintos, para
 * que abra), oscurecido con un lowpass de un polo que se va cerrando, con
 * caída exponencial de constante `tau` segundos y un pre-retardo corto.
 */
function impulso(dur, tau) {
  const sr = ctx.sampleRate;
  const n = Math.round(sr * dur);
  const b = ctx.createBuffer(2, n, sr);
  const pre = Math.round(sr * 0.018);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let lp = 0;
    for (let i = pre; i < n; i++) {
      const s = (i - pre) / sr;
      const k = 0.35 - 0.27 * Math.min(1, s / dur);          // cada vez más oscuro
      lp += ((Math.random() * 2 - 1) - lp) * k;
      d[i] = lp * Math.exp(-s / tau) * 0.6;
    }
  }
  return b;
}

/** Bus por nombre: 'ambiente', 'interfaz', 'efectos'. */
export function bus(nombre) { return g && g[nombre]; }

/** Envía una salida a la reverb con el peso dado. */
export function aReverb(nodo, cuanto) {
  if (!g || !cuanto) return;
  const s = ganancia(cuanto);
  nodo.connect(s);
  s.connect(g.reverb);
}

/**
 * Buffers de ruido, generados una vez por contexto:
 *   'blanco'  2 s, para granos y soplos;
 *   'marron'  6 s, integrado (paseo aleatorio con fuga): el cuerpo del viento
 *             y del gusano — casi todo por debajo de 500 Hz.
 */
export function ruido(tipo = 'blanco') {
  if (buffers.has(tipo)) return buffers.get(tipo);
  const sr = ctx.sampleRate;
  const n = Math.round(sr * (tipo === 'marron' ? 6 : 2));
  const b = ctx.createBuffer(1, n, sr);
  const d = b.getChannelData(0);
  if (tipo === 'marron') {
    let y = 0, max = 0;
    for (let i = 0; i < n; i++) {
      y = (y + 0.02 * (Math.random() * 2 - 1)) * 0.998;
      d[i] = y;
      if (Math.abs(y) > max) max = Math.abs(y);
    }
    for (let i = 0; i < n; i++) d[i] /= (max || 1);
  } else {
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }
  buffers.set(tipo, b);
  return b;
}

/* ------------------------------------------------------------ volumen */

export function silenciar(si) {
  AJUSTES.sonido = !si;
  if (!g) return;
  const now = ctx.currentTime;
  g.master.gain.cancelScheduledValues(now);
  g.master.gain.setTargetAtTime(AJUSTES.sonido ? AJUSTES.volumen : 0, now, 0.08);
}

export function volumen(v) {
  AJUSTES.volumen = Math.max(0, Math.min(1, v));
  if (g && AJUSTES.sonido) g.master.gain.setTargetAtTime(AJUSTES.volumen, ctx.currentTime, 0.05);
}

/** Baja el ambiente `db` decibelios y lo devuelve en `seg` (bajo cada efecto). */
export function agachar(db = 3, seg = 1.2) {
  if (!g) return;
  const now = ctx.currentTime;
  const p = g.agache.gain;
  p.cancelScheduledValues(now);
  p.setTargetAtTime(Math.pow(10, -db / 20), now, 0.05);
  p.setTargetAtTime(1, now + 0.2, seg / 3);
}

/** Nivel general del ambiente (1 normal; menos, para leer). */
export function nivelAmbiente(f, seg = 3) {
  if (!g) return;
  g.ambiente.gain.setTargetAtTime(f, ctx.currentTime, seg / 3);
}

/** Con la pestaña oculta, el contexto se suspende: ni suena ni gasta. */
export function suspender(si) {
  if (!ctx) return;
  if (si && ctx.suspend && ctx.state === 'running') ctx.suspend();
  if (!si && ctx.resume && ctx.state === 'suspended' && AJUSTES.sonido) ctx.resume();
}

/** Nivel RMS de la salida en [0, 1], para las barras del HUD. */
const muestras = new Uint8Array(512);
export function nivel() {
  if (!g || !g.medidor || !g.medidor.getByteTimeDomainData) return 0;
  g.medidor.getByteTimeDomainData(muestras);
  let s = 0;
  for (let i = 0; i < muestras.length; i++) { const x = (muestras[i] - 128) / 128; s += x * x; }
  return Math.sqrt(s / muestras.length);
}

/* ------------------------------------------------------------ límite de voces

   Ninguna ráfaga de clics puede amontonar más de 12 sonidos de interfaz
   en medio segundo: a partir de ahí se descartan. Es lo que evita la
   cacofonía al recorrer el mapa deprisa con el ratón.                    */

const recientes = [];
export const MAX_VOCES = 12;

export function pedirVoz(off = 0) {
  if (!vivo()) return false;
  const now = ctx.currentTime + off;
  while (recientes.length && recientes[0] < now - 0.5) recientes.shift();
  if (recientes.length >= MAX_VOCES) return false;
  recientes.push(now);
  return true;
}
