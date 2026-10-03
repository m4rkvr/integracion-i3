/* ============================================================
   escena/desierto.js — el fondo vivo: cielo, lunas, planeta, dunas, arena

   Un solo <canvas> fijo detrás del contenido. Cada pantalla pide un MODO
   (portada, mapa, lectura, ejercicios) y la escena no salta: interpola
   hacia él los números del modo (colores del cielo, dónde está el
   planeta y de qué tamaño, cuánta arena vuela, lo alto de las dunas…).
   Navegar se siente como mover la cámara sobre el mismo desierto.

   Reglas heredadas de casino-medida/js/viz/lienzo.js:
     · el PRIMER fotograma se pinta síncrono, antes de devolver: la
       captura estática y el modo quieto ven un desierto entero;
     · los modos son vectores de números de LONGITUD FIJA: interpolar dos
       arrays de distinta longitud haría saltar la escena;
     · nada de performance.now(): el tiempo sale de reloj.js.
   ============================================================ */

import { cada, segundos } from '../reloj.js';
import { quieto, estrecho } from '../estado.js';
import { semilla, mezcla } from '../azar.js';
import { intensidad, rumbo } from '../viento.js';
import { FRANJAS, pintarFranja } from './dunas.js';
import { crearGranos, ajustarGranos, avanzarGranos, pintarGranos } from './granos.js';
import { texturaPlaneta, proyeccion, pintarPlaneta } from './planeta.js';

/*
  cielo:    arriba, medio, horizonte (RGB × 3)
  planeta:  [cx (fracción del ancho), cy (fracción del alto), radio (fracción del alto), opacidad]
  posLunas: [x1, y1, x2, y2] en fracciones: las lunas cruzan el cielo al cambiar de modo
  alzar:    cuánto asoman las dunas (1 = normal)
  granos:   fracción de granos activos; opGranos: su opacidad
  lunas, estrellas, bruma, velo (oscurecer para leer): en [0, 1]
*/
export const MODOS = {
  portada: {
    cielo: [13, 9, 20, 38, 15, 70, 110, 40, 198], planeta: [0.64, 0.50, 0.34, 1], posLunas: [0.075, 0.42, 0.135, 0.49],
    alzar: 1.00, granos: 1.00, opGranos: 0.78, lunas: 0.75, estrellas: 0.22, bruma: 0.34, velo: 0.00
  },
  mapa: {
    cielo: [11, 8, 16, 30, 13, 52, 83, 31, 150], planeta: [0.86, 0.15, 0.085, 0.92], posLunas: [0.66, 0.09, 0.715, 0.155],
    alzar: 0.72, granos: 0.70, opGranos: 0.50, lunas: 0.50, estrellas: 0.38, bruma: 0.24, velo: 0.10
  },
  lectura: {
    // Leyendo, el cielo queda detrás de tres paneles: las lunas se retiran y el
    // planeta se pone por el borde derecho, donde no asoma tras el contexto.
    cielo: [9, 7, 12, 21, 11, 34, 49, 20, 88], planeta: [0.99, 0.80, 0.07, 0.4], posLunas: [0.96, 0.62, 0.985, 0.68],
    alzar: 0.55, granos: 0.34, opGranos: 0.30, lunas: 0.00, estrellas: 0.30, bruma: 0.16, velo: 0.30
  },
  ejercicios: {
    cielo: [11, 8, 15, 18, 15, 24, 48, 30, 74], planeta: [0.87, 0.19, 0.085, 0.80], posLunas: [0.70, 0.11, 0.755, 0.18],
    alzar: 0.78, granos: 0.55, opGranos: 0.42, lunas: 1.00, estrellas: 0.92, bruma: 0.20, velo: 0.18
  }
};

const CLAVES = Object.keys(MODOS.portada);

function copiar(m) {
  const o = {};
  for (const k of CLAVES) o[k] = Array.isArray(m[k]) ? m[k].slice() : m[k];
  return o;
}

/** Acerca `a` a `b` una fracción `u` (in situ). Números y arrays de igual longitud. */
function acercar(a, b, u) {
  for (const k of CLAVES) {
    if (Array.isArray(a[k])) for (let i = 0; i < a[k].length; i++) a[k][i] = mezcla(a[k][i], b[k][i], u);
    else a[k] = mezcla(a[k], b[k], u);
  }
}

const rgb = (c, i = 0, a = 1) => `rgba(${c[i] | 0},${c[i + 1] | 0},${c[i + 2] | 0},${a})`;

