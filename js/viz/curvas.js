/* ============================================================
   viz/curvas.js — contenido de Minkowski e isoperimetría (§4.2–§4.3)

   «minkowski»       Γ^δ, la unión de discos de radio δ sobre la curva: su
                     área dividida por 2δ tiende a la longitud L (Teo. 4.4),
                     y el lema 4.6 (m(Γ^δ) ≥ 2δΔ) con los segmentos verticales.
   «isoperimetrica»  Teo. 4.8: Ω⁺(δ) = Ω⁻(δ) ∪ Γ^δ (unión disjunta); con
                     Brunn–Minkowski se llega a 4π·m(Ω) ≤ ℓ(Γ)².
   ============================================================ */

import { fmt, malla, plano, linea, seg, circ, rect, texto, dosPaneles, n, TAU } from './util.js';
import { areasEntorno, longitudPol, areaPol } from './geom.js';

const PI = Math.PI;

/* El mundo: x ∈ [−0.8, 0.8], y ∈ [−0.55, 0.55] (y hacia arriba). */
const MW = 1.6, MH = 1.1;

function vistaMundo(caja) {
  const k = Math.min(caja.w / MW, caja.h / MH);
  const ox = caja.x + caja.w / 2, oy = caja.y + caja.h / 2;
  return { k, X: x => ox + x * k, Y: y => oy - y * k, ox, oy };
}

const dPath = (pts, V, cerrada) => pts.map((p, i) => (i ? 'L' : 'M') + n(V.X(p[0])) + ' ' + n(V.Y(p[1]))).join('') + (cerrada ? 'Z' : '');
const n2 = n;

/* ============================================================ minkowski */

export const CURVAS_M = {
  arco: {
    etq: 'Arco', cerrada: false, delta: 0.8,
    pts: N => malla(0, 1, N).map(t => [0.4 * Math.cos(PI * (1 - t)), -0.2 + 0.4 * Math.sin(PI * (1 - t))]),
    yDe: x => -0.2 + Math.sqrt(Math.max(0, 0.16 - x * x)), x0: -0.4, x1: 0.4
  },
  ese: {
    etq: 'Curva en S', cerrada: false, delta: 1.2,
    pts: N => malla(0, 1, N).map(t => [-0.6 + 1.2 * t, 0.25 * Math.sin(3 * PI * t)]),
    yDe: x => 0.25 * Math.sin(3 * PI * (x + 0.6) / 1.2), x0: -0.6, x1: 0.6
  },
  circulo: {
    etq: 'Círculo', cerrada: true, delta: 0,
    pts: N => malla(0, 1, N).slice(0, N).map(t => [0.34 * Math.cos(TAU * t), 0.34 * Math.sin(TAU * t)])
  }
};

const DMIN = 0.012, DMAX = 0.2;
const RAZ = {};
function razones(nombre) {
  if (RAZ[nombre]) return RAZ[nombre];
  const C = CURVAS_M[nombre], pts = C.pts(300), L = longitudPol(pts, C.cerrada);
  const ds = malla(Math.log(DMIN), Math.log(DMAX), 14).map(Math.exp);
  return (RAZ[nombre] = { L, ds, r: ds.map(d => areasEntorno(pts, C.cerrada, d).tubo / (2 * d)) });
}

