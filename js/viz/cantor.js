/* ============================================================
   viz/cantor.js — la función de Cantor–Lebesgue y lo que enseña (§3.2–§4.1)

   «cantor»      la construcción: Fₙ(x) = (3/2)ⁿ · m(Cₙ ∩ [0,x]) converge
                 uniformemente a F, continua y creciente con F′ = 0 c.t.p.
                 y, sin embargo, F(1) − F(0) = 1.
   «ac»          continuidad absoluta como un juego ε–δ: ω(δ) = el máximo de
                 Σ|F(b) − F(a)| sobre intervalos disjuntos de longitud total δ.
                 Para x² y √x baja a 0 con δ; para Cantor vale 1 siempre.
   «saltos»      F = J + parte continua: los saltos αₙ suman a lo sumo F(b)−F(a),
                 J es constante entre saltos y F − J es creciente y continua.
   «cantorCurva» la curva (F(t), F(t)) es el segmento diagonal (longitud √2)
                 pero z′ = 0 c.t.p.: la fórmula L = ∫|z′| falla.
   ============================================================ */

import { fmt, cifras, malla, plano, linea, seg, rect, texto, circ, dosPaneles, n } from './util.js';

/* ============================================================ el modelo de Cantor */

/** Los 2ⁿ intervalos de Cₙ, de izquierda a derecha. */
export function intervalosC(m) {
  let tr = [[0, 1]];
  for (let k = 0; k < m; k++) {
    const sig = [];
    for (const [a, b] of tr) { const t = (b - a) / 3; sig.push([a, a + t], [b - t, b]); }
    tr = sig;
  }
  return tr;
}

/** Vértices de Fₙ: continua, creciente, lineal en Cₙ y constante en los huecos. */
export function verticesFn(m) {
  const I = intervalosC(m), N = I.length;
  const v = [[0, 0]];
  I.forEach(([a, b], k) => { v.push([a, k / N]); v.push([b, (k + 1) / N]); });
  v.push([1, 1]);
  return v;
}

/** La función de Cantor–Lebesgue, por el desarrollo ternario. */
export function cantorF(x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let F = 0, p = 0.5, y = x;
  for (let i = 0; i < 50; i++) {
    y *= 3;
    const d = Math.floor(y);
    y -= d;
    if (d === 1) return F + p;
    if (d === 2) F += p;
    p /= 2;
  }
  return F;
}

