/* ============================================================
   sonido/ambiente.js — el paisaje sonoro del desierto

   Cinco capas, todas por el bus «ambiente»:

   · VIENTO   dos bucles de ruido marrón por un bandpass ancho y un lowpass,
              más un silbido (ruido blanco por un bandpass de Q moderada a
              ~1,2 kHz) que solo asoma con las ráfagas fuertes. Su nivel y
              su filtro los manda viento.intensidad(), la misma función que
              mueve la arena en pantalla: la ráfaga que se oye es la que se ve.
   · DRON     Re grave (73 Hz) con dos sierras desafinadas, un sub en Re1 y
              la quinta; por un lowpass que respira y dos formantes (≈330 y
              ≈820 Hz, una «u» gutural). Crecidas lentas de ~73 s.
   · ARENA    granos sueltos: ráfagas de ruido de 12–30 ms, banda ANCHA
              (highpass 900 + lowpass 5 kHz). Nada de bandpass estrecho
              agudo: casino-medida aprendió que eso suena a chapa.
   · GOLPEADORES  tandas lejanas de 8–16 golpes graves a ~70 lpm, con mucha
              reverb. La primera a los 15 s de entrar; luego cada 60–150 s.
   · GUSANO   retumbo sub-grave de ~7 s. Solo al entrar al mapa desde la
              portada (lo dispara transiciones.js) y lo sacude todo.

   La modulación no la hace un LFO sino `programar(a0, a1)`, que escribe
   automatizaciones para una ventana de tiempo de audio leyendo viento.js.
   En vivo se llama cada 200 ms con la ventana siguiente; para medir sin
   altavoces se llama una vez con la ventana entera.
   ============================================================ */

import * as M from './motor.js';
import { intensidad } from '../viento.js';
import { segundos } from '../reloj.js';
import { semilla } from '../azar.js';

let A = null;

function escenaDe(ta) { return A.escenaT0 + (ta - A.audioT0); }

function gan(v) { const n = M.contexto().createGain(); n.gain.value = v; return n; }

function filtro(tipo, f, q = 0.7) {
  const n = M.contexto().createBiquadFilter();
  n.type = tipo; n.frequency.value = f; n.Q.value = q;
  return n;
}

function fuenteRuido(tipo, desde) {
  const s = M.contexto().createBufferSource();
  s.buffer = M.ruido(tipo);
  s.loop = true;
  A.fuentes.push(s);
  s.start(desde, (A.rng() * 5) % (s.buffer.duration || 1));
  return s;
}

function osc(tipo, f, desfase = 0, desde) {
  const o = M.contexto().createOscillator();
  o.type = tipo; o.frequency.value = f; o.detune.value = desfase;
  A.fuentes.push(o);
  o.start(desde);
  return o;
}

/**
 * Arranca el ambiente. `encadenar: false` no programa intervalos ni
 * tandas futuras (para medir offline y para las pruebas).
 */
export function iniciarAmbiente({ encadenar = true, escenaT0 = segundos() } = {}) {
  if (!M.vivo() || A) return false;
  const ctx = M.contexto();
  const t0 = M.t(0.02);
  A = {
    fuentes: [], salidas: [], intervalo: 0, temporizadores: [],
    rng: semilla(4242), audioT0: M.t(), escenaT0, hasta: M.t(), tandas: []
  };
  const ambiente = M.bus('ambiente');

  /* ---- viento */
  const bp = filtro('bandpass', 500, 0.55);
  const lp = filtro('lowpass', 2400, 0.5);
  const salidaV = gan(0);
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  fuenteRuido('marron', t0).connect(bp);
  fuenteRuido('marron', t0).connect(bp);
  bp.connect(lp); lp.connect(salidaV);
  const silbido = filtro('bandpass', 1250, 6);
  const gSilbido = gan(0);
  fuenteRuido('blanco', t0).connect(silbido);
  silbido.connect(gSilbido);
  if (pan) { salidaV.connect(pan); gSilbido.connect(pan); pan.connect(ambiente); }
  else { salidaV.connect(ambiente); gSilbido.connect(ambiente); }
  M.aReverb(salidaV, 0.22);
  A.v = { salida: salidaV, bp, silbido, gSilbido, pan };

  /* ---- dron */
  const lpD = filtro('lowpass', 380, 0.9);
  const mezcla = gan(0.5), quinta = gan(0.25), sub = gan(0.55);
  osc('sawtooth', 73.42, -6, t0).connect(mezcla);
  osc('sawtooth', 73.42, +6, t0).connect(mezcla);
  osc('sawtooth', 110.0, 0, t0).connect(quinta);
  osc('sine', 36.71, 0, t0).connect(sub);
  mezcla.connect(lpD); quinta.connect(lpD);
  const f1 = filtro('bandpass', 330, 3.2), f2 = filtro('bandpass', 820, 5);
  const g1 = gan(0.9), g2 = gan(0.45), seco = gan(0.35);
  lpD.connect(f1); f1.connect(g1);
  lpD.connect(f2); f2.connect(g2);
  lpD.connect(seco);
  const salidaD = gan(0);
  g1.connect(salidaD); g2.connect(salidaD); seco.connect(salidaD); sub.connect(salidaD);
  salidaD.connect(ambiente);
  M.aReverb(salidaD, 0.4);
  salidaD.gain.setValueAtTime(0, t0);
  salidaD.gain.linearRampToValueAtTime(0.063, t0 + 5);
  A.d = { salida: salidaD, lp: lpD };
  A.salidas.push(salidaV, gSilbido, salidaD);

  programar(t0, t0 + 0.6);
  if (encadenar) {
    A.intervalo = setInterval(() => {
      if (!A) return;
      programar(Math.max(M.t(), A.hasta), M.t() + 0.6);
    }, 200);
    A.temporizadores.push(setTimeout(() => tandaGolpes({ encadenar: true }), 15000));
  }
  return true;
}

