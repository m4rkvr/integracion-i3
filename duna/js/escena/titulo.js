/* ============================================================
   escena/titulo.js — un título que se forma con arena

   Se escribe el texto en un lienzo oculto, se toman los píxeles tintados
   en una rejilla (`puntosDeTexto`, pura) y cada grano vuela a uno de esos
   puntos. Llegan de izquierda a derecha, con el viento: cada grano tiene un
   retardo proporcional a su x. Una vez formado, cada pocos segundos pasa
   una ráfaga que arranca algunos granos de la parte por donde cruza y el
   muelle los devuelve a su sitio: el título respira.

   La física es un muelle amortiguado hacia el objetivo más el empuje del
   viento mientras el grano aún no «ha llegado».
   ============================================================ */

import { ruido1 } from '../azar.js';

/**
 * Puntos (x, y) de los píxeles con alfa > 128, tomados cada `paso` px.
 * `datos` es el RGBA de un ImageData de `ancho`×`alto`.
 */
export function puntosDeTexto(datos, ancho, alto, paso = 3) {
  const salida = [];
  for (let y = 0; y < alto; y += paso) {
    for (let x = 0; x < ancho; x += paso) {
      if (datos[(y * ancho + x) * 4 + 3] > 128) salida.push(x, y);
    }
  }
  return Float32Array.from(salida);
}

export function crearTitulo(puntos, ancho, alto, rng) {
  const n = puntos.length / 2;
  const st = {
    n, ancho, alto,
    x: new Float32Array(n), y: new Float32Array(n),
    vx: new Float32Array(n), vy: new Float32Array(n),
    tx: new Float32Array(n), ty: new Float32Array(n),
    retardo: new Float32Array(n),
    edad: 0
  };
  for (let i = 0; i < n; i++) {
    st.tx[i] = puntos[2 * i]; st.ty[i] = puntos[2 * i + 1];
    st.x[i] = -rng() * ancho * 0.7 - 30;
    st.y[i] = st.ty[i] + (rng() - 0.5) * alto * 1.6;
    st.vx[i] = 260 + rng() * 240;
    st.retardo[i] = 0.25 + (st.tx[i] / ancho) * 1.1 + rng() * 0.35;
  }
  return st;
}

/** Un paso de `dtMs`. `t` en s del reloj; `v` intensidad del viento. */
export function avanzarTitulo(st, dtMs, t, v) {
  const dt = Math.min(0.05, dtMs / 1000);
  st.edad += dt;
  // Una ráfaga cruza cada ~6 s: frente en x que va de izquierda a derecha.
  const ciclo = 6.2, fase = (st.edad % ciclo) / 1.3;
  const frente = st.edad > 3 && fase < 1 ? fase * st.ancho * 1.2 - st.ancho * 0.1 : -1e9;
  for (let i = 0; i < st.n; i++) {
    if (st.edad < st.retardo[i]) {
      // Aún en el aire: lo lleva el viento, con un poco de ondulación.
      st.x[i] += st.vx[i] * dt;
      st.y[i] += 40 * ruido1(st.x[i] * 0.01 + i, 3) * dt;
      continue;
    }
    // El muelle hacia su sitio.
    const ax = 38 * (st.tx[i] - st.x[i]) - 9 * st.vx[i];
    const ay = 38 * (st.ty[i] - st.y[i]) - 9 * st.vy[i];
    st.vx[i] += ax * dt; st.vy[i] += ay * dt;
    // La ráfaga: arranca algunos granos cerca del frente.
    if (Math.abs(st.tx[i] - frente) < 6 && ((i * 2654435761) >>> 0) % 100 < 16 + 20 * v) {
      st.vx[i] += 220 + 180 * v; st.vy[i] -= 30 + 60 * ((i % 7) / 7);
    }
    st.x[i] += st.vx[i] * dt; st.y[i] += st.vy[i] * dt;
  }
}

/** Fracción de granos que ya están a menos de 1,5 px de su sitio. */
export function formado(st) {
  let n = 0;
  for (let i = 0; i < st.n; i++) {
    if (Math.abs(st.x[i] - st.tx[i]) < 1.5 && Math.abs(st.y[i] - st.ty[i]) < 1.5) n++;
  }
  return st.n ? n / st.n : 0;
}

export function pintarTitulo(ctx, st, tam = 1.7, color = '#9d6cf0') {
  ctx.fillStyle = color;
  ctx.beginPath();
  const m = tam / 2;
  for (let i = 0; i < st.n; i++) ctx.rect(st.x[i] - m, st.y[i] - m, tam, tam);
  ctx.fill();
}
