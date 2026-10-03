/* ============================================================
   viz/derivadas.js — derivar y integrar (§3.2–§3.3)

   «solNaciente»  Lema 3.5 / Cor. 3.6 y el paso (i) de la prueba del Teo. 3.4:
                  los rayos de pendiente γ llegan de la derecha; los puntos
                  que quedan en sombra forman intervalos (aₖ,bₖ) con
                  F(bₖ) − F(aₖ) = γ(bₖ − aₖ), y así m(E_γ) ≤ (F(b) − F(a))/γ.
   «dini»         los números de Dini en un punto donde F no es derivable:
                  F(x) = x(2 + sen ln|x|), creciente, con cociente en 0 que
                  oscila entre 1 y 3.
   «tfc»          Teo. 3.11 y Teo. 1.3: F(x) = ∫₀ˣ f, su derivada es f c.t.p.;
                  el cociente incremental es el promedio de f sobre (x, x+h).
   ============================================================ */

import { clamp, fmt, cifras, malla, acumular, interp, plano, linea, bajoCurva, seg, rect, texto, circ } from './util.js';
import { cantorF } from './cantor.js';

/* ============================================================ el sol naciente */

const NS = 1000;
const XS = malla(0, 1, NS);

export const FUN_S = {
  suave: {
    etq: 'Suave',
    F: (() => {
      const dens = t => 0.25 + 3.2 * Math.exp(-Math.pow((t - 0.22) / 0.06, 2)) + 2.4 * Math.exp(-Math.pow((t - 0.6) / 0.08, 2)) + 1.5 * Math.exp(-Math.pow((t - 0.85) / 0.04, 2));
      const c = acumular(XS.map(dens), 1 / NS);
      return c.map(v => v / c[NS]);
    })()
  },
  cantor: { etq: 'Cantor–Lebesgue', F: XS.map(cantorF) }
};

/**
 * E_γ = {x : existe x′ > x con G(x′) > G(x)}, con G = F − γx, y sus intervalos
 * maximales (aₖ,bₖ): los puntos «en sombra» de los rayos que vienen de la derecha.
 *
 * Se calcula EXACTAMENTE sobre la poligonal F̃ que une los valores de F en la
 * rejilla (que es lo que se dibuja): en cada segmento, E es todo él o la parte
 * donde G̃ queda por debajo del máximo de G a su derecha (un cruce que se halla
 * por interpolación lineal). Así valen sin error de rejilla G̃(aₖ) = G̃(bₖ) (salvo
 * en el primer intervalo si empieza en 0, donde solo G̃(a) ≤ G̃(b)) y
 * m(E_γ) ≤ (F(b) − F(a))/γ: lo que dice el corolario 3.6 y la prueba del Teo. 3.4.
 */
export function conjuntoSol(F, gam) {
  const N = F.length - 1, dx = 1 / N;
  const G = F.map((v, i) => v - gam * i * dx);
  const m = new Array(N + 1);                     // m[i] = máx de G desde el nodo i hasta el final
  m[N] = G[N];
  for (let i = N - 1; i >= 0; i--) m[i] = Math.max(m[i + 1], G[i]);
  const trozos = [];
  for (let i = N - 1; i >= 0; i--) {
    const mm = m[i + 1], x0 = i * dx, x1 = (i + 1) * dx;
    if (G[i] < mm) trozos.push([x0, x1]);          // todo el segmento está en sombra
    else if (G[i + 1] < mm) trozos.push([x0 + (G[i] - mm) / (G[i] - G[i + 1]) * dx, x1]);   // solo la parte tras el cruce
  }
  trozos.reverse();
  const tramos = [];
  for (const [l, r] of trozos) {
    const u = tramos[tramos.length - 1];
    if (u && Math.abs(u.b - l) < 1e-12) u.b = r; else tramos.push({ a: l, b: r });
  }
  const medida = tramos.reduce((s, t) => s + (t.b - t.a), 0);
  return { G, tramos, medida };
}