/** Escribe la modulación de la ventana [a0, a1) de tiempo de audio, a pasos de 0,1 s. */
export function programar(a0, a1) {
  if (!A) return;
  for (let ta = a0; ta < a1; ta += 0.1) {
    const s = escenaDe(ta);
    const i = intensidad(s);
    A.v.salida.gain.setTargetAtTime(0.035 + 0.26 * Math.pow(i, 1.6), ta, 0.12);
    A.v.bp.frequency.setTargetAtTime(260 + 1000 * i, ta, 0.15);
    A.v.gSilbido.gain.setTargetAtTime(0.012 * Math.pow(Math.max(0, i - 0.4) / 0.6, 1.5), ta, 0.2);
    A.v.silbido.frequency.setTargetAtTime(1050 + 500 * i, ta, 0.3);
    if (A.v.pan) A.v.pan.pan.setTargetAtTime(0.45 * Math.sin(s / 13), ta, 0.5);
    A.d.lp.frequency.setTargetAtTime(300 + 240 * (0.5 + 0.5 * Math.sin(2 * Math.PI * s / 47)), ta, 1);
    if (ta > A.audioT0 + 5) {
      A.d.salida.gain.setTargetAtTime(0.063 + 0.03 * (0.5 + 0.5 * Math.sin(2 * Math.PI * s / 73)), ta, 1.5);
    }
    // Arena: más granos con viento fuerte (esperanza i²·2,2 por décima).
    const k = i * i * 2.2;
    let n = Math.floor(k) + (A.rng() < k - Math.floor(k) ? 1 : 0);
    while (n-- > 0) grano(ta + A.rng() * 0.1, i);
  }
  A.hasta = Math.max(A.hasta, a1);
}

function grano(ta, i) {
  const ctx = M.contexto();
  const s = ctx.createBufferSource();
  s.buffer = M.ruido('blanco');
  const hp = filtro('highpass', 900, 0.5);
  const lp = filtro('lowpass', 5000, 0.5);
  const g = gan(0);
  const dur = 0.012 + A.rng() * 0.018;
  const pico = 0.007 + 0.011 * i * A.rng();
  g.gain.setValueAtTime(0.0001, ta);
  g.gain.exponentialRampToValueAtTime(pico, ta + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, ta + dur);
  s.connect(hp); hp.connect(lp); lp.connect(g);
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner(); p.pan.value = A.rng() * 1.6 - 0.8;
    g.connect(p); p.connect(M.bus('ambiente'));
  } else g.connect(M.bus('ambiente'));
  s.start(ta, A.rng() * 1.5);
  s.stop(ta + dur + 0.02);
}

/**
 * Una tanda de golpeadores lejanos. Devuelve lo programado (lo miran las
 * pruebas). Con `encadenar`, programa la siguiente dentro de 60–150 s.
 */
