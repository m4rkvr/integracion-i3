/* ============================================================
   escena/granos.js — la arena que vuela

   Un sistema de partículas en arrays tipados (sin un objeto por grano).
   Cada grano tiende a la velocidad del viento —que sale de viento.js y es
   la misma que suena— torcida por un campo de turbulencia de ruido; los
   pequeños van más rápido que los grandes. Nacen más cerca del suelo que
   del cielo, porque la arena vuela baja.

   `avanzarGranos` es determinista para una semilla dada: las pruebas lo
   corren N pasos y miran que los granos sigan finitos, sean los mismos y
   se hayan REPARTIDO por la pantalla (un fallo típico de estas escenas no
   revienta: amontona todo en una esquina).
   ============================================================ */

import { ruido2 } from '../azar.js';

/** Altura a la que nace un grano: sesgada hacia el suelo. */
function nacer(rng, alto) {
  return alto * (0.16 + 0.84 * Math.pow(rng(), 0.6));
}

export function crearGranos(n, ancho, alto, rng) {
  const g = {
    n, ancho, alto, rng,
    x: new Float32Array(n), y: new Float32Array(n),
    vx: new Float32Array(n), vy: new Float32Array(n),
    tam: new Float32Array(n),
    cubos: [[], [], []]            // por tamaño: cada uno se pinta de un trazo
  };
  for (let i = 0; i < n; i++) {
    g.x[i] = rng() * ancho;
    g.y[i] = nacer(rng, alto);
    g.tam[i] = 0.6 + rng() * 1.4;
    g.cubos[g.tam[i] < 1.05 ? 0 : g.tam[i] < 1.5 ? 1 : 2].push(i);
  }
  return g;
}

/** Cambia el lienzo sin perder el reparto (al redimensionar la ventana). */
export function ajustarGranos(g, ancho, alto) {
  const fx = ancho / g.ancho, fy = alto / g.alto;
  for (let i = 0; i < g.n; i++) { g.x[i] *= fx; g.y[i] *= fy; }
  g.ancho = ancho; g.alto = alto;
}

/**
 * Un paso. `dtMs` en ms; `t` en segundos; `v` intensidad del viento [0,1];
 * `rumbo` en radianes; `turb` cuánto tuerce la turbulencia; `activos` cuántos
 * granos se mueven (el resto se queda quieto y no se pinta).
 */
export function avanzarGranos(g, dtMs, t, v, rumbo, turb = 1, activos = g.n) {
  const dt = Math.min(0.064, dtMs / 1000);
  const vel = 30 + 460 * v * v;
  const k = Math.min(1, dt * 2.6);
  const m = Math.min(activos, g.n);
  for (let i = 0; i < m; i++) {
    const rapidez = vel * (1.35 - 0.3 * g.tam[i]);
    const a = rumbo + turb * 1.25 * ruido2(g.x[i] * 0.0032, g.y[i] * 0.0045 + t * 0.32, 11);
    const tx = Math.cos(a) * rapidez;
    const ty = Math.sin(a) * rapidez * 0.55 + 10;
    g.vx[i] += (tx - g.vx[i]) * k;
    g.vy[i] += (ty - g.vy[i]) * k;
    g.x[i] += g.vx[i] * dt;
    g.y[i] += g.vy[i] * dt;

    if (g.x[i] > g.ancho + 24) { g.x[i] = -24; g.y[i] = nacer(g.rng, g.alto); }
    else if (g.x[i] < -24) { g.x[i] = g.ancho + 24; g.y[i] = nacer(g.rng, g.alto); }
    if (g.y[i] > g.alto + 12) { g.y[i] = nacer(g.rng, g.alto) * 0.7; g.x[i] = g.rng() * g.ancho; }
    else if (g.y[i] < -12) { g.y[i] = g.alto * 0.4; }
  }
}

/** Pinta los granos como estelas cortas: tres trazos, uno por tamaño. */
export function pintarGranos(ctx, g, { estela = 0.022, op = 0.7, color = '226,214,246', activos = g.n }) {
  const alfas = [0.32, 0.5, 0.75];
  const anchos = [0.8, 1.1, 1.5];
  ctx.lineCap = 'round';
  for (let b = 0; b < 3; b++) {
    ctx.strokeStyle = `rgba(${color},${(alfas[b] * op).toFixed(3)})`;
    ctx.lineWidth = anchos[b];
    ctx.beginPath();
    for (const i of g.cubos[b]) {
      if (i >= activos) continue;
      ctx.moveTo(g.x[i], g.y[i]);
      ctx.lineTo(g.x[i] - g.vx[i] * estela, g.y[i] - g.vy[i] * estela);
    }
    ctx.stroke();
  }
}

/** Fracción de celdas de una rejilla `c×f` con al menos un grano. La usan las pruebas. */
export function cobertura(g, c = 8, f = 6, activos = g.n) {
  const vistas = new Set();
  for (let i = 0; i < Math.min(activos, g.n); i++) {
    const cx = Math.floor((g.x[i] / g.ancho) * c), cy = Math.floor((g.y[i] / g.alto) * f);
    if (cx >= 0 && cx < c && cy >= 0 && cy < f) vistas.add(cy * c + cx);
  }
  return vistas.size / (c * f);
}
