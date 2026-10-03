/* ============================================================
   viz/maximal.js — la función maximal de Hardy–Littlewood (Teo. 1.1)

   Figura «maximal», en dimensión 1: f, su función maximal f* y el conjunto
   {f* > α}, con la cota de tipo débil m({f* > α}) ≤ (3/α)·‖f‖₁.

   f vive en una ventana [−2, 3] repartida en NC celdas; f* es el supremo,
   sobre los intervalos [a,b] de nodos con a ≤ x ≤ b, del promedio de f. Es
   exacta cuando f es escalonada sobre la malla (el indicador de [0,1]) y
   aproxima el supremo real en los demás casos.
   ============================================================ */

import { clamp, fmt, cifras, plano, linea, bajoCurva, seg, rect, texto, circ } from './util.js';
import { valorF } from './nucleos.js';

const XA = -2, XB = 3, NC = 300;
const DX = (XB - XA) / NC;
const CENTROS = Array.from({ length: NC }, (_, i) => XA + (i + 0.5) * DX);

const FUN = {
  indicador: {
    etq: 'Indicador de [0, 1]', ymax: 1.4, amin: 0.35,
    celdas: () => CENTROS.map(x => (x > 0 && x < 1) ? 1 : 0)
  },
  picos: {
    etq: 'Dos picos', ymax: 2.6, amin: 0.2,
    celdas: () => CENTROS.map(x => Math.max(0, 1 - Math.abs(x - 0.2) / 0.35) + 2.2 * Math.max(0, 1 - Math.abs(x - 1.5) / 0.12))
  },
  singular: {
    etq: 'No acotada: x^{−½}', ymax: 4.5, amin: 0.5,
    /* promedios exactos de x^(-1/2) sobre cada celda de (0,1] */
    celdas: () => CENTROS.map(x => {
      const a = x - DX / 2, b = x + DX / 2;
      if (b <= 0 || a >= 1) return 0;
      return 2 * (Math.sqrt(Math.min(b, 1)) - Math.sqrt(Math.max(a, 0))) / DX;
    })
  }
};

/** f*(x) en cada celda: máximo de los promedios sobre los intervalos [a,b] que la contienen. */
export function maximalCeldas(f, dx) {
  const N = f.length, S = new Float64Array(N + 1);
  for (let i = 0; i < N; i++) S[i + 1] = S[i] + f[i] * dx;
  const out = new Float64Array(N);
  for (let i = 0; i < N; i++) {
    let mejor = 0;
    for (let a = 0; a <= i; a++) {
      const Sa = S[a];
      for (let b = i + 1; b <= N; b++) {
        const v = (S[b] - Sa) / ((b - a) * dx);
        if (v > mejor) mejor = v;
      }
    }
    out[i] = mejor;
  }
  return out;
}

const CACHE = {};
export function modelo(nombre) {
  if (CACHE[nombre]) return CACHE[nombre];
  const d = FUN[nombre];
  const f = Float64Array.from(d.celdas());
  const fs = maximalCeldas(f, DX);
  let norma1 = 0;
  for (let i = 0; i < NC; i++) norma1 += f[i] * DX;
  return (CACHE[nombre] = { nombre, f, fs, norma1, ymax: d.ymax, amin: d.amin });
}

/** Intervalos maximales (en x) donde arr > alfa, y su medida total. La malla es la de la ventana por defecto salvo que se diga otra. */
export function conjuntoSobre(arr, alfa, xa = XA, dx = DX) {
  const n = arr.length, tramos = [];
  let ini = -1;
  for (let i = 0; i <= n; i++) {
    const dentro = i < n && arr[i] > alfa;
    if (dentro && ini < 0) ini = i;
    if (!dentro && ini >= 0) { tramos.push([xa + ini * dx, xa + i * dx]); ini = -1; }
  }
  const medida = tramos.reduce((s, t) => s + (t[1] - t[0]), 0);
  return { tramos, medida, tocaBorde: arr[0] > alfa || arr[n - 1] > alfa };
}

function geom(ctx) { return { x: 40, y: 14, w: ctx.w - 40 - 14, h: ctx.h - 14 - 34 }; }