const Ftil = (F, x) => interp(XS, F, x);           // la poligonal F̃

export const solNaciente = {
  alt: 'Gráfica de una función creciente con los rayos de pendiente γ que llegan de la derecha, los puntos en sombra y las cuerdas de pendiente γ sobre cada intervalo (aₖ, bₖ).',
  proporcion: 0.56, altoMin: 290, altoMax: 410,
  autoplay: true,
  inicial: () => ({ fun: 'suave', gam: 1.2, rayos: true }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'F', opciones: Object.keys(FUN_S).map(k => [k, FUN_S[k].etq]) },
    { id: 'gam', tipo: 'rango', etq: 'Pendiente γ', min: 0.15, max: 8, curva: 'log', fmt: v => fmt(v, 2) },
    { id: 'rayos', tipo: 'interruptor', etq: 'Rayos' }
  ],
  reproducir: { control: 'gam', desde: 8, hasta: 0.2, seg: 8 },

  dibujar(e, ctx) {
    const F = FUN_S[e.fun].F, g = e.gam;
    const c = { x: 40, y: 14, w: ctx.w - 40 - 14, h: ctx.h - 14 - 34 };
    const P = plano(ctx, c, [0, 1], [0, 1.04], 'f');
    const S = conjuntoSol(F, g);

    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [0, 0.5, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += P.abrir();
    for (const t of S.tramos) s += rect(P.sx(t.a), c.y, Math.max(0.8, P.sx(t.b) - P.sx(t.a)), c.h, 'fg-a2');
    if (e.rayos) {
      const Gmax = Math.max(...S.G), G1 = S.G[NS];
      const K = 16;
      for (let j = 1; j < K; j++) {
        const cc = G1 + (Gmax - G1) * j / K;
        let i = NS;
        while (i > 0 && S.G[i] < cc) i--;
        if (i === NS) continue;
        s += seg(P.sx(1), P.sy(cc + g), P.sx(XS[i]), P.sy(cc + g * XS[i]), 'fg-rayo');
      }
    }
    s += linea(XS.map((x, i) => [P.sx(x), P.sy(F[i])]), 'fg-c1');
    for (const t of S.tramos) {
      const xs = [t.a].concat(XS.filter(x => x > t.a && x < t.b), [t.b]);
      s += linea(xs.map(x => [P.sx(x), P.sy(Ftil(F, x))]), 'fg-c2 fg-grueso');
      s += seg(P.sx(t.a), P.sy(Ftil(F, t.a)), P.sx(t.b), P.sy(Ftil(F, t.b)), 'fg-gl');
    }
    s += P.cerrar();
    for (const t of S.tramos) s += rect(P.sx(t.a), c.y + c.h - 5, Math.max(1, P.sx(t.b) - P.sx(t.a)), 5, 'fg-pa');
    s += texto(c.x + 8, c.y + 16, 'F', 'fg-ti');

    const cota = (F[NS] - F[0]) / g;
    return {
      svg: s,
      lecturas: [
        ['pendiente γ', fmt(g, 2)],
        ['intervalos (aₖ, bₖ)', String(S.tramos.length), 'v'],
        ['m(E_{γ}) ≤ Σ(bₖ − aₖ)', fmt(S.medida, 3), 'a'],
        ['cota (F(b) − F(a)) / γ', fmt(cota, 3), 'l']
      ]
    };
  }
};

/* ============================================================ los números de Dini */

