/* ============================================================
   viz/vitali.js — los dos argumentos de cubrimiento de Vitali

   «vitali»   Lema 1.2: de una colección finita de bolas se eligen, de
              mayor a menor, bolas disjuntas; todo lo borrado cabe en la bola
              concéntrica de triple radio, así que la unión mide a lo sumo
              3ᵈ veces lo que miden las elegidas (aquí d = 2: ×9).
   «exhausto» Lema 3.9 (con el Cor. 3.10): iterando el lema 1.2 sobre lo que
              queda, las bolas elegidas agotan E salvo una medida tan pequeña
              como se quiera; cada ronda cubre al menos 3⁻ᵈ de lo que quedaba
              (d = 1: un tercio), así que lo que queda baja como (2/3)ᵏ.
   ============================================================ */

import { azar, clamp, fmt, plano, rect, seg, circ, texto, n } from './util.js';

/* ============================================================ las bolas del plano */

export const MUNDO = { w: 1.6, h: 1.0 };

export function corta(a, b) { return Math.hypot(a.x - b.x, a.y - b.y) < a.r + b.r; }

/** N discos al azar (con semilla), dentro del mundo. */
export function generar(sem, N = 15) {
  const R = azar(sem * 7919 + 101);
  const d = [];
  for (let i = 0; i < N; i++) {
    const r = 0.05 + 0.13 * Math.pow(R(), 1.7);
    d.push({ r, x: r + R() * (MUNDO.w - 2 * r), y: r + R() * (MUNDO.h - 2 * r) });
  }
  return d;
}

/**
 * El algoritmo del lema 1.2: elige la de mayor radio, borra las que la cortan
 * (y a ella), y repite. Devuelve [{ i, borradas: [índices, incluida i] }].
 */
export function golosa(d) {
  const orden = d.map((_, i) => i).sort((a, b) => d[b].r - d[a].r || a - b);
  const vivas = new Set(d.map((_, i) => i));
  const pasos = [];
  for (const i of orden) {
    if (!vivas.has(i)) continue;
    const borradas = [];
    vivas.forEach(j => { if (j === i || corta(d[i], d[j])) borradas.push(j); });
    borradas.forEach(j => vivas.delete(j));
    pasos.push({ i, borradas });
  }
  return pasos;
}

/** Área de la unión de los discos (rejilla de muestreo). */
export function areaUnion(d, paso = 0.01) {
  let c = 0;
  for (let y = paso / 2; y < MUNDO.h; y += paso) {
    for (let x = paso / 2; x < MUNDO.w; x += paso) {
      for (let k = 0; k < d.length; k++) {
        const q = d[k], dx = x - q.x, dy = y - q.y;
        if (dx * dx + dy * dy < q.r * q.r) { c++; break; }
      }
    }
  }
  return c * paso * paso;
}

const CACHE = {};
export function modeloBolas(sem) {
  if (CACHE[sem]) return CACHE[sem];
  const d = generar(sem), pasos = golosa(d);
  return (CACHE[sem] = { sem, d, pasos, areaU: areaUnion(d), K: pasos.length });
}

function geomBolas(ctx) {
  const esc = Math.min((ctx.w - 16) / MUNDO.w, (ctx.h - 12) / MUNDO.h);
  return { esc, ox: (ctx.w - MUNDO.w * esc) / 2, oy: (ctx.h - MUNDO.h * esc) / 2 };
}