export function montarDesierto(lienzo, { semillaBase = 2026 } = {}) {
  const ctx = lienzo.getContext('2d');
  const rng = semilla(semillaBase);
  let W = 0, H = 0, dpr = 1;
  let nombre = 'portada';
  const actual = copiar(MODOS.portada);
  let objetivo = MODOS.portada;

  // Estrellas: fijas, sembradas.
  const estrellas = [];
  for (let i = 0; i < 140; i++) estrellas.push([rng(), rng() * 0.62, 0.3 + rng() * 0.9, rng()]);

  // Planeta: textura y proyección se calculan UNA vez; se repinta a ~12 fps.
  const R_PLANETA = 150;
  const tex = texturaPlaneta(384, 192, 5);
  const proy = proyeccion(R_PLANETA, tex);
  const lienzoPlaneta = document.createElement('canvas');
  lienzoPlaneta.width = lienzoPlaneta.height = proy.tam;
  const ctxPlaneta = lienzoPlaneta.getContext('2d');
  const imgPlaneta = ctxPlaneta.createImageData(proy.tam, proy.tam);
  let ultimoPlaneta = -1;

  let granos = null;
  const N = estrecho() ? 320 : 1200;

  // Movimiento: deriva lenta, «jornadas» al avanzar de etapa, temblor del gusano, paralaje.
  let jornada = 0, jornadaObj = 0;
  let temblorHasta = 0, temblorFuerza = 0;
  let scrollY = 0, raton = 0, ratonObj = 0;
  let quitar = null;
  let cargaMedia = 6, fotogramas = 0;

  function medir() {
    const w = Math.max(1, (window.innerWidth || 1280));
    const h = Math.max(1, (window.innerHeight || 800));
    const d = Math.min(1.5, window.devicePixelRatio || 1);
    if (w === W && h === H && d === dpr && granos) return;
    W = w; H = h; dpr = d;
    lienzo.width = Math.round(W * dpr);
    lienzo.height = Math.round(H * dpr);
    if (lienzo.style) { lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px'; }
    if (!granos) granos = crearGranos(N, W, H, rng);
    else ajustarGranos(granos, W, H);
  }

  function pintarCielo(P) {
    const c = P.cielo;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb(c, 0));
    g.addColorStop(0.55, rgb(c, 3));
    g.addColorStop(0.86, rgb(c, 6));
    g.addColorStop(1, rgb(c, 6));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  function pintarEstrellas(P, t) {
    if (P.estrellas < 0.02) return;
    ctx.fillStyle = '#eee8f8';
    for (const [x, y, r, f] of estrellas) {
      const titila = 0.55 + 0.45 * Math.sin(t * (0.6 + f) + f * 20);
      ctx.globalAlpha = P.estrellas * titila * (0.25 + 0.75 * f);
      ctx.fillRect(x * W, y * H, r, r);
    }
    ctx.globalAlpha = 1;
  }

  function pintarLunas(P) {
    if (P.lunas < 0.02) return;
    // Cada modo las pone donde no estorban (en la portada chocaban con el título).
    const L = P.posLunas;
    const lunas = [[L[0], L[1], 0.020], [L[2], L[3], 0.010]];
    for (const [fx, fy, fr] of lunas) {
      const x = fx * W, y = fy * H, r = fr * Math.min(W, H) * 2;
      const halo = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 3.2);
      halo.addColorStop(0, `rgba(198,177,234,${0.18 * P.lunas})`);
      halo.addColorStop(1, 'rgba(198,177,234,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
      ctx.fillStyle = `rgba(212,200,232,${0.92 * P.lunas})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = `rgba(13,10,19,${0.55 * P.lunas})`;           // la sombra de la fase
      ctx.beginPath(); ctx.arc(x + r * 0.45, y - r * 0.2, r * 0.92, 0, Math.PI * 2); ctx.fill();
    }
  }

  function pintarPlanetaEn(P, t) {
    const [fx, fy, fr, op] = P.planeta;
    if (op < 0.02 || fr < 0.01) return;
    const x = fx * W, y = fy * H, r = fr * H;
    // Repintar la textura girada solo ~12 veces por segundo: gira despacio.
    const cuadro = Math.floor(t * 12);
    if (cuadro !== ultimoPlaneta) {
      pintarPlaneta(imgPlaneta, proy, tex, t * 0.035);
      ctxPlaneta.putImageData(imgPlaneta, 0, 0);
      ultimoPlaneta = cuadro;
    }
    // Halo de atmósfera por detrás.
    const halo = ctx.createRadialGradient(x, y, r * 0.92, x, y, r * 1.45);
    halo.addColorStop(0, `rgba(132,80,222,${0.34 * op})`);
    halo.addColorStop(1, 'rgba(132,80,222,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
    ctx.globalAlpha = op;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(lienzoPlaneta, x - r, y - r, 2 * r, 2 * r);
    ctx.globalAlpha = 1;
    // Un velo de polvo por delante, para que no parezca pegado.
    const velo = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r * 1.05);
    velo.addColorStop(0, 'rgba(173,134,242,0)');
    velo.addColorStop(1, `rgba(161,115,240,${0.10 * op})`);
    ctx.fillStyle = velo;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  function pintarHorizonte(P) {
    const y = H * (1 - 0.30 * P.alzar);
    const g = ctx.createLinearGradient(0, y - H * 0.22, 0, y + H * 0.05);
    g.addColorStop(0, 'rgba(132,80,222,0)');
    g.addColorStop(1, `rgba(137,87,223,${0.20 + 0.15 * P.bruma})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, y - H * 0.22, W, H * 0.27);
  }

  function pintarDunas(P, t) {
    const sacudida = t * 1000 < temblorHasta ? temblorFuerza * Math.sin(t * 90) : 0;
    const cielo = [P.cielo[6], P.cielo[7], P.cielo[8]];
    const brillo = 1 - 0.45 * P.velo;
    FRANJAS.forEach((f, i) => {
      const desp = t * f.deriva * 6 + jornada * (0.35 + i * 0.22) + raton * f.paralaje * 40;
      // El paralaje de scroll se acota: en una lectura larga las dunas no pueden subir sin fin.
      const dy = -Math.min(scrollY, H * 0.8) * f.paralaje * 0.6 + sacudida * (0.4 + i * 0.3);
      pintarFranja(ctx, f, { desp, W, H, alzar: P.alzar, cielo, brillo, dy });
    });
  }

  function pintarBruma(P, v) {
    const a = P.bruma * (0.45 + 0.55 * v);
    if (a < 0.01) return;
    const g = ctx.createLinearGradient(0, H * 0.45, 0, H);
    g.addColorStop(0, 'rgba(139,102,202,0)');
    g.addColorStop(1, `rgba(139,102,202,${(0.32 * a).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, H * 0.45, W, H * 0.55);
  }

  function fotograma(t, dt) {
    const inicioReal = Date.now();
    medir();
    const s = t / 1000;
    const quietoAhora = quieto();
    if (!quietoAhora) acercar(actual, objetivo, 1 - Math.exp(-dt / 420));
    jornada += (jornadaObj - jornada) * (quietoAhora ? 1 : 1 - Math.exp(-dt / 380));
    raton += (ratonObj - raton) * (1 - Math.exp(-dt / 600));
    const P = actual;
    const v = intensidad(s);
    const activos = Math.round(N * P.granos);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pintarCielo(P);
    pintarEstrellas(P, s);
    pintarLunas(P);
    pintarPlanetaEn(P, s);
    pintarHorizonte(P);
    pintarDunas(P, quietoAhora ? 0 : s);
    if (!quietoAhora) avanzarGranos(granos, dt, s, v, rumbo(s), 1, activos);
    pintarGranos(ctx, granos, { op: P.opGranos, activos });
    pintarBruma(P, v);
    if (P.velo > 0.01) {
      ctx.fillStyle = `rgba(7,6,10,${(0.5 * P.velo).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Calidad adaptativa: si PINTAR un fotograma cuesta de media más de 12 ms
    // (tiempo real, no el intervalo entre fotogramas: adelantar el reloj a
    // saltos no es ir lento), la mitad de granos.
    if (dt > 0) {
      const coste = Date.now() - inicioReal;
      cargaMedia = cargaMedia * 0.95 + coste * 0.05;
      if (++fotogramas > 90 && cargaMedia > 12 && granos.n > 300) {
        granos = crearGranos(Math.round(granos.n / 2), W, H, rng);
        fotogramas = 0; cargaMedia = 6;
      }
    }
    return true;
  }

  function animar() {
    if (quitar || quieto()) return;
    quitar = cada(fotograma);
  }

  // Primer fotograma: síncrono, sin esperar a nadie.
  medir();
  fotograma(segundos() * 1000, 0);
  animar();

  if (window.addEventListener) {
    window.addEventListener('scroll', () => { scrollY = window.scrollY || 0; }, { passive: true });
    window.addEventListener('pointermove', e => { ratonObj = ((e.clientX || 0) / (W || 1)) - 0.5; }, { passive: true });
    window.addEventListener('resize', () => { medir(); if (quieto()) fotograma(segundos() * 1000, 0); });
  }

  return {
    /** Pasa a otro modo; en quieto, salta y repinta una vez. */
    modo(n) {
      if (!MODOS[n]) return;
      nombre = n; objetivo = MODOS[n];
      if (quieto()) { acercar(actual, objetivo, 1); fotograma(segundos() * 1000, 0); }
    },
    /** Las dunas avanzan una jornada (dir = +1 adelante, −1 atrás). */
    jornada(dir) { jornadaObj += dir * W * 0.9; if (quieto()) jornada = jornadaObj; },
    /** Sacudida del gusano. */
    temblor(ms, fuerza = 3) { if (!quieto()) { temblorHasta = segundos() * 1000 + ms; temblorFuerza = fuerza; } },
    /** Vuelve a animar (al salir de Calma) o se queda quieto (al entrar). */
    refrescar() {
      if (quieto()) { if (quitar) { quitar(); quitar = null; } acercar(actual, objetivo, 1); fotograma(segundos() * 1000, 0); }
      else animar();
    },
    parar() { if (quitar) { quitar(); quitar = null; } },
    estado() { return { modo: nombre, granos: granos ? granos.n : 0, animando: !!quitar, W, H }; },
    granos() { return granos; }
  };
}
