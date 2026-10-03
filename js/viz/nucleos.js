/* ============================================================
   viz/nucleos.js — núcleos y aproximaciones de la identidad (§2)

   «nucleos»      los núcleos K_δ de los ejemplos del libro (caja, Poisson,
                  calor, Fejér) al encoger δ: la altura crece, la masa sigue
                  siendo 1 y la masa lejos del origen se va a 0. Con las
                  cotas (ii′) y (iii′) y las coronas diádicas de la prueba.
   «convolucion»  f * K_δ → f: el valor en x es un promedio ponderado de f con
                  pesos K_δ(x − y); converge en el conjunto de Lebesgue y en L¹.
   «lema22»       Lema 2.2: A(r) = r⁻ᵈ ∫_{|y|≤r}|f(x−y) − f(x)|dy es continua,
                  tiende a 0 en un punto de Lebesgue y está acotada.
   ============================================================ */

import { clamp, fmt, cifras, malla, plano, linea, bajoCurva, seg, rect, texto, circ, dosPaneles, n, TAU } from './util.js';
import { porTramos } from './tramos.js';

const PI = Math.PI;

function erf(x) {
  const s = x < 0 ? -1 : 1; x = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return s * y;
}

export const nFejer = d => Math.max(1, Math.round(1 / d));

/** Los núcleos: valor K(x, δ) y masa ∫_a^b K(x, δ) dx (exacta). */
export const NUCLEOS = {
  caja: {
    etq: 'Caja',
    K: (x, d) => Math.abs(x) <= d ? 1 / (2 * d) : 0,
    masa: (a, b, d) => (clamp(b / d, -1, 1) - clamp(a / d, -1, 1)) / 2
  },
  poisson: {
    etq: 'Poisson',
    K: (x, d) => d / (PI * (x * x + d * d)),
    masa: (a, b, d) => (Math.atan(b / d) - Math.atan(a / d)) / PI
  },
  calor: {
    etq: 'Calor',
    K: (x, d) => Math.exp(-x * x / (4 * d * d)) / (2 * d * Math.sqrt(PI)),
    masa: (a, b, d) => 0.5 * (erf(b / (2 * d)) - erf(a / (2 * d)))
  },
  fejer: {
    etq: 'Fejér',
    K: (x, d) => {
      if (Math.abs(x) > PI) return 0;
      const N = nFejer(d), s = Math.sin(x / 2);
      if (Math.abs(s) < 1e-9) return N / TAU;
      const u = Math.sin(N * x / 2);
      return u * u / (TAU * N * s * s);
    },
    masa: (a, b, d) => {
      const N = nFejer(d);
      const F = x => {
        x = clamp(x, -PI, PI);
        let s = 0.5 + x / TAU;
        for (let k = 1; k < N; k++) s += (1 - k / N) * Math.sin(k * x) / (k * PI);
        return s;
      };
      return F(b) - F(a);
    }
  }
};

/** La menor A con K_δ(x) ≤ A·min(δ⁻¹, δ/x²) en [−π, π]: las condiciones (ii′) y (iii′) con d = 1. */
export function constanteA(nuc, d) {
  const K = NUCLEOS[nuc].K;
  let A = 0;
  for (let i = -1200; i <= 1200; i++) {
    const x = PI * i / 1200;
    const cota = Math.min(1 / d, d / Math.max(x * x, 1e-12));
    A = Math.max(A, K(x, d) / cota);
  }
  return A;
}

const ETA = 0.5;
const YMAX = 6.5;
const XM = 2;                     // la ventana es [−2, 2]

function geomN(ctx) { return { x: 44, y: 14, w: ctx.w - 44 - 14, h: ctx.h - 14 - 34 }; }