export const dini = {
  alt: 'La gráfica de F(x) = x(2 + sen ln|x|) ampliada alrededor del origen, con la secante por el origen cuya pendiente oscila entre 1 y 3.',
  proporcion: w => w >= 560 ? 0.5 : 1.0, altoMin: 280, altoMax: 460,
  autoplay: true,
  inicial: () => ({ s: 1 }),
  controles: [
    { id: 's', tipo: 'rango', etq: 'Ampliación ln(1/h)', min: 0, max: 30, fmt: v => `${fmt(v, 1)}  (×${cifras(Math.exp(v), 2)})` }
  ],
  reproducir: { control: 's', desde: 0, hasta: 30, seg: 11 },

  dibujar(e, ctx) {
    const s_ = e.s, u0 = 0.75;
    const L = ctx.w >= 560 ? { izq: { x: 40, y: 14, w: Math.round((ctx.w - 100) * 0.48), h: ctx.h - 48 }, der: { x: 40 + Math.round((ctx.w - 100) * 0.48) + 60, y: 14, w: ctx.w - 40 - Math.round((ctx.w - 100) * 0.48) - 60 - 14, h: ctx.h - 48 } }
      : { izq: { x: 40, y: 12, w: ctx.w - 52, h: Math.round(ctx.h * 0.56) - 40 }, der: { x: 40, y: Math.round(ctx.h * 0.56) + 14, w: ctx.w - 52, h: ctx.h - Math.round(ctx.h * 0.56) - 14 - 34 } };
    const Fe = u => u === 0 ? 0 : u * (2 + Math.sin(Math.log(Math.abs(u)) - s_));         // F(x)/w con x = w·u, w = e^(−s)
    const P = plano(ctx, L.izq, [-1, 1], [-3.2, 3.2], 'g');
    let s = `<defs>${P.defs()}</defs>` + P.ejes({ xt: [-1, -0.5, 0, 0.5, 1], yt: [-3, 0, 3], fx: v => fmt(v, 1), fy: v => fmt(v, 0), cruzaX: 0 });
    s += P.abrir();
    s += seg(P.sx(-1), P.sy(-1), P.sx(1), P.sy(1), 'fg-ga') + seg(P.sx(-1), P.sy(-3), P.sx(1), P.sy(3), 'fg-ga');
    const ts = malla(-13, 0, 1500);
    s += linea(ts.map(t => [P.sx(Math.exp(t)), P.sy(Fe(Math.exp(t)))]), 'fg-c1');
    s += linea(ts.map(t => [P.sx(-Math.exp(t)), P.sy(Fe(-Math.exp(t)))]), 'fg-c1');
    const pend = 2 + Math.sin(Math.log(u0) - s_);
    s += seg(P.sx(-1), P.sy(-pend), P.sx(1), P.sy(pend), 'fg-gl');
    s += P.cerrar();
    s += circ(P.sx(u0), P.sy(Fe(u0)), 5, 'fg-pt');
    s += circ(P.sx(0), P.sy(0), 3.4, 'fg-lleno');
    s += texto(P.sx(1) - 4, P.sy(3) + 14, 'y = 3x', 'fg-ta', 'end');
    s += texto(P.sx(1) - 4, P.sy(1) + 14, 'y = x', 'fg-ta', 'end');
    s += texto(L.izq.x + 8, L.izq.y + 16, 'F ampliada', 'fg-ti');

    /* el cociente Δ_h(F)(0) = 2 + sen(ln h) frente a ln(1/h) */
    const R = plano(ctx, L.der, [0, 30], [0, 4], 'q');
    s += `<defs>${R.defs()}</defs>` + R.ejes({ xt: [0, 10, 20, 30], fx: v => String(v), yt: [0, 1, 2, 3, 4], fy: v => String(v) });
    s += R.abrir();
    s += seg(L.der.x, R.sy(3), L.der.x + L.der.w, R.sy(3), 'fg-ga') + seg(L.der.x, R.sy(1), L.der.x + L.der.w, R.sy(1), 'fg-ga');
    s += linea(malla(0, 30, 600).map(v => [R.sx(v), R.sy(2 + Math.sin(Math.log(u0) - v))]), 'fg-c2');
    s += R.cerrar();
    s += circ(R.sx(s_), R.sy(pend), 5.5, 'fg-pt');
    s += texto(L.der.x + L.der.w - 2, R.sy(3) - 6, 'D⁺ = 3', 'fg-ta', 'end');
    s += texto(L.der.x + L.der.w - 2, R.sy(1) + 15, 'D₊ = 1', 'fg-ta', 'end');
    s += texto(L.der.x + L.der.w, L.der.y + L.der.h + 28, 'ln(1/h)', 'fg-tk', 'end');
    s += texto(L.der.x + 4, L.der.y - 4, 'cociente (F(h) − F(0)) / h', 'fg-tk');

    return {
      svg: s,
      lecturas: [
        ['h', cifras(u0 * Math.exp(-s_), 2)],
        ['cociente en este h', fmt(pend, 3), 'v'],
        ['lím sup  ·  lím inf', '3  ·  1', 'a'],
        ['¿existe F′(0)?', 'no: oscila', 'x']
      ]
    };
  }
};

