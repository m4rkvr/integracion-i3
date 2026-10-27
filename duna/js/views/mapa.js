/* ============================================================
   views/mapa.js — la travesía: la materia como una ruta de caravana

   16 hitos (las partes) sobre una ruta que cruza cinco regiones (§1–§5),
   y 4 campamentos (los temas de la I3) cerca de las etapas que piden sus
   ejercicios. Pasar por un campamento traza caminos a esas etapas; pasar
   por un hito cuenta qué hay en él y qué ejercicios lo necesitan, y toca
   una nota del modo: recorrer el mapa con el ratón es tocar una melodía.

   `trazado(ancho)` es PURO: decide dónde va cada cosa para un ancho de
   pantalla (ruta horizontal serpenteante en ancho, vertical en móvil).
   Las pruebas lo corren a 390, 768, 1280 y 1920 px y comprueban que nada
   se pisa y todo cae dentro. El fallo típico de un mapa no revienta:
   pone dos etiquetas una encima de otra.
   ============================================================ */

import { mdInline, tipografiar } from '../../../js/math.js';
import { SECCIONES, PARTES, KINDS } from '../../../content/index.js';
import { TEMAS } from '../../../content/temario.js';
import { EJERCICIOS } from '../../../content/ejercicios.js';
import { VISITADAS } from '../estado.js';
import * as ui from '../sonido/interfaz.js';

const n1 = v => Math.round(v * 10) / 10;

/* ------------------------------------------------------------ trazado (puro) */

/** Los tramos Bézier cúbicos (Catmull-Rom) de una curva suave por los puntos. */
function tramos(pts) {
  const t = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    t.push([p1, [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
                [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6], p2]);
  }
  return t;
}

/** Curva suave (Catmull-Rom → Bézier cúbica) por los puntos dados, como `d` de un <path>. */
export function rutaSuave(pts) {
  if (pts.length < 2) return '';
  let d = `M${n1(pts[0][0])},${n1(pts[0][1])}`;
  for (const [, c1, c2, p2] of tramos(pts)) {
    d += ` C${n1(c1[0])},${n1(c1[1])} ${n1(c2[0])},${n1(c2[1])} ${n1(p2[0])},${n1(p2[1])}`;
  }
  return d;
}

/** Puntos sobre esa misma curva, para saber por dónde pasa (colocar etiquetas). */
export function muestrearRuta(pts, porTramo = 24) {
  const sal = [];
  for (const [p0, c1, c2, p3] of tramos(pts)) {
    for (let k = 0; k <= porTramo; k++) {
      const s = k / porTramo, u = 1 - s;
      sal.push([u * u * u * p0[0] + 3 * u * u * s * c1[0] + 3 * u * s * s * c2[0] + s * s * s * p3[0],
                u * u * u * p0[1] + 3 * u * u * s * c1[1] + 3 * u * s * s * c2[1] + s * s * s * p3[1]]);
    }
  }
  return sal;
}

/** Ancho aproximado de una etiqueta en unidades del mapa (para comprobar solapes). */
export function anchoEtiqueta(txt, tam) { return txt.length * tam * 0.58; }

/**
 * Dónde va la etiqueta de cada hito: sobre la NORMAL de la ruta en ese punto,
 * del lado CONVEXO de la curva (el que se aleja del centro de curvatura, que
 * es donde hay sitio). Si el tramo es casi recto, alterna. Y se aleja por esa
 * normal hasta que ningún punto de la ruta caiga dentro de su caja; si ni
 * así, prueba el otro lado. La primera versión alternaba arriba/abajo sin
 * mirar la curva y media docena de etiquetas acababan encima de la ruta; la
 * segunda aún dejaba «No negativas» rozándola (lo cazó la prueba de escena).
 */