export const nucleos = {
  alt: 'Gráfica de un núcleo K_δ que se concentra en el origen al disminuir δ, con su masa fuera de |x| ≥ η.',
  proporcion: 0.52, altoMin: 280, altoMax: 380,
  autoplay: true,
  inicial: () => ({ nuc: 'poisson', d: 0.7, cotas: false, coronas: false }),
  controles: [
    { id: 'nuc', tipo: 'opciones', etq: 'Núcleo', opciones: Object.keys(NUCLEOS).map(k => [k, NUCLEOS[k].etq]) },
    { id: 'd', tipo: 'rango', etq: 'δ', min: 0.08, max: 1.2, curva: 'log', fmt: (v, e) => e.nuc === 'fejer' ? `${fmt(v, 2)}  (N = ${nFejer(v)})` : fmt(v, 2) },
    { id: 'cotas', tipo: 'interruptor', etq: 'Cotas (ii′) y (iii′)' },
    { id: 'coronas', tipo: 'interruptor', etq: 'Coronas 2ᵏδ' }
  ],
  reproducir: { control: 'd', desde: 1.2, hasta: 0.08, seg: 7 },

  dibujar(e, ctx) {
    const N = NUCLEOS[e.nuc], c = geomN(ctx), d = e.d;
    const P = plano(ctx, c, [-XM, XM], [0, YMAX]);
    const xs = malla(-XM, XM, Math.max(240, Math.round(c.w)));
    const ys = xs.map(x => N.K(x, d));

    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [-2, -1, 0, 1, 2], fx: v => fmt(v, 0), yt: [0, 2, 4, 6], fy: v => String(v), cruzaX: 0 });
    s += P.abrir();
    if (e.coronas) {
      for (let k = 0; Math.pow(2, k) * d < XM; k++) {
        const a = Math.pow(2, k) * d, b = Math.min(Math.pow(2, k + 1) * d, XM);
        if (k % 2 === 0) { s += rect(P.sx(a), c.y, P.sx(b) - P.sx(a), c.h, 'fg-a3') + rect(P.sx(-b), c.y, P.sx(b) - P.sx(a), c.h, 'fg-a3'); }
        if (P.sx(b) - P.sx(a) > 20) s += texto((P.sx(a) + P.sx(b)) / 2, c.y + 14, 'k=' + k, 'fg-t', 'middle');
      }
      s += rect(P.sx(-d), c.y, P.sx(d) - P.sx(-d), c.h, 'fg-a4');
    }
    /* la cola |x| ≥ η, en alerta */
    const cola = xs.map((x, i) => [P.sx(x), P.sy(ys[i])]);
    s += bajoCurva(cola.filter((_, i) => xs[i] >= ETA), P.sy(0), 'fg-a5');
    s += bajoCurva(cola.filter((_, i) => xs[i] <= -ETA), P.sy(0), 'fg-a5');
    s += bajoCurva(cola.filter((_, i) => Math.abs(xs[i]) <= ETA), P.sy(0), 'fg-a1');
    if (e.cotas) {
      const A = constanteA(e.nuc, d);
      const env = malla(-XM, XM, 400).map(x => [P.sx(x), P.sy(A * Math.min(1 / d, d / Math.max(x * x, 1e-12)))]);
      s += linea(env, 'fg-c4 fg-punteado');
    }
    s += linea(cola, 'fg-c2');
    s += P.cerrar();
    s += seg(P.sx(ETA), c.y + c.h - 4, P.sx(ETA), c.y + c.h + 4, 'fg-eje') + seg(P.sx(-ETA), c.y + c.h - 4, P.sx(-ETA), c.y + c.h + 4, 'fg-eje');
    s += texto(P.sx(ETA), c.y + c.h - 8, 'η', 'fg-ti', 'middle');
    s += texto(c.x + 8, c.y + 16, 'K_{δ}', 'fg-ti');

    const masaFuera = 1 - N.masa(-ETA, ETA, d);
    return {
      svg: s,
      lecturas: [
        ['δ', e.nuc === 'fejer' ? `${fmt(d, 2)} (N = ${nFejer(d)})` : fmt(d, 2)],
        ['altura K_{δ}(0)', cifras(N.K(0, d), 3), 'v'],
        ['masa en |x| ≥ η = 0,5', fmt(masaFuera, 3), 'x'],
        [e.cotas ? 'A de las cotas' : '∫ K_{δ}', e.cotas ? fmt(constanteA(e.nuc, d), 2) : '1', e.cotas ? 'a' : undefined]
      ]
    };
  }
};