export const vitali = {
  alt: 'Colección de discos en el plano: se eligen de mayor a menor los que no se cortan, y cada disco eliminado queda dentro del disco de triple radio del elegido.',
  proporcion: 0.62, altoMin: 300, altoMax: 420,
  autoplay: true,
  inicial: () => ({ sem: 1, paso: 0, tri: true, borr: true }),
  controles: [
    { id: 'paso', tipo: 'entero', etq: 'Paso', min: 0, max: e => modeloBolas(e.sem).K, fmt: (v, e) => `${v} / ${modeloBolas(e.sem).K}` },
    { id: 'tri', tipo: 'interruptor', etq: 'Bolas de triple radio' },
    { id: 'borr', tipo: 'interruptor', etq: 'Eliminadas' },
    { id: 'otra', tipo: 'boton', etq: 'Otra colección', accion: e => { e.sem++; e.paso = 0; } }
  ],
  reproducir: { control: 'paso', cada: 1100 },

  dibujar(e, ctx) {
    const M = modeloBolas(e.sem);
    const { esc, ox, oy } = geomBolas(ctx);
    const X = x => ox + x * esc, Y = y => oy + y * esc, Rr = r => r * esc;
    const k = clamp(e.paso, 0, M.K);

    const elegidas = new Map();          // índice → número de orden
    const borradas = new Set();
    for (let j = 0; j < k; j++) {
      elegidas.set(M.pasos[j].i, j + 1);
      M.pasos[j].borradas.forEach(b => { if (b !== M.pasos[j].i) borradas.add(b); });
    }
    const actual = k > 0 ? M.pasos[k - 1] : null;

    let s = rect(X(0), Y(0), MUNDO.w * esc, MUNDO.h * esc, 'fg-marco');
    /* las que aún no se han tocado, y las ya eliminadas */
    M.d.forEach((q, i) => {
      if (elegidas.has(i)) return;
      if (borradas.has(i)) {
        const ahora = actual && actual.borradas.indexOf(i) >= 0;
        if (e.borr) s += circ(X(q.x), Y(q.y), Rr(q.r), ahora ? 'fg-disco-del fg-disco-del-act' : 'fg-disco-del');
      }
      else s += circ(X(q.x), Y(q.y), Rr(q.r), 'fg-disco-n');
    });
    /* las bolas de triple radio */
    if (e.tri) {
      for (let j = 0; j < k; j++) {
        const q = M.d[M.pasos[j].i], es = (j === k - 1);
        s += circ(X(q.x), Y(q.y), Rr(3 * q.r), es ? 'fg-triple-act' : 'fg-triple');
      }
      if (actual) { const q = M.d[actual.i]; s += texto(X(q.x), Y(q.y) - Rr(3 * q.r) - 5, 'B̃', 'fg-ti', 'middle'); }
    }
    /* las elegidas, encima */
    elegidas.forEach((orden, i) => {
      const q = M.d[i];
      s += circ(X(q.x), Y(q.y), Rr(q.r), (actual && i === actual.i) ? 'fg-disco-sel fg-disco-act' : 'fg-disco-sel');
      s += texto(X(q.x), Y(q.y) + 4.5, String(orden), 'fg-tb', 'middle');
    });
    if (!k) s += texto(X(0) + 10, Y(0) + 20, 'La colección 𝓑: ' + M.d.length + ' bolas', 'fg-t');

    const suma = [...elegidas.keys()].reduce((a, i) => a + Math.PI * M.d[i].r * M.d[i].r, 0);
    const borrN = elegidas.size + borradas.size;
    const fin = k === M.K;
    return {
      svg: s,
      lecturas: [
        ['elegidas', `${elegidas.size} de ${M.K}`, 'v'],
        ['bolas eliminadas', `${borrN} de ${M.d.length}`, 'a'],
        ['Σ medidas de las elegidas', fmt(suma, 3)],
        ['3ᵈ · Σ (d = 2: ×9)', fmt(9 * suma, 3), 'l'],
        ['m(unión de todas)', fmt(M.areaU, 3) + (fin ? (M.areaU <= 9 * suma + 1e-9 ? '  ≤ ✓' : '  ¡no!') : '')]
      ]
    };
  }
};

/* ============================================================ el agotamiento (dimensión 1) */

const NX = 400;                                   // celdas de [0,1]
const LONG = [1, 2, 4, 8, 16, 32, 64, 128];       // longitudes de intervalo permitidas (en celdas)
const E_TRAMOS = [[0.03, 0.31], [0.37, 0.52], [0.58, 0.97]];
const DELTA = 0.012;

/**
 * Las rondas de la demostración del lema 3.9. En cada una:
 *   1. los intervalos de la familia (contenidos en el abierto O ⊃ E y disjuntos
 *      de los ya elegidos) que cortan lo que queda de E;
 *   2. un subcubrimiento FINITO de lo que queda: para cada punto, el mayor de
 *      ellos que lo contiene;
 *   3. el lema 1.2 sobre ese subcubrimiento: de mayor a menor, se elige y se
 *      borran los que cortan. Lo elegido mide al menos 1/3 de lo que queda.
 */
