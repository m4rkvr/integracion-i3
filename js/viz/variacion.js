/* ============================================================
   viz/variacion.js — funciones de variación acotada (§3.1)

   «variacion»    la variación Σ|F(tⱼ) − F(tⱼ₋₁)| sobre particiones cada vez
                  más finas: crece (refinar no la baja) y se acerca a T_F;
                  para una monótona vale siempre F(b) − F(a).
   «bvOscilante»  el Ejemplo 3: F(x) = xᵃ sen(x⁻ᵇ) es de variación acotada
                  si y solo si a > b; la variación de las particiones por
                  extremos converge o se dispara.
   «jordan»       Lema 3.2 y Teo. 3.3: P_F y N_F, las dos monótonas con
                  F(x) − F(a) = P − N y T = P + N.
   «poligonales»  la longitud de una curva como supremo de las poligonales
                  inscritas; y una curva (t, t·sen(1/t)) donde no hay cota.
   «tvariacion»   Prop. 4.2: para F absolutamente continua, la variación de la
                  partición uniforme vale ∫|gₙ| (gₙ = promedios de F′ por trozos),
                  y se acerca a ∫|F′| = T_F porque gₙ → F′ en L¹.
   ============================================================ */

import { clamp, fmt, malla, plano, linea, seg, rect, texto, circ, dosPaneles, n, TAU } from './util.js';
import { porTramos } from './tramos.js';

const PI = Math.PI;

/* ============================================================ las funciones */

export const FUN_V = {
  monotona: { etq: 'Monótona', F: x => 0.15 + 0.7 * (3 * x * x - 2 * x * x * x), salto: null },
  ondulada: { etq: 'Ondulada', F: x => 0.5 + 0.26 * Math.sin(TAU * 2.3 * x + 0.3) + 0.12 * Math.sin(TAU * 6 * x), salto: null },
  zigzag: {
    etq: 'Zigzag', salto: null,
    F: x => { const t = [0, 0.2, 0.4, 0.6, 0.8, 1], v = [0.5, 0.15, 0.8, 0.3, 0.7, 0.35]; for (let i = 0; i < 5; i++) if (x <= t[i + 1] + 1e-12) return v[i] + (v[i + 1] - v[i]) * (x - t[i]) / 0.2; return v[5]; }
  },
  salto: { etq: 'Con un salto', F: x => 0.25 + 0.25 * Math.sin(TAU * 1.5 * x) + (x >= 0.55 ? 0.35 : 0), salto: 0.55 }
};

/** P, N y V = P + N de F sobre la partición uniforme de [0,1] en N trozos. */
export function sumasParticion(F, N) {
  let P = 0, M = 0, prev = F(0);
  for (let j = 1; j <= N; j++) {
    const v = F(j / N), d = v - prev;
    if (d > 0) P += d; else M -= d;
    prev = v;
  }
  return { P, N: M, V: P + M };
}

/** Trazo de F sobre [0,1], partido en el salto si lo hay. */
function trazoF(d, P, k) {
  const xs = malla(0, 1, k);
  if (d.salto === null) return linea(xs.map(x => [P.sx(x), P.sy(d.F(x))]), 'fg-c1');
  const a = xs.filter(x => x < d.salto), b = xs.filter(x => x >= d.salto);
  return linea(a.concat([d.salto - 1e-9]).map(x => [P.sx(x), P.sy(d.F(x))]), 'fg-c1') +
    linea([d.salto].concat(b.slice(1)).map(x => [P.sx(x), P.sy(d.F(x))]), 'fg-c1') +
    circ(P.sx(d.salto), P.sy(d.F(d.salto - 1e-9)), 3.4, 'fg-hueco') + circ(P.sx(d.salto), P.sy(d.F(d.salto)), 3.4, 'fg-lleno');
}

/* ============================================================ variacion */

const KMAX = 7;
const TV = {};
function variaciones(nombre) {
  if (TV[nombre]) return TV[nombre];
  const F = FUN_V[nombre].F;
  const por = [];
  for (let k = 0; k <= KMAX; k++) por.push(sumasParticion(F, Math.pow(2, k)));
  return (TV[nombre] = { por, T: sumasParticion(F, 4096).V });
}

