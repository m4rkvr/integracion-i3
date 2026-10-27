/* ============================================================
   views/items.js — un ejercicio, venga de donde venga

   La memoria mezcla los 16 ejercicios del temario ('ej:8') con los
   problemas de pruebas pasadas ('pp:ex-2020-p2'). Esto los nombra y los
   enlaza igual, para que las vistas no tengan que distinguirlos.
   ============================================================ */

import { ejercicio } from '../../content/ejercicios.js';
import { pasada, etiquetaPasada, siglaPasada } from '../../content/pasadas.js';
import { grupoDe } from '../../content/memoria.js';

/**
 * { ref, tipo, obj, sigla, etiqueta, titulo, href, puntos, tema } o null.
 * `href` lleva al enunciado completo con su desarrollo.
 */
export function item(ref) {
  if (typeof ref !== 'string') return null;
  if (ref.indexOf('ej:') === 0) {
    const e = ejercicio(ref.slice(3));
    if (!e) return null;
    return { ref, tipo: 'ej', obj: e, sigla: `Ej ${e.n}`, etiqueta: `Ejercicio ${e.n}`,
      titulo: e.titulo, href: `#/ejercicios/${e.n}`, puntos: e.puntos || null, tema: e.tema };
  }
  if (ref.indexOf('pp:') === 0) {
    const p = pasada(ref.slice(3));
    if (!p) return null;
    return { ref, tipo: 'pp', obj: p, sigla: siglaPasada(p), etiqueta: etiquetaPasada(p),
      titulo: p.titulo, href: `#/pasadas/${p.id}`, puntos: p.puntos, tema: p.tema };
  }
  return null;
}

/** El ancla de la tarjeta de gol: 'ej:8' → 'ej-8', 'pp:ex-2020-p2' → 'pp-ex-2020-p2'. */
export function anclaGol(ref) {
  return ref.replace(':', '-');
}

/** El enlace a la tarjeta de gol de un ejercicio, dentro de su grupo. */
export function hrefGol(ref) {
  const g = grupoDe(ref);
  return g ? `#/memoria/${g.id}/${anclaGol(ref)}` : '#/memoria';
}
