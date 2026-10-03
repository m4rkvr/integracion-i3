/* ============================================================
   escena/dunas.js — el perfil de una duna y cómo se pinta una franja

   Una duna de verdad no es una onda seno: tiene una ladera de barlovento
   larga y convexa, por donde sube la arena, y una cara de avalancha corta
   y abrupta al otro lado de la cresta. `duna(p)` es eso en una fase
   p ∈ [0, 1): sube hasta `c` y cae en el resto. La cresta queda afilada
   (la caída arranca con pendiente) y el valle, suave.

   La luz viene de la izquierda: las caras de avalancha (donde la altura
   baja hacia la derecha) quedan en sombra y la arista de cada cresta
   lleva un filo iluminado.

   `altura` y `duna` son puras; `pintarFranja` solo dibuja.
   ============================================================ */

import { fbm1 } from '../azar.js';

/** Perfil de una duna en [0, 1] para la fase p (se toma su parte fraccionaria). */
export function duna(p, c = 0.74) {
  p -= Math.floor(p);
  if (p < c) return Math.pow(Math.sin((p / c) * Math.PI / 2), 1.6);
  return Math.pow(1 - (p - c) / (1 - c), 1.7);
}

/**
 * Las franjas, de la más lejana a la más cercana. `base` y `amplitud` van
 * en fracciones del alto; `escala` (longitud de onda) en fracciones del
 * ancho. Los colores se mezclan con el cielo según `lejania`.
 */
export const FRANJAS = [
  { semilla: 3,  base: 0.745, amplitud: 0.070, escala: 0.55, c: 0.70, deriva: 1.2, paralaje: 0.015,
    luz: [137, 81, 203], sombra: [70, 37, 113], lejania: 0.55 },
  { semilla: 11, base: 0.815, amplitud: 0.095, escala: 0.80, c: 0.73, deriva: 2.1, paralaje: 0.030,
    luz: [146, 87, 213], sombra: [63, 31, 105], lejania: 0.32 },
  { semilla: 23, base: 0.895, amplitud: 0.120, escala: 1.10, c: 0.76, deriva: 3.4, paralaje: 0.055,
    luz: [156, 97, 221], sombra: [54, 26, 90], lejania: 0.14 },
  { semilla: 37, base: 0.985, amplitud: 0.150, escala: 1.60, c: 0.78, deriva: 5.0, paralaje: 0.090,
    luz: [166, 108, 228], sombra: [44, 21, 73], lejania: 0.0 }
];

/**
 * Altura normalizada de la franja en la posición x (px) con desplazamiento
 * `desp` (px), para un lienzo de ancho W. Devuelve un número en [0, ~1.1].
 */
export function perfil(x, franja, desp, W) {
  // La longitud de onda se mide sobre al menos 1000 px: en un móvil se ve un
  // trozo de las mismas dunas, no dunas diminutas (y con sombras de alfiler).
  const u = (x + desp) / (franja.escala * Math.max(W, 1000));
  const torcida = u + 0.28 * fbm1(u * 0.31, 2, franja.semilla);
  return duna(torcida, franja.c) * 0.74 +
         duna(torcida * 2.4 + 0.37, franja.c) * 0.16 +
         0.10 * (0.5 + 0.5 * fbm1(u * 1.9, 3, franja.semilla + 5));
}

/** y en píxeles de la cresta en x. `alzar` sube la franja entera (modo de la escena). */
export function altura(x, franja, desp, W, H, alzar = 1) {
  const base = H * (1 - (1 - franja.base) * alzar);
  return base - franja.amplitud * H * alzar * perfil(x, franja, desp, W);
}

const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const mezclar = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/**
 * Pinta una franja. `cielo` es el color del horizonte (para la perspectiva
 * aérea), `brillo` apaga la franja en los modos oscuros.
 */
export function pintarFranja(ctx, franja, { desp, W, H, alzar, cielo, brillo = 1, dy = 0 }) {
  const paso = Math.max(4, Math.round(W / 320));
  const ys = [];
  for (let x = -paso; x <= W + paso; x += paso) ys.push(altura(x, franja, desp, W, H, alzar) + dy);

  const luz = mezclar(franja.luz, cielo, franja.lejania).map(v => v * brillo);
  const sombra = mezclar(franja.sombra, cielo, franja.lejania * 0.8).map(v => v * brillo);
  const cima = Math.min(...ys);

  // 1. La silueta, con la luz cayendo de arriba abajo.
  const grad = ctx.createLinearGradient(0, cima, 0, H);
  grad.addColorStop(0, rgb(luz));
  grad.addColorStop(1, rgb(mezclar(luz, sombra, 0.75)));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-paso, H);
  for (let i = 0; i < ys.length; i++) ctx.lineTo(-paso + i * paso, ys[i]);
  ctx.lineTo(W + paso, H);
  ctx.closePath();
  ctx.fill();

  // 2. Las caras de avalancha, en sombra. Donde la altura baja hacia la derecha
  //    (en pantalla, y crece), la cara mira lejos de la luz: debajo de ella va
  //    una CUÑA oscura que se desvanece hacia abajo. Nunca un bloque hasta el
  //    suelo: la primera versión lo hacía y las dunas parecían edificios.
  const hondoMax = franja.amplitud * H * alzar * 0.9;
  let ini = -1;
  const cuna = (a, b) => {
    if (b - a < 3) return;
    const x0 = -paso + a * paso, x1 = -paso + b * paso;
    // Nunca más honda que ancha: si no, una cara estrecha cuelga como una estalactita.
    const hondo = Math.min(hondoMax, (x1 - x0) * 1.1);
    const g = ctx.createLinearGradient(0, ys[a], 0, ys[b] + hondo);
    g.addColorStop(0, rgb(sombra, 0.78));
    g.addColorStop(0.55, rgb(sombra, 0.42));
    g.addColorStop(1, rgb(sombra, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, ys[a]);
    for (let k = a + 1; k <= b; k++) ctx.lineTo(-paso + k * paso, ys[k]);
    // El borde inferior de la cuña: baja en diagonal desde el valle hacia la cresta.
    ctx.lineTo(x1, ys[b] + hondo * 0.55);
    ctx.lineTo(x0 + (x1 - x0) * 0.35, ys[a] + hondo);
    ctx.closePath();
    ctx.fill();
  };
  for (let i = 1; i < ys.length; i++) {
    const baja = ys[i] - ys[i - 1] > paso * 0.12;
    if (baja && ini < 0) ini = i - 1;
    if (!baja && ini >= 0) { cuna(ini, i - 1); ini = -1; }
  }
  if (ini >= 0) cuna(ini, ys.length - 1);

  // 3. El filo iluminado de las crestas.
  ctx.strokeStyle = rgb(mezclar(luz, [228, 204, 251], 0.35), 0.38);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < ys.length; i++) {
    const x = -paso + i * paso;
    if (i === 0) ctx.moveTo(x, ys[i]); else ctx.lineTo(x, ys[i]);
  }
  ctx.stroke();
}