export const variacion = {
  alt: 'Gráfica de F con la poligonal de una partición y las barras de la variación para particiones cada vez más finas.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ fun: 'ondulada', k: 2 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'F', opciones: Object.keys(FUN_V).map(k => [k, FUN_V[k].etq]) },
    { id: 'k', tipo: 'entero', etq: 'Partición', min: 0, max: KMAX, fmt: v => `n = ${Math.pow(2, v)}` }
  ],
  reproducir: { control: 'k', cada: 900 },

  dibujar(e, ctx) {
    const d = FUN_V[e.fun], V = variaciones(e.fun);
    const L = dosPaneles(ctx, 0.6);
    const Pl = plano(ctx, L.izq, [0, 1], [0, 1], 'f');
    const nn = Math.pow(2, e.k);

    let s = `<defs>${Pl.defs()}</defs>` + Pl.ejes({ xt: [0, 0.5, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += Pl.abrir();
    s += trazoF(d, Pl, 400);
    for (let j = 0; j < nn; j++) {
      const a = j / nn, b = (j + 1) / nn, fa = d.F(a), fb = d.F(b);
      s += seg(Pl.sx(a), Pl.sy(fa), Pl.sx(b), Pl.sy(fb), fb >= fa ? 'fg-c2' : 'fg-c4');
    }
    if (nn <= 32) for (let j = 0; j <= nn; j++) s += circ(Pl.sx(j / nn), Pl.sy(d.F(j / nn)), 3.2, 'fg-pv');
    s += Pl.cerrar();
    s += texto(L.izq.x + 6, L.izq.y + 14, 'F', 'fg-ti');

    /* la variación de cada partición, y el techo T_F */
    const R = plano(ctx, L.der, [-0.6, KMAX + 0.6], [0, Math.max(V.T, V.por[KMAX].V) * 1.18], 'v');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: malla(0, KMAX, KMAX), fx: v => String(v), yt: 4, fy: v => fmt(v, 1) });
    const bw = Math.min(26, L.der.w / (KMAX + 1) * 0.62);
    for (let k = 0; k <= KMAX; k++) {
      const v = V.por[k].V;
      s += rect(R.sx(k) - bw / 2, R.sy(v), bw, R.sy(0) - R.sy(v), k === e.k ? 'fg-barra-act' : (k < e.k ? 'fg-barra-v' : 'fg-barra-tenue'));
    }
    s += seg(L.der.x, R.sy(V.T), L.der.x + L.der.w, R.sy(V.T), 'fg-gl');
    s += texto(L.der.x + L.der.w - 2, R.sy(V.T) - 6, 'T_{F}', 'fg-ti', 'end');
    const dif = Math.abs(d.F(1) - d.F(0));
    s += seg(L.der.x, R.sy(dif), L.der.x + L.der.w, R.sy(dif), 'fg-ga');
    s += texto(L.der.x + L.der.w, L.der.y + L.der.h + 28, 'k  (n = 2ᵏ trozos)', 'fg-tk', 'end');

    const q = V.por[e.k];
    return {
      svg: s,
      lecturas: [
        ['n', String(nn)],
        ['variación Σ|ΔF| = P + N', fmt(q.V, 3), 'v'],
        ['subidas P  ·  bajadas N', `${fmt(q.P, 2)}  ·  ${fmt(q.N, 2)}`, 'a'],
        ['P − N = F(b) − F(a)', fmt(q.P - q.N, 3), 'a'],
        ['T_{F} (≈ n = 4096)', fmt(V.T, 3), 'l']
      ]
    };
  }
};

/* ============================================================ x^a sen(x^-b) */

const NMAX = 400;

/**
 * La variación S_N de la partición 0 < x_N < … < x_0 < 1 cuyos puntos son los
 * extremos x_k = (π/2 + kπ)^(−1/b) de sen(x⁻ᵇ), donde F(x_k) = (−1)ᵏ x_kᵃ:
 *   S_N = x_Nᵃ + Σ_{k<N}(x_kᵃ + x_{k+1}ᵃ) + |F(1) − F(x_0)|.
 * Devuelve [S_0, …, S_N]. Es ≤ T_F, y si diverge, F no es de variación acotada.
 */
