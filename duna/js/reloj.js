/* ============================================================
   reloj.js — UN solo bucle de animación para toda la versión Duna

   El desierto, la tormenta, el título de arena y los medidores del HUD
   no tienen cada uno su requestAnimationFrame: se apuntan aquí con
   `cada(fn)`, y este módulo pide UN fotograma para todos. Tres ventajas:
     · se para solo cuando no queda nadie apuntado (nada gira en vano);
     · se pausa entero con la pestaña oculta, y al volver no da un salto;
     · las pruebas pueden contar cuántas tareas hay vivas y detectar un
       bucle huérfano (una vista que se desmonta y deja su tarea girando).

   El tiempo es `Date.now()` más un desfase: nada de performance.now(),
   que en el DOM de mentira de las pruebas no existe. El desfase es lo que
   deja `avanzar(ms)` — la depuración (?depurar) y las capturas adelantan
   el reloj a mano y pintan fotogramas deterministas sin esperar a nadie.
   ============================================================ */

const tareas = new Set();
let pedido = 0;
let ultimo = 0;
let desfase = 0;
let pausado = false;

/** Milisegundos del reloj de la escena. */
export function ahora() { return Date.now() + desfase; }

/** Segundos del reloj de la escena: la base común de imagen y sonido. */
export function segundos() { return ahora() / 1000; }

/**
 * Apunta `fn(t, dt)` al bucle. `t` en ms, `dt` en ms desde el fotograma
 * anterior (acotado a 64: tras una pausa no hay saltos). Si `fn` devuelve
 * `false`, se desapunta sola. Devuelve la función que la desapunta.
 */
export function cada(fn) {
  tareas.add(fn);
  pedir();
  return () => tareas.delete(fn);
}

/** Cuántas tareas hay vivas. Lo miran las pruebas. */
export function activas() { return tareas.size; }

function pedir() {
  if (pedido || pausado || !tareas.size) return;
  if (typeof requestAnimationFrame !== 'function') return;
  if (!ultimo) ultimo = ahora();
  pedido = requestAnimationFrame(fotograma) || 1;
}

function fotograma() {
  pedido = 0;
  if (pausado) return;
  paso();
  pedir();
}

/** Un fotograma: corre todas las tareas una vez. */
function paso() {
  const t = ahora();
  const dt = Math.max(0, Math.min(64, t - (ultimo || t)));
  ultimo = t;
  for (const fn of [...tareas]) {
    let seguir;
    try { seguir = fn(t, dt); }
    catch (e) { console.error(e); seguir = false; }
    if (seguir === false) tareas.delete(fn);
  }
}

/**
 * Adelanta el reloj `ms` en `n` fotogramas síncronos. Solo para la
 * depuración y las capturas: en uso normal manda requestAnimationFrame.
 */
export function avanzar(ms, n = Math.max(1, Math.round(ms / 16))) {
  for (let i = 0; i < n; i++) {
    desfase += ms / n;
    paso();
  }
}

/** Con la pestaña oculta no se pinta nada; al volver se sigue sin salto. */
export function pausar(si) {
  pausado = !!si;
  if (!pausado) { ultimo = ahora(); pedir(); }
}
