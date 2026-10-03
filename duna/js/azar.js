/* ============================================================
   azar.js — números al azar QUE SE PUEDEN REPETIR, y ruido suave

   Todo lo «aleatorio» de la escena sale de aquí con una semilla: la
   forma de las dunas, dónde nacen los granos, las bandas del planeta,
   cuándo sopla una ráfaga. Con la misma semilla sale el mismo desierto,
   que es lo que deja probarlo y fotografiarlo.

   Funciones puras. Sin DOM.
   ============================================================ */

/** PRNG mulberry32: rápido, 32 bits, suficiente para arena. Devuelve () → [0,1). */
export function semilla(s) {
  let a = (s >>> 0) || 1;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hash entero → [0,1). La base del ruido de valor. */
function hash(i, j, s) {
  let h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Curva de mezcla quíntica: derivada y curvatura nulas en los extremos. */
function quintica(u) { return u * u * u * (u * (u * 6 - 15) + 10); }

export function mezcla(a, b, u) { return a + (b - a) * u; }
export function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }

/** Easing cúbico de entrada y salida (el de casino-medida). */
export function suave(u) {
  u = limitar(u, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/** Ruido de valor 1D en [-1, 1]. */
export function ruido1(x, s = 0) {
  const i = Math.floor(x);
  const u = quintica(x - i);
  return mezcla(hash(i, 0, s), hash(i + 1, 0, s), u) * 2 - 1;
}

/** Ruido de valor 2D en [-1, 1]. */
export function ruido2(x, y, s = 0) {
  const i = Math.floor(x), j = Math.floor(y);
  const u = quintica(x - i), v = quintica(y - j);
  const a = hash(i, j, s), b = hash(i + 1, j, s);
  const c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
  return mezcla(mezcla(a, b, u), mezcla(c, d, u), v) * 2 - 1;
}

/** Suma de octavas (fbm) 1D, normalizada a [-1, 1]. */
export function fbm1(x, octavas = 3, s = 0) {
  let suma = 0, amp = 1, norma = 0, f = 1;
  for (let o = 0; o < octavas; o++) {
    suma += amp * ruido1(x * f, s + o * 17);
    norma += amp; amp *= 0.5; f *= 2.03;
  }
  return suma / norma;
}

/** Suma de octavas (fbm) 2D, normalizada a [-1, 1]. */
export function fbm2(x, y, octavas = 4, s = 0) {
  let suma = 0, amp = 1, norma = 0, f = 1;
  for (let o = 0; o < octavas; o++) {
    suma += amp * ruido2(x * f, y * f, s + o * 31);
    norma += amp; amp *= 0.5; f *= 2.01;
  }
  return suma / norma;
}