export function sumasExtremos(a, b, N) {
  const xa = k => Math.pow(PI / 2 + k * PI, -a / b);      // x_kᵃ
  const base = Math.abs(Math.sin(1) - xa(0));
  const out = [];
  let acum = 0;
  for (let k = 0; k <= N; k++) {
    out.push(base + acum + xa(k));
    acum += xa(k) + xa(k + 1);
  }
  return out;
}

/** Estimación de S_∞ (cola ≈ 2 Σ (πk)^(−a/b)): solo vale si a/b > 1. */
export function limiteS(a, b) {
  const r = a / b;
  if (r <= 1) return Infinity;
  const S = sumasExtremos(a, b, 4000), N = 4000;
  return S[N] + 2 * Math.pow(PI, -r) * Math.pow(N, 1 - r) / (r - 1);
}

/** F(x) = xᵃ sen(x⁻ᵇ), con el mínimo y el máximo de cada columna de píxeles (sin aliasing). */
function trazoOscilante(a, b, P, c) {
  const W = Math.max(2, Math.round(c.w));
  const F = x => x <= 0 ? 0 : Math.pow(x, a) * Math.sin(Math.pow(x, -b));
  let d = '', tramo = [];
  const cerrar = () => { if (tramo.length > 1) d += 'M' + tramo.map(p => n(p[0]) + ' ' + n(p[1])).join('L'); tramo = []; };
  for (let i = 0; i < W; i++) {
    const xa = i / W, xb = (i + 1) / W;
    let lo = Infinity, hi = -Infinity;
    for (let j = 0; j <= 48; j++) { const v = F(xa + (xb - xa) * j / 48); if (v < lo) lo = v; if (v > hi) hi = v; }
    const px = c.x + c.w * (i + 0.5) / W;
    if (P.sy(lo) - P.sy(hi) > 1.6) { cerrar(); d += `M${n(px)} ${n(P.sy(hi))}V${n(P.sy(lo))}`; }
    else tramo.push([px, P.sy(F((xa + xb) / 2))]);
  }
  cerrar();
  return `<path class="fg-c1" d="${d}"/>`;
}