/** Fₙ(x) por interpolación en sus vértices. */
export function Fn(m, x) {
  const v = verticesFn(m);
  for (let i = 1; i < v.length; i++) {
    if (x <= v[i][0]) {
      const [x0, y0] = v[i - 1], [x1, y1] = v[i];
      return x1 === x0 ? y1 : y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
  }
  return 1;
}

function geomApilada(ctx) {
  const graf = { x: 44, y: 12, w: ctx.w - 44 - 14, h: Math.round(ctx.h * 0.6) };
  return { graf, filas: { x: 44, y: graf.y + graf.h + 30, w: graf.w, h: ctx.h - (graf.y + graf.h + 30) - 6 } };
}

/* ============================================================ cantor */

const CMAX = 7;
const SUPDIF = {};
function difSup(m) {
  if (SUPDIF[m] !== undefined) return SUPDIF[m];
  let d = 0;
  for (const x of malla(0, 1, 1500)) d = Math.max(d, Math.abs(cantorF(x) - Fn(m, x)));
  return (SUPDIF[m] = d);
}

export const cantor = {
  alt: 'Construcción de la función de Cantor–Lebesgue: la etapa n es lineal sobre los 2^n intervalos del conjunto C_n y constante en los huecos.',
  proporcion: 0.62, altoMin: 320, altoMax: 440,
  autoplay: true,
  inicial: () => ({ n: 2, cub: true }),
  controles: [
    { id: 'n', tipo: 'entero', etq: 'Etapa n', min: 0, max: CMAX, fmt: v => `n = ${v}` },
    { id: 'cub', tipo: 'interruptor', etq: 'Intervalos de Cₙ' }
  ],
  reproducir: { control: 'n', cada: 1100 },

  dibujar(e, ctx) {
    const G = geomApilada(ctx), m = e.n;
    const P = plano(ctx, G.graf, [0, 1], [0, 1], 'g');
    const I = intervalosC(m);
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [0, 1 / 3, 2 / 3, 1], fx: v => ['0', '1/3', '2/3', '1'][Math.round(v * 3)], yt: [0, 0.5, 1], fy: v => fmt(v, 1) });
    s += P.abrir();
    if (e.cub) for (const [a, b] of I) s += rect(P.sx(a), G.graf.y, Math.max(0.8, P.sx(b) - P.sx(a)), G.graf.h, 'fg-a2');
    s += linea(malla(0, 1, 600).map(x => [P.sx(x), P.sy(cantorF(x))]), 'fg-c1 fg-tenue fg-punteado');
    s += linea(verticesFn(m).map(([x, y]) => [P.sx(x), P.sy(y)]), 'fg-c2');
    s += P.cerrar();
    s += texto(G.graf.x + 8, G.graf.y + 16, 'F_{n}', 'fg-ti');

    /* los conjuntos Cₖ, k = 0 … n */
    const fila = Math.min(11, G.filas.h / (CMAX + 1));
    for (let k = 0; k <= m; k++) {
      const yy = G.filas.y + k * fila;
      for (const [a, b] of intervalosC(k)) s += rect(G.filas.x + a * G.filas.w, yy, Math.max(0.8, (b - a) * G.filas.w), fila - 3, k === m ? 'fg-iv-act' : 'fg-iv');
      if (k % 2 === 0 || k === m) s += texto(G.filas.x - 6, yy + fila - 4, 'C' + k, 'fg-tk', 'end');
    }
    s += texto(G.filas.x + G.filas.w, G.filas.y + (m + 1) * fila + 12, 'los conjuntos C₀, …, Cₙ', 'fg-tk', 'end');

    const medida = Math.pow(2 / 3, m);
    return {
      svg: s,
      lecturas: [
        ['m(Cₙ) = (2/3)ⁿ', cifras(medida, 3), 'a'],
        ['pendiente de Fₙ en Cₙ: (3/2)ⁿ', cifras(Math.pow(1.5, m), 3), 'v'],
        ['Fₙ(1) − Fₙ(0)', '1', 'c1'],
        ['‖F − Fₙ‖∞', cifras(difSup(m), 2)]
      ]
    };
  }
};

/* ============================================================ continuidad absoluta */

export const FUN_AC = {
  cuad: { etq: 'x²', F: x => x * x, omega: d => 1 - (1 - d) * (1 - d), invOmega: eps => 1 - Math.sqrt(1 - eps), intervalos: d => [[1 - d, 1]] },
  raiz: { etq: '√x', F: x => Math.sqrt(x), omega: d => Math.sqrt(d), invOmega: eps => eps * eps, intervalos: d => [[0, d]] },
  cantor: {
    etq: 'Cantor–Lebesgue', F: cantorF, omega: () => 1, invOmega: () => null,
    /* los intervalos de Cₙ con (2/3)ⁿ ≤ δ: longitud total ≤ δ y variación total 1 */
    intervalos: d => intervalosC(Math.min(10, Math.max(0, Math.ceil(Math.log(d) / Math.log(2 / 3) - 1e-9))))
  }
};

function geomAC(ctx) { return dosPaneles(ctx, 0.5); }

