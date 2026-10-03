/* ============================================================
   viz/geom.js — geometría plana por rasterización (§4)

   Áreas de entornos de una poligonal: m(Γ^δ) (la unión de discos de radio δ
   centrados en la curva), m(Ω⁺(δ)) y m(Ω⁻(δ)) para el interior Ω de una
   curva cerrada. Todo se hace sobre una rejilla de celdas de lado `s`:
   se marca cada celda cuyo centro está a distancia < δ de la poligonal (una
   «cápsula» por segmento) y, para Ω, las celdas de dentro (paridad de cruces).
   Con s = δ/8 el error relativo es de unas décimas de por ciento: lo que la
   prueba comprueba contra el círculo (4πRδ, π(R±δ)²) y el segmento (2δL + πδ²).
   ============================================================ */

export function longitudPol(pts, cerrada) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (cerrada) L += Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]);
  return L;
}

/** Área encerrada por una poligonal cerrada (fórmula del cordón). */
export function areaPol(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}

function distSeg(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = ax + t * dx - px, y = ay + t * dy - py;
  return Math.sqrt(x * x + y * y);
}

/**
 * Las áreas de los entornos de la poligonal `pts` a distancia δ.
 * Devuelve { tubo, mas, menos, dentro } (en unidades de área): m(Γ^δ),
 * m(Ω⁺(δ)), m(Ω⁻(δ)) y m(Ω); lo de Ω solo si la curva es cerrada.
 */
export function areasEntorno(pts, cerrada, delta, celda) {
  const s = celda || Math.max(delta / 8, 0.0015);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  x0 -= delta + 2 * s; y0 -= delta + 2 * s; x1 += delta + 2 * s; y1 += delta + 2 * s;
  const W = Math.ceil((x1 - x0) / s), H = Math.ceil((y1 - y0) / s);
  const tubo = new Uint8Array(W * H);
  const nSeg = cerrada ? pts.length : pts.length - 1;
  for (let k = 0; k < nSeg; k++) {
    const a = pts[k], b = pts[(k + 1) % pts.length];
    const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - delta - x0) / s - 0.5));
    const i1 = Math.min(W - 1, Math.ceil((Math.max(a[0], b[0]) + delta - x0) / s - 0.5));
    const j0 = Math.max(0, Math.floor((Math.min(a[1], b[1]) - delta - y0) / s - 0.5));
    const j1 = Math.min(H - 1, Math.ceil((Math.max(a[1], b[1]) + delta - y0) / s - 0.5));
    for (let j = j0; j <= j1; j++) {
      const py = y0 + (j + 0.5) * s;
      for (let i = i0; i <= i1; i++) {
        if (tubo[j * W + i]) continue;
        if (distSeg(x0 + (i + 0.5) * s, py, a[0], a[1], b[0], b[1]) < delta) tubo[j * W + i] = 1;
      }
    }
  }
  let nT = 0;
  for (let i = 0; i < tubo.length; i++) nT += tubo[i];
  const sal = { tubo: nT * s * s, mas: 0, menos: 0, dentro: 0 };
  if (!cerrada) return sal;
  /* el interior, por paridad de cruces fila a fila */
  let nD = 0, nMas = 0, nMenos = 0;
  const xs = [];
  for (let j = 0; j < H; j++) {
    const py = y0 + (j + 0.5) * s;
    xs.length = 0;
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[(k + 1) % pts.length];
      if ((a[1] <= py) !== (b[1] <= py)) xs.push(a[0] + (py - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    const fila = new Uint8Array(W);
    for (let m = 0; m + 1 < xs.length; m += 2) {
      const i0 = Math.max(0, Math.ceil((xs[m] - x0) / s - 0.5)), i1 = Math.min(W - 1, Math.floor((xs[m + 1] - x0) / s - 0.5));
      for (let i = i0; i <= i1; i++) fila[i] = 1;
    }
    for (let i = 0; i < W; i++) {
      const t = tubo[j * W + i];
      if (fila[i]) { nD++; if (!t) nMenos++; }
      if (fila[i] || t) nMas++;
    }
  }
  sal.dentro = nD * s * s; sal.mas = nMas * s * s; sal.menos = nMenos * s * s;
  return sal;
}