/* ============================================================ la convolución */

const XA = -1.5, XB = 1.5, NG = 700;
const FUNS = {
  escalones: {
    etq: 'Escalones',
    cortes: [-0.9, -0.1, 0.3, 0.9],
    tramos: [[-0.9, -0.1, () => 0.85], [-0.1, 0.3, () => 0.25], [0.3, 0.9, x => 0.25 + (x - 0.3)]]
  },
  sierra: {
    etq: 'Diente de sierra',
    cortes: [-1, -0.6, -0.2, 0.2, 0.6, 1],
    tramos: [-1, -0.6, -0.2, 0.2, 0.6].map(a => [a, a + 0.4, x => 0.9 * (x - a) / 0.4 + 0.05])
  },
  picos: {
    etq: 'Picos',
    cortes: [-1, 1],
    tramos: [[-1, 1, x => 0.9 * Math.max(0, 1 - Math.abs(x + 0.55) / 0.22) + 0.6 * Math.max(0, 1 - Math.abs(x - 0.05) / 0.12) + 0.75 * Math.max(0, 1 - Math.abs(x - 0.6) / 0.28)]]
  }
};

export function valorF(nombre, x) {
  for (const [a, b, fn] of FUNS[nombre].tramos) if (x >= a && x < b) return fn(x);
  return 0;
}

const CF = {};
function muestrasF(nombre) {
  if (CF[nombre]) return CF[nombre];
  const ys = malla(-1.2, 1.2, NG), dy = 2.4 / NG;
  const f = ys.map((y, i) => valorF(nombre, y + (i === NG ? 0 : dy / 2)));
  return (CF[nombre] = { ys, dy, f });
}

/** (f * K_δ)(x) = ∫ f(y) K_δ(x − y) dy (suma de Riemann sobre la malla de f). */
export function convolver(nombre, nuc, d, x) {
  const { ys, dy, f } = muestrasF(nombre);
  const K = NUCLEOS[nuc].K;
  let s = 0;
  for (let i = 0; i < NG; i++) { if (f[i] !== 0) s += f[i] * K(x - (ys[i] + dy / 2), d) * dy; }
  return s;
}

function geomC(ctx) { return { x: 40, y: 12, w: ctx.w - 40 - 14, h: ctx.h - 12 - 34 }; }

