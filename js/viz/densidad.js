/* ============================================================
   viz/densidad.js — puntos de densidad y familias regulares (§1.3)

   «densidad»  Cor. 1.5: la proporción m(B ∩ E)/m(B) de una bola B(p, r)
               que cae dentro de E, al encoger la bola. En un punto interior
               tiende a 1, en uno exterior a 0, y en la frontera (conjunto de
               medida cero) a 1/2 en un borde liso, 1/4 en una esquina…
   «regular»   Def. de «se contrae regularmente»: un rectángulo U dentro de
               su bola B: c = m(U)/m(B) = 4ρ/(π(1+ρ²)) cae a 0 cuando el
               rectángulo se estira (ρ = largo/ancho), así que la familia de
               TODOS los rectángulos no se contrae regularmente.
   ============================================================ */

import { clamp, fmt, cifras, plano, linea, seg, circ, rect, texto, n } from './util.js';

/* ============================================================ densidad */

export const MUNDO = { w: 1.6, h: 1.0 };

/** Los conjuntos E del plano, con una función de pertenencia y su trazo (en coordenadas del mundo). */
export const FORMAS = {
  disco: {
    etq: 'Disco',
    inE: (x, y) => (x - 0.8) * (x - 0.8) + (y - 0.5) * (y - 0.5) < 0.34 * 0.34,
    trazo: (cl, ex = '') => `<circle class="${cl}" cx="0.8" cy="0.5" r="0.34" ${ex}/>`,
    puntos: { int: [0.8, 0.5], ext: [0.28, 0.5], lis: [1.14, 0.5] }
  },
  cuadrado: {
    etq: 'Cuadrado',
    inE: (x, y) => x > 0.45 && x < 1.15 && y > 0.15 && y < 0.85,
    trazo: (cl, ex = '') => `<rect class="${cl}" x="0.45" y="0.15" width="0.7" height="0.7" ${ex}/>`,
    puntos: { int: [0.8, 0.5], ext: [0.25, 0.5], lis: [1.15, 0.5], esq: [1.15, 0.85] }
  },
  ele: {
    etq: 'Forma de L',
    inE: (x, y) => x > 0.4 && x < 1.2 && y > 0.1 && y < 0.9 && !(x > 0.8 && y > 0.5),
    trazo: (cl, ex = '') => `<path class="${cl}" d="M0.4 0.1H1.2V0.5H0.8V0.9H0.4Z" ${ex}/>`,
    puntos: { int: [0.6, 0.4], ext: [1.4, 0.8], lis: [0.8, 0.1], esq: [0.4, 0.9], ent: [0.8, 0.5] }
  }
};

/** Proporción de la bola B(px,py;r) que cae en E (rejilla girasol: determinista). */
export function razonDensidad(F, px, py, r, N = 1600) {
  let dentro = 0;
  const giro = Math.PI * (3 - Math.sqrt(5));
  for (let k = 0; k < N; k++) {
    const rr = r * Math.sqrt((k + 0.5) / N), a = k * giro;
    if (F.inE(px + rr * Math.cos(a), py + rr * Math.sin(a))) dentro++;
  }
  return dentro / N;
}

const NOMBRE = { int: 'Interior', ext: 'Exterior', lis: 'Borde liso', esq: 'Esquina', ent: 'Esquina entrante' };

function disposicion(ctx) {
  const ancho = ctx.w >= 560;
  const S = ancho ? 150 : Math.min(130, ctx.w * 0.34);
  if (ancho) {
    const ww = ctx.w - S - 38;
    const esc = Math.min(ww / MUNDO.w, (ctx.h - 20) / MUNDO.h);
    return { ancho, S, esc, ox: 10 + (ww - MUNDO.w * esc) / 2, oy: (ctx.h - MUNDO.h * esc) / 2, ix: ctx.w - S - 14, iy: 14 };
  }
  const esc = (ctx.w - 20) / MUNDO.w;
  return { ancho, S, esc, ox: 10, oy: 10, ix: (ctx.w - S) / 2, iy: 10 + MUNDO.h * esc + 12 };
}

