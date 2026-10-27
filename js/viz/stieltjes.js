/* ============================================================
   viz/stieltjes.js — la medida de Lebesgue–Stieltjes de un intervalo

   Una F creciente y continua por la derecha, hecha de una parte continua
   y unos saltos, y la medida μ_F de un intervalo de cada tipo: (a,b],
   [a,b], (a,b), [a,b) o el punto {a}. La medida es lo que sube F entre
   los dos valores que tocan —F(b) o F(b⁻) arriba, F(a) o F(a⁻) abajo— y
   se ve como una barra sobre el eje vertical. A la derecha, la misma
   medida partida: la parte continua (el área bajo su densidad) y los
   átomos (las masas puntuales de los saltos que caen en el intervalo).

   Todo lo numérico es puro y se exporta: pruebas/probar_figuras.py lo
   compara con las fórmulas del Ejercicio 16 y con la unicidad del
   Teorema 3.5 del Cap. 6 (para x + ⌊x⌋, μ_F = m + Σ δ_n).
   ============================================================ */

import { clamp, fmt, malla, texto, linea, poligono, seg, circ, rect, bajoCurva, plano, dosPaneles } from './util.js';

/* ------------------------------------------------------------ los modelos */

/* Cada modelo: dominio [x0, x1], la parte continua `cont` (creciente), su
   densidad `dens` (= cont′) y los saltos {x, a}. F = cont + Σ_{x_k ≤ x} a_k. */
const MODELOS = {
  piso: {
    nombre: 'x + ⌊x⌋', x0: -1.6, x1: 2.6, a: -0.5, b: 1,
    cont: x => x, dens: () => 1,
    saltos: [{ x: -1, a: 1 }, { x: 0, a: 1 }, { x: 1, a: 1 }, { x: 2, a: 1 }]
  },
  mixta: {
    nombre: 'continua + saltos', x0: 0, x1: 3, a: 0.6, b: 2.2,
    cont: x => 0.3 * x + 0.12 * Math.sin(2 * x), dens: x => 0.3 + 0.24 * Math.cos(2 * x),
    saltos: [{ x: 0.6, a: 0.5 }, { x: 1.4, a: 0.25 }, { x: 2.2, a: 0.6 }]
  },
  heaviside: {
    nombre: 'Heaviside', x0: -1.5, x1: 1.5, a: -0.6, b: 0.8,
    cont: () => 0, dens: () => 0,
    saltos: [{ x: 0, a: 1 }]
  }
};

export function modeloLS(nombre) { return MODELOS[nombre] || MODELOS.piso; }

/** F(x): continua por la derecha (en un salto vale el valor de arriba). */
export function Fde(m, x) {
  return m.cont(x) + m.saltos.reduce((s, j) => s + (j.x <= x ? j.a : 0), 0);
}

/** F(x⁻), el límite por la izquierda. */
export function FizqDe(m, x) {
  return m.cont(x) + m.saltos.reduce((s, j) => s + (j.x < x ? j.a : 0), 0);
}

/* Los cinco tipos: qué extremos entran. */
export const TIPOS = {
  oc: { etq: '(a,b]', conA: false, conB: true },
  cc: { etq: '[a,b]', conA: true, conB: true },
  oo: { etq: '(a,b)', conA: false, conB: false },
  co: { etq: '[a,b)', conA: true, conB: false },
  p:  { etq: '{a}', conA: true, conB: true, punto: true }
};

/** ¿El punto x está en el intervalo de tipo `t` con extremos a ≤ b? */
export function dentro(t, a, b, x) {
  const T = TIPOS[t];
  if (T.punto) return x === a;
  const izq = T.conA ? x >= a : x > a;
  const der = T.conB ? x <= b : x < b;
  return izq && der;
}

/** Los dos valores de F que restar: [abajo, arriba] y cómo se llaman. */
export function extremosLS(m, t, a, b) {
  const T = TIPOS[t];
  if (T.punto) return { bajo: FizqDe(m, a), alto: Fde(m, a), etqBajo: 'F(a^{−})', etqAlto: 'F(a)' };
  return {
    bajo: T.conA ? FizqDe(m, a) : Fde(m, a), etqBajo: T.conA ? 'F(a^{−})' : 'F(a)',
    alto: T.conB ? Fde(m, b) : FizqDe(m, b), etqAlto: T.conB ? 'F(b)' : 'F(b^{−})'
  };
}

/** μ_F del intervalo, por la fórmula de los extremos (Ejercicio 16). */
export function medidaLS(m, t, a, b) {
  const E = extremosLS(m, t, a, b);
  return Math.max(0, E.alto - E.bajo);
}

/** La misma medida, partida: parte continua (∫ densidad) y átomos dentro. */
export function partesLS(m, t, a, b) {
  const T = TIPOS[t];
  const cont = T.punto ? 0 : m.cont(b) - m.cont(a);
  const ats = m.saltos.filter(j => dentro(t, a, b, j.x));
  return { cont, atomos: ats.reduce((s, j) => s + j.a, 0), n: ats.length, saltos: ats };
}