export function colocarEtiquetas(hitos, extremos, tam, ruta = []) {
  const choca = (h) => {
    const c = cajaEtiqueta(h, tam);
    return ruta.some(q => q[0] > c[0] - 3 && q[0] < c[2] + 3 && q[1] > c[1] - 3 && q[1] < c[3] + 3);
  };
  const situar = (h, nx, ny, d) => {
    const px = h.x + nx * d, py = h.y + ny * d;
    let ancla = 'middle', y = py;
    if (ny < -0.55) y = py - 2;                              // encima
    else if (ny > 0.55) y = py + tam * 0.8;                  // debajo
    else { ancla = nx > 0 ? 'start' : 'end'; y = py + tam * 0.35; }
    h.etq = { x: px, y, ancla };
  };
  hitos.forEach((h, i) => {
    const a = i > 0 ? hitos[i - 1] : { x: extremos[0][0], y: extremos[0][1] };
    const b = i < hitos.length - 1 ? hitos[i + 1] : { x: extremos[1][0], y: extremos[1][1] };
    let tx = b.x - a.x, ty = b.y - a.y;
    const lt = Math.hypot(tx, ty) || 1;
    tx /= lt; ty /= lt;
    let nx = -ty, ny = tx;                                   // una de las dos normales
    const mx = (a.x + b.x) / 2 - h.x, my = (a.y + b.y) / 2 - h.y;
    const curva = mx * nx + my * ny;                        // > 0: la normal apunta hacia el centro
    if (Math.abs(curva) > 6 ? curva > 0 : i % 2 === 1) { nx = -nx; ny = -ny; }
    for (const lado of [1, -1]) {
      for (let d = 30; d <= 66; d += 6) {
        situar(h, nx * lado, ny * lado, d);
        if (!choca(h)) return;
      }
    }
    situar(h, nx, ny, 30);                                  // sin salida limpia: la primera opción
  });
}

/** Caja aproximada de una etiqueta: [x0, y0, x1, y1]. La usan las pruebas. */
export function cajaEtiqueta(h, tam) {
  const w = anchoEtiqueta(h.corto, tam);
  const x0 = h.etq.ancla === 'start' ? h.etq.x : h.etq.ancla === 'end' ? h.etq.x - w : h.etq.x - w / 2;
  return [x0, h.etq.y - tam * 0.8, x0 + w, h.etq.y + tam * 0.2];
}

