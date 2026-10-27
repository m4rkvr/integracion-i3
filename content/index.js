/* ============================================================
   content/index.js — el árbol de la materia y el índice de referencias

   La materia tiene dos niveles: cinco SECCIONES —§1–§4 son las del Cap. 3
   del libro; §5 junta lo del Cap. 6 que pide el temario (§1 y §3.3)— y
   dentro de cada una sus PARTES, que son la unidad de lectura: una parte
   = una pantalla = una ruta #/materia/<id>.

   Los resultados del Cap. 6 llevan `cap: 6`: su número del libro choca
   con los del Cap. 3, así que sus etiquetas dicen de qué capítulo son.
   ============================================================ */

import s1 from './materia/s1-derivacion.js';
import s2 from './materia/s2-nucleos.js';
import s3 from './materia/s3-diferenciabilidad.js';
import s4 from './materia/s4-curvas.js';
import s5 from './materia/s5-medidas.js';

export const SECCIONES = [s1, s2, s3, s4, s5];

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

/** «del Cap. 6» para los resultados de otro capítulo; '' para los del 3. */
export function delCapitulo(b) {
  return b && b.cap ? ` del Cap. ${b.cap}` : '';
}

/** «Teorema 3.11 (Teorema fundamental…)», «Teorema 1.5 del Cap. 6 (Extensión…)», «Soporte», «Ejemplo: …». */
export function etiquetaRef(id) {
  const e = REFS.get(id);
  if (!e) return id;
  const b = e.bloque;
  if (b.t === 'def') return b.nombre;
  if (b.t === 'ejemplo') return 'Ejemplo: ' + b.titulo;
  const k = KINDS[b.kind];
  const cab = `${k.et}${b.num ? ' ' + b.num : ''}${delCapitulo(b)}`;
  return b.nombre ? `${cab} (${b.nombre})` : cab;
}

/** Etiqueta corta para chips: «TCD 1.13» si tiene sigla, si no «Teo 1.13»; «Teo 1.5 (Cap. 6)». */
export function etiquetaCorta(id) {
  const e = REFS.get(id);
  if (!e) return id;
  const b = e.bloque;
  if (b.t === 'def') return b.nombre;
  if (b.t === 'ejemplo') return b.titulo;
  const cap = b.cap ? ` (Cap. ${b.cap})` : '';
  if (b.sigla) return `${b.sigla} ${b.num}${cap}`;
  if (!b.num) return b.nombre || KINDS[b.kind].et;
  return `${KINDS[b.kind].abrev} ${b.num}${cap}`;
}