export const bvOscilante = {
  alt: 'Gráfica de x^a sen(x^-b) con su envolvente, y la variación parcial de las particiones por extremos, que converge o crece sin cota.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ a: 2, b: 1, N: 6 }),
  controles: [
    { id: 'p', tipo: 'botones', etq: 'Casos del libro', opciones: [['1', 'a = 2, b = 1'], ['2', 'a = ½, b = 1'], ['3', 'a = 1, b = 1']],
      alElegir: (e, v) => { const t = { '1': [2, 1], '2': [0.5, 1], '3': [1, 1] }[v]; e.a = t[0]; e.b = t[1]; } },
    { id: 'a', tipo: 'rango', etq: 'a', min: 0.3, max: 3, fmt: v => fmt(v, 1) },
    { id: 'b', tipo: 'rango', etq: 'b', min: 0.3, max: 2.5, fmt: v => fmt(v, 1) },
    { id: 'N', tipo: 'rango', etq: 'Oscilaciones N', min: 1, max: NMAX, curva: 'log', fmt: v => String(Math.round(v)) }
  ],
  reproducir: { control: 'N', desde: 1, hasta: NMAX, seg: 7 },

  dibujar(e, ctx) {
    const L = dosPaneles(ctx, 0.54);
    const a = e.a, b = e.b, N = Math.round(e.N);
    const Pl = plano(ctx, L.izq, [0, 1], [-1.02, 1.02], 'f');
    let s = `<defs>${Pl.defs()}</defs>` + Pl.ejes({ xt: [0, 0.5, 1], yt: [-1, 0, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 0) });
    s += Pl.abrir();
    const env = malla(0, 1, 160);
    s += linea(env.map(x => [Pl.sx(x), Pl.sy(Math.pow(x, a))]), 'fg-g') + linea(env.map(x => [Pl.sx(x), Pl.sy(-Math.pow(x, a))]), 'fg-g');
    s += trazoOscilante(a, b, Pl, L.izq);
    for (let k = 0; k <= Math.min(N, 80); k++) {
      const xk = Math.pow(PI / 2 + k * PI, -1 / b);
      s += circ(Pl.sx(xk), Pl.sy((k % 2 ? -1 : 1) * Math.pow(xk, a)), 2.8, 'fg-pv');
    }
    s += Pl.cerrar();
    s += texto(L.izq.x + 6, L.izq.y + 14, 'F', 'fg-ti');

    /* la variación parcial S_N */
    const S = sumasExtremos(a, b, NMAX);
    const lim = limiteS(a, b);
    const acot = a > b;
    const ymax = Math.max(S[NMAX], isFinite(lim) ? Math.min(lim, S[NMAX] * 3) : 0, 0.5) * 1.12;
    const R = plano(ctx, L.der, [0, Math.log(NMAX)], [0, ymax], 'v');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: [1, 3, 10, 30, 100, 400].map(v => Math.log(v)), fx: v => String(Math.round(Math.exp(v))), yt: 4, fy: v => fmt(v, 1) });
    s += R.abrir();
    if (acot && isFinite(lim) && a / b > 1.15) {
      s += seg(L.der.x, R.sy(lim), L.der.x + L.der.w, R.sy(lim), 'fg-gl');
      s += texto(L.der.x + L.der.w - 2, R.sy(lim) - 6, 'S_{∞}', 'fg-ti', 'end');
    }
    const pts = [];
    for (let k = 1; k <= NMAX; k++) pts.push([R.sx(Math.log(k)), R.sy(S[k])]);
    s += linea(pts, acot ? 'fg-c2' : 'fg-c5');
    s += R.cerrar();
    s += circ(R.sx(Math.log(Math.max(N, 1))), R.sy(S[Math.max(N, 1)]), 5, acot ? 'fg-pt' : 'fg-px');
    s += texto(L.der.x + L.der.w, L.der.y + L.der.h + 28, 'N (oscilaciones)', 'fg-tk', 'end');
    s += texto(L.der.x + 4, L.der.y - 4, 'variación parcial S_{N}', 'fg-tk');

    return {
      svg: s,
      lecturas: [
        ['S_{N} (variación de la partición)', fmt(S[Math.max(N, 1)], 3), acot ? 'v' : 'x'],
        ['a  ·  b', `${fmt(a, 1)}  ·  ${fmt(b, 1)}`],
        ['¿variación acotada?', acot ? 'sí: a > b' : 'no: a ≤ b', acot ? 'v' : 'x']
      ]
    };
  }
};

/* ============================================================ P, N y la descomposición de Jordan */

const NG = 1200;
const TJ = {};
function jordanModelo(nombre) {
  if (TJ[nombre]) return TJ[nombre];
  const d = FUN_V[nombre];
  const xs = malla(0, 1, NG), F = xs.map(d.F), P = [0], M = [0];
  for (let i = 1; i <= NG; i++) {
    const dd = F[i] - F[i - 1];
    P.push(P[i - 1] + Math.max(dd, 0)); M.push(M[i - 1] + Math.max(-dd, 0));
  }
  return (TJ[nombre] = { d, xs, F, P, N: M });
}