/* ============================================================ el teorema fundamental */

const NT = 2000;
const XT = malla(0, 1, NT);
export const FUN_T = {
  cont: { etq: 'Continua', ymax: 1.7, f: t => 0.9 + 0.55 * Math.sin(2 * Math.PI * 1.2 * t + 0.5), salto: [] },
  saltos: { etq: 'Con saltos', ymax: 1.7, f: t => t < 0.3 ? 0.5 : t < 0.6 ? 1.4 : 0.9 - 1.25 * (t - 0.6), salto: [0.3, 0.6] },
  singular: { etq: 'No acotada', ymax: 4, f: t => t <= 0 ? 4 : Math.min(4, 1 / (2 * Math.sqrt(t))), salto: [], exacta: x => Math.sqrt(x) }
};

const CT = {};
export function modeloT(nombre) {
  if (CT[nombre]) return CT[nombre];
  const d = FUN_T[nombre];
  const F = d.exacta ? XT.map(d.exacta) : acumular(XT.map(d.f), 1 / NT);
  return (CT[nombre] = { d, F, Fx: x => d.exacta ? d.exacta(clamp(x, 0, 1)) : interp(XT, F, clamp(x, 0, 1)) });
}

function geomT(ctx) {
  const w = ctx.w - 44 - 14, h1 = Math.round(ctx.h * 0.4), h2 = ctx.h - 12 - h1 - 34 - 28;
  return { f: { x: 44, y: 12, w, h: h1 }, F: { x: 44, y: 12 + h1 + 28, w, h: h2 } };
}