export const maximal = {
  alt: 'Gráfica de f y de su función maximal f*, con el conjunto donde f* supera el nivel α.',
  proporcion: 0.56, altoMin: 290, altoMax: 400,
  autoplay: true,
  inicial: () => ({ fun: 'indicador', alfa: 1.2 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'Función', opciones: Object.keys(FUN).map(k => [k, FUN[k].etq]) },
    { id: 'alfa', tipo: 'rango', etq: 'Nivel α', min: e => FUN[e.fun].amin, max: e => FUN[e.fun].ymax, curva: 'log', fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 'alfa', desde: e => FUN[e.fun].ymax, hasta: e => FUN[e.fun].amin, seg: 8 },
  alCambiar(e, id) { if (id === 'fun') e.alfa = clamp(e.alfa, FUN[e.fun].amin, FUN[e.fun].ymax); },
  arrastre: {
    inicio: (e, px, py, ctx) => { const c = geom(ctx); return px >= c.x && px <= c.x + c.w && py >= c.y - 6 && py <= c.y + c.h; },
    mover(e, px, py, ctx) {
      const c = geom(ctx), d = FUN[e.fun];
      const v = d.ymax * (c.y + c.h - py) / c.h;
      e.alfa = clamp(v, d.amin, d.ymax);
    }
  },

  dibujar(e, ctx) {
    const M = modelo(e.fun), d = FUN[e.fun];
    const c = geom(ctx);
    const P = plano(ctx, c, [XA, XB], [0, d.ymax]);
    const sf = conjuntoSobre(M.f, e.alfa), ss = conjuntoSobre(M.fs, e.alfa);
    const cota = 3 * M.norma1 / e.alfa;

    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [-2, -1, 0, 1, 2, 3], yt: e.fun === 'picos' ? [0, 1, 2] : e.fun === 'singular' ? [0, 2, 4] : [0, 0.5, 1], fy: v => fmt(v, v % 1 ? 1 : 0) });
    s += P.abrir();
    /* {f* > α}: bandas azules a todo lo alto */
    for (const [a, b] of ss.tramos) s += rect(P.sx(a), c.y, P.sx(b) - P.sx(a), c.h, 'fg-a2');
    /* f rellena, f* en violeta */
    s += bajoCurva(CENTROS.map((x, i) => [P.sx(x), P.sy(M.f[i])]), P.sy(0), 'fg-a4');
    s += linea(CENTROS.map((x, i) => [P.sx(x), P.sy(M.fs[i])]), 'fg-c2');
    s += linea(CENTROS.map((x, i) => [P.sx(x), P.sy(M.f[i])]), 'fg-c1');
    s += P.cerrar();
    /* el nivel α */
    s += seg(c.x, P.sy(e.alfa), c.x + c.w, P.sy(e.alfa), 'fg-gl');
    s += circ(c.x + c.w - 8, P.sy(e.alfa), 5.5, 'fg-pt fg-asa');
    s += texto(c.x + 6, P.sy(e.alfa) - 6, 'α', 'fg-ti');
    /* las medidas, como barras sobre el eje */
    const yb = c.y + c.h;
    for (const [a, b] of sf.tramos) s += rect(P.sx(a), yb - 5, P.sx(b) - P.sx(a), 5, 'fg-barra-c');
    for (const [a, b] of ss.tramos) s += rect(P.sx(a), yb - 11, P.sx(b) - P.sx(a), 5, 'fg-pa');
    s += texto(P.sx(XB) - 4, c.y + 14, 'f*', 'fg-ti', 'end');
    if (e.fun !== 'singular') s += texto(P.sx(0.5), P.sy(M.f[Math.floor((0.5 - XA) / DX)]) + 15, 'f', 'fg-ti', 'middle');

    const pre = ss.tocaBorde ? '≥ ' : '';
    return {
      svg: s,
      lecturas: [
        ['‖f‖₁ = ∫|f|', cifras(M.norma1, 3)],
        ['m({|f| > α})', fmt(sf.medida, 2), 'c1'],
        ['m({f* > α})', pre + fmt(ss.medida, 2), 'a'],
        ['cota (3/α)·‖f‖₁', fmt(cota, 2), 'v']
      ]
    };
  }
};

/* ============================================================ aproximar f por una continua (prueba del Teo. 1.3) */

const XB2 = 1.6, NC2 = 192;
const DX2 = 2 * XB2 / NC2;                                       // 1/60
const CEN2 = Array.from({ length: NC2 }, (_, i) => -XB2 + (i + 0.5) * DX2);
export const FUN_AP = { escalones: { etq: 'Escalones' }, sierra: { etq: 'Diente de sierra' }, picos: { etq: 'Picos' } };
const WMAX = 20;
const CAP = {};

/**
 * f en la malla, su aproximación continua g (promedio móvil de semianchura w
 * celdas), el resto h = f − g y la maximal de |h|. ε = ‖h‖₁.
 */
export function modeloAprox(nombre, w) {
  const k = nombre + ':' + w;
  if (CAP[k]) return CAP[k];
  const f = Float64Array.from(CEN2.map(x => valorF(nombre, x)));
  const g = new Float64Array(NC2);
  for (let i = 0; i < NC2; i++) {
    let s = 0;
    for (let j = -w; j <= w; j++) { const q = i + j; if (q >= 0 && q < NC2) s += f[q]; }
    g[i] = s / (2 * w + 1);
  }
  const h = new Float64Array(NC2);
  let eps = 0;
  for (let i = 0; i < NC2; i++) { h[i] = Math.abs(f[i] - g[i]); eps += h[i] * DX2; }
  return (CAP[k] = { f, g, h, hs: maximalCeldas(h, DX2), eps });
}

