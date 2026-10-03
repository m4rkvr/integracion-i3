/* ============================================================
   escena/tormenta.js — el muro de polvo de las transiciones

   `pintarTormenta(ctx, W, H, p, dir, t)` dibuja la tormenta con progreso
   p ∈ [0, 1]. Es pura en el sentido de lienzo.js: el mismo (p, dir, t)
   pinta siempre lo mismo. La máquina que avanza p vive en transiciones.js.

   Geometría, en la coordenada `u` del viaje (0 = el borde por el que
   entra, W = el borde por el que sale):
     · 0 → 0,5: el frente avanza de 0 a W+m; en 0,5 la pantalla está
       ENTERA cubierta — ahí se cambia la vista, sin que se vea el corte;
     · 0,5 → 1: la cola cruza de −m a W+m y va destapando.
   `dir = +1` es avanzar: el muro entra por la derecha y sale por la
   izquierda, como se mueve el contenido al pasar a la etapa siguiente.

   Los bordes son ruidosos (fbm a lo largo de y) y delante del frente y
   detrás de la cola vuelan granos sueltos.
   ============================================================ */

import { fbm1, suave, semilla } from '../azar.js';

const M = 140;                 // margen: cuánto sobresale el borde ruidoso

/* Granos sueltos: posiciones fijas relativas al borde, para no sortear cada fotograma. */
const SUELTOS = (() => {
  const r = semilla(99);
  const a = [];
  for (let i = 0; i < 360; i++) a.push({ d: r() * 220, y: r(), l: 8 + r() * 26, w: 0.6 + r() * 1.4, f: r() });
  return a;
})();

/* Nubes de polvo dentro del muro: posición relativa (a lo ancho del muro y a
   lo alto de la pantalla), tamaño, si es clara u oscura, y su deriva. */
const NUBES = (() => {
  const r = semilla(123);
  const a = [];
  for (let i = 0; i < 64; i++) {
    a.push({ u: r(), y: r(), rad: 70 + r() * 190, clara: r() < 0.55, v: 0.4 + r() * 1.2, fase: r() * 6.28 });
  }
  return a;
})();

/* Vetas: hilos de arena que corren dentro del muro, ondulados. */
const VETAS = (() => {
  const r = semilla(321);
  const a = [];
  for (let i = 0; i < 46; i++) a.push({ y: r(), largo: 120 + r() * 380, u: r(), v: 0.6 + r() * 1.6, amp: 4 + r() * 10 });
  return a;
})();

/** Posición en u del frente y de la cola para el progreso p. */
export function bordes(p, W) {
  const frente = p < 0.5 ? suave(p / 0.5) * (W + 2 * M) - M : W + M;
  const cola = p <= 0.5 ? -M - 10 : suave((p - 0.5) / 0.5) * (W + 2 * M) - M;
  return { frente, cola };
}

/** ¿Tapa la tormenta toda la pantalla en p? (en el pico, sí). */
export function tapaTodo(p, W) {
  const { frente, cola } = bordes(p, W);
  return frente >= W + M * 0.5 && cola <= -M * 0.5;
}

export function pintarTormenta(ctx, W, H, p, dir, t) {
  ctx.clearRect(0, 0, W, H);
  if (p <= 0 || p >= 1) return;
  const { frente, cola } = bordes(p, W);
  const X = u => (dir > 0 ? W - u : u);            // de u a x de pantalla
  const paso = 24;

  const borde = (base, sem, sentido) => {
    const pts = [];
    for (let y = -paso; y <= H + paso; y += paso) {
      const n = fbm1(y * 0.006 + t * 0.9, 3, sem);
      pts.push([X(base + sentido * 70 * n), y]);
    }
    return pts;
  };
  const delante = borde(frente, 31, 1);
  const detras = borde(cola, 47, -1).reverse();

  // Un frente difuso: el polvo se va aclarando por delante del borde.
  // Transparente en LOS DOS extremos: el muro es translúcido y un corte dentro
  // de él se vería como una costura vertical.
  const halo = (u, hacia) => {
    const xa = X(u), xb = X(u + hacia * 280);
    const g = ctx.createLinearGradient(xa, 0, xb, 0);
    g.addColorStop(0, 'rgba(137,102,198,0)');
    g.addColorStop(0.3, 'rgba(137,102,198,0.42)');
    g.addColorStop(1, 'rgba(137,102,198,0)');
    ctx.fillStyle = g;
    ctx.fillRect(Math.min(xa, xb), 0, Math.abs(xb - xa), H);
  };
  // Empieza DENTRO del muro (bajo el borde ruidoso, que oscila ±70 px) para que
  // no quede una franja sin pintar entre el halo y el borde.
  if (frente < W + M) halo(frente - 80, 1);
  if (cola > -M) halo(cola + 80, -1);

  // El cuerpo: denso en el centro, más claro en los bordes.
  const x0 = X(cola), x1 = X(frente);
  const grad = ctx.createLinearGradient(x0, 0, x1, 0);
  grad.addColorStop(0, 'rgba(125,88,188,0.86)');
  grad.addColorStop(0.18, 'rgba(80,49,135,0.97)');
  grad.addColorStop(0.5, 'rgba(55,32,96,1)');
  grad.addColorStop(0.82, 'rgba(90,56,148,0.97)');
  grad.addColorStop(1, 'rgba(171,146,214,0.82)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  delante.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  detras.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();

  // Dentro del muro: nubes de polvo que ruedan y vetas de arena onduladas.
  const ancho = Math.abs(x1 - x0);
  const izq = Math.min(x0, x1);
  const sentido = dir > 0 ? -1 : 1;                // hacia dónde corre el muro en pantalla
  ctx.save();
  ctx.clip();
  for (const n of NUBES) {
    const x = izq + ((n.u * ancho + sentido * t * 90 * n.v) % (ancho + 400) + ancho + 400) % (ancho + 400) - 200;
    const y = n.y * H + Math.sin(t * n.v + n.fase) * 30;
    const g = ctx.createRadialGradient(x, y, 0, x, y, n.rad);
    g.addColorStop(0, n.clara ? 'rgba(167,133,225,0.30)' : 'rgba(29,15,53,0.34)');
    g.addColorStop(1, n.clara ? 'rgba(167,133,225,0)' : 'rgba(29,15,53,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - n.rad, y - n.rad, n.rad * 2, n.rad * 2);
  }
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(187,159,235,0.11)';
  ctx.beginPath();
  for (const v of VETAS) {
    const xa = izq + ((v.u * ancho + sentido * t * 260 * v.v) % (ancho + v.largo) + ancho + v.largo) % (ancho + v.largo) - v.largo;
    const y = v.y * H;
    ctx.moveTo(xa, y);
    for (let k = 1; k <= 6; k++) ctx.lineTo(xa + (v.largo * k) / 6, y + Math.sin(k + t * 3 * v.v) * v.amp);
  }
  ctx.stroke();
  ctx.restore();

  // Granos sueltos delante del frente y detrás de la cola.
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(182,154,230,0.55)';
  ctx.beginPath();
  for (const g of SUELTOS) {
    const delanteDe = g.f < 0.6;
    const u = delanteDe ? frente + g.d : cola - g.d;
    if (u < -M || u > W + M) continue;
    const x = X(u), y = g.y * H;
    const dx = (dir > 0 ? -1 : 1) * g.l;
    ctx.moveTo(x, y);
    ctx.lineTo(x - dx, y + g.l * 0.12);
  }
  ctx.lineWidth = 1.1;
  ctx.stroke();
}