export const tfc = {
  alt: 'Arriba una función f con el área bajo ella hasta x y la franja de ancho h; abajo su integral F con la secante de pendiente igual al promedio de f en esa franja.',
  proporcion: 0.78, altoMin: 340, altoMax: 520,
  autoplay: true,
  inicial: () => ({ fun: 'cont', x: 0.42, h: 0.4 }),
  controles: [
    { id: 'fun', tipo: 'opciones', etq: 'f', opciones: Object.keys(FUN_T).map(k => [k, FUN_T[k].etq]) },
    { id: 'x', tipo: 'rango', etq: 'Punto x', min: 0.01, max: 0.95, fmt: v => fmt(v, 2) },
    { id: 'h', tipo: 'rango', etq: 'Paso h', min: 0.002, max: 0.45, curva: 'log', fmt: v => fmt(v, v < 0.02 ? 3 : 2) }
  ],
  reproducir: { control: 'h', desde: 0.45, hasta: 0.002, seg: 7 },
  arrastre: {
    inicio: (e, px, py, ctx) => { const G = geomT(ctx); return px >= G.f.x - 6 && px <= G.f.x + G.f.w + 6 && py >= G.f.y && py <= G.F.y + G.F.h; },
    mover(e, px, py, ctx) {
      const G = geomT(ctx);
      let x = clamp((px - G.f.x) / G.f.w, 0.01, 0.95);
      for (const j of FUN_T[e.fun].salto) if (Math.abs(x - j) < 8 / G.f.w) x = j;
      e.x = x;
    }
  },

  dibujar(e, ctx) {
    const M = modeloT(e.fun), d = M.d, G = geomT(ctx);
    const h = Math.min(e.h, 1 - e.x);
    const Pf = plano(ctx, G.f, [0, 1], [0, d.ymax], 'f'), PF = plano(ctx, G.F, [0, 1], [0, 1.1], 'F');
    const fx = d.f(e.x), Fx = M.Fx(e.x), Fh = M.Fx(e.x + h);
    const cociente = (Fh - Fx) / h;

    let s = `<defs>${Pf.defs()}${PF.defs()}</defs>` + Pf.ejes({ xt: [0, 0.5, 1], yt: d.ymax > 2 ? [0, 2, 4] : [0, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 0) });
    s += Pf.abrir();
    const k = 240, xa = malla(0, e.x, Math.max(2, Math.round(k * e.x)));
    s += bajoCurva(xa.map(t => [Pf.sx(t), Pf.sy(d.f(t))]), Pf.sy(0), 'fg-a2');
    const xb = malla(e.x, e.x + h, 30);
    s += bajoCurva(xb.map(t => [Pf.sx(t), Pf.sy(d.f(t))]), Pf.sy(0), 'fg-a1');
    s += seg(Pf.sx(e.x), Pf.sy(cociente), Pf.sx(e.x + h), Pf.sy(cociente), 'fg-c3 fg-grueso');
    const cortes = [0].concat(d.salto, [1]);
    for (let i = 0; i < cortes.length - 1; i++) s += linea(malla(cortes[i], cortes[i + 1] - 1e-9, 200).map(t => [Pf.sx(t), Pf.sy(d.f(t))]), 'fg-c1');
    s += Pf.cerrar();
    s += seg(Pf.sx(e.x), Pf.sy(0), Pf.sx(e.x), Pf.sy(Math.min(fx, d.ymax)), 'fg-g');
    s += circ(Pf.sx(e.x), Pf.sy(Math.min(fx, d.ymax)), 4.5, 'fg-lleno');
    s += texto(G.f.x + 8, G.f.y + 15, 'f', 'fg-ti');

    s += PF.ejes({ xt: [0, 0.5, 1], yt: [0, 0.5, 1], fx: v => fmt(v, 1), fy: v => fmt(v, 1) });
    s += PF.abrir();
    s += linea(XT.map((t, i) => [PF.sx(t), PF.sy(M.F[i])]), 'fg-c1');
    const pend = Math.min(fx, 40), l = 0.12;
    s += seg(PF.sx(e.x - l), PF.sy(Fx - pend * l), PF.sx(e.x + l), PF.sy(Fx + pend * l), 'fg-c2');
    s += seg(PF.sx(e.x - 0.05), PF.sy(Fx - cociente * 0.05), PF.sx(e.x + h + 0.05), PF.sy(Fh + cociente * 0.05), 'fg-c3 fg-punteado');
    s += PF.cerrar();
    s += circ(PF.sx(e.x), PF.sy(Fx), 5.5, 'fg-pt fg-asa') + circ(PF.sx(e.x + h), PF.sy(Fh), 4, 'fg-lleno');
    s += texto(G.F.x + 8, G.F.y + 15, 'F(x) = ∫₀ˣ f', 'fg-ti');
    s += texto(PF.sx(e.x), G.F.y + G.F.h + 27, 'x', 'fg-ti', 'middle');

    return {
      svg: s,
      lecturas: [
        ['f(x)', fmt(fx, 3), 'c1'],
        ['pendiente de la secante (F(x+h) − F(x))/h', fmt(cociente, 3), 'l'],
        ['|secante − f(x)|', fmt(Math.abs(cociente - fx), 3), 'x'],
        ['F(x) = ∫₀ˣ f', fmt(Fx, 3), 'v']
      ]
    };
  }
};