export function rondasAgotar(NXc = NX) {
  const dx = 1 / NXc;
  const E = new Uint8Array(NXc), O = new Uint8Array(NXc);
  for (const [a, b] of E_TRAMOS) for (let i = Math.round(a * NXc); i < Math.round(b * NXc); i++) E[i] = 1;
  const holgura = Math.round(0.015 * NXc);        // O: un entorno abierto de E (Cor. 3.10)
  for (let i = 0; i < NXc; i++) if (E[i]) for (let j = Math.max(0, i - holgura); j <= Math.min(NXc - 1, i + holgura); j++) O[j] = 1;
  const ocupado = new Uint8Array(NXc);
  const cuenta = a => a.reduce((s, v) => s + v, 0);
  const pre = a => { const p = new Int32Array(NXc + 1); for (let i = 0; i < NXc; i++) p[i + 1] = p[i] + a[i]; return p; };
  const mE = cuenta(E) * dx;
  const rondas = [], medidas = [mE], elegido = [], minimo = [];
  let resto = Uint8Array.from(E);
  for (let r = 0; r < 14 && medidas[medidas.length - 1] >= DELTA; r++) {
    const pO = pre(O), pOc = pre(ocupado), pR = pre(resto);
    /* 1 y 2: para cada celda que queda, el mayor intervalo posible que la contiene */
    const cubre = new Map();
    for (let c = 0; c < NXc; c++) {
      if (!resto[c]) continue;
      let mejor = null;
      for (let li = LONG.length - 1; li >= 0 && !mejor; li--) {
        const L = LONG[li];
        for (let a = Math.max(0, c - L + 1); a <= Math.min(c, NXc - L); a++) {        // el más a la izquierda
          if (pO[a + L] - pO[a] === L && pOc[a + L] - pOc[a] === 0) { mejor = { a, b: a + L, L }; break; }
        }
      }
      if (mejor) cubre.set(mejor.a + ':' + mejor.L, mejor);
    }
    const finito = [...cubre.values()].sort((p, q) => q.L - p.L || p.a - q.a);
    /* 3: el lema 1.2 */
    const tomado = new Uint8Array(NXc), elegidos = [];
    for (const c of finito) {
      let libre = true;
      for (let i = c.a; i < c.b; i++) if (tomado[i]) { libre = false; break; }
      if (!libre) continue;
      for (let i = c.a; i < c.b; i++) tomado[i] = 1;
      elegidos.push({ a: c.a * dx, b: c.b * dx });
    }
    minimo.push(cuenta(resto) * dx / 3);
    elegido.push(cuenta(tomado) * dx);
    for (let i = 0; i < NXc; i++) { if (tomado[i]) ocupado[i] = 1; resto[i] = E[i] && !ocupado[i] ? 1 : 0; }
    rondas.push(elegidos);
    medidas.push(cuenta(resto) * dx);
    void pR;
  }
  return { rondas, medidas, elegido, minimo, mE, E, O, dx };
}

let EXH = null;
function modeloExh() { return EXH || (EXH = rondasAgotar()); }

function geomExh(ctx) {
  const filas = Math.min(modeloExh().rondas.length, 9);
  const a = Math.round(clamp(46 + filas * 14, 90, ctx.h * 0.45));
  return { top: { x: 14, y: 14, w: ctx.w - 28, h: a - 30 }, bot: { x: 44, y: a + 6, w: ctx.w - 44 - 14, h: ctx.h - a - 6 - 30 } };
}

