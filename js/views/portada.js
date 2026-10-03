/* ============================================================
   views/portada.js — la tapa: un póster con dos puertas

   No es una tercera sección: no enseña nada que no esté detrás de las
   dos puertas. Es el único sitio donde el adorno manda (planeta, texto
   vertical, código de barras); dentro de la materia se lee.
   ============================================================ */

import { SECCIONES, PARTES, REFS } from '../../content/index.js';
import { EJERCICIOS } from '../../content/ejercicios.js';
import { TEMAS, CURSO } from '../../content/temario.js';
import { dibujo } from './dibujos.js';

export function vistaPortada(host) {
  const resultados = [...REFS.values()].filter(e => e.bloque.t === 'thm' && e.bloque.num).length;

  host.innerHTML = `
  <div class="po">
    <div class="po-izq">
      <div class="etq">${CURSO.sigla} · ${CURSO.nombre}</div>
      <h1 class="po-titulo">Integral</h1>
      <div class="po-destellos" aria-hidden="true"><span>✦</span><span>✦</span><span>✦</span></div>
      <p class="po-bajada">Interrogación 3. El <b>Capítulo 3 de Stein–Shakarchi</b> en español —de la derivación de la integral a la desigualdad isoperimétrica— y, cuando el profesor los dé, los <b>ejercicios</b> del temario.</p>
      <figure class="po-panel">
        ${dibujo('embudo')}
        <figcaption class="po-panel-pie"><span>Cap. 3</span><span>Integration theory</span></figcaption>
      </figure>
      <div class="po-barras" aria-hidden="true"><i></i><span>I—3 · ${SECCIONES.length} secciones · ${resultados} resultados</span></div>
    </div>

    <div class="po-der">
      <div class="po-cielo" aria-hidden="true">
        <div class="po-eje"></div>
        <div class="po-planeta"></div>
        <div class="po-anillo"></div>
        <div class="po-fecha">Cap.&nbsp;03<br>&nbsp;/pp.&nbsp;99—155</div>
        <div class="po-vertical"><span>Hardy</span><span>Littlewood</span><span>Vitali</span><span>Cantor</span></div>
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
          <span class="po-puerta-sub">Temario provisional (I)–(${TEMAS[TEMAS.length - 1].id}); los ejercicios se añadirán cuando el profesor los publique.</span>
          <span class="po-puerta-flecha">Practicar →</span>
        </a>
      </nav>
    </div>
  </div>`;
}