export const minkowski = {
  alt: 'Una curva rodeada de su entorno Γ^δ, y la gráfica del área de ese entorno dividida por 2δ, que tiende a la longitud de la curva.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 290, altoMax: 470,
  autoplay: true,
  inicial: () => ({ curva: 'arco', d: 0.18, lema: false }),
  controles: [
    { id: 'curva', tipo: 'opciones', etq: 'Curva', opciones: Object.keys(CURVAS_M).map(k => [k, CURVAS_M[k].etq]) },
    { id: 'd', tipo: 'rango', etq: 'δ', min: DMIN, max: DMAX, curva: 'log', fmt: v => fmt(v, 3) },
    { id: 'lema', tipo: 'interruptor', etq: 'Lema 4.6: segmentos verticales' }
  ],
  reproducir: { control: 'd', desde: DMAX, hasta: DMIN, seg: 7 },

  dibujar(e, ctx) {
    const C = CURVAS_M[e.curva], L = dosPaneles(ctx, 0.56), V = vistaMundo(L.izq);
    const pts = C.pts(300), d = e.d;
    const A = areasEntorno(pts, C.cerrada, d);
    const largo = longitudPol(pts, C.cerrada);

    let s = rect(L.izq.x, L.izq.y, L.izq.w, L.izq.h, 'fg-marco');
    s += `<path class="fg-tubo" d="${dPath(pts, V, C.cerrada)}" stroke-width="${n(2 * d * V.k)}"/>`;
    if (e.lema && !C.cerrada) {
      for (const x of malla(C.x0, C.x1, 30)) { const y = C.yDe(x); s += seg(V.X(x), V.Y(y - d), V.X(x), V.Y(y + d), 'fg-seg-l'); }
    }
    s += `<path class="fg-c1" d="${dPath(pts, V, C.cerrada)}"/>`;
    if (!C.cerrada) {
      const a = pts[0], b = pts[pts.length - 1];
      s += seg(V.X(a[0]), V.Y(a[1]), V.X(b[0]), V.Y(b[1]), 'fg-ga');
      s += circ(V.X(a[0]), V.Y(a[1]), 3.6, 'fg-lleno') + circ(V.X(b[0]), V.Y(b[1]), 3.6, 'fg-lleno');
      s += texto(V.X((a[0] + b[0]) / 2), V.Y(a[1]) + 15, 'Δ', 'fg-ti', 'middle');
    }
    s += texto(L.izq.x + 8, L.izq.y + 16, 'Γ^{δ}', 'fg-ti');

    /* el cociente m(Γ^δ)/2δ frente a δ */
    const Rz = razones(e.curva);
    const R = plano(ctx, L.der, [Math.log(DMIN), Math.log(DMAX)], [0, Math.max(Rz.L, ...Rz.r) * 1.2], 'm');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: [0.012, 0.03, 0.1, 0.2].map(Math.log), fx: v => fmt(Math.exp(v), Math.exp(v) < 0.1 ? 3 : 2), yt: 4, fy: v => fmt(v, 1) });
    s += R.abrir();
    s += seg(L.der.x, R.sy(Rz.L), L.der.x + L.der.w, R.sy(Rz.L), 'fg-gl');
    s += linea(Rz.ds.map((dd, i) => [R.sx(Math.log(dd)), R.sy(Rz.r[i])]), 'fg-c2');
    s += R.cerrar();
    s += circ(R.sx(Math.log(d)), R.sy(A.tubo / (2 * d)), 5.5, 'fg-pt');
    s += texto(L.der.x + L.der.w - 2, R.sy(Rz.L) - 6, 'L', 'fg-ti', 'end');
    s += texto(L.der.x + L.der.w, L.der.y + L.der.h + 28, 'δ', 'fg-tk', 'end');
    s += texto(L.der.x + 4, L.der.y - 4, 'm(Γ^{δ}) / 2δ', 'fg-tk');

    const lect = [
      ['m(Γ^{δ})', fmt(A.tubo, 3), 'a'],
      ['m(Γ^{δ}) / 2δ', fmt(A.tubo / (2 * d), 3), 'v'],
      ['longitud L de la curva', fmt(largo, 3), 'l']
    ];
    if (e.lema && !C.cerrada) lect.push(['2δ·Δ ≤ m(Γ^{δ})', `${fmt(2 * d * C.delta, 3)} ≤ ${fmt(A.tubo, 3)}`]);
    return { svg: s, lecturas: lect };
  }
};

/* ============================================================ rectangulos (Prop. 4.7) */

/**
 * Parte la poligonal en n trozos (por índices) y, para cada uno, el rectángulo
 * orientado según su cuerda que contiene al δ-entorno del trozo: los lados son
 * (extensión del trozo sobre la cuerda + 2δ) y (su desviación respecto de la
 * cuerda + 2δ). Es la estimación (15) de la prueba de la Prop. 4.7.
 */
