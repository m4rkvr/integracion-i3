/* ============================================================
   views/dibujos.js — los dibujos lineales al estilo del póster

   Uno por sección, en negro sobre el panel violeta: el embudo en rejilla
   del primer póster (§1, las integrales que convergen), una órbita (§2,
   las traslaciones que se acercan), la rejilla producto con un corte
   (§3, Fubini), líneas de flujo en un círculo (§4, Fourier) y una
   escalera de Lebesgue–Stieltjes con sus intervalos (a, b] (§5, Cap. 6).

   Son funciones puras que devuelven una cadena SVG: se pueden probar sin
   DOM, y son decorativas (aria-hidden) — nada del contenido depende de
   ellas. El trazo es `currentColor`, así que el color lo pone el CSS.
   ============================================================ */

const f1 = x => x.toFixed(1);

function svg(cuerpo, vb = '0 0 200 150') {
  return `<svg class="dibujo" viewBox="${vb}" aria-hidden="true" focusable="false"
    fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round">${cuerpo}</svg>`;
}

/* §1 — el pozo: elipses que se estrechan y meridianos que bajan. */
function embudo() {
  const N = 10;
  const niv = t => ({ rx: 92 * Math.pow(1 - t, 1.8) + 5, cy: 18 + 118 * Math.pow(t, .75) });
  let s = '';
  for (let k = 0; k <= N; k++) {
    const { rx, cy } = niv(k / N);
    s += `<ellipse cx="100" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(rx * .17)}"/>`;
  }
  for (let j = 0; j < 16; j++) {
    const th = (j / 16) * 2 * Math.PI;
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const { rx, cy } = niv(k / 24);
      pts.push(`${f1(100 + rx * Math.cos(th))},${f1(cy + rx * .17 * Math.sin(th))}`);
    }
    s += `<polyline points="${pts.join(' ')}"/>`;
  }
  return svg(s);
}

/* §2 — un planeta en rejilla con su órbita, y la cruz de referencia. */
function orbita() {
  let s = '<circle cx="100" cy="75" r="26"/>';
  for (let k = 1; k < 6; k++) {
    const y = 75 - 26 + (52 * k) / 6;
    const w = Math.sqrt(26 * 26 - (y - 75) * (y - 75));
    s += `<ellipse cx="100" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(w * .18)}"/>`;
  }
  for (let k = 1; k < 5; k++) s += `<ellipse cx="100" cy="75" rx="${f1(26 * Math.cos((k * Math.PI) / 10))}" ry="26"/>`;
  s += '<circle cx="100" cy="75" r="36" stroke-dasharray="2 3"/>';
  s += '<ellipse cx="100" cy="75" rx="84" ry="26" transform="rotate(-16 100 75)"/>';
  s += '<path d="M100 8 V142 M22 75 H178"/>';
  s += '<circle cx="24" cy="98" r="5"/><circle cx="170" cy="46" r="3.2" fill="currentColor"/>';
  s += '<circle cx="140" cy="118" r="2.2" fill="currentColor"/><circle cx="58" cy="30" r="2.2" fill="currentColor"/>';
  return svg(s);
}

/* §3 — el producto R^{d1} × R^{d2}, un conjunto E y su corte E^y. */
function rejilla() {
  let s = '';
  for (let x = 20; x <= 180; x += 16) s += `<path d="M${x} 12 V138" opacity=".45"/>`;
  for (let y = 12; y <= 138; y += 14) s += `<path d="M20 ${y} H180" opacity=".45"/>`;
  s += '<path d="M20 138 H188 M20 138 V4" stroke-width="1.6"/>';
  s += '<path d="M56 96 C44 66 70 34 104 38 C140 42 164 58 156 86 C150 110 118 120 96 114 C76 110 64 112 56 96 Z" stroke-width="1.6"/>';
  s += '<path d="M20 70 H188" stroke-dasharray="3 3"/>';
  s += '<path d="M50 70 H160" stroke-width="4.2"/>';
  s += '<circle cx="20" cy="70" r="2.6" fill="currentColor"/>';
  return svg(s);
}

/* §4 — líneas de flujo dentro de un círculo, con un remolino. */
function ondas() {
  let s = '<defs><clipPath id="dib-circ"><circle cx="100" cy="75" r="64"/></clipPath></defs>';
  s += '<g clip-path="url(#dib-circ)">';
  for (let i = 0; i < 22; i++) {
    const y0 = 12 + i * 6;
    const pts = [];
    for (let x = 30; x <= 170; x += 4) {
      const g = Math.exp(-Math.pow((x - 92) / 26, 2) - Math.pow((y0 - 78) / 22, 2));
      pts.push(`${x},${f1(y0 + 14 * g * Math.sin((x - 60) / 9) + 2 * Math.sin(x / 11 + i))}`);
    }
    s += `<polyline points="${pts.join(' ')}"/>`;
  }
  s += '</g><circle cx="100" cy="75" r="64" stroke-width="1.6"/>';
  s += '<circle cx="84" cy="78" r="9" stroke-width="3.2"/>';
  return svg(s);
}

/* §5 — una escalera de Lebesgue–Stieltjes: F creciente, continua por la
   derecha (punto lleno arriba, hueco abajo en cada salto), y bajo el eje
   los intervalos (a, b] que la cubren, con sus extremos. */
function escalera() {
  let s = '<path d="M14 136 H190 M14 136 V6" stroke-width="1.6"/>';
  // Tramos continuos crecientes entre saltos: [x0, x1] de y0 a y1.
  const tramos = [[14, 58, 124, 108], [58, 104, 84, 70], [104, 146, 56, 44], [146, 186, 26, 16]];
  for (const [x0, x1, y0, y1] of tramos) {
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      pts.push(`${f1(x0 + (x1 - x0) * t)},${f1(y0 + (y1 - y0) * (t * t * (3 - 2 * t)))}`);
    }
    s += `<polyline points="${pts.join(' ')}" stroke-width="1.6"/>`;
  }
  // Los saltos: punteado vertical, hueco abajo (el límite por la izquierda) y lleno arriba.
  for (const [x, ya, yb] of [[58, 108, 84], [104, 70, 56], [146, 44, 26]]) {
    s += `<path d="M${x} ${ya} V${yb}" stroke-dasharray="2 3"/>`;
    s += `<circle cx="${x}" cy="${ya}" r="2.6"/><circle cx="${x}" cy="${yb}" r="2.6" fill="currentColor"/>`;
  }
  // Intervalos semiabiertos (a, b] bajo el eje.
  for (const [a, b, y] of [[24, 66, 144], [62, 120, 148], [112, 178, 144]]) {
    s += `<path d="M${a} ${y} H${b}" stroke-width="1.2"/>`;
    s += `<path d="M${a + 3} ${y - 3} Q${a} ${y} ${a + 3} ${y + 3}"/><path d="M${b - 2} ${y - 3} V${y + 3}"/>`;
  }
  return svg(s);
}

export const DIBUJOS = { embudo, orbita, rejilla, ondas, escalera };

export function dibujo(nombre) {
  const fn = DIBUJOS[nombre];
  return fn ? fn() : '';
}
