/* ============================================================
   viz/promedios.js — el problema de los promedios (§1.1–1.3)

   Figura «promedios»: los promedios de f sobre intervalos I ∋ x que se
   encogen, y qué pasa en un salto y con un valor alterado en un punto
   (el conjunto de Lebesgue depende del representante; el límite no).

   El modelo es una función por trozos suaves: lo que se integra es `g`
   (la función SIN el punto alterado: un punto no cuenta para la integral),
   lo que se dibuja y se evalúa en x es `f`.
   ============================================================ */

import { clamp, fmt, cifras, malla, plano, linea, bajoCurva, seg, circ, rect, texto } from './util.js';
import { porTramos } from './tramos.js';

/* ------------------------------------------------------------ las funciones */

const TRAMOS = {
  continua: { tramos: [[0, 1, x => 0.55 + 0.28 * Math.sin(2 * Math.PI * 1.5 * x + 0.4) + 0.12 * Math.sin(8 * Math.PI * x)]], salto: [], exc: null, delicado: 0.5 },
  saltos: {
    tramos: [
      [0, 0.28, x => 0.30 + 0.25 * x],
      [0.28, 0.62, x => 0.85 - 0.35 * (x - 0.28)],
      [0.62, 1, x => 0.35 + 0.30 * (x - 0.62)]
    ],
    salto: [0.28, 0.62], exc: null, delicado: 0.28
  },
  alterado: {
    tramos: [[0, 1, x => 0.50 + 0.30 * Math.sin(2 * Math.PI * 1.25 * x + 0.9) + 0.10 * Math.cos(6 * Math.PI * x)]],
    salto: [], exc: { x: 0.5, valor: 0.97 }, delicado: 0.5
  }
};

const CACHE = {};

/**
 * El modelo de una función: f (con la excepción), g (sin ella, que es lo que
 * se integra: un punto no cuenta) y los promedios sobre un intervalo, EXACTOS
 * por trozos (ver tramos.js). g se prolonga como constante fuera de [0,1].
 */
export function modelo(nombre) {
  if (CACHE[nombre]) return CACHE[nombre];
  const d = TRAMOS[nombre], P = porTramos(d.tramos, 'cte');
  const f = x => (d.exc && Math.abs(x - d.exc.x) < 1e-12) ? d.exc.valor : P.g(x);
  const m = {
    nombre, f, g: P.g, d,
    integral: x => P.integral(0, x),
    /** Promedio de f (de g, que da lo mismo) sobre [a,b]. */
    promedio: (a, b) => P.integral(a, b) / (b - a),
    /** Promedio de |g − c| sobre [a,b]. */
    promedioAbs: (a, b, c) => P.integralAbs(a, b, c) / (b - a)
  };
  CACHE[nombre] = m;
  return m;
}

/** El intervalo I = [a,b] de longitud L que contiene a x, con descentrado th en (−1,1). */
export function intervalo(x, L, th) {
  return [x - L * (1 + th) / 2, x + L * (1 - th) / 2];
}

/* ------------------------------------------------------------ la figura */

const OPC = [['continua', 'Continua'], ['saltos', 'Con saltos'], ['alterado', 'Un punto alterado']];

function geom(ctx) {
  return { x: 40, y: 14, w: ctx.w - 40 - 14, h: ctx.h - 14 - 32 };
}