export function rectangulosCubren(pts, n, delta, cerrada) {
  const N = cerrada ? pts.length : pts.length - 1, out = [];
  for (let j = 0; j < n; j++) {
    const i0 = Math.round(j * N / n), i1 = Math.round((j + 1) * N / n);
    const trozo = [];
    for (let i = i0; i <= i1; i++) trozo.push(pts[i % pts.length]);
    const p = trozo[0], q = trozo[trozo.length - 1];
    let dx = q[0] - p[0], dy = q[1] - p[1];
    const L = Math.hypot(dx, dy);
    if (L < 1e-12) { dx = 1; dy = 0; } else { dx /= L; dy /= L; }
    const e1 = [dx, dy], e2 = [-dy, dx];
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const r of trozo) {
      const u = (r[0] - p[0]) * e1[0] + (r[1] - p[1]) * e1[1], v = (r[0] - p[0]) * e2[0] + (r[1] - p[1]) * e2[1];
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    u0 -= delta; u1 += delta; v0 -= delta; v1 += delta;
    const esq = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [p[0] + u * e1[0] + v * e2[0], p[1] + u * e1[1] + v * e2[1]]);
    out.push({ p, e1, e2, u0, u1, v0, v1, esq, area: (u1 - u0) * (v1 - v0), trozo });
  }
  return out;
}

export const rectangulos = {
  alt: 'Una curva partida en trozos, cada uno con su rectángulo fino que contiene al entorno del trozo, y la suma de las áreas frente a 2δ por la longitud.',
  proporcion: 0.56, altoMin: 290, altoMax: 420,
  autoplay: true,
  inicial: () => ({ curva: 'arco', n: 4, d: 0.025, tubo: true }),
  controles: [
    { id: 'curva', tipo: 'opciones', etq: 'Curva', opciones: Object.keys(CURVAS_M).map(k => [k, CURVAS_M[k].etq]) },
    { id: 'n', tipo: 'rango', etq: 'Trozos', min: 2, max: 80, curva: 'log', fmt: v => String(Math.round(v)) },
    { id: 'd', tipo: 'rango', etq: 'δ', min: 0.004, max: 0.08, curva: 'log', fmt: v => fmt(v, 3) },
    { id: 'tubo', tipo: 'interruptor', etq: 'Mostrar Γ^{δ}' }
  ],
  reproducir: { control: 'n', desde: 2, hasta: 80, seg: 8 },

  dibujar(e, ctx) {
    const C = CURVAS_M[e.curva], V = vistaMundo({ x: 10, y: 8, w: ctx.w - 20, h: ctx.h - 16 });
    const pts = C.pts(600), d = e.d, n = Math.round(e.n);
    const R = rectangulosCubren(pts, n, d, C.cerrada);
    const largo = longitudPol(pts, C.cerrada);
    const A = areasEntorno(pts, C.cerrada, d);
    const suma = R.reduce((s, r) => s + r.area, 0);

    let s = '';
    if (e.tubo) s += `<path class="fg-tubo" d="${dPath(pts, V, C.cerrada)}" stroke-width="${n2(2 * d * V.k)}"/>`;
    for (const r of R) s += `<path class="fg-rect-cub" d="${r.esq.map((q, i) => (i ? 'L' : 'M') + n2(V.X(q[0])) + ' ' + n2(V.Y(q[1]))).join('')}Z"/>`;
    s += `<path class="fg-c1" d="${dPath(pts, V, C.cerrada)}"/>`;
    for (const r of R) s += circ(V.X(r.p[0]), V.Y(r.p[1]), 2.6, 'fg-lleno');
    s += texto(ctx.w - 10, 20, 'Γ_{j}', 'fg-ti', 'end');
    return {
      svg: s,
      lecturas: [
        ['trozos  ·  ρ ≈ L/n', `${n}  ·  ${fmt(largo / n, 3)}`],
        ['Σ áreas de los rectángulos', fmt(suma, 3), 'v'],
        ['m(Γ^{δ})  (cabe en la suma)', fmt(A.tubo, 3), 'a'],
        ['2δ · L', fmt(2 * d * largo, 3), 'l']
      ]
    };
  }
};

/* ============================================================ isoperimetrica */

