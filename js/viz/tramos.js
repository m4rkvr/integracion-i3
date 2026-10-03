/* ============================================================
   viz/tramos.js — funciones por trozos suaves, con integrales EXACTAS

   Varias figuras trabajan con funciones que tienen saltos (el problema de
   los promedios, la función A(r) del lema 2.2, F′ en la Prop. 4.2). Integrar
   sobre una malla emborrona el salto en un intervalo diminuto; aquí se parte
   el intervalo en los cortes de los tramos y se aplica Simpson a cada pieza
   con la fórmula de SU tramo.

   Un tramo es [a, b, fn]: fn vale en [a, b). Los tramos van ordenados y
   contiguos. Fuera de ellos la función se prolonga como 0 (`ext = 'cero'`) o
   con el valor del extremo (`ext = 'cte'`).
   ============================================================ */

import { clamp } from './util.js';

function simpson(fn, p, q) {
  const K = 2 * Math.max(8, Math.ceil((q - p) * 90));
  const h = (q - p) / K;
  let s = fn(p) + fn(q);
  for (let i = 1; i < K; i++) s += fn(p + i * h) * (i % 2 ? 4 : 2);
  return s * h / 3;
}

export function porTramos(t, ext = 'cte') {
  const x0 = t[0][0], x1 = t[t.length - 1][1];
  const vIzq = ext === 'cero' ? 0 : t[0][2](x0), vDer = ext === 'cero' ? 0 : t[t.length - 1][2](x1);

  /** El valor de la función en x (en un salto, el de la derecha). */
  const g = x => {
    if (x < x0) return vIzq;
    if (x >= x1) return vDer;
    for (let i = t.length - 1; i >= 0; i--) if (x >= t[i][0]) return t[i][2](clamp(x, t[i][0], t[i][1]));
    return vIzq;
  };

  /** ∫ₐᵇ h(g(x)) dx, exacta por trozos. */
  const integrarPor = (a, b, h) => {
    if (b < a) return -integrarPor(b, a, h);
    let s = 0;
    if (a < x0) { s += h(vIzq) * (Math.min(b, x0) - a); a = x0; }
    if (b > x1) { s += h(vDer) * (b - Math.max(a, x1)); b = x1; }
    if (b <= a) return s;
    for (const [p, q, fn] of t) {
      const lo = Math.max(a, p), hi = Math.min(b, q);
      if (hi > lo) s += simpson(x => h(fn(x)), lo, hi);
    }
    return s;
  };

  return {
    tramos: t, g,
    /** ∫ₐᵇ g. */
    integral: (a, b) => integrarPor(a, b, v => v),
    /** ∫ₐᵇ |g − c|. */
    integralAbs: (a, b, c = 0) => integrarPor(a, b, v => Math.abs(v - c)),
    /** Los cortes (extremos de tramo) que caen dentro de (a, b). */
    cortes: (a, b) => t.map(r => r[0]).concat([x1]).filter(v => v > a && v < b)
  };
}