export const convolucion = {
  alt: 'Gráfica de f, de su convolución con un núcleo que se concentra y del peso del núcleo en un punto x.',
  proporcion: 0.56, altoMin: 290, altoMax: 400,
  autoplay: true,
  inicial: () => ({ fun: 'escalones', nuc: 'poisson', d: 0.5, x: 0.3, err: false }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'f', opciones: Object.keys(FUNS).map(k => [k, FUNS[k].etq]) },
    { id: 'nuc', tipo: 'opciones', etq: 'Núcleo', opciones: [['caja', 'Caja'], ['poisson', 'Poisson'], ['calor', 'Calor']] },
    { id: 'd', tipo: 'rango', etq: 'δ', min: 0.01, max: 0.6, curva: 'log', fmt: v => fmt(v, v < 0.1 ? 3 : 2) },
    { id: 'x', tipo: 'rango', etq: 'Punto x', min: -1.4, max: 1.4, fmt: v => fmt(v, 2) },
    { id: 'err', tipo: 'interruptor', etq: 'Sombrear el error' }
  ],
  reproducir: { control: 'd', desde: 0.6, hasta: 0.01, seg: 7 },
  arrastre: {
    inicio: (e, px, py, ctx) => { const c = geomC(ctx); return px >= c.x - 6 && px <= c.x + c.w + 6 && py >= c.y && py <= c.y + c.h + 6; },
    mover(e, px, py, ctx) { const c = geomC(ctx); e.x = clamp(XA + (px - c.x) / c.w * (XB - XA), -1.4, 1.4); }
  },

  dibujar(e, ctx) {
    const c = geomC(ctx), P = plano(ctx, c, [XA, XB], [-0.04, 1.1]);
    const K = NUCLEOS[e.nuc].K;
    const M = Math.max(120, Math.round(c.w / 2));
    const xs = malla(XA, XB, M);
    const fs = xs.map(x => valorF(e.fun, x));
    const gs = xs.map(x => convolver(e.fun, e.nuc, e.d, x));
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [-1, -0.5, 0, 0.5, 1], yt: [0, 0.5, 1], fy: v => fmt(v, 1), fx: v => fmt(v, 1) });
    s += P.abrir();
    /* el peso K_δ(x − y), escalado para que se vea */
    const kmax = K(0, e.d);
    const w = xs.map(y => 0.42 * K(e.x - y, e.d) / kmax);
    s += bajoCurva(xs.map((y, i) => [P.sx(y), P.sy(w[i])]), P.sy(0), 'fg-a3');
    if (e.err) {
      const arriba = xs.map((y, i) => [P.sx(y), P.sy(Math.max(fs[i], gs[i]))]);
      const abajo = xs.map((y, i) => [P.sx(y), P.sy(Math.min(fs[i], gs[i]))]).reverse();
      s += `<path class="fg-a2" d="M${arriba.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}L${abajo.map(p => n(p[0]) + ' ' + n(p[1])).join('L')}Z"/>`;
    }
    /* f por trozos: sin unir los saltos */
    const cortes = FUNS[e.fun].cortes;
    s += seg(P.sx(XA), P.sy(0), P.sx(cortes[0]), P.sy(0), 'fg-c1') + seg(P.sx(cortes[cortes.length - 1]), P.sy(0), P.sx(XB), P.sy(0), 'fg-c1');
    for (let i = 0; i < cortes.length - 1; i++) {
      const a = cortes[i], b = cortes[i + 1];
      const k = Math.max(10, Math.round((b - a) / (XB - XA) * c.w / 2));
      const xx = malla(a, b - 1e-9, k);
      s += linea(xx.map(x => [P.sx(x), P.sy(valorF(e.fun, x))]), 'fg-c1');
    }
    s += linea(xs.map((y, i) => [P.sx(y), P.sy(gs[i])]), 'fg-c2');
    s += P.cerrar();
    /* el punto x */
    const fx = valorF(e.fun, e.x), gx = convolver(e.fun, e.nuc, e.d, e.x);
    s += seg(P.sx(e.x), P.sy(0), P.sx(e.x), P.sy(Math.max(fx, gx)), 'fg-g');
    s += circ(P.sx(e.x), P.sy(gx), 5.5, 'fg-pt fg-asa');
    s += circ(P.sx(e.x), P.sy(fx), 3.8, 'fg-lleno');
    s += texto(P.sx(e.x), c.y + c.h + 27, 'x', 'fg-ti', 'middle');
    s += texto(c.x + 6, c.y + 14, 'f', 'fg-ti');

    /* error en L¹ sobre la ventana */
    let err1 = 0;
    for (let i = 0; i < M; i++) err1 += Math.abs(gs[i] - fs[i]) * (XB - XA) / M;
    return {
      svg: s,
      lecturas: [
        ['(f * K_{δ})(x)', fmt(gx, 3), 'v'],
        ['f(x)', fmt(fx, 3), 'c1'],
        ['|(f * K_{δ})(x) − f(x)|', fmt(Math.abs(gx - fx), 3), 'x'],
        ['‖f * K_{δ} − f‖₁', fmt(err1, 3), 'a']
      ]
    };
  }
};

/* ============================================================ el lema 2.2: la función A(r) */