function geomAp(ctx) {
  const w = ctx.w - 44 - 14, h1 = Math.round(ctx.h * 0.4), h2 = ctx.h - 12 - h1 - 34 - 28;
  return { arriba: { x: 44, y: 12, w, h: h1 }, abajo: { x: 44, y: 12 + h1 + 28, w, h: h2 } };
}

export const aproximacion = {
  alt: 'Arriba una función f y su aproximación continua g; abajo el resto |f − g|, su función maximal y los conjuntos donde superan el nivel α.',
  proporcion: 0.78, altoMin: 340, altoMax: 520,
  autoplay: true,
  inicial: () => ({ fun: 'escalones', w: 8, alfa: 0.2 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'f', opciones: Object.keys(FUN_AP).map(k => [k, FUN_AP[k].etq]) },
    { id: 'w', tipo: 'entero', etq: 'Suavizado w', min: 0, max: WMAX, fmt: v => v === 0 ? 'w = 0 (g = f)' : `w = ${v}` },
    { id: 'alfa', tipo: 'rango', etq: 'Nivel α', min: 0.04, max: 0.8, curva: 'log', fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 'w', desde: WMAX, hasta: 0, seg: 7 },

  dibujar(e, ctx) {
    const M = modeloAprox(e.fun, e.w), G = geomAp(ctx);
    const Pa = plano(ctx, G.arriba, [-XB2, XB2], [0, 1.1], 'a'), Pb = plano(ctx, G.abajo, [-XB2, XB2], [0, 1.0], 'b');
    const sh = conjuntoSobre(M.hs, e.alfa, -XB2, DX2), sc = conjuntoSobre(M.h, e.alfa, -XB2, DX2);

    let s = `<defs>${Pa.defs()}${Pb.defs()}</defs>` + Pa.ejes({ xt: [-1, 0, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1) });
    s += Pa.abrir();
    s += linea(CEN2.map((x, i) => [Pa.sx(x), Pa.sy(M.f[i])]), 'fg-c1');
    s += linea(CEN2.map((x, i) => [Pa.sx(x), Pa.sy(M.g[i])]), 'fg-c2');
    s += Pa.cerrar();
    s += texto(G.arriba.x + 8, G.arriba.y + 15, 'f  y  g', 'fg-ti');

    s += Pb.ejes({ xt: [-1, 0, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 0), fy: v => fmt(v, 1) });
    s += Pb.abrir();
    for (const [a, b] of sh.tramos) s += rect(Pb.sx(a), G.abajo.y, Pb.sx(b) - Pb.sx(a), G.abajo.h, 'fg-a2');
    s += bajoCurva(CEN2.map((x, i) => [Pb.sx(x), Pb.sy(M.h[i])]), Pb.sy(0), 'fg-a4');
    s += linea(CEN2.map((x, i) => [Pb.sx(x), Pb.sy(M.hs[i])]), 'fg-c2');
    s += linea(CEN2.map((x, i) => [Pb.sx(x), Pb.sy(M.h[i])]), 'fg-c1');
    s += seg(G.abajo.x, Pb.sy(e.alfa), G.abajo.x + G.abajo.w, Pb.sy(e.alfa), 'fg-gl');
    s += Pb.cerrar();
    const yb = G.abajo.y + G.abajo.h;
    for (const [a, b] of sc.tramos) s += rect(Pb.sx(a), yb - 5, Math.max(1.5, Pb.sx(b) - Pb.sx(a)), 5, 'fg-barra-c');
    for (const [a, b] of sh.tramos) s += rect(Pb.sx(a), yb - 11, Math.max(1.5, Pb.sx(b) - Pb.sx(a)), 5, 'fg-pa');
    s += texto(G.abajo.x + 8, G.abajo.y + 15, '|h| = |f − g|  y  h*', 'fg-ti');
    s += texto(G.abajo.x + G.abajo.w - 4, Pb.sy(e.alfa) - 6, 'α', 'fg-ti', 'end');

    return {
      svg: s,
      lecturas: [
        ['ε = ‖f − g‖₁', cifras(M.eps, 3)],
        ['m({|h| > α})  ≤  ε/α', `${fmt(sc.medida, 2)}  ≤  ${fmt(M.eps / e.alfa, 2)}`, 'c1'],
        ['m({h* > α})  ≤  3ε/α', `${fmt(sh.medida, 2)}  ≤  ${fmt(3 * M.eps / e.alfa, 2)}`, 'a']
      ]
    };
  }
};