const estrella = () => { const o = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.17 : 0.4, a = PI / 2 + i * PI / 5; o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; };
export const FORMAS_I = {
  circulo: { etq: 'Círculo', pts: () => malla(0, 1, 240).slice(0, 240).map(t => [0.34 * Math.cos(TAU * t), 0.34 * Math.sin(TAU * t)]) },
  elipse: { etq: 'Elipse', pts: () => malla(0, 1, 240).slice(0, 240).map(t => [0.5 * Math.cos(TAU * t), 0.27 * Math.sin(TAU * t)]) },
  cuadrado: { etq: 'Cuadrado', pts: () => [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]] },
  estrella: { etq: 'Estrella', pts: estrella }
};

const CI = {};
function entornoI(forma, d) {
  const k = forma + ':' + Math.round(d * 10000);
  if (CI[k]) return CI[k];
  const P = FORMAS_I[forma].pts();
  return (CI[k] = Object.assign({ P, area: areaPol(P), perim: longitudPol(P, true) }, areasEntorno(P, true, d)));
}

export const isoperimetrica = {
  alt: 'Una región Ω del plano con su borde Γ, el núcleo Ω⁻(δ) y la banda Γ^δ alrededor del borde; Ω⁺(δ) es el núcleo más la banda.',
  proporcion: 0.56, altoMin: 290, altoMax: 420,
  autoplay: true,
  inicial: () => ({ forma: 'estrella', d: 0.14 }),
  controles: [
    { id: 'forma', tipo: 'opciones', etq: 'Región Ω', opciones: Object.keys(FORMAS_I).map(k => [k, FORMAS_I[k].etq]) },
    { id: 'd', tipo: 'rango', etq: 'δ', min: DMIN, max: 0.15, curva: 'log', fmt: v => fmt(v, 3) }
  ],
  reproducir: { control: 'd', desde: 0.15, hasta: DMIN, seg: 7 },

  dibujar(e, ctx) {
    const d = e.d, E = entornoI(e.forma, d);
    const V = vistaMundo({ x: 10, y: 8, w: ctx.w - 20, h: ctx.h - 16 });
    const ruta = dPath(E.P, V, true), anchoBanda = n(2 * d * V.k);

    let s = `<defs><mask id="${ctx.uid}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${ctx.w}" height="${ctx.h}">` +
      `<rect x="0" y="0" width="${ctx.w}" height="${ctx.h}" fill="black"/><path d="${ruta}" fill="white"/>` +
      `<path d="${ruta}" fill="none" stroke="black" stroke-width="${anchoBanda}" stroke-linejoin="round"/></mask></defs>`;
    s += rect(0, 0, ctx.w, ctx.h, 'fg-nucleo', `mask="url(#${ctx.uid}-m)"`);
    s += `<path class="fg-tubo" d="${ruta}" stroke-width="${anchoBanda}"/>`;
    s += `<path class="fg-c1" d="${ruta}"/>`;
    s += circ(V.X(-0.7), V.Y(0.42), d * V.k, 'fg-bola') + texto(V.X(-0.7), V.Y(0.42) + d * V.k + 15, 'D(δ)', 'fg-tk', 'middle');
    s += texto(V.X(0), V.Y(0) + 5, 'Ω', 'fg-ti', 'middle');

    const cuatro = 4 * PI * E.area, l2 = E.perim * E.perim;
    const bm = Math.pow(Math.sqrt(E.area) + Math.sqrt(PI) * d, 2);
    return {
      svg: s,
      lecturas: [
        ['4π · m(Ω)', fmt(cuatro, 3), 'v'],
        ['ℓ(Γ)²', fmt(l2, 3), 'c1'],
        ['4π·m(Ω) / ℓ²  (≤ 1)', fmt(cuatro / l2, 3)],
        ['m(Ω⁻(δ))  núcleo', fmt(E.menos, 3), 'v'],
        ['m(Γ^{δ}) / 2δ  → ℓ', fmt(E.tubo / (2 * d), 3), 'a'],
        ['m(Ω⁺(δ))  y  (√m(Ω) + √π·δ)²', `${fmt(E.mas, 3)}  ·  ${fmt(bm, 3)}`]
      ]
    };
  }
};
