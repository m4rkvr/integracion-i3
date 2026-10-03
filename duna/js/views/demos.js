/* ============================================================
   views/demos.js — las demostraciones, paso a paso

   `bloqueHTML` pinta cada demostración como un <details> con todos los
   pasos. Aquí se mejora sin tocar ese HTML: al abrirla se ve solo el
   primer paso, y «Siguiente paso ▸» va descubriendo los demás, cada uno
   con una nota que sube por el modo. «Ver todos» los muestra de golpe
   (para repasar, o para quien lee deprisa).
   ============================================================ */

import * as ui from '../sonido/interfaz.js';

export function pasoAPaso(raiz) {
  raiz.querySelectorAll('details.b-demo').forEach(d => {
    const ol = d.querySelector('.b-demo-pasos');
    if (!ol || !ol.children) return;
    const pasos = [...ol.children];
    const n = pasos.length;
    if (n < 2) return;

    const barra = document.createElement('div');
    barra.className = 'demo-barra';
    barra.innerHTML = `
      <button type="button" class="demo-sig">Siguiente paso <span aria-hidden="true">▸</span></button>
      <span class="demo-cuenta etq">1 / ${n}</span>
      <button type="button" class="demo-todos">Ver todos</button>`;
    ol.after(barra);
    const sig = barra.querySelector('.demo-sig');
    const cuenta = barra.querySelector('.demo-cuenta');
    const todosBtn = barra.querySelector('.demo-todos');

    let vistos = 1, todos = false;
    const aplicar = () => {
      pasos.forEach((li, i) => li.classList.toggle('oculto', !todos && i >= vistos));
      const k = todos ? n : vistos;
      cuenta.textContent = `${k} / ${n}`;
      sig.disabled = k >= n;
      barra.classList.toggle('completa', k >= n);
    };

    d.addEventListener('toggle', () => { if (d.open) ui.paso(0); });
    sig.addEventListener('click', () => {
      if (vistos >= n) return;
      vistos++;
      aplicar();
      const li = pasos[vistos - 1];
      li.classList.add('recien');
      setTimeout(() => li.classList.remove('recien'), 900);
      ui.paso(vistos - 1);
      if (li.scrollIntoView) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    todosBtn.addEventListener('click', () => { todos = true; aplicar(); ui.clic(); });
    aplicar();
  });
}