export function trazado(anchoPx) {
  const vertical = anchoPx < 760;
  const hitos = [], regiones = [], campamentos = [];
  const secDe = {};
  SECCIONES.forEach(s => s.partes.forEach(p => { secDe[p.id] = s; }));

  if (!vertical) {
    const W = 1600, H = 640, margen = 110, hueco = 0.9;
    const pasos = PARTES.length - 1 + hueco * (SECCIONES.length - 1);
    const paso = (W - 2 * margen) / pasos;
    let u = 0;
    SECCIONES.forEach((sec, si) => {
      const x0 = margen + u * paso;
      sec.partes.forEach(p => {
        const i = hitos.length;
        hitos.push({
          id: p.id, num: p.num, corto: p.corto || p.titulo, sec: sec.num, i,
          x: margen + u * paso, y: H * 0.5 + 118 * Math.sin(i * 0.95 + 0.4)
        });
        u += 1;
      });
      const x1 = margen + (u - 1) * paso;
      regiones.push({ sec: sec.num, titulo: sec.corto || sec.titulo, x: (x0 + x1) / 2, y: 30, x0: x0 - paso * 0.45, x1: x1 + paso * 0.45 });
      u += hueco - (si === SECCIONES.length - 1 ? hueco : 0);
    });
    // Campamentos: en la media de sus etapas; filas alternas abajo/arriba; sin pisarse.
    const filas = { abajo: [], arriba: [] };
    TEMAS.forEach((t, k) => {
      const hs = t.partes.map(id => hitos.find(h => h.id === id)).filter(Boolean);
      const fila = k % 2 === 0 ? 'abajo' : 'arriba';
      const x = hs.reduce((s, h) => s + h.x, 0) / hs.length;
      campamentos.push({ tema: t.id, corto: t.corto, x, y: fila === 'abajo' ? H - 62 : 104, fila, partes: t.partes });
      filas[fila].push(campamentos[campamentos.length - 1]);
    });
    for (const f of Object.values(filas)) {
      f.sort((a, b) => a.x - b.x);
      for (let i = 1; i < f.length; i++) if (f[i].x - f[i - 1].x < 190) f[i].x = f[i - 1].x + 190;
      for (const c of f) c.x = Math.max(80, Math.min(W - 80, c.x));
    }
    const extremos = [[20, hitos[0].y + 40], [W - 20, hitos[hitos.length - 1].y - 30]];
    const pts = [extremos[0], ...hitos.map(h => [h.x, h.y]), extremos[1]];
    colocarEtiquetas(hitos, extremos, 17, muestrearRuta(pts));
    const ruta = rutaSuave(pts);
    return { vertical, W, H, hitos, regiones, campamentos, ruta, tamEtiqueta: 17, tamCamp: 13 };
  }

  // Vertical: la ruta baja por la izquierda; etiquetas a su derecha; campamentos en la columna derecha.
  const W = 420, arriba = 70, paso = 92, hueco = 0.75;
  let v = 0;
  SECCIONES.forEach((sec, si) => {
    const y0 = arriba + v * paso;
    // A la derecha de la ruta (que serpentea entre x≈58 y x≈126): a la izquierda la pisaba.
    regiones.push({ sec: sec.num, titulo: sec.corto || sec.titulo, x: 150, y: y0 - 30, y0: y0 - 50 });
    sec.partes.forEach(p => {
      const i = hitos.length;
      const x = 92 + 34 * Math.sin(i * 0.95 + 0.4), y = arriba + v * paso + 18;
      hitos.push({ id: p.id, num: p.num, corto: p.corto || p.titulo, sec: sec.num, i, x, y,
        etq: { x: x + 30, y: y + 6, ancla: 'start' } });
      v += 1;
    });
    v += hueco;
  });
  const H = arriba + v * paso;
  TEMAS.forEach(t => {
    const hs = t.partes.map(id => hitos.find(h => h.id === id)).filter(Boolean);
    const y = hs.reduce((s, h) => s + h.y, 0) / hs.length;
    campamentos.push({ tema: t.id, corto: t.corto, x: 344, y, fila: 'derecha', partes: t.partes });
  });
  campamentos.sort((a, b) => a.y - b.y);
  for (let i = 1; i < campamentos.length; i++) {
    if (campamentos[i].y - campamentos[i - 1].y < 110) campamentos[i].y = campamentos[i - 1].y + 110;
  }
  const ruta = rutaSuave([[hitos[0].x - 20, 20], ...hitos.map(h => [h.x, h.y]), [hitos[hitos.length - 1].x, H - 10]]);
  return { vertical, W, H: Math.max(H, campamentos[campamentos.length - 1].y + 70), hitos, regiones, campamentos, ruta, tamEtiqueta: 14, tamCamp: 11 };
}

/* ------------------------------------------------------------ dibujo */