export const exhausto = {
  alt: 'Rondas sucesivas de intervalos disjuntos que cubren cada vez más del conjunto E; en cada ronda lo elegido mide al menos un tercio de lo que quedaba.',
  proporcion: 0.56, altoMin: 300, altoMax: 400,
  autoplay: true,
  inicial: () => ({ ronda: 0 }),
  controles: [
    { id: 'ronda', tipo: 'entero', etq: 'Ronda', min: 0, max: () => modeloExh().rondas.length, fmt: v => `${v} / ${modeloExh().rondas.length}` }
  ],
  reproducir: { control: 'ronda', cada: 1300 },

  dibujar(e, ctx) {
    const M = modeloExh();
    const g = geomExh(ctx);
    const R = M.rondas.length;
    const k = clamp(e.ronda, 0, R);
    const sx = v => g.top.x + v * g.top.w;
    const fila = Math.min(14, (g.top.h - 24) / 9), y0 = g.top.y + 20;

    let s = '';
    /* E (tenue) y lo que queda de E tras k rondas (marcado) */
    const ocup = new Uint8Array(NX);
    for (let r = 0; r < k; r++) for (const iv of M.rondas[r]) for (let i = Math.round(iv.a * NX); i < Math.round(iv.b * NX); i++) ocup[i] = 1;
    s += texto(g.top.x, g.top.y + 8, 'E', 'fg-ti');
    for (const [a, b] of E_TRAMOS) s += rect(sx(a), y0 - 6, (b - a) * g.top.w, 8, 'fg-a2');
    let ini = -1;
    for (let i = 0; i <= NX; i++) {
      const dentro = i < NX && M.E[i] && !ocup[i];
      if (dentro && ini < 0) ini = i;
      if (!dentro && ini >= 0) { s += rect(sx(ini / NX), y0 - 6, (i - ini) / NX * g.top.w, 8, 'fg-resto'); ini = -1; }
    }
    /* las rondas, una fila cada una */
    for (let r = 0; r < Math.min(k, 9); r++) {
      const yy = y0 + 8 + r * fila;
      const act = r === k - 1;
      for (const iv of M.rondas[r]) s += rect(sx(iv.a) + 0.5, yy, Math.max(1, (iv.b - iv.a) * g.top.w - 1), fila - 3, act ? 'fg-iv-act' : 'fg-iv');
      s += texto(g.top.x + g.top.w, yy + fila - 4, String(r + 1), 'fg-tk', 'end');
    }

    /* abajo: lo que queda tras cada ronda, y en cada ronda lo elegido frente al mínimo garantizado */
    const cols = Math.max(R, 4);
    const P = plano(ctx, g.bot, [-0.6, cols + 0.6], [0, M.mE * 1.08], 'b');
    s += `<defs>${P.defs()}</defs>` + P.ejes({ xt: Array.from({ length: cols + 1 }, (_, i) => i), yt: [0, 0.25, 0.5, 0.75], fx: v => String(v), fy: v => fmt(v, 2) });
    const bw = Math.min(16, g.bot.w / (cols + 1) * 0.36);
    for (let j = 0; j <= R; j++) {
      const m = M.medidas[j], activo = j === k;
      s += rect(P.sx(j) - bw - 1, P.sy(m), bw, P.sy(0) - P.sy(m), j <= k ? (activo ? 'fg-barra-act' : 'fg-barra-v') : 'fg-barra-tenue');
      if (j >= 1) {
        const h = M.elegido[j - 1];
        s += rect(P.sx(j) + 1, P.sy(h), bw, P.sy(0) - P.sy(h), j <= k ? 'fg-barra-a' : 'fg-barra-tenue');
        s += seg(P.sx(j), P.sy(M.minimo[j - 1]), P.sx(j) + bw + 3, P.sy(M.minimo[j - 1]), j <= k ? 'fg-c3 fg-grueso' : 'fg-c3 fg-tenue');
      }
    }
    s += texto(g.bot.x + g.bot.w, g.bot.y + g.bot.h + 28, 'ronda j', 'fg-tk', 'end');

    const lect = [
      ['lo que queda, m(E menos la unión)', fmt(M.medidas[k], 3), 'v'],
      ['elegido en la ronda ' + (k || '—'), k ? fmt(M.elegido[k - 1], 3) : '—', 'a'],
      ['mínimo garantizado: ⅓ · lo que quedaba', k ? fmt(M.minimo[k - 1], 3) : '—', 'l']
    ];
    return { svg: s, lecturas: lect };
  }
};
