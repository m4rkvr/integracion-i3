/* ============================================================
   viento.js — la ÚNICA fuente de ráfagas

   La arena que se ve y el viento que se oye leen la misma función. Las
   partículas preguntan `intensidad(t)` en cada fotograma; el sonido
   programa sus filtros con la misma `intensidad`, un poco adelantada.
   Así la ráfaga que suena es la ráfaga que se ve, sin que los módulos de
   imagen y de sonido se manden mensajes.

   `t` en segundos del reloj de la escena (reloj.segundos()).

   Los empujones (una tormenta de transición, el gusano) se suman aquí:
   se apuntan con su hora de inicio y duración, así que cualquiera que
   pregunte por un instante futuro —el audio lo hace— obtiene ya la
   ráfaga que va a llegar.
   ============================================================ */

import { fbm1, limitar } from './azar.js';

const SEMILLA = 7;
const empujones = [];

/** Intensidad del viento en [0, 1]. */
export function intensidad(t) {
  const lento = fbm1(t / 38, 2, SEMILLA);          // crecidas de medio minuto
  const rafaga = fbm1(t / 5.5, 3, SEMILLA + 1);    // ráfagas de unos segundos
  let v = 0.42 + 0.26 * lento + 0.24 * rafaga;
  return limitar(v + extra(t), 0, 1);
}

/** Rumbo del viento en radianes (0 = hacia la derecha; positivo = hacia abajo). */
export function rumbo(t) {
  return 0.10 + 0.14 * fbm1(t / 60, 2, SEMILLA + 2);
}

/**
 * Suma `cuanto` a la intensidad durante `seg` segundos a partir de `desde`,
 * con subida y bajada suaves (una campana). Lo usan la tormenta y el gusano.
 */
export function empujar(cuanto, seg, desde) {
  empujones.push({ cuanto, seg, desde });
  // Los viejos sobran: se limpian al apuntar uno nuevo.
  for (let i = empujones.length - 1; i >= 0; i--) {
    if (empujones[i].desde + empujones[i].seg < desde - 1) empujones.splice(i, 1);
  }
}

function extra(t) {
  let e = 0;
  for (const p of empujones) {
    const u = (t - p.desde) / p.seg;
    if (u > 0 && u < 1) e += p.cuanto * Math.sin(Math.PI * u) ** 2;
  }
  return e;
}
