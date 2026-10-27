/* ============================================================
   views/compacto.js — la caja del desarrollo compacto

   El desarrollo de un ejercicio como se escribe en la prueba
   (content/compactos.js), en una caja chica que imita la hoja: papel
   cuadriculado y tinta, con el «∎» al pie (lo pone el CSS). Es nuestro,
   así que lleva el filete azul de las notas de estudio.

   Dos maneras: a la vista (tarjetas de gol de la memoria) y plegada (las
   fichas de Ejercicios y Pasadas, donde primero se intenta).
   ============================================================ */

import { md } from '../math.js';
import { compacto } from '../../content/compactos.js';

/** La caja, o '' si el ejercicio no tiene desarrollo compacto. */
export function compactoHTML(ref) {
  const texto = compacto(ref);
  if (!texto) return '';
  return `<div class="compacto">
    <div class="compacto-cab">
      <span class="compacto-etq">Desarrollo compacto</span>
      <span class="compacto-sub">así se escribe en la prueba · nota de estudio</span>
    </div>
    <div class="compacto-cuerpo">${md(texto)}</div>
  </div>`;
}

/** La misma caja, plegada. */
export function compactoPlegadoHTML(ref) {
  const caja = compactoHTML(ref);
  if (!caja) return '';
  return `<details class="compacto-plegado">
    <summary class="compacto-sum">
      <span class="b-demo-flecha" aria-hidden="true">▸</span>
      <span class="etq compacto-sum-etq">Desarrollo compacto</span>
      <span class="compacto-sum-n">así se escribe en la prueba</span>
    </summary>
    ${caja}
  </details>`;
}