export const promedios = {
  alt: 'Gráfica de una función f con un intervalo I alrededor de un punto x, el rectángulo del promedio y el valor f(x).',
  proporcion: 0.56, altoMin: 280, altoMax: 400,
  autoplay: true,
  inicial: () => ({ fun: 'continua', x: 0.47, L: 0.5, th: 0 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'Función', opciones: OPC },
    { id: 'L', tipo: 'rango', etq: 'Tamaño de I', min: 0.003, max: 0.6, curva: 'log', fmt: v => fmt(v, v < 0.02 ? 3 : 2) },
    { id: 'th', tipo: 'rango', etq: 'Descentrado', min: -0.8, max: 0.8, fmt: v => Math.abs(v) < 0.02 ? 'centrado' : fmt(v * 100, 0) + ' %' },
    { id: 'ir', tipo: 'boton', etq: 'x → punto delicado', accion: e => { e.x = TRAMOS[e.fun].delicado; } }
  ],
  reproducir: { control: 'L', desde: 0.6, hasta: 0.003, seg: 7 },
  arrastre: {
    inicio: (e, px, py, ctx) => { const c = geom(ctx); return px >= c.x - 6 && px <= c.x + c.w + 6 && py >= c.y - 6 && py <= c.y + c.h + 6; },
    mover(e, px, py, ctx) {
      const c = geom(ctx);
      let x = clamp((px - c.x) / c.w, 0.01, 0.99);
      const d = TRAMOS[e.fun];
      const imanes = d.salto.concat(d.exc ? [d.exc.x] : []);
      for (const s of imanes) if (Math.abs(x - s) < 9 / c.w) x = s;      // se pega a los puntos delicados
      e.x = x;
    }
  },
  alCambiar(e, id) { if (id === 'fun' && e.fun === 'alterado' && Math.abs(e.x - 0.47) < 1e-9) e.x = 0.5; },

  dibujar(e, ctx) {
    const M = modelo(e.fun);
    const c = geom(ctx);
    const P = plano(ctx, c, [0, 1], [0, 1.05]);
    const [a, b] = intervalo(e.x, e.L, e.th);
    const A = M.promedio(a, b);
    const fx = M.f(e.x);
    const err = Math.abs(A - fx);
    const lebesgue = M.promedioAbs(a, b, fx);

    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [0, 0.25, 0.5, 0.75, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 2) });

    /* La ventana I y el área bajo f en ella. */
    const xa = P.sx(clamp(a, 0, 1)), xb = P.sx(clamp(b, 0, 1));
    s += P.abrir();
    s += rect(xa, c.y, xb - xa, c.h, 'fg-a4');
    const pa = Math.max(a, 0), pb = Math.min(b, 1);
    const K = Math.max(24, Math.round((xb - xa) / 2));
    const xs = malla(pa, pb, K);
    s += bajoCurva(xs.map(v => [P.sx(v), P.sy(M.g(v))]), P.sy(0), 'fg-a2');
    /* El rectángulo del promedio: misma área, altura A. */
    s += rect(xa, P.sy(A), xb - xa, P.sy(0) - P.sy(A), 'fg-rect-prom');
    s += seg(xa, P.sy(A), xb, P.sy(A), 'fg-c2');
    s += P.cerrar();

    /* La gráfica de f, por trozos (sin unir los saltos). */
    const d = M.d;
    for (const [t0, t1, fn] of d.tramos) {
      const k = Math.max(8, Math.round((t1 - t0) * c.w / 2));
      s += linea(malla(t0, t1, k).map(v => [P.sx(v), P.sy(fn(v))]), 'fg-c1');
    }
    for (const j of d.salto) {
      const i = d.tramos.findIndex(t => t[0] === j);
      const izq = d.tramos[i - 1][2](j);
      s += circ(P.sx(j), P.sy(izq), 3.6, 'fg-hueco') + circ(P.sx(j), P.sy(M.g(j)), 3.6, 'fg-lleno');
    }
    if (d.exc) {
      s += circ(P.sx(d.exc.x), P.sy(M.g(d.exc.x)), 3.6, 'fg-hueco') + circ(P.sx(d.exc.x), P.sy(d.exc.valor), 3.8, 'fg-lleno');
    }

    /* El punto x: guía, error y asa. */
    s += seg(P.sx(e.x), P.sy(0), P.sx(e.x), P.sy(Math.max(fx, A)), 'fg-g');
    if (err > 0.006) s += seg(P.sx(e.x), P.sy(A), P.sx(e.x), P.sy(fx), 'fg-err');
    s += circ(P.sx(e.x), P.sy(fx), 6, 'fg-pt fg-asa');
    s += texto(P.sx(e.x), c.y + c.h + 27, 'x', 'fg-ti', 'middle');
    s += texto((xa + xb) / 2, c.y + 12, 'I', 'fg-ti', 'middle');
    s += texto(c.x + c.w - 2, P.sy(d.tramos[d.tramos.length - 1][2](1)) - 8, 'f', 'fg-ti', 'end');

    return {
      svg: s,
      lecturas: [
        ['|I|', cifras(e.L, 3)],
        ['promedio de f en I', fmt(A, 3), 'v'],
        ['f(x)', fmt(fx, 3), 'c1'],
        ['|promedio − f(x)|', fmt(err, 3), 'x'],
        ['promedio de |f − f(x)|', fmt(lebesgue, 3), 'a']
      ]
    };
  }
};
