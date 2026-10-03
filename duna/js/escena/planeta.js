/* ============================================================
   escena/planeta.js — el planeta de arena

   Dos trabajos caros que se hacen UNA vez, y uno barato por fotograma:
     1. `texturaPlaneta`: un mapa equirectangular (longitud × latitud) de
        bandas de arena torcidas por ruido. Es continuo en la costura de
        longitud 0 = 2π porque el ruido se muestrea sobre un círculo.
     2. `proyeccion`: para cada píxel del disco, su latitud, su longitud y
        cuánta luz recibe (terminador suave + oscurecimiento del limbo),
        con el eje inclinado.
     3. `pintarPlaneta`: por fotograma, solo se busca el color con la
        longitud desplazada (el planeta gira) y se multiplica por la luz.

   Funciones puras sobre arrays; el lienzo lo pone quien llama.
   ============================================================ */

import { fbm2 } from '../azar.js';

/* De arena oscura a arena pálida, pasando por la especia violeta. */
const RAMPA = [
  [26, 14, 42], [49, 25, 81], [78, 38, 130], [107, 53, 175],
  [138, 78, 208], [167, 114, 224], [197, 157, 237], [219, 191, 245]
];

function color(v) {
  const x = Math.max(0, Math.min(0.9999, v)) * (RAMPA.length - 1);
  const i = Math.floor(x), u = x - i;
  const a = RAMPA[i], b = RAMPA[i + 1];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
}

/** Mapa de color w×h (RGB, 3 bytes por píxel). */
export function texturaPlaneta(w, h, s = 5) {
  const datos = new Uint8ClampedArray(w * h * 3);
  for (let y = 0; y < h; y++) {
    const lat = (y / (h - 1) - 0.5) * Math.PI;
    for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2;
      const cx = Math.cos(lon), sx = Math.sin(lon);
      // El ruido se lee sobre un círculo: la costura no se nota.
      const torsion = fbm2(1.3 * cx + 2.2 * lat, 1.3 * sx - 1.1 * lat, 3, s);
      const bandas = Math.sin(lat * 7.5 + 1.6 * torsion);
      const remolino = fbm2(2.4 * cx + 0.9 * torsion + 3.1 * lat, 2.4 * sx + 1.7 * lat, 5, s + 9);
      const polos = Math.pow(Math.abs(lat) / (Math.PI / 2), 3);
      const v = 0.52 + 0.20 * bandas + 0.30 * remolino - 0.18 * polos;
      const c = color(v);
      const k = (y * w + x) * 3;
      datos[k] = c[0]; datos[k + 1] = c[1]; datos[k + 2] = c[2];
    }
  }
  return { w, h, datos };
}

/**
 * Proyección ortográfica de una esfera de radio r px con el eje inclinado
 * `inclinacion` rad y la luz en la dirección `luz` (vector unitario aprox.),
 * para muestrear la textura `tex`. Por píxel del disco guarda ya la FILA de
 * la textura (desplazamiento en bytes) y la COLUMNA base en texeles: girar
 * el planeta es entonces una suma y un módulo enteros, no trigonometría.
 */
export function proyeccion(r, tex, inclinacion = 0.38, luz = [-0.62, -0.42, 0.66]) {
  const tam = 2 * r;
  const idx = [], lat = [], lon = [], brillo = [], borde = [], fila = [], col = [];
  const ci = Math.cos(inclinacion), si = Math.sin(inclinacion);
  const ln = Math.hypot(luz[0], luz[1], luz[2]);
  const L = luz.map(v => v / ln);
  for (let py = 0; py < tam; py++) {
    for (let px = 0; px < tam; px++) {
      const nx = (px + 0.5 - r) / r, ny = (py + 0.5 - r) / r;
      const d = Math.hypot(nx, ny);
      if (d > 1) continue;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const ex = nx * ci - ny * si, ey = nx * si + ny * ci;       // girar el eje
      const lambert = nx * L[0] + ny * L[1] + nz * L[2];
      const terminador = Math.max(0, Math.min(1, (lambert + 0.18) / 0.55));
      const la = Math.asin(Math.max(-1, Math.min(1, -ey)));
      const lo = Math.atan2(ex, nz);
      idx.push(py * tam + px);
      lat.push(la);
      lon.push(lo);
      const ty = Math.min(tex.h - 1, Math.max(0, ((la / Math.PI + 0.5) * (tex.h - 1)) | 0));
      fila.push(ty * tex.w * 3);
      col.push((((lo / (Math.PI * 2)) % 1) + 1) % 1 * tex.w);
      brillo.push((0.06 + 0.94 * terminador * terminador) * (0.62 + 0.38 * Math.sqrt(nz)));
      borde.push(Math.max(0, Math.min(1, (1 - d) * r / 1.5)));
    }
  }
  return {
    r, tam,
    idx: Int32Array.from(idx), lat: Float32Array.from(lat), lon: Float32Array.from(lon),
    brillo: Float32Array.from(brillo), borde: Float32Array.from(borde),
    fila: Int32Array.from(fila), col: Float32Array.from(col)
  };
}

/** Escribe el planeta girado `rot` rad en `img` (un ImageData de proy.tam²). */
export function pintarPlaneta(img, proy, tex, rot) {
  const d = img.data, t = tex.datos, w = tex.w;
  const { idx, fila, col, brillo, borde } = proy;
  let giro = (rot / (Math.PI * 2)) % 1;
  if (giro < 0) giro += 1;
  const desp = giro * w;
  for (let k = 0; k < idx.length; k++) {
    let tx = (col[k] + desp) | 0;
    if (tx >= w) tx -= w;
    const s = fila[k] + tx * 3;
    const b = brillo[k];
    const p = idx[k] << 2;
    d[p] = t[s] * b;
    d[p + 1] = t[s + 1] * b;
    d[p + 2] = t[s + 2] * b;
    d[p + 3] = 255 * borde[k];
  }
}

/** Desviación típica del brillo de la textura: las pruebas exigen que haya bandas. */
export function contraste(tex) {
  let suma = 0, suma2 = 0;
  const n = tex.w * tex.h;
  for (let i = 0; i < n; i++) {
    const l = (tex.datos[i * 3] + tex.datos[i * 3 + 1] + tex.datos[i * 3 + 2]) / 3;
    suma += l; suma2 += l * l;
  }
  const m = suma / n;
  return Math.sqrt(Math.max(0, suma2 / n - m * m));
}