function svgMapa(T) {
  const tam = T.tamEtiqueta;
  const regiones = T.regiones.map(r => T.vertical
    ? `<text class="mp-region" x="${n1(r.x)}" y="${n1(r.y)}">§${r.sec} · ${r.titulo}</text>`
    : `<g>
        <line class="mp-region-borde" x1="${n1(r.x0)}" y1="52" x2="${n1(r.x1)}" y2="52"/>
        <text class="mp-region" x="${n1(r.x)}" y="${n1(r.y)}" text-anchor="middle">§${r.sec} · ${r.titulo}</text>
      </g>`).join('');

  const caminos = T.campamentos.map(c => c.partes.map(id => {
    const h = T.hitos.find(x => x.id === id);
    return h ? `<line class="mp-camino" data-tema="${c.tema}" x1="${n1(c.x)}" y1="${n1(c.y)}" x2="${n1(h.x)}" y2="${n1(h.y)}"/>` : '';
  }).join('')).join('');

  const campamentos = T.campamentos.map(c => {
    const n = EJERCICIOS.filter(e => e.tema === c.tema).length;
    return `<a class="mp-camp" href="#/ejercicios/${c.tema}" data-tema="${c.tema}" aria-label="Tema ${c.tema}: ${c.corto}, ${n} ejercicios">
      <circle class="mp-camp-aura" cx="${n1(c.x)}" cy="${n1(c.y)}" r="34"/>
      <path class="mp-camp-tienda" d="M${n1(c.x - 20)},${n1(c.y + 12)} L${n1(c.x)},${n1(c.y - 16)} L${n1(c.x + 20)},${n1(c.y + 12)} Z"/>
      <path class="mp-camp-puerta" d="M${n1(c.x - 5)},${n1(c.y + 12)} L${n1(c.x)},${n1(c.y + 1)} L${n1(c.x + 5)},${n1(c.y + 12)}"/>
      <text class="mp-camp-id" x="${n1(c.x)}" y="${n1(c.y + 32)}" text-anchor="middle" style="font-size:${T.tamCamp}px">${c.tema} · ${c.corto}</text>
      <text class="mp-camp-n" x="${n1(c.x)}" y="${n1(c.y + 50)}" text-anchor="middle">${n} ${n === 1 ? 'ejercicio' : 'ejercicios'}</text>
    </a>`;
  }).join('');

  const hitos = T.hitos.map(h => {
    const { x: tx, y: ty, ancla } = h.etq;
    return `<a class="mp-hito${VISITADAS.has(h.id) ? ' visitada' : ''}" href="#/materia/${h.id}" data-parte="${h.id}" data-i="${h.i}" style="--i:${h.i}">
      <circle class="mp-hito-halo" cx="${n1(h.x)}" cy="${n1(h.y)}" r="26"/>
      <circle class="mp-hito-aro" cx="${n1(h.x)}" cy="${n1(h.y)}" r="17"/>
      <circle class="mp-hito-nucleo" cx="${n1(h.x)}" cy="${n1(h.y)}" r="12"/>
      <text class="mp-hito-num" x="${n1(h.x)}" y="${n1(h.y + 4)}" text-anchor="middle">${h.num}</text>
      <text class="mp-hito-txt" x="${n1(tx)}" y="${n1(ty)}" text-anchor="${ancla}" style="font-size:${tam}px">${h.corto}</text>
    </a>`;
  }).join('');

  return `<svg class="mp-svg${T.vertical ? ' vertical' : ''}" viewBox="0 0 ${T.W} ${n1(T.H)}" role="group" aria-label="Mapa de la travesía">
    <g class="mp-regiones">${regiones}</g>
    <path class="mp-ruta-cauce" d="${T.ruta}"/>
    <path class="mp-ruta" d="${T.ruta}" pathLength="1"/>
    <path class="mp-ruta-huellas" d="${T.ruta}"/>
    <g class="mp-caminos">${caminos}</g>
    <g>${campamentos}</g>
    <g>${hitos}</g>
  </svg>`;
}

/** La ficha que flota junto a un hito o un campamento. */
function fichaHito(id) {
  const p = PARTES.find(x => x.id === id);
  if (!p) return '';
  const res = p.bloques.filter(b => b.t === 'thm' && b.num);
  const ids = new Set([p.id, ...p.bloques.filter(b => b.id).map(b => b.id)]);
  const ejs = EJERCICIOS.filter(e => (e.usa || []).some(u => ids.has(u)));
  return `<div class="etq mp-ficha-tag">Etapa ${p.num} · §${p.seccion.num}</div>
    <div class="mp-ficha-tit">${mdInline(p.titulo)}</div>
    <p class="mp-ficha-txt">${mdInline(p.resumen)}</p>
    ${res.length ? `<div class="mp-ficha-fila"><span class="etq">Resultados</span>${res.map(b => `<span class="chip chip-mini">${KINDS[b.kind].abrev} ${b.num}</span>`).join('')}</div>` : ''}
    ${ejs.length ? `<div class="mp-ficha-fila"><span class="etq">La piden</span>${ejs.map(e => `<span class="chip chip-mini">Ej. ${e.n}</span>`).join('')}</div>` : ''}`;
}

function fichaCampamento(tid) {
  const t = TEMAS.find(x => x.id === tid);
  if (!t) return '';
  const ejs = EJERCICIOS.filter(e => e.tema === tid);
  return `<div class="etq mp-ficha-tag">Campamento · tema ${t.id}</div>
    <div class="mp-ficha-tit">${mdInline(t.titulo)}</div>
    <ul class="mp-ficha-lista">${ejs.map(e => `<li><b>${e.n}.</b> ${mdInline(e.titulo)}</li>`).join('')}</ul>`;
}

/* ------------------------------------------------------------ vista */