export const densidad = {
  alt: 'Un conjunto E del plano, una bola B que se encoge alrededor de un punto y la proporción de B que cae dentro de E, con una ampliación de lo que ve la bola.',
  proporcion: w => w >= 560 ? 0.5 : ((w - 20) / MUNDO.w + 12 + Math.min(130, w * 0.34) + 30) / w, altoMin: 280, altoMax: 480,
  autoplay: true,
  inicial: () => ({ forma: 'ele', px: 0.8, py: 0.5, r: 0.3 }),
  controles: [
    { id: 'forma', tipo: 'opciones', etq: 'Conjunto E', opciones: Object.keys(FORMAS).map(k => [k, FORMAS[k].etq]) },
    { id: 'punto', tipo: 'botones', etq: 'Poner el punto en', opciones: Object.keys(NOMBRE).map(k => [k, NOMBRE[k]]),
      activo: (e, v) => !!FORMAS[e.forma].puntos[v],
      alElegir: (e, v) => { const p = FORMAS[e.forma].puntos[v]; if (p) { e.px = p[0]; e.py = p[1]; } } },
    { id: 'r', tipo: 'rango', etq: 'Radio r', min: 0.004, max: 0.45, curva: 'log', fmt: v => fmt(v, v < 0.02 ? 3 : 2) },
    { id: 'px', tipo: 'rango', etq: 'x del punto', min: 0.02, max: 1.58, fmt: v => fmt(v, 2) },
    { id: 'py', tipo: 'rango', etq: 'y del punto', min: 0.02, max: 0.98, fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 'r', desde: 0.42, hasta: 0.004, seg: 7 },
  alCambiar(e, id) {
    if (id === 'forma') { const p = FORMAS[e.forma].puntos.int; e.px = p[0]; e.py = p[1]; }
  },
  arrastre: {
    inicio: (e, x, y, ctx) => { const d = disposicion(ctx); return Math.hypot(x - (d.ox + e.px * d.esc), y - (d.oy + e.py * d.esc)) < 26; },
    mover(e, x, y, ctx) {
      const d = disposicion(ctx);
      e.px = clamp((x - d.ox) / d.esc, 0.02, 1.58);
      e.py = clamp((y - d.oy) / d.esc, 0.02, 0.98);
    }
  },

  dibujar(e, ctx) {
    const F = FORMAS[e.forma], D = disposicion(ctx);
    const r = e.r;
    const razon = razonDensidad(F, e.px, e.py, r);
    const lim = razonDensidad(F, e.px, e.py, 1e-4);
    const g = (inner) => `<g transform="translate(${n(D.ox)} ${n(D.oy)}) scale(${n(D.esc)})">${inner}</g>`;

    let s = `<defs><clipPath id="${ctx.uid}-b"><circle cx="${n(e.px)}" cy="${n(e.py)}" r="${n(r)}"/></clipPath>` +
      `<clipPath id="${ctx.uid}-i"><rect x="${n(D.ix)}" y="${n(D.iy)}" width="${D.S}" height="${D.S}"/></clipPath></defs>`;
    s += g(`<rect class="fg-marco fg-ns" x="0" y="0" width="${MUNDO.w}" height="${MUNDO.h}"/>` +
      F.trazo('fg-forma fg-ns') +
      `<g clip-path="url(#${ctx.uid}-b)">${F.trazo('fg-forma-dentro fg-ns')}</g>` +
      `<circle class="fg-bola fg-ns" cx="${n(e.px)}" cy="${n(e.py)}" r="${n(r)}"/>`);
    const px = D.ox + e.px * D.esc, py = D.oy + e.py * D.esc;
    s += circ(px, py, 5, 'fg-pt fg-asa');
    if (r * D.esc < 7) s += `<circle class="fg-g" cx="${n(px)}" cy="${n(py)}" r="14" fill="none"/>`;
    s += texto(D.ox + 8, D.oy + 18, 'E', 'fg-ti');

    /* La ampliación: lo que ve la bola, a un tamaño fijo. */
    const k = (D.S / 2.5) / r / 1;                 // píxeles por unidad del mundo en la ampliación
    const cx = D.ix + D.S / 2, cy = D.iy + D.S / 2;
    s += rect(D.ix, D.iy, D.S, D.S, 'fg-marco');
    s += `<g clip-path="url(#${ctx.uid}-i)"><g transform="translate(${n(cx)} ${n(cy)}) scale(${n(k)}) translate(${n(-e.px)} ${n(-e.py)})">` +
      F.trazo('fg-forma fg-ns') + `</g></g>`;
    /* dentro de la ampliación, la parte de E que cubre la bola */
    s += `<clipPath id="${ctx.uid}-j"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(D.S / 2.5)}"/></clipPath>`;
    s += `<g clip-path="url(#${ctx.uid}-j)"><g transform="translate(${n(cx)} ${n(cy)}) scale(${n(k)}) translate(${n(-e.px)} ${n(-e.py)})">${F.trazo('fg-forma-dentro fg-ns')}</g></g>`;
    s += circ(cx, cy, D.S / 2.5, 'fg-bola');
    s += texto(D.ix + D.S / 2, D.iy + D.S + 14, 'ampliación', 'fg-tk', 'middle');

    const clasif = lim > 0.97 ? 'sí (→ 1)' : lim < 0.03 ? 'no (→ 0)' : 'no (frontera)';
    return {
      svg: s,
      lecturas: [
        ['m(B ∩ E) / m(B)', fmt(razon, 2), 'a'],
        ['límite cuando r → 0', cifras(lim, 2), 'v'],
        ['¿punto de densidad?', clasif]
      ]
    };
  }
};

/* ============================================================ familias regulares */

/** c(ρ) = m(U)/m(B) para un rectángulo de lados con razón ρ inscrito en su bola. */
export function cRho(rho) { return 4 * rho / (Math.PI * (1 + rho * rho)); }

export const regular = {
  alt: 'Un rectángulo inscrito en su bola y la gráfica de la razón de áreas c(ρ), que tiende a cero cuando el rectángulo se estira.',
  proporcion: w => w >= 560 ? 0.46 : 0.92, altoMin: 260, altoMax: 420,
  autoplay: true,
  inicial: () => ({ rho: 1, c0: 0.2 }),
  controles: [
    { id: 'rho', tipo: 'rango', etq: 'Estiramiento ρ', min: 1, max: 60, curva: 'log', fmt: v => fmt(v, v < 10 ? 1 : 0) },
    { id: 'c0', tipo: 'rango', etq: 'Constante c', min: 0.02, max: 0.6, curva: 'log', fmt: v => fmt(v, 2) }
  ],
  reproducir: { control: 'rho', desde: 1, hasta: 60, seg: 6 },

  dibujar(e, ctx) {
    const ancho = ctx.w >= 560;
    const izq = ancho ? { x: 10, y: 10, w: ctx.w * 0.42, h: ctx.h - 20 } : { x: 10, y: 10, w: ctx.w - 20, h: ctx.h * 0.5 - 14 };
    const der = ancho ? { x: ctx.w * 0.42 + 56, y: 22, w: ctx.w * 0.58 - 74, h: ctx.h - 62 } : { x: 46, y: ctx.h * 0.5 + 18, w: ctx.w - 46 - 16, h: ctx.h * 0.5 - 56 };
    const rho = e.rho, c = cRho(rho), ok = c >= e.c0;

    /* la bola y el rectángulo inscrito */
    const R = Math.min(izq.w, izq.h) / 2 - 8, cx = izq.x + izq.w / 2, cy = izq.y + izq.h / 2;
    const w = 2 * R * rho / Math.hypot(1, rho), h = 2 * R / Math.hypot(1, rho);
    let s = circ(cx, cy, R, 'fg-bola');
    s += rect(cx - w / 2, cy - h / 2, w, h, ok ? 'fg-rect-u' : 'fg-rect-u fg-rect-mal');
    s += circ(cx, cy, 3.5, 'fg-pt');
    s += texto(cx, cy + R + 14 > izq.y + izq.h ? izq.y + izq.h - 1 : cy + R + 14, 'U ⊂ B', 'fg-t', 'middle');
    s += texto(cx + 8, cy - 8, 'x', 'fg-ti');

    /* c(ρ) */
    const P = plano(ctx, der, [0, Math.log(60)], [0, 0.7], 'c');
    const rhos = [1, 2, 5, 10, 20, 50];
    s += `<defs>${P.defs()}</defs>` + P.ejes({ xt: rhos.map(v => Math.log(v)), fx: v => String(Math.round(Math.exp(v))), yt: [0, 0.2, 0.4, 0.6], fy: v => fmt(v, 1) });
    const pts = [];
    for (let i = 0; i <= 120; i++) { const t = Math.log(60) * i / 120; pts.push([P.sx(t), P.sy(cRho(Math.exp(t)))]); }
    s += P.abrir();
    s += seg(der.x, P.sy(e.c0), der.x + der.w, P.sy(e.c0), 'fg-gl');
    s += linea(pts, 'fg-c2');
    s += P.cerrar();
    s += circ(P.sx(Math.log(rho)), P.sy(c), 5.5, ok ? 'fg-pt' : 'fg-px');
    s += texto(der.x + der.w, P.sy(e.c0) - 6, 'c', 'fg-ti', 'end');
    s += texto(der.x + der.w, der.y + der.h + 30, 'ρ (largo / ancho)', 'fg-tk', 'end');
    s += texto(der.x + 4, der.y - 6, 'm(U) / m(B)', 'fg-tk');
    s += seg(P.sx(0), P.sy(2 / Math.PI), P.sx(Math.log(60)), P.sy(2 / Math.PI), 'fg-ga');
    s += texto(der.x + der.w - 4, P.sy(2 / Math.PI) - 5, 'cubos: 2/π', 'fg-ta', 'end');

    return {
      svg: s,
      lecturas: [
        ['ρ', fmt(rho, 1)],
        ['m(U) / m(B)', fmt(c, 3), ok ? 'v' : 'x'],
        ['¿m(U) ≥ c · m(B)?', ok ? 'sí' : 'no: ' + fmt(c, 3) + ' < ' + fmt(e.c0, 2), ok ? 'v' : 'x']
      ]
    };
  }
};
