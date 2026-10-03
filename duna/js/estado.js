/* ============================================================
   estado.js — lo poco que la versión Duna recuerda, y solo en memoria

   Como en todo el sitio: NADA se guarda. Ni almacenamiento del
   navegador ni cookies. Al recargar, el sonido vuelve a su volumen
   inicial y las etapas visitadas se olvidan. Lo único que sobrevive es
   el hash.
   ============================================================ */

/** Preferencias. Mutables a propósito: los módulos las leen en vivo. */
export const AJUSTES = {
  sonido: true,        // Mark eligió «encendido al entrar»
  volumen: 0.7,
  calma: false         // sin partículas ni tormentas: para leer con poca batería
};

/** Etapas visitadas en esta sesión (huellas en el mapa). */
export const VISITADAS = new Set();

/* ------------------------------------------------------------ eventos */

const oyentes = new Map();

export function on(evento, fn) {
  if (!oyentes.has(evento)) oyentes.set(evento, new Set());
  oyentes.get(evento).add(fn);
  return () => oyentes.get(evento).delete(fn);
}

export function emitir(evento, dato) {
  const set = oyentes.get(evento);
  if (!set) return;
  for (const fn of [...set]) {
    try { fn(dato); } catch (e) { console.error(e); }
  }
}

/* ------------------------------------------------------------ movimiento */

/** ¿Hay que quedarse quietos? Lo pide el sistema o el botón «Calma». */
export function quieto() {
  if (AJUSTES.calma) return true;
  return !!(typeof window !== 'undefined' && window.matchMedia &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/** ¿Pantalla táctil / estrecha? Decide cuántos granos y cómo se abre una referencia. */
export function tactil() {
  return !!(typeof window !== 'undefined' && window.matchMedia &&
            window.matchMedia('(hover: none)').matches);
}

export function estrecho() {
  return typeof window !== 'undefined' && (window.innerWidth || 1280) < 760;
}