/* ------------------------------------------------------------ la figura */

/* Con el deslizador es difícil caer justo en un salto: a menos de esto, se pega. */
const IMAN = 0.045;
function iman(m, x) {
  for (const j of m.saltos) if (Math.abs(x - j.x) < IMAN) return j.x;
  return x;
}

function geom(ctx, m) {
  const L = dosPaneles(ctx, 0.6);
  const yMin = Fde(m, m.x0), yMax = Fde(m, m.x1);
  const pad = (yMax - yMin) * 0.08 + 0.05;
  const P = plano(ctx, L.izq, [m.x0, m.x1], [yMin - pad, yMax + pad], 'F');
  // Una escala para la densidad y para las masas: cada átomo es una flecha de altura α.
  const dmax = Math.max(1, ...m.saltos.map(j => j.a)) * 1.3;
  const D = plano(ctx, L.der, [m.x0, m.x1], [0, dmax], 'mu');
  return { L, P, D };
}

function fmtI(t, a, b) {
  const T = TIPOS[t];
  if (T.punto) return '{' + fmt(a) + '}';
  return (T.conA ? '[' : '(') + fmt(a) + ' ; ' + fmt(b) + (T.conB ? ']' : ')');
}

export const stieltjes = {
  alt: 'Una función creciente y continua por la derecha con saltos; la medida de Lebesgue–Stieltjes de un intervalo es lo que sube la función entre sus extremos, y se parte en una parte continua y en masas puntuales en los saltos.',
  proporcion: w => w >= 560 ? 0.56 : 1.35, altoMin: 320, altoMax: 560,
  autoplay: true,
  inicial: () => ({ modelo: 'piso', tipo: 'oc', a: -0.5, b: 1 }),
  controles: [
    { id: 'modelo', tipo: 'opciones', etq: 'F', opciones: [['piso', 'x + ⌊x⌋'], ['mixta', 'continua + saltos'], ['heaviside', 'Heaviside']] },
    { id: 'tipo', tipo: 'opciones', etq: 'Intervalo', opciones: [['oc', '(a,b]'], ['cc', '[a,b]'], ['oo', '(a,b)'], ['co', '[a,b)'], ['p', '{a}']] },
    { id: 'a', tipo: 'rango', etq: 'a', min: e => modeloLS(e.modelo).x0 + 0.05, max: e => modeloLS(e.modelo).x1 - 0.15, fmt: v => fmt(v, 2) },
    { id: 'b', tipo: 'rango', etq: 'b', min: e => e.a, max: e => modeloLS(e.modelo).x1 - 0.05, fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 'b', desde: e => e.a, hasta: e => modeloLS(e.modelo).x1 - 0.05, seg: 7 },

  alCambiar(e, id) {
    const m = modeloLS(e.modelo);
    if (id === 'modelo') { e.a = m.a; e.b = m.b; }
    e.a = iman(m, clamp(e.a, m.x0 + 0.05, m.x1 - 0.15));
    e.b = iman(m, clamp(e.b, e.a, m.x1 - 0.05));
    if (e.b < e.a) e.b = e.a;
  },

  arrastre: {
    inicio(e, x, y, ctx) {
      const { P } = geom(ctx, modeloLS(e.modelo));
      const c = P.caja;
      if (x < c.x - 8 || x > c.x + c.w + 8 || y < c.y - 8 || y > c.y + c.h + 24) return false;
      const da = Math.abs(x - P.sx(e.a)), db = Math.abs(x - P.sx(e.b));
      e._cual = TIPOS[e.tipo].punto || da <= db ? 'a' : 'b';
      return true;
    },
    mover(e, x, y, ctx) {
      const m = modeloLS(e.modelo);
      const { P } = geom(ctx, m);
      const v = iman(m, P.ix(x));
      if (e._cual === 'a') { e.a = clamp(v, m.x0 + 0.05, Math.min(e.b, m.x1 - 0.15)); }
      else e.b = clamp(v, e.a, m.x1 - 0.05);
    },
    fin(e) { delete e._cual; }
  },

  dibujar(e, ctx) {
    const m = modeloLS(e.modelo);
    const t = e.tipo, T = TIPOS[t];
    const a = e.a, b = T.punto ? e.a : Math.max(e.a, e.b);
    const { L, P, D } = geom(ctx, m);
    const E = extremosLS(m, t, a, b);
    const mu = medidaLS(m, t, a, b), pz = partesLS(m, t, a, b);

    /* ---- izquierda: la gráfica de F, con sus saltos */
    let s = `<defs>${P.defs()}${D.defs()}</defs>`;
    s += P.ejes({ xt: 4, yt: 4, fx: v => fmt(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1), fy: v => fmt(v, 1) });
    s += P.abrir();
    /* el intervalo sobre el eje x */
    const yEje = P.caja.y + P.caja.h;
    if (!T.punto && b > a) s += rect(P.sx(a), P.caja.y, P.sx(b) - P.sx(a), P.caja.h, 'fg-a4');
    /* la barra de la medida, sobre el eje vertical */
    s += rect(P.caja.x + 1, P.sy(E.alto), 9, Math.max(1.5, P.sy(E.bajo) - P.sy(E.alto)), 'fg-barra-a');
    s += seg(P.caja.x, P.sy(E.alto), P.sx(T.punto ? a : b), P.sy(E.alto), 'fg-ga');
    s += seg(P.caja.x, P.sy(E.bajo), P.sx(a), P.sy(E.bajo), 'fg-ga');
    /* F, tramo a tramo entre saltos */
    const cortes = [m.x0].concat(m.saltos.map(j => j.x).filter(x => x > m.x0 && x < m.x1), [m.x1]);
    for (let i = 0; i < cortes.length - 1; i++) {
      const p = cortes[i], q = cortes[i + 1];
      const xs = malla(p, q, Math.max(8, Math.round((q - p) / (m.x1 - m.x0) * 140)));
      s += linea(xs.map((x, k) => [P.sx(x), P.sy(k === xs.length - 1 ? FizqDe(m, x) : Fde(m, x))]), 'fg-c1');
    }
    for (const j of m.saltos) {
      if (j.x <= m.x0 || j.x >= m.x1) continue;
      const enI = dentro(t, a, b, j.x);
      s += seg(P.sx(j.x), P.sy(FizqDe(m, j.x)), P.sx(j.x), P.sy(Fde(m, j.x)), enI ? 'fg-gv' : 'fg-g');
      s += circ(P.sx(j.x), P.sy(FizqDe(m, j.x)), 3.6, 'fg-hueco');
      s += circ(P.sx(j.x), P.sy(Fde(m, j.x)), 3.6, 'fg-lleno');
    }
    /* los extremos: verticales que mueve el lector */
    s += seg(P.sx(a), P.caja.y, P.sx(a), yEje, 'fg-gl');
    if (!T.punto) s += seg(P.sx(b), P.caja.y, P.sx(b), yEje, 'fg-gl');
    s += P.cerrar();
    /* sobre el eje: lleno si el extremo entra, hueco si no */
    s += circ(P.sx(a), yEje, 5, T.conA ? 'fg-pt' : 'fg-hueco');
    if (!T.punto) s += circ(P.sx(b), yEje, 5, T.conB ? 'fg-pt' : 'fg-hueco');
    s += texto(P.caja.x + 14, P.sy(E.alto) - 5, E.etqAlto, 'fg-ta');
    s += texto(P.caja.x + 14, P.sy(E.bajo) + 14, E.etqBajo, 'fg-ta');
    s += texto(P.caja.x + P.caja.w - 6, P.caja.y + 16, 'F = ' + m.nombre, 'fg-ti', 'end');

    /* ---- derecha: la medida partida, densidad continua + átomos */
    s += D.ejes({ xt: 3, yt: 3, fx: v => fmt(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 1), fy: v => fmt(v, 1) });
    s += D.abrir();
    const base = D.sy(0);
    const todo = malla(m.x0, m.x1, 160);
    s += linea(todo.map(x => [D.sx(x), D.sy(m.dens(x))]), 'fg-c4 fg-tenue');
    if (!T.punto && b > a) {
      const xs = malla(a, b, Math.max(10, Math.round((b - a) / (m.x1 - m.x0) * 160)));
      s += bajoCurva(xs.map(x => [D.sx(x), D.sy(m.dens(x))]), base, 'fg-a2');
      s += linea(xs.map(x => [D.sx(x), D.sy(m.dens(x))]), 'fg-c4');
    }
    for (const j of m.saltos) {
      if (j.x <= m.x0 || j.x >= m.x1) continue;
      const enI = dentro(t, a, b, j.x), X = D.sx(j.x), Y = D.sy(j.a);
      /* la delta como flecha: el asta y la punta */
      s += seg(X, base, X, Y + 6, enI ? 'fg-c2' : 'fg-c2 fg-tenue');
      s += poligono([[X - 5, Y + 8], [X + 5, Y + 8], [X, Y]], enI ? 'fg-pv' : 'fg-lleno');
      if (enI) s += texto(X + 7, Y + 9, fmt(j.a, 2), 'fg-tv');
    }
    s += seg(D.sx(a), D.caja.y, D.sx(a), base, 'fg-gl');
    if (!T.punto) s += seg(D.sx(b), D.caja.y, D.sx(b), base, 'fg-gl');
    s += D.cerrar();
    s += texto(D.caja.x + 8, D.caja.y + 14, 'densidad y átomos (flechas)', 'fg-tk');

    return {
      svg: s,
      lecturas: [
        ['intervalo I', fmtI(t, a, b), 'l'],
        ['μ_{F}(I) = ' + E.etqAlto + ' − ' + E.etqBajo, fmt(mu, 3), 'a'],
        ['parte continua', fmt(pz.cont, 3), 'c1'],
        ['átomos en I', fmt(pz.atomos, 3) + (pz.n ? ' (' + pz.n + (pz.n === 1 ? ' salto)' : ' saltos)') : ''), 'v']
      ]
    };
  }
};
