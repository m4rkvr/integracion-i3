/* ============================================================
   content/desarrollos.js — los ejercicios, desarrollados por partes

   VACÍO por ahora (aún no hay ejercicios). NADA de lo que se escriba aquí
   es del libro ni del profesor: son desarrollos propuestos por esta
   página, y se pintan con esa advertencia y en el azul de las notas de
   estudio. Forma de un desarrollo:

     { n: 1,
       idea: r`La estrategia en una o dos frases.`,
       partes: [
         { et: '1', titulo: r`…`,
           pregunta: r`Lo que hay que probar en esta parte.`,
           herramientas: [
             { ref: 'teo-1.3', md: r`Recordatorio en una línea.` },
             { nombre: 'Un hecho fuera de la materia', md: r`…` }
           ],
           pasos: [ r`Paso 1…`, r`Paso 2…` ],
           nota: r`Otra vía, o dónde se falla.` }   // opcional
       ],
       cierre: r`Para llevarse.` }                 // opcional

   `et` va entre paréntesis —(a), (b)— si la parte es del enunciado, o un
   número si la división es nuestra.
   ============================================================ */

const r = String.raw;

export const DESARROLLOS = [];

export function desarrollo(n) {
  return DESARROLLOS.find(d => d.n === Number(n)) || null;
}
