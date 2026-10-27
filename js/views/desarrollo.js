/* ============================================================
   views/desarrollo.js — el desarrollo de un ejercicio, por partes

   Lo comparten las dos versiones (como bloques.js): la clásica lo pone
   al pie de cada ficha de ejercicio y Duna dentro de su tarjeta. Es un
   <details> cerrado, para que se pueda intentar el ejercicio antes de
   mirar.

   Cada parte sale con su pregunta, el mini resumen de lo que se usa
   (chips a la materia cuando el resultado está en ella) y los pasos.
   Nada de esto es del libro ni del profesor: el bloque entero lleva la
   advertencia y va en el azul de las notas de estudio.
   ============================================================ */

import { md, mdInline } from '../math.js';
import { desarrollo } from '../../content/desarrollos.js';
import { chipsMateria } from './bloques.js';

/** Las partes con letra, (a), (b)…, son del enunciado; las numeradas, nuestras. */
function aviso(d) {
  const delEnunciado = d.partes.every(p => p.et.charAt(0) === '(');
  return `Desarrollo propuesto por esta página: no es del libro ni del profesor. ${delEnunciado
    ? 'Las partes son las del enunciado.'
    : 'El enunciado no trae partes: la división numerada es nuestra.'}`;
}

function herramientaHTML(h) {
  const cab = h.ref
    ? chipsMateria([h.ref])
    : `<span class="des-herr-nombre">${mdInline(h.nombre)}</span>`;
  return `<li class="des-herr-item">${cab}<div class="des-herr-txt">${md(h.md)}</div></li>`;
}

function parteHTML(p) {
  return `<section class="des-parte">
    <header class="des-parte-cab">
      <span class="des-et">${p.et}</span>
      <div class="des-parte-txt">
        <h4 class="des-parte-tit">${mdInline(p.titulo)}</h4>
        <div class="des-pregunta">${md(p.pregunta)}</div>
      </div>
    </header>
    <aside class="des-herr" aria-label="Lo que se usa">
      <div class="etq des-herr-etq">Lo que se usa</div>
      <ul class="des-herr-lista">${p.herramientas.map(herramientaHTML).join('')}</ul>
    </aside>
    <ol class="des-pasos">${p.pasos.map(s => `<li>${md(s)}</li>`).join('')}</ol>
    ${p.nota ? `<div class="des-nota">${md(p.nota)}</div>` : ''}
  </section>`;
}

/** El desarrollo del ejercicio `e`, o '' si no tiene. */
export function desarrolloHTML(e) {
  return desarrolloDeHTML(desarrollo(e.n), e.n);
}

/** Un desarrollo cualquiera (`d`, con la forma de content/desarrollos.js),
    con id «des-<clave>». Lo usan también las pruebas pasadas. */
export function desarrolloDeHTML(d, clave) {
  if (!d) return '';
  const n = d.partes.length;
  return `<details class="des" id="des-${clave}">
    <summary class="des-sum">
      <span class="b-demo-flecha" aria-hidden="true">▸</span>
      <span class="etq des-sum-etq">Desarrollo</span>
      <span class="des-sum-n">${n} ${n === 1 ? 'parte' : 'partes'} · nota de estudio</span>
    </summary>
    <div class="des-cuerpo">
      <p class="des-aviso">${aviso(d)}</p>
      <div class="des-idea"><span class="etq">Estrategia</span>${md(d.idea)}</div>
      ${d.partes.map(parteHTML).join('')}
      ${d.cierre ? `<div class="des-cierre"><span class="etq">Para llevarse</span>${md(d.cierre)}</div>` : ''}
    </div>
  </details>`;
}