const F22 = {
  continua: {
    etq: 'Continua', salto: null, liso: 0.47,
    tramos: [[-50, 0, () => 0], [0, 1, y => 0.9 * Math.pow(Math.sin(Math.PI * y), 2) * (1 + 0.4 * Math.sin(6 * Math.PI * y))], [1, 50, () => 0]]
  },
  saltos: {
    etq: 'Con saltos', salto: 0.28, liso: 0.47,
    tramos: [[-50, 0, () => 0], [0, 0.28, y => 0.30 + 0.25 * y], [0.28, 0.62, y => 0.85 - 0.35 * (y - 0.28)], [0.62, 1, y => 0.35 + 0.30 * (y - 0.62)], [1, 50, () => 0]]
  }
};
const M22 = {};
export function modelo22(nombre) {
  if (!M22[nombre]) {
    const P = porTramos(F22[nombre].tramos, 'cero');
    M22[nombre] = { P, norma1: P.integralAbs(-50, 50, 0), d: F22[nombre] };
  }
  return M22[nombre];
}

/** A(r) = (1/r) ∫_{x−r}^{x+r} |f(y) − f(x)| dy  (d = 1). */
export function A22(nombre, x, r) {
  const m = modelo22(nombre);
  return m.P.integralAbs(x - r, x + r, m.P.g(x)) / r;
}

const R22 = [0.003, 3];

/**
 * ¿Es x un punto de Lebesgue? A(r) → 0 (baja como r, linealmente, en un punto
 * liso) o se queda en el tamaño de un salto: se mira cuánto cae A al dividir r por 10.
 */
export function esLebesgue22(nombre, x) {
  const a = A22(nombre, x, R22[0]), b = A22(nombre, x, R22[0] * 10);
  return { lebesgue: a < 0.005 || a < 0.4 * b, limite: a };
}
function geom22(ctx) { return dosPaneles(ctx, 0.5); }