export const jordan = {
  alt: 'Gráfica de F, y debajo las funciones crecientes P y N (variación positiva y negativa) hasta el punto x, con F(x) − F(a) = P − N.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ fun: 'ondulada', x: 0.2 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'F', opciones: ['ondulada', 'zigzag', 'salto'].map(k => [k, FUN_V[k].etq]) },
    { id: 'x', tipo: 'rango', etq: 'Punto x', min: 0, max: 1, fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 'x', desde: 0, hasta: 1, seg: 7 },
  arrastre: {
    inicio: (e, px, py, ctx) => { const L = dosPaneles(ctx, 0.5); return px >= L.izq.x - 6 && px <= L.izq.x + L.izq.w + 6 && py >= L.izq.y && py <= L.izq.y + L.izq.h; },
    mover(e, px, py, ctx) { const L = dosPaneles(ctx, 0.5); e.x = clamp((px - L.izq.x) / L.izq.w, 0, 1); }
  },

  dibujar(e, ctx) {
    const M = jordanModelo(e.fun), L = dosPaneles(ctx, 0.5);
    const i = Math.round(clamp(e.x, 0, 1) * NG);
    const Pl = plano(ctx, L.izq, [0, 1], [0, 1], 'f');
    let s = `<defs>${Pl.defs()}</defs>` + Pl.ejes({ xt: [0, 0.5, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += Pl.abrir();
    s += rect(Pl.sx(0), L.izq.y, Pl.sx(e.x) - Pl.sx(0), L.izq.h, 'fg-a4');
    s += trazoF(M.d, Pl, 400);
    s += Pl.cerrar();
    s += seg(Pl.sx(e.x), Pl.sy(0), Pl.sx(e.x), Pl.sy(M.F[i]), 'fg-g');
    s += circ(Pl.sx(e.x), Pl.sy(M.F[i]), 5.5, 'fg-pt fg-asa');
    s += texto(L.izq.x + 6, L.izq.y + 14, 'F', 'fg-ti');
    s += texto(Pl.sx(e.x), L.izq.y + L.izq.h + 27, 'x', 'fg-ti', 'middle');

    const T1 = M.P[NG] + M.N[NG];
    const Q = plano(ctx, L.der, [0, 1], [0, T1 * 1.12], 'q');
    s += `<defs>${Q.defs()}</defs>` + Q.ejes({ xt: [0, 0.5, 1], yt: 4, fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += Q.abrir();
    s += linea(M.xs.map((x, j) => [Q.sx(x), Q.sy(M.P[j] + M.N[j])]), 'fg-c1 fg-punteado');
    s += linea(M.xs.map((x, j) => [Q.sx(x), Q.sy(M.P[j])]), 'fg-c2');
    s += linea(M.xs.map((x, j) => [Q.sx(x), Q.sy(M.N[j])]), 'fg-c4');
    s += Q.cerrar();
    s += seg(Q.sx(e.x), Q.sy(0), Q.sx(e.x), Q.sy(M.P[i] + M.N[i]), 'fg-g');
    s += circ(Q.sx(e.x), Q.sy(M.P[i]), 4.5, 'fg-pv') + circ(Q.sx(e.x), Q.sy(M.N[i]), 4.5, 'fg-pa') + circ(Q.sx(e.x), Q.sy(M.P[i] + M.N[i]), 4, 'fg-lleno');
    s += texto(L.der.x + L.der.w - 4, Q.sy(T1) - 7, 'T = P + N', 'fg-t', 'end');
    s += texto(L.der.x + L.der.w - 4, Q.sy(Math.max(M.P[NG], M.N[NG])) - 7, M.P[NG] >= M.N[NG] ? 'P' : 'N', M.P[NG] >= M.N[NG] ? 'fg-tv' : 'fg-ta', 'end');
    s += texto(L.der.x + L.der.w - 4, Q.sy(Math.min(M.P[NG], M.N[NG])) + 15, M.P[NG] >= M.N[NG] ? 'N' : 'P', M.P[NG] >= M.N[NG] ? 'fg-ta' : 'fg-tv', 'end');

    const dF = M.F[i] - M.F[0];
    return {
      svg: s,
      lecturas: [
        ['F(x) − F(a)', fmt(dF, 3), 'c1'],
        ['P_{F}(a, x)', fmt(M.P[i], 3), 'v'],
        ['N_{F}(a, x)', fmt(M.N[i], 3), 'a'],
        ['P − N', fmt(M.P[i] - M.N[i], 3)],
        ['T_{F}(a, x) = P + N', fmt(M.P[i] + M.N[i], 3)]
      ]
    };
  }
};

/* ============================================================ poligonales inscritas */

export const CURVAS = {
  espiral: {
    etq: 'Espiral', rectificable: true,
    z: t => { const r = 0.12 + 0.82 * t, th = 3.1 * PI * t - 0.5; return [r * Math.cos(th), r * Math.sin(th)]; },
    rango: [-1, 1, -1, 1]
  },
  ocho: {
    etq: 'Curva en ocho', rectificable: true,
    z: t => [0.92 * Math.sin(TAU * t), 0.62 * Math.sin(2 * TAU * t)],
    rango: [-1, 1, -1, 1]
  },
  mala: {
    etq: 't · sen(1/t)', rectificable: false,
    z: t => t <= 0 ? [0, 0] : [t, t * Math.sin(1 / t)],
    rango: [0, 1.0, -0.7, 0.7]
  }
};

/** Vértices de la poligonal inscrita con 2ᵐ trozos (rectificables) o por extremos (la curva mala). */
export function poligonal(nombre, m) {
  const C = CURVAS[nombre], N = Math.pow(2, m);
  if (C.rectificable) return malla(0, 1, N).map(C.z);
  const pts = [[0, 0]];                          // la parte de la curva con t ≤ t_N y el origen
  for (let k = N; k >= 0; k--) pts.push(C.z(1 / (PI / 2 + k * PI)));
  pts.push(C.z(1));
  return pts;
}

export function longitud(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}

/** Muestras de la curva: para t·sen(1/t) se muestrea por fase (24 por oscilación), no por t. */
function muestrasCurva(nombre) {
  const C = CURVAS[nombre];
  if (C.rectificable) return malla(0, 1, 1400).map(C.z);
  const pts = [[0, 0]], fmax = PI / 2 + 400 * PI;
  for (let ph = fmax; ph >= 1; ph -= PI / 24 * Math.max(1, ph / 60)) pts.push(C.z(1 / ph));
  pts.push(C.z(1));
  return pts;
}

const MMAX = 8;
const TL = {};
function longitudes(nombre) {
  if (TL[nombre]) return TL[nombre];
  const por = [];
  for (let m = 0; m <= MMAX; m++) por.push(longitud(poligonal(nombre, m)));
  const L = CURVAS[nombre].rectificable ? longitud(malla(0, 1, 8192).map(CURVAS[nombre].z)) : Infinity;
  return (TL[nombre] = { por, L });
}

export const poligonales = {
  alt: 'Una curva con una poligonal inscrita y la longitud de las poligonales al refinar la partición.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ curva: 'espiral', m: 2 }),
  controles: [
    { id: 'curva', tipo: 'opciones', etq: 'Curva', opciones: Object.keys(CURVAS).map(k => [k, CURVAS[k].etq]) },
    { id: 'm', tipo: 'entero', etq: 'Vértices', min: 0, max: MMAX, fmt: (v, e) => CURVAS[e.curva].rectificable ? `n = ${Math.pow(2, v)} trozos` : `${Math.pow(2, v)} oscilaciones` }
  ],
  reproducir: { control: 'm', cada: 900 },

  dibujar(e, ctx) {
    const C = CURVAS[e.curva], T = longitudes(e.curva), Ll = dosPaneles(ctx, 0.5);
    const [x0, x1, y0, y1] = C.rango;
    /* mismas escalas en x e y: la curva no se deforma */
    const k = Math.min(Ll.izq.w / (x1 - x0), Ll.izq.h / (y1 - y0));
    const ox = Ll.izq.x + (Ll.izq.w - k * (x1 - x0)) / 2, oy = Ll.izq.y + (Ll.izq.h - k * (y1 - y0)) / 2;
    const X = x => ox + (x - x0) * k, Y = y => oy + (y1 - y) * k;
    const curva = muestrasCurva(e.curva);
    const V = poligonal(e.curva, e.m);

    let s = rect(Ll.izq.x, Ll.izq.y, Ll.izq.w, Ll.izq.h, 'fg-marco');
    s += linea(curva.map(p => [X(p[0]), Y(p[1])]), 'fg-c1 fg-fino');
    const poli = V.map(p => [X(p[0]), Y(p[1])]);
    s += linea(poli, C.rectificable ? 'fg-c2' : 'fg-c5');
    if (V.length <= 40) for (const p of poli) s += circ(p[0], p[1], 3, C.rectificable ? 'fg-pv' : 'fg-px');

    const R = plano(ctx, Ll.der, [-0.6, MMAX + 0.6], [0, Math.max(T.por[MMAX], C.rectificable ? T.L : 0) * 1.2], 'l');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: malla(0, MMAX, MMAX), fx: v => String(v), yt: 4, fy: v => fmt(v, 1) });
    const bw = Math.min(24, Ll.der.w / (MMAX + 1) * 0.6);
    for (let m = 0; m <= MMAX; m++) {
      const v = T.por[m];
      s += rect(R.sx(m) - bw / 2, R.sy(v), bw, R.sy(0) - R.sy(v), m === e.m ? 'fg-barra-act' : (m < e.m ? (C.rectificable ? 'fg-barra-v' : 'fg-barra-x') : 'fg-barra-tenue'));
    }
    if (C.rectificable) {
      s += seg(Ll.der.x, R.sy(T.L), Ll.der.x + Ll.der.w, R.sy(T.L), 'fg-gl');
      s += texto(Ll.der.x + Ll.der.w - 2, R.sy(T.L) - 6, 'L', 'fg-ti', 'end');
    }
    s += texto(Ll.der.x + Ll.der.w, Ll.der.y + Ll.der.h + 28, C.rectificable ? 'm  (n = 2ᵐ trozos)' : 'm  (2ᵐ oscilaciones)', 'fg-tk', 'end');

    const Lp = T.por[e.m];
    return {
      svg: s,
      lecturas: C.rectificable ? [
        ['longitud de la poligonal', fmt(Lp, 3), 'v'],
        ['longitud L de la curva (sup)', fmt(T.L, 3), 'l'],
        ['L_P / L', fmt(Lp / T.L, 3)]
      ] : [
        ['longitud de la poligonal', fmt(Lp, 3), 'x'],
        ['¿hay cota M?', 'no: crece sin límite (≈ (2/π)·ln N)', 'x']
      ]
    };
  }
};

/* ============================================================ T_F = ∫|F′| (Prop. 4.2) */

const FTV = {
  suave: { etq: 'Suave', tramos: [[0, 1, t => 1.2 * Math.sin(TAU * 1.5 * t + 0.3) + 0.5 * Math.cos(TAU * 4 * t)]] },
  saltos: { etq: 'Con saltos', tramos: [[0, 0.2, () => 0.9], [0.2, 0.45, () => -0.7], [0.45, 0.7, t => -0.4 + 2.4 * (t - 0.45)], [0.7, 1, () => -1.0]] }
};
const KTV = 8;
const CTV = {}, TTV = {};

/** ∫₀¹|f| con precisión de sobra: 1024 trozos, cada uno con Simpson (los picos de |f| caen dentro de un trozo). */
function totalAbs(nombre, P) {
  if (TTV[nombre] === undefined) {
    let s = 0;
    for (let j = 0; j < 1024; j++) s += P.integralAbs(j / 1024, (j + 1) / 1024, 0);
    TTV[nombre] = s;
  }
  return TTV[nombre];
}

/**
 * Para F(x) = ∫₀ˣ f y la partición uniforme de n = 2ᵏ trozos: los promedios gⱼ
 * de f, la variación Σ|F(tⱼ) − F(tⱼ₋₁)| (que es exactamente ∫|gₙ|), ∫|f| = T_F
 * y el error ε = ∫|f − gₙ|.
 */
export function modeloTV(nombre, k) {
  const clave = nombre + ':' + k;
  if (CTV[clave]) return CTV[clave];
  const d = FTV[nombre], P = porTramos(d.tramos, 'cte'), nn = Math.pow(2, k);
  const F = x => P.integral(0, x);
  const nodos = malla(0, 1, nn).map(F);
  const gj = [];
  let V = 0, eps = 0;
  for (let j = 0; j < nn; j++) {
    const dF = nodos[j + 1] - nodos[j], g = dF * nn;
    gj.push(g);
    V += Math.abs(dF);
    eps += P.integralAbs(j / nn, (j + 1) / nn, g);
  }
  return (CTV[clave] = { d, P, F, n: nn, nodos, gj, V, eps, T: totalAbs(nombre, P) });
}

function geomTV(ctx) {
  const w = ctx.w - 44 - 14, h1 = Math.round(ctx.h * 0.42), h2 = ctx.h - 12 - h1 - 34 - 28;
  return { f: { x: 44, y: 12, w, h: h1 }, F: { x: 44, y: 12 + h1 + 28, w, h: h2 } };
}

export const tvariacion = {
  alt: 'Arriba la derivada f de F y su aproximación escalonada por promedios en cada trozo de la partición; abajo F y la poligonal que une sus valores en los nodos. La variación de la partición es la integral del valor absoluto de la escalonada.',
  proporcion: 0.78, altoMin: 340, altoMax: 520,
  autoplay: true,
  inicial: () => ({ fun: 'suave', k: 2 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'F′', opciones: Object.keys(FTV).map(k => [k, FTV[k].etq]) },
    { id: 'k', tipo: 'entero', etq: 'Partición', min: 0, max: KTV, fmt: v => `n = ${Math.pow(2, v)}` }
  ],
  reproducir: { control: 'k', cada: 900 },

  dibujar(e, ctx) {
    const M = modeloTV(e.fun, e.k), G = geomTV(ctx), d = M.d, nn = M.n;
    const ymax = 1.9;
    const Pf = plano(ctx, G.f, [0, 1], [-ymax, ymax], 'f');
    const Fmin = Math.min(...malla(0, 1, 200).map(M.F)), Fmax = Math.max(...malla(0, 1, 200).map(M.F));
    const PF = plano(ctx, G.F, [0, 1], [Fmin - 0.1, Fmax + 0.1], 'F');

    let s = `<defs>${Pf.defs()}${PF.defs()}</defs>` + Pf.ejes({ xt: [0, 0.5, 1], yt: [-1, 0, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 0) });
    s += Pf.abrir();
    /* el error |f − gₙ| entre f y la escalonada, trozo a trozo */
    for (let j = 0; j < nn; j++) {
      const a = j / nn, b = (j + 1) / nn, k = Math.max(2, Math.round(160 / nn));
      const xs = malla(a, b - 1e-12, k);
      s += `<path class="fg-a2" d="${xs.map((x, i) => (i ? 'L' : 'M') + n(Pf.sx(x)) + ' ' + n(Pf.sy(M.P.g(x)))).join('')}L${n(Pf.sx(b))} ${n(Pf.sy(M.gj[j]))}L${n(Pf.sx(a))} ${n(Pf.sy(M.gj[j]))}Z"/>`;
    }
    d.tramos.forEach(([p, q, fn]) => { s += linea(malla(p, q - 1e-9, Math.max(2, Math.round((q - p) * 220))).map(x => [Pf.sx(x), Pf.sy(fn(x))]), 'fg-c1'); });
    let esc = '';
    for (let j = 0; j < nn; j++) esc += `M${n(Pf.sx(j / nn))} ${n(Pf.sy(M.gj[j]))}H${n(Pf.sx((j + 1) / nn))}`;
    s += `<path class="fg-c2 fg-grueso" d="${esc}"/>`;
    s += Pf.cerrar();
    s += texto(G.f.x + 8, G.f.y + 15, "F′  y  la escalonada gₙ", 'fg-ti');

    s += PF.ejes({ xt: [0, 0.5, 1], yt: 3, fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += PF.abrir();
    s += linea(malla(0, 1, 300).map(x => [PF.sx(x), PF.sy(M.F(x))]), 'fg-c1');
    s += linea(M.nodos.map((y, j) => [PF.sx(j / nn), PF.sy(y)]), 'fg-c2 fg-grueso');
    s += PF.cerrar();
    if (nn <= 32) M.nodos.forEach((y, j) => { s += circ(PF.sx(j / nn), PF.sy(y), 3.4, 'fg-pv'); });
    s += texto(G.F.x + 8, G.F.y + 15, 'F  y  la poligonal por los nodos', 'fg-ti');

    return {
      svg: s,
      lecturas: [
        ['n', String(nn)],
        ['variación Σ|ΔF| = ∫|gₙ|', fmt(M.V, 3), 'v'],
        ['∫|F′| = T_{F}', fmt(M.T, 3), 'l'],
        ['ε = ∫|F′ − gₙ|', fmt(M.eps, 3), 'a'],
        ['∫|F′| − variación  ≤  ε', `${fmt(M.T - M.V, 3)}  ≤  ${fmt(M.eps, 3)}`]
      ]
    };
  }
};
