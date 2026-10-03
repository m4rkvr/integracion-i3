/* ============================================================
   content/ejercicios.js — los ejercicios de práctica de la I3

   VACÍO por ahora: el profesor aún no los ha dado. Cuando lleguen, cada
   ejercicio es un objeto con esta forma (ver el git de integracion-i2
   para ejemplos completos):

     { n: 1, tema: 'I', titulo: 'Título corto', fuente: null,
       puntos: 12,                    // opcional
       md: r`Enunciado en markdown mínimo con $…$`,
       pista: r`…`,                   // opcional
       usa: ['teo-1.3', '1-2'] }      // ids de REFS o de partes

   `tema` es un id de TEMAS (temario.js). Los desarrollos por partes van
   aparte en desarrollos.js, con el mismo `n`.
   ============================================================ */

const r = String.raw;

export const EJERCICIOS = [];

export function ejercicio(n) {
  return EJERCICIOS.find(e => e.n === Number(n)) || null;
}