export const lema22 = {
  alt: 'Una función f con la ventana de radio r alrededor de x, el error |f(y) − f(x)| sombreado, y la gráfica de A(r), que tiende a 0 en un punto de Lebesgue, es continua y está acotada.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ fun: 'continua', x: 0.47, r: 0.5 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'f', opciones: Object.keys(F22).map(k => [k, F22[k].etq]) },
    { id: 'punto', tipo: 'botones', etq: 'Situar x', opciones: [['liso', 'En un punto liso'], ['salto', 'En un salto']],
      activo: (e, v) => v === 'liso' || F22[e.fun].salto !== null,
      alElegir: (e, v) => { e.x = v === 'salto' ? F22[e.fun].salto : F22[e.fun].liso; } },
    { id: 'x', tipo: 'rango', etq: 'x', min: 0.02, max: 0.98, fmt: v => fmt(v, 2) },
    { id: 'r', tipo: 'rango', etq: 'Radio r', min: R22[0], max: R22[1], curva: 'log', fmt: v => fmt(v, v < 0.05 ? 3 : 2) }
  ],
  reproducir: { control: 'r', desde: R22[1], hasta: R22[0], seg: 8 },
  arrastre: {
    inicio: (e, px, py, ctx) => { const L = geom22(ctx); return px >= L.izq.x - 6 && px <= L.izq.x + L.izq.w + 6 && py >= L.izq.y && py <= L.izq.y + L.izq.h; },
    mover(e, px, py, ctx) {
      const L = geom22(ctx), s = F22[e.fun].salto;
      let x = clamp(-0.4 + (px - L.izq.x) / L.izq.w * 1.8, 0.02, 0.98);
      if (s !== null && Math.abs(x - s) < 9 / L.izq.w * 1.8) x = s;
      e.x = x;
    }
  },

  dibujar(e, ctx) {
    const L = geom22(ctx), m = modelo22(e.fun), P = m.P, c = P.g(e.x);
    const Pl = plano(ctx, L.izq, [-0.4, 1.4], [-0.05, 1.1], 'f');
    let s = `<defs>${Pl.defs()}</defs>` + Pl.ejes({ xt: [0, 0.5, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += Pl.abrir();
    const a = Math.max(e.x - e.r, -0.4), b = Math.min(e.x + e.r, 1.4);
    s += rect(Pl.sx(a), L.izq.y, Pl.sx(b) - Pl.sx(a), L.izq.h, 'fg-a4');
    /* el error |f(y) − f(x)|: la región entre f y la horizontal y = f(x) */
    const ys = malla(a, b, Math.max(40, Math.round((b - a) / 1.8 * L.izq.w / 2)));
    s += `<path class="fg-a2" d="${ys.map((v, i) => (i ? 'L' : 'M') + n(Pl.sx(v)) + ' ' + n(Pl.sy(P.g(v)))).join('')}L${n(Pl.sx(b))} ${n(Pl.sy(c))}L${n(Pl.sx(a))} ${n(Pl.sy(c))}Z"/>`;
    s += seg(L.izq.x, Pl.sy(c), L.izq.x + L.izq.w, Pl.sy(c), 'fg-gl');
    for (const [p, q, fn] of m.d.tramos) {
      const lo = Math.max(p, -0.4), hi = Math.min(q - 1e-9, 1.4);
      if (hi <= lo) continue;
      s += linea(malla(lo, hi, Math.max(2, Math.round((hi - lo) / 1.8 * L.izq.w / 2))).map(v => [Pl.sx(v), Pl.sy(fn(v))]), 'fg-c1');
    }
    s += Pl.cerrar();
    s += seg(Pl.sx(e.x), Pl.sy(0), Pl.sx(e.x), Pl.sy(c), 'fg-g');
    s += circ(Pl.sx(e.x), Pl.sy(c), 5.5, 'fg-pt fg-asa');
    s += texto(L.izq.x + 8, L.izq.y + 15, 'f', 'fg-ti');
    s += texto(Pl.sx(e.x), L.izq.y + L.izq.h + 27, 'x', 'fg-ti', 'middle');

    /* A(r) y su cota */
    const rs = malla(Math.log(R22[0]), Math.log(R22[1]), 120).map(Math.exp);
    const As = rs.map(r => A22(e.fun, e.x, r));
    const cota = r => m.norma1 / r + 2 * Math.abs(c);
    const Amax = Math.max(...As), yMax = Math.max(0.25, Amax * 1.45);
    const R = plano(ctx, L.der, [Math.log(R22[0]), Math.log(R22[1])], [0, yMax], 'a');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: [0.003, 0.01, 0.03, 0.1, 0.3, 1, 3].map(Math.log), fx: v => fmt(Math.exp(v), Math.exp(v) < 0.1 ? 3 : Math.exp(v) < 1 ? 2 : 0), yt: 4, fy: v => fmt(v, 1) });
    s += R.abrir();
    s += linea(rs.map(r => [R.sx(Math.log(r)), R.sy(cota(r))]), 'fg-c4 fg-punteado');
    s += seg(L.der.x, R.sy(Amax), L.der.x + L.der.w, R.sy(Amax), 'fg-gl');
    const { lebesgue, limite: lim } = esLebesgue22(e.fun, e.x);
    s += linea(rs.map((r, i) => [R.sx(Math.log(r)), R.sy(As[i])]), lebesgue ? 'fg-c2' : 'fg-c5');
    s += R.cerrar();
    const Ar = A22(e.fun, e.x, e.r);
    s += circ(R.sx(Math.log(e.r)), R.sy(Ar), 5.5, 'fg-pt');
    s += texto(L.der.x + L.der.w - 2, R.sy(Amax) - 6, 'M', 'fg-ti', 'end');
    s += texto(L.der.x + L.der.w, L.der.y + L.der.h + 28, 'r', 'fg-tk', 'end');
    s += texto(L.der.x + 4, L.der.y - 4, 'A(r)  y  la cota ‖f‖₁/r + 2|f(x)|', 'fg-tk');

    return {
      svg: s,
      lecturas: [
        ['r', fmt(e.r, e.r < 0.05 ? 3 : 2)],
        ['A(r)', fmt(Ar, 3), lebesgue ? 'v' : 'x'],
        ['M = máx A', fmt(Amax, 3), 'l'],
        ['¿A(r) → 0 cuando r → 0?', lebesgue ? 'sí: x está en el conjunto de Lebesgue' : 'no: tiende a ' + fmt(lim, 2), lebesgue ? 'v' : 'x']
      ]
    };
  }
};