export const ac = {
  alt: 'Una función con intervalos disjuntos de longitud total δ y la gráfica de ω(δ), el máximo de Σ|ΔF| con esa longitud total: baja a 0 si F es absolutamente continua y vale 1 para la de Cantor.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ fun: 'cantor', d: 0.5, eps: 0.25 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'F', opciones: Object.keys(FUN_AC).map(k => [k, FUN_AC[k].etq]) },
    { id: 'd', tipo: 'rango', etq: 'δ', min: 0.03, max: 1, curva: 'log', fmt: v => fmt(v, v < 0.1 ? 3 : 2) },
    { id: 'eps', tipo: 'rango', etq: 'ε', min: 0.02, max: 0.9, curva: 'log', fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 'd', desde: 1, hasta: 0.03, seg: 7 },

  dibujar(e, ctx) {
    const L = geomAC(ctx), D = FUN_AC[e.fun];
    const Pl = plano(ctx, L.izq, [0, 1], [0, 1.02], 'f');
    const I = D.intervalos(e.d);
    const total = I.reduce((a, [p, q]) => a + (q - p), 0);
    const suma = I.reduce((a, [p, q]) => a + Math.abs(D.F(q) - D.F(p)), 0);

    let s = `<defs>${Pl.defs()}</defs>` + Pl.ejes({ xt: [0, 0.5, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += Pl.abrir();
    for (const [a, b] of I) s += rect(Pl.sx(a), L.izq.y, Math.max(0.8, Pl.sx(b) - Pl.sx(a)), L.izq.h, 'fg-a2');
    s += linea(malla(0, 1, 500).map(x => [Pl.sx(x), Pl.sy(D.F(x))]), e.fun === 'cantor' ? 'fg-c5' : 'fg-c2');
    s += Pl.cerrar();
    s += texto(L.izq.x + 8, L.izq.y + 16, 'F', 'fg-ti');

    /* ω(δ) de las tres, y el punto actual */
    const R = plano(ctx, L.der, [Math.log(0.03), 0], [0, 1.05], 'w');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: [0.03, 0.1, 0.3, 1].map(v => Math.log(v)), fx: v => fmt(Math.exp(v), Math.exp(v) < 0.1 ? 2 : 1), yt: [0, 0.5, 1], fy: v => fmt(v, 1) });
    s += R.abrir();
    const dd = malla(Math.log(0.03), 0, 100).map(Math.exp);
    s += linea(dd.map(d => [R.sx(Math.log(d)), R.sy(FUN_AC.cuad.omega(d))]), 'fg-c2' + (e.fun === 'cuad' ? '' : ' fg-tenue'));
    s += linea(dd.map(d => [R.sx(Math.log(d)), R.sy(FUN_AC.raiz.omega(d))]), 'fg-c4' + (e.fun === 'raiz' ? '' : ' fg-tenue'));
    s += linea(dd.map(d => [R.sx(Math.log(d)), R.sy(1)]), 'fg-c5' + (e.fun === 'cantor' ? '' : ' fg-tenue'));
    s += seg(L.der.x, R.sy(e.eps), L.der.x + L.der.w, R.sy(e.eps), 'fg-gl');
    s += R.cerrar();
    s += circ(R.sx(Math.log(e.d)), R.sy(D.omega(e.d)), 5.5, e.fun === 'cantor' ? 'fg-px' : 'fg-pt');
    s += texto(L.der.x + L.der.w - 2, R.sy(e.eps) - 6, 'ε', 'fg-ti', 'end');
    s += texto(R.sx(Math.log(0.04)), R.sy(FUN_AC.raiz.omega(0.04)) - 8, '√δ', 'fg-t');
    s += texto(R.sx(Math.log(0.04)), R.sy(FUN_AC.cuad.omega(0.04)) - 8, '2δ − δ²', 'fg-t');
    s += texto(R.sx(Math.log(0.06)), R.sy(1) + 15, 'Cantor: ω(δ) = 1', 'fg-t');
    s += texto(L.der.x + L.der.w, L.der.y + L.der.h + 28, 'δ', 'fg-tk', 'end');
    s += texto(L.der.x + 4, L.der.y - 4, 'ω(δ) = máx Σ|F(bₖ) − F(aₖ)|', 'fg-tk');

    const delta = D.invOmega(e.eps);
    return {
      svg: s,
      lecturas: [
        ['longitud total de los intervalos', fmt(total, 3), 'a'],
        ['Σ|F(bₖ) − F(aₖ)|', fmt(suma, 3), e.fun === 'cantor' ? 'x' : 'v'],
        ['δ que sirve para este ε', delta === null ? 'ninguno: Σ = 1 > ε' : fmt(Math.min(delta, 1), delta < 0.01 ? 4 : 3), delta === null ? 'x' : 'l']
      ]
    };
  }
};

/* ============================================================ la función de salto */

const GAMMA = (Math.sqrt(5) - 1) / 2, QJ = 0.82, TOTAL_J = 0.7, NJ = 60;
const cont = x => 0.3 * (3 * x * x - 2 * x * x * x);                 // la parte continua y creciente

/** Los saltos: posición xₙ (densa en [0,1]) y tamaño αₙ (suma TOTAL_J). */
export function saltosJ(N = NJ) {
  const o = [];
  for (let k = 1; k <= N; k++) o.push({ x: (k * GAMMA) % 1, a: TOTAL_J * (1 - QJ) * Math.pow(QJ, k - 1) });
  return o;
}

/** J(x) con los N primeros saltos (en el punto de salto vale la mitad: θ = ½). */
export function Jde(N, x) {
  let s = 0;
  for (const j of saltosJ(N)) { if (x > j.x) s += j.a; else if (x === j.x) s += j.a / 2; }
  return s;
}

/** Los huecos (F(xₙ⁻), F(xₙ⁺)) de los N primeros saltos, sobre el eje y: intervalos disjuntos (lema 3.12). */
export function huecosY(N) {
  return saltosJ(N).map(j => [Jde(N, j.x - 1e-9) + cont(j.x), Jde(N, j.x + 1e-9) + cont(j.x)]).sort((a, b) => a[0] - b[0]);
}

function geomSaltos(ctx) {
  if (ctx.w >= 560) {
    const wl = Math.round((ctx.w - 60) * 0.58), h2 = Math.round((ctx.h - 14 - 34 - 34) / 2);
    return {
      F: { x: 40, y: 14, w: wl - 26, h: ctx.h - 14 - 34 },
      J: { x: wl + 74, y: 14, w: ctx.w - wl - 74 - 14, h: h2 },
      C: { x: wl + 74, y: 14 + h2 + 34, w: ctx.w - wl - 74 - 14, h: h2 }
    };
  }
  const h3 = Math.round((ctx.h - 36 * 3) / 3);
  return {
    F: { x: 40, y: 12, w: ctx.w - 52, h: h3 },
    J: { x: 40, y: 12 + h3 + 36, w: ctx.w - 52, h: h3 },
    C: { x: 40, y: 12 + 2 * (h3 + 36), w: ctx.w - 52, h: h3 }
  };
}

export const saltos = {
  alt: 'Una función creciente F con saltos descompuesta en su función de salto J (escalones) y la parte continua F − J.',
  proporcion: w => w >= 560 ? 0.62 : 1.45, altoMin: 320, altoMax: 600,
  autoplay: true,
  inicial: () => ({ N: 6, zoom: false, huecos: false }),
  controles: [
    { id: 'N', tipo: 'entero', etq: 'Saltos', min: 1, max: NJ, fmt: v => String(v) },
    { id: 'huecos', tipo: 'interruptor', etq: 'Huecos en el eje y' },
    { id: 'zoom', tipo: 'interruptor', etq: 'Ampliar [0,40 ; 0,52]' }
  ],
  reproducir: { control: 'N', cada: 130 },

  dibujar(e, ctx) {
    const G = geomSaltos(ctx), N = e.N, J = saltosJ(N);
    const x0 = e.zoom ? 0.4 : 0, x1 = e.zoom ? 0.52 : 1;
    const Jf = x => Jde(N, x);
    const yv = e.zoom ? [Jf(x0) + cont(x0) - 0.02, Jf(x1) + cont(x1) + 0.02] : [0, 1.02];
    const xt = e.zoom ? [0.4, 0.44, 0.48, 0.52] : [0, 0.5, 1];

    const pl = (c, rx, ry, id) => plano(ctx, c, rx, ry, id);
    const PF = pl(G.F, [x0, x1], yv, 'f'), PJ = pl(G.J, [x0, x1], e.zoom ? [Jf(x0) - 0.01, Jf(x1) + 0.01] : [0, TOTAL_J * 1.05], 'j'), PC = pl(G.C, [x0, x1], e.zoom ? [cont(x0) - 0.003, cont(x1) + 0.003] : [0, 0.32], 'c');
    const marco = (P) => `<defs>${P.defs()}</defs>` + P.ejes({ xt, yt: 3, fx: v => fmt(v, 2), fy: v => fmt(v, e.zoom ? 2 : 1) });

    /* los puntos de ruptura visibles, ordenados: dibujar J como escalones */
    const xs = J.map(j => j.x).filter(v => v > x0 && v < x1).sort((a, b) => a - b);
    const cortes = [x0].concat(xs, [x1]);
    const escalera = (P, f) => {
      let d = '';
      for (let i = 0; i < cortes.length - 1; i++) {
        const a = cortes[i], b = cortes[i + 1], y = f((a + b) / 2);
        d += `M${n(P.sx(a))} ${n(P.sy(y))}H${n(P.sx(b))}`;
      }
      return d;
    };
    let s = marco(PF);
    s += PF.abrir();
    s += linea(malla(x0, x1, 300).map(x => [PF.sx(x), PF.sy(cont(x))]), 'fg-c4 fg-tenue fg-punteado');
    for (let i = 0; i < cortes.length - 1; i++) {
      const a = cortes[i], b = cortes[i + 1];
      s += linea(malla(a, b, Math.max(2, Math.round((b - a) / (x1 - x0) * 160))).map(x => [PF.sx(x), PF.sy(Jf((a + b) / 2) + cont(x))]), 'fg-c1');
    }
    for (const x of xs) s += seg(PF.sx(x), PF.sy(Jf(x - 1e-9) + cont(x)), PF.sx(x), PF.sy(Jf(x + 1e-9) + cont(x)), 'fg-err');
    if (e.huecos) {
      /* cada salto proyectado sobre el eje y: intervalos disjuntos, uno por salto */
      huecosY(N).forEach(([y0, y1], i) => {
        if (y1 < yv[0] || y0 > yv[1]) return;
        s += rect(G.F.x + G.F.w - 11, PF.sy(Math.min(y1, yv[1])), 8, Math.max(1.2, PF.sy(Math.max(y0, yv[0])) - PF.sy(Math.min(y1, yv[1]))), i % 2 ? 'fg-barra-a' : 'fg-barra-v');
      });
    }
    s += PF.cerrar();
    if (e.huecos) s += texto(G.F.x + G.F.w - 16, G.F.y + 14, 'huecos en y', 'fg-tk', 'end');
    s += texto(G.F.x + 8, G.F.y + 16, 'F = J + (F − J)', 'fg-ti');

    s += marco(PJ);
    s += PJ.abrir() + `<path class="fg-c2" d="${escalera(PJ, Jf)}"/>`;
    for (const x of xs) s += seg(PJ.sx(x), PJ.sy(Jf(x - 1e-9)), PJ.sx(x), PJ.sy(Jf(x + 1e-9)), 'fg-err');
    s += PJ.cerrar() + texto(G.J.x + 8, G.J.y + 16, 'J', 'fg-ti');
    s += marco(PC);
    s += PC.abrir() + linea(malla(x0, x1, 200).map(x => [PC.sx(x), PC.sy(cont(x))]), 'fg-c4') + PC.cerrar();
    s += texto(G.C.x + 8, G.C.y + 16, 'F − J: continua y creciente', 'fg-ti');

    const suma = J.reduce((a, j) => a + j.a, 0), cola = TOTAL_J - suma;
    return {
      svg: s,
      lecturas: [
        ['saltos mostrados', String(N), 'x'],
        ['Σ αₙ de los mostrados', fmt(suma, 3), 'v'],
        ['cola Σ αₙ (n > N)', cifras(cola, 2), 'l'],
        ['F(1) − F(0)', fmt(Jf(1.0001) + cont(1) - cont(0), 3)]
      ]
    };
  }
};

/* ============================================================ la curva (F(t), F(t)) */

const SQ2 = Math.SQRT2;

/** Velocidad |z′ₙ(t)| = √2·(3/2)ⁿ sobre Cₙ y 0 fuera (n = 8 representa el límite: 0 c.t.p.). */
export function velocidadN(m, t) {
  if (m >= 8) return 0;
  for (const [a, b] of intervalosC(m)) if (t > a && t < b) return SQ2 * Math.pow(1.5, m);
  return 0;
}

export const cantorCurva = {
  alt: 'La diagonal recorrida con la parametrización de Cantor: el punto avanza a saltos mientras el parámetro t corre, con velocidad cero casi siempre.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ n: 3, t: 0, arco: false }),
  controles: [
    { id: 'n', tipo: 'entero', etq: 'Etapa', min: 0, max: 8, fmt: v => v === 8 ? 'n = ∞ (la F de Cantor)' : `n = ${v}` },
    { id: 't', tipo: 'rango', etq: 'Parámetro t', min: 0, max: 1, fmt: v => fmt(v, 3) },
    { id: 'arco', tipo: 'interruptor', etq: 'Parametrizar por longitud de arco' }
  ],
  reproducir: { control: 't', desde: 0, hasta: 1, seg: 8 },

  dibujar(e, ctx) {
    const L = dosPaneles(ctx, 0.46);
    const m = e.n;
    const pos = m >= 8 ? cantorF(e.t) : Fn(m, e.t);          // F_n(t): lo que avanza el punto sobre la diagonal
    const Pl = plano(ctx, L.izq, [0, 1], [0, 1], 'd');
    const k = Math.min(L.izq.w, L.izq.h);
    const ox = L.izq.x + (L.izq.w - k) / 2, oy = L.izq.y + (L.izq.h - k) / 2;
    const X = u => ox + u * k, Y = u => oy + (1 - u) * k;
    const u = e.arco ? e.t : pos;                           // por arco, el punto va a velocidad constante

    let s = rect(ox, oy, k, k, 'fg-marco') + seg(X(0), Y(0), X(1), Y(1), 'fg-c1 fg-tenue');
    s += seg(X(0), Y(0), X(u), Y(u), 'fg-c2 fg-grueso');
    s += circ(X(u), Y(u), 6, 'fg-pt');
    s += texto(X(0) + 6, Y(0) - 6, '(0,0)', 'fg-tk');
    s += texto(X(1) - 4, Y(1) + 14, '(1,1)', 'fg-tk', 'end');

    /* la velocidad |z′(t)| (o la constante 1, por arco) */
    const vmax = e.arco ? 1.4 : (m >= 8 ? 1 : Math.max(SQ2 * Math.pow(1.5, Math.min(m, 7)), 1) * 1.15);
    const R = plano(ctx, L.der, [0, 1], [0, vmax], 'v');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: [0, 0.5, 1], fx: v => fmt(v, 1), yt: e.arco ? [0, 1] : 4, fy: v => fmt(v, v < 3 ? 1 : 0) });
    s += R.abrir();
    if (e.arco) s += rect(R.sx(0), R.sy(1), R.sx(1) - R.sx(0), R.sy(0) - R.sy(1), 'fg-a1');
    else if (m < 8) for (const [a, b] of intervalosC(m)) s += rect(R.sx(a), R.sy(SQ2 * Math.pow(1.5, m)), Math.max(0.8, R.sx(b) - R.sx(a)), R.sy(0) - R.sy(SQ2 * Math.pow(1.5, m)), 'fg-a1');
    s += seg(R.sx(e.t), L.der.y, R.sx(e.t), L.der.y + L.der.h, 'fg-gl');
    s += R.cerrar();
    s += texto(L.der.x + 4, L.der.y - 4, e.arco ? '|z̃′(s)| = 1' : '|z′(t)|', 'fg-tk');
    s += texto(L.der.x + L.der.w, L.der.y + L.der.h + 28, e.arco ? 's / L' : 't', 'fg-tk', 'end');

    const recorrido = SQ2 * u;
    const integralV = e.arco ? SQ2 * e.t : (m >= 8 ? 0 : (() => { let a = 0; for (const [p, q] of intervalosC(m)) a += Math.max(0, Math.min(q, e.t) - p) * SQ2 * Math.pow(1.5, m); return a; })());
    return {
      svg: s,
      lecturas: [
        ['longitud recorrida', fmt(recorrido, 3), 'v'],
        [e.arco ? '∫|z̃′| ds' : '∫₀ᵗ |z′|', fmt(integralV, 3), integralV < recorrido - 0.01 ? 'x' : 'a'],
        ['velocidad ahora', e.arco ? '1' : fmt(velocidadN(m, e.t), 2)]
      ]
    };
  }
};
