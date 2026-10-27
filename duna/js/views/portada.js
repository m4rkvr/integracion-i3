/* ============================================================
   views/portada.js — el desierto a pantalla completa, y un título de arena

   El <h1> «Integral» es real (lo leen los lectores de pantalla, y es lo
   que se ve si no hay movimiento o no carga la fuente). Encima, un
   lienzo del mismo tamaño donde miles de granos vuelan con el viento
   hasta formar las letras (escena/titulo.js). Cuando la arena ya está
   lista, el <h1> se vuelve transparente.

   «Entrar ♪» es el gesto que el navegador exige para sonar: arranca el
   ambiente y lleva a la travesía con el gusano (lo orquesta app.js).
   ============================================================ */

import { PARTES, REFS } from '../../../content/index.js';
import { EJERCICIOS } from '../../../content/ejercicios.js';
import { CURSO } from '../../../content/temario.js';
import { cada } from '../reloj.js';
import { quieto } from '../estado.js';
import { semilla } from '../azar.js';
import { intensidad } from '../viento.js';
import { puntosDeTexto, crearTitulo, avanzarTitulo, pintarTitulo } from '../escena/titulo.js';

export function vistaPortada(host, { alEntrar } = {}) {
  const resultados = [...REFS.values()].filter(e => e.bloque.t === 'thm' && e.bloque.num).length;
  host.innerHTML = `
  <section class="po">
    <div class="po-marco">
      <div class="etq po-curso">${CURSO.sigla} · ${CURSO.nombre}</div>
      <div class="po-titulo-caja">
        <h1 class="po-titulo" id="poTitulo">Integral</h1>
        <canvas class="po-arena" aria-hidden="true"></canvas>
      </div>
      <p class="po-sub etq">Interrogación 3 <span aria-hidden="true">✦</span> Capítulos 3 y 6</p>
      <p class="po-bajada">La teoría de integración de Stein–Shakarchi en español, como una travesía de ${PARTES.length} etapas, y los ${EJERCICIOS.length} ejercicios del temario, desarrollados por partes.</p>
      <div class="po-acciones">
        <button class="po-entrar" type="button" data-entrar>
          <span class="po-entrar-txt">Entrar</span><span class="po-entrar-nota" aria-hidden="true">♪</span>
        </button>
        <a class="po-directo" href="#/ejercicios">o ir directo a los ejercicios →</a>
      </div>
      <p class="po-aviso">Con sonido ambiente. Se silencia arriba a la derecha.</p>
    </div>
    <div class="po-pie etq">
      <span>${resultados} resultados</span><span aria-hidden="true">✦</span>
      <span>${EJERCICIOS.length} ejercicios</span><span aria-hidden="true">✦</span>
      <a href="../#/">versión clásica</a>
    </div>
  </section>`;

  const boton = host.querySelector('[data-entrar]');
  if (boton) boton.addEventListener('click', () => { if (alEntrar) alEntrar(); });

  const quitarTitulo = montarTitulo(host);
  return { limpiar: quitarTitulo };
}

/** Arena → letras. Devuelve la función que lo para. */
function montarTitulo(host) {
  const h1 = host.querySelector('#poTitulo');
  const lienzo = host.querySelector('.po-arena');
  if (!h1 || !lienzo || !lienzo.getContext || quieto()) return () => {};
  let quitar = null, hecho = false, vivo = true;

  const preparar = () => {
    if (hecho || !vivo || h1.isConnected === false || !h1.getBoundingClientRect) return;
    const caja = h1.getBoundingClientRect();
    const W = Math.ceil(caja.width), H = Math.ceil(caja.height);
    if (W < 40 || H < 20) return;
    hecho = true;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';

    // El texto, escrito en un lienzo aparte con la misma letra del <h1>.
    const estilo = window.getComputedStyle ? window.getComputedStyle(h1) : null;
    const tam = estilo ? parseFloat(estilo.fontSize) : H * 0.8;
    const espacio = estilo ? parseFloat(estilo.letterSpacing) || 0 : 0;
    const oculto = document.createElement('canvas');
    oculto.width = W; oculto.height = H;
    const c = oculto.getContext('2d');
    c.font = `700 ${tam}px Syncopate, "Space Grotesk", sans-serif`;
    c.textBaseline = 'middle';
    c.fillStyle = '#000';
    const texto = (h1.textContent || '').trim().toUpperCase();
    let ancho = -espacio;
    for (const ch of texto) ancho += c.measureText(ch).width + espacio;
    let x = (W - ancho) / 2;
    for (const ch of texto) { c.fillText(ch, x, H / 2); x += c.measureText(ch).width + espacio; }
    const datos = c.getImageData(0, 0, W, H).data;
    const paso = W > 700 ? 3 : 2;
    const puntos = puntosDeTexto(datos, W, H, paso);
    if (puntos.length < 400) return;              // sin letra no hay arena: se queda el <h1>

    const st = crearTitulo(puntos, W, H, semilla(9));
    const ctx = lienzo.getContext('2d');
    h1.classList.add('arenoso');
    lienzo.classList.add('activo');
    quitar = cada((t, dt) => {
      if (!vivo || lienzo.isConnected === false) return false;
      avanzarTitulo(st, dt, t / 1000, intensidad(t / 1000));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      pintarTitulo(ctx, st, paso * 0.85 + 0.2, '#9d6cf0');   // casi macizo, con textura de grano
      return true;
    });
  };

  // Hay que esperar a la fuente: si no, la arena dibujaría la letra de reserva.
  if (document.fonts && document.fonts.load) {
    document.fonts.load('700 80px Syncopate').then(preparar, preparar);
    setTimeout(preparar, 1800);
  } else preparar();

  return () => { vivo = false; if (quitar) quitar(); };
}