export function tandaGolpes({ n, desde, encadenar = false } = {}) {
  if (!A || !M.vivo()) return null;
  const ctx = M.contexto();
  n = n || 8 + Math.floor(A.rng() * 9);
  desde = desde != null ? desde : M.t(0.1);
  const intervalo = 0.82 + A.rng() * 0.1;
  const lp = filtro('lowpass', 220, 0.7);
  const salida = gan(1);
  lp.connect(salida);
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner(); p.pan.value = (A.rng() * 2 - 1) * 0.6;
    salida.connect(p); p.connect(M.bus('ambiente'));
  } else salida.connect(M.bus('ambiente'));
  M.aReverb(salida, 0.9);

  for (let k = 0; k < n; k++) {
    const tk = desde + k * intervalo;
    const amp = 0.08 + 0.16 * Math.sin(Math.PI * (k + 0.5) / n);    // se acerca y se aleja
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(64, tk);
    o.frequency.exponentialRampToValueAtTime(38, tk + 0.16);
    const g = gan(0);
    g.gain.setValueAtTime(0.0001, tk);
    g.gain.exponentialRampToValueAtTime(amp, tk + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, tk + 0.45);
    o.connect(g); g.connect(lp);
    o.start(tk); o.stop(tk + 0.5);

    const s = ctx.createBufferSource();
    s.buffer = M.ruido('marron');
    const gc = gan(0);
    gc.gain.setValueAtTime(0.0001, tk);
    gc.gain.exponentialRampToValueAtTime(amp * 0.5, tk + 0.003);
    gc.gain.exponentialRampToValueAtTime(0.0001, tk + 0.05);
    s.connect(gc); gc.connect(lp);
    s.start(tk, A.rng() * 4); s.stop(tk + 0.07);
  }
  const tanda = { n, desde, intervalo };
  A.tandas.push(tanda);
  if (encadenar) {
    const espera = (60 + A.rng() * 90 + n * intervalo) * 1000;
    A.temporizadores.push(setTimeout(() => tandaGolpes({ encadenar: true }), espera));
  }
  return tanda;
}

/** El gusano: ~7 s de retumbo. Va por «efectos» para que el agache no lo tape. */
export function gusano(desde, dur = 7.5) {
  if (!M.vivo()) return false;
  const ctx = M.contexto();
  const t = desde != null ? desde : M.t(0.05);
  const efectos = M.bus('efectos');

  const s = ctx.createBufferSource();
  s.buffer = M.ruido('marron'); s.loop = true;
  const lp = filtro('lowpass', 60, 1.3);
  lp.frequency.setValueAtTime(60, t);
  lp.frequency.exponentialRampToValueAtTime(140, t + dur * 0.45);
  lp.frequency.exponentialRampToValueAtTime(55, t + dur);
  const g = gan(0);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.30, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.25, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(lp); lp.connect(g); g.connect(efectos);
  M.aReverb(g, 0.45);
  s.start(t); s.stop(t + dur + 0.1);

  const o = ctx.createOscillator();
  o.type = 'sine'; o.frequency.value = 34;
  const vib = ctx.createOscillator(); vib.frequency.value = 0.7;
  const prof = gan(2); vib.connect(prof); prof.connect(o.frequency);
  const g2 = gan(0);
  g2.gain.setValueAtTime(0.0001, t);
  g2.gain.exponentialRampToValueAtTime(0.18, t + dur * 0.45);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g2); g2.connect(efectos);
  o.start(t); o.stop(t + dur + 0.1); vib.start(t); vib.stop(t + dur + 0.1);

  const sa = ctx.createBufferSource();
  sa.buffer = M.ruido('blanco'); sa.loop = true;
  const bp = filtro('bandpass', 700, 0.5);
  const g3 = gan(0);
  g3.gain.setValueAtTime(0.0001, t);
  g3.gain.exponentialRampToValueAtTime(0.022, t + dur * 0.5);
  g3.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  sa.connect(bp); bp.connect(g3); g3.connect(efectos);
  sa.start(t); sa.stop(t + dur + 0.1);

  M.agachar(5, dur);
  return true;
}

/** Leyendo mucho rato, el ambiente se retira un poco. */
export function modoLectura(si) { M.nivelAmbiente(si ? 0.6 : 1, 4); }

export function pararAmbiente() {
  if (!A) return;
  clearInterval(A.intervalo);
  A.temporizadores.forEach(clearTimeout);
  const t = M.contexto() ? M.t() : 0;
  for (const f of A.fuentes) { try { f.stop(t + 0.05); } catch (e) { /* ya parada */ } }
  for (const s of A.salidas) { try { s.disconnect(); } catch (e) { /* nada */ } }
  A = null;
}

/** Lo que hay en marcha, para las pruebas. */
export function estadoAmbiente() {
  return A ? { fuentes: A.fuentes.length, hasta: A.hasta, tandas: A.tandas.slice() } : null;
}
