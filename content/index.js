/* ============================================================
   content/index.js — el árbol de la materia y el índice de referencias

   La materia tiene dos niveles: cuatro SECCIONES (§1–§4, como en el
   libro) y dentro de cada una sus PARTES, que son la unidad de lectura:
   una parte = una pantalla = una ruta #/materia/<id>.
   ============================================================ */

import s1 from './materia/s1-derivacion.js';
import s2 from './materia/s2-nucleos.js';
import s3 from './materia/s3-diferenciabilidad.js';
import s4 from './materia/s4-curvas.js';

export const SECCIONES = [s1, s2, s3, s4];

/** Todas las partes en orden de lectura, cada una con su sección. */
export const PARTES = SECCIONES.flatMap(sec => sec.partes.map(p => ({ ...p, seccion: sec })));

export function parte(id) {
  return PARTES.find(p => p.id === id) || null;
}

/* Los bloques que se pueden citar con [[id]] o desde un ejercicio. */
const CITABLES = new Set(['def', 'thm', 'ejemplo']);

/** id -> { bloque, parte } para toda definición, resultado y ejemplo con id. */
export const REFS = (() => {
  const m = new Map();
  for (const p of PARTES) {
    for (const b of p.bloques) {
      if (CITABLES.has(b.t) && b.id) m.set(b.id, { bloque: b, parte: p });
    }
  }
  return m;
})();

/** Nombre de cada tipo de resultado, y su abreviatura para chips. */
export const KINDS = {
  teorema:     { et: 'Teorema',     abrev: 'Teo' },
  proposicion: { et: 'Proposición', abrev: 'Prop' },
  lema:        { et: 'Lema',        abrev: 'Lema' },
  corolario:   { et: 'Corolario',   abrev: 'Cor' },
  observacion: { et: 'Observación', abrev: 'Obs' }
};

/** «Teorema 1.13 (Convergencia dominada)», «Soporte», «Ejemplo: …». */
export function etiquetaRef(id) {
  const e = REFS.get(id);
  if (!e) return id;
  const b = e.bloque;
  if (b.t === 'def') return b.nombre;
  if (b.t === 'ejemplo') return 'Ejemplo: ' + b.titulo;
  const k = KINDS[b.kind];
  const cab = `${k.et}${b.num ? ' ' + b.num : ''}`;
  return b.nombre ? `${cab} (${b.nombre})` : cab;
}

/** Etiqueta corta para chips: «TCD 1.13» si tiene sigla, si no «Teo 1.13». */
export function etiquetaCorta(id) {
  const e = REFS.get(id);
  if (!e) return id;
  const b = e.bloque;
  if (b.t === 'def') return b.nombre;
  if (b.t === 'ejemplo') return b.titulo;
  if (b.sigla) return `${b.sigla} ${b.num}`;
  if (!b.num) return b.nombre || KINDS[b.kind].et;
  return `${KINDS[b.kind].abrev} ${b.num}`;
}
