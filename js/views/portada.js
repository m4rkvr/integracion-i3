/* ============================================================
   views/portada.js — la tapa: un póster con cinco puertas

   No es otra sección: no enseña nada que no esté detrás de las puertas.
   Es el único sitio donde el adorno manda (planeta, texto vertical,
   código de barras); dentro de la materia se lee.
   ============================================================ */

import { SECCIONES, PARTES, REFS } from '../../content/index.js';
import { EJERCICIOS } from '../../content/ejercicios.js';
import { TEMAS, CURSO } from '../../content/temario.js';
import { PRUEBAS, PASADAS } from '../../content/pasadas.js';
import { GRUPOS } from '../../content/memoria.js';
import { dibujo } from './dibujos.js';

export function vistaPortada(host) {
  const resultados = [...REFS.values()].filter(e => e.bloque.t === 'thm' && e.bloque.num).length;

  host.innerHTML = `
  <div class="po">
    <div class="po-izq">
      <div class="etq">${CURSO.sigla} · ${CURSO.nombre}</div>
      <h1 class="po-titulo">Integral</h1>
      <div class="po-destellos" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
      <p class="po-bajada">Interrogación 3. El <b>Capítulo 3 de Stein–Shakarchi</b> en español —de la derivación de la integral a la continuidad absoluta— y lo del <b>Capítulo 6</b> que pide el temario (Carathéodory, Hahn–Kolmogorov, Lebesgue–Stieltjes); los <b>${EJERCICIOS.length} ejercicios</b> del temario, <b>${PASADAS.length} problemas</b> de pruebas pasadas y una sección para memorizarlo todo.</p>
      <figure class="po-panel">
        ${dibujo('embudo')}
        <figcaption class="po-panel-pie"><span>Cap. 3 y 6</span><span>Integration theory</span></figcaption>
      </figure>
      <div class="po-barras" aria-hidden="true"><i></i><span>I—3 · ${SECCIONES.length} secciones · ${resultados} resultados</span></div>
    </div>

    <div class="po-der">
      <div class="po-cielo" aria-hidden="true">
        <div class="po-eje"></div>
        <div class="po-planeta"></div>
        <div class="po-anillo"></div>
        <div class="po-fecha">Cap.&nbsp;03&nbsp;·&nbsp;06<br>&nbsp;/I—3</div>
        <div class="po-vertical"><span>Vitali</span><span>Lebesgue</span><span>Cantor</span><span>Borel</span></div>
      </div>

      <nav class="po-puertas" aria-label="Secciones">
        <a class="po-puerta" href="#/materia">
          <span class="etq">01 / Materia</span>
          <span class="po-puerta-tit">Materia</span>
          <span class="po-puerta-sub">${PARTES.length} partes · ${resultados} resultados numerados, con sus demostraciones.</span>
          <span class="po-puerta-flecha">Leer →</span>
        </a>
        <a class="po-puerta" href="#/ejercicios">
          <span class="etq">02 / Ejercicios</span>
          <span class="po-puerta-tit">Ejercicios</span>
          <span class="po-puerta-sub">Temario (I)–(${TEMAS[TEMAS.length - 1].id}) y los ${EJERCICIOS.length} ejercicios de práctica, desarrollados por partes.</span>
          <span class="po-puerta-flecha">Practicar →</span>
        </a>
        <a class="po-puerta" href="#/pasadas">
          <span class="etq">03 / Pasadas</span>
          <span class="po-puerta-tit">Pasadas</span>
          <span class="po-puerta-sub">De ${PRUEBAS.length} pruebas de 2020 y 2021, los ${PASADAS.length} problemas que caen en esta I3, resueltos por partes.</span>
          <span class="po-puerta-flecha">Resolver →</span>
        </a>
        <a class="po-puerta" href="#/memoria">
          <span class="etq">04 / Memoria</span>
          <span class="po-puerta-tit">Memoria</span>
          <span class="po-puerta-sub">${EJERCICIOS.length + PASADAS.length} ejercicios en ${GRUPOS.length} grupos: formularios, cómo se relacionan y el gol de cada uno.</span>
          <span class="po-puerta-flecha">Memorizar →</span>
        </a>
        <a class="po-puerta po-puerta-ancha" href="#/anki">
          <span class="etq">05 / Anki</span>
          <span class="po-puerta-tit">Anki</span>
          <span class="po-puerta-sub">Un enunciado por tarjeta: ¿es un propuesto del profesor o de qué prueba? Adivina y da vuelta. Nada se guarda.</span>
          <span class="po-puerta-flecha">Adivinar →</span>
        </a>
      </nav>
    </div>
  </div>`;
}