export function vistaMapa(host) {
  const ancho = (host.getBoundingClientRect && host.getBoundingClientRect().width) || window.innerWidth || 1280;
  const T = trazado(ancho);
  host.innerHTML = `
  <section class="mp">
    <header class="mp-cab">
      <div class="etq">Stein–Shakarchi · Capítulos 3 y 6</div>
      <h1 class="mp-titulo">La travesía</h1>
      <p class="mp-bajada">${PARTES.length} etapas, de la derivación de la integral a la medida de Lebesgue–Stieltjes (la §4, curvas, no entra en la I3). Los campamentos son los temas de la I3.</p>
    </header>
    <div class="mp-lienzo">
      ${svgMapa(T)}
      <div class="mp-ficha" hidden></div>
    </div>
    <nav class="mp-indice" aria-label="Índice de etapas">
      ${SECCIONES.map(s => `<div class="mp-indice-sec">
        <div class="etq">§${s.num} · ${mdInline(s.titulo)}</div>
        ${s.partes.map(p => `<a class="mp-indice-a${VISITADAS.has(p.id) ? ' visitada' : ''}" href="#/materia/${p.id}"><span>${p.num}</span>${mdInline(p.titulo)}</a>`).join('')}
      </div>`).join('')}
    </nav>
  </section>`;

  const lienzo = host.querySelector('.mp-lienzo');
  const ficha = host.querySelector('.mp-ficha');
  const svg = host.querySelector('.mp-svg');

  const colocar = (el) => {
    if (!el.getBoundingClientRect || !lienzo.getBoundingClientRect) return;
    const r = el.getBoundingClientRect(), base = lienzo.getBoundingClientRect();
    const x = r.left - base.left + r.width / 2, y = r.top - base.top;
    const derecha = x > base.width * 0.62;
    ficha.style.left = Math.max(8, Math.min(base.width - 330, derecha ? x - 330 : x + 30)) + 'px';
    ficha.style.top = Math.max(8, y - 20) + 'px';
  };
  const mostrar = (html, el) => {
    ficha.innerHTML = html;
    ficha.hidden = false;
    colocar(el);
    ficha.classList.add('visible');
    tipografiar([ficha]);
  };
  const ocultar = () => { ficha.classList.remove('visible'); ficha.hidden = true; };

  host.querySelectorAll('.mp-hito').forEach(a => {
    const entrar = () => { mostrar(fichaHito(a.dataset.parte), a); ui.hito(+a.dataset.i); };
    a.addEventListener('pointerenter', entrar);
    a.addEventListener('focus', entrar);
    a.addEventListener('pointerleave', ocultar);
    a.addEventListener('blur', ocultar);
    // La metamorfosis: este hito se convierte en la cabecera de la lectura.
    // Los elementos DENTRO de un <svg> no se pueden capturar sueltos en una
    // View Transition, así que se pone encima un gemelo HTML con el nombre
    // 'etapa' — el mismo que lleva el número grande de la lectura.
    a.addEventListener('click', () => {
      if (!a.getBoundingClientRect || typeof document.startViewTransition !== 'function') return;
      const r = a.querySelector('.mp-hito-aro').getBoundingClientRect();
      const gemelo = document.createElement('div');
      gemelo.className = 'mp-vuelo';
      gemelo.textContent = a.dataset.parte.replace('-', '.');
      Object.assign(gemelo.style, {
        left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px',
        viewTransitionName: 'etapa'
      });
      document.body.appendChild(gemelo);
    });
  });
  host.querySelectorAll('.mp-camp').forEach(a => {
    const tema = a.dataset.tema;
    const entrar = () => {
      svg.classList.add('mirando');
      host.querySelectorAll(`.mp-camino[data-tema="${tema}"]`).forEach(l => l.classList.add('ver'));
      mostrar(fichaCampamento(tema), a);
      ui.nota(TEMAS.findIndex(t => t.id === tema) + 2, { gain: 0.03 });
    };
    const salir = () => {
      svg.classList.remove('mirando');
      host.querySelectorAll('.mp-camino.ver').forEach(l => l.classList.remove('ver'));
      ocultar();
    };
    a.addEventListener('pointerenter', entrar);
    a.addEventListener('focus', entrar);
    a.addEventListener('pointerleave', salir);
    a.addEventListener('blur', salir);
  });

  return { listo: tipografiar([host]) };
}
