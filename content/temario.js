/* ============================================================
   content/temario.js — lo que evalúa la I3, según el temario oficial

   Fuente: «MAT 2534/253I Teoría de Integración — Temario y ejercicios de
   práctica para la I-3» (profesor Nikola Kamburov). Los cuatro temas son
   literales; `partes` es el puente hacia la materia de esta app y es
   criterio nuestro. El tema (I) incluye las partes de núcleos (§2) por su
   Ejercicio 1, que es sobre núcleos buenos. La §4 de la materia (curvas
   rectificables) no entra en la I3.
   ============================================================ */

const r = String.raw;

export const CURSO = {
  sigla: 'MAT 2534/253I',
  nombre: 'Teoría de Integración',
  documento: 'Temario y ejercicios de práctica para la I-3'
};

export const TEMAS = [
  { id: 'I',
    corto: 'Diferenciación',
    titulo: r`Lemas de cubrimiento de Vitali. La función maximal de Hardy–Littlewood y la desigualdad maximal. El Teorema de Diferenciación de Lebesgue. El conjunto de Lebesgue de una función. Puntos de densidad de Lebesgue`,
    fuente: 'Stein–Shakarchi, Cap. 3.1',
    partes: ['1-1', '1-2', '1-3', '2-1', '2-2'] },

  { id: 'II',
    corto: 'Variación y AC',
    titulo: r`Funciones de variación acotada. Diferenciabilidad de funciones crecientes. Funciones absolutamente continuas y el Teorema Fundamental del Cálculo`,
    fuente: 'Stein–Shakarchi, Cap. 3.3',
    partes: ['3-1', '3-2', '3-3', '3-4'] },

  { id: 'III',
    corto: 'Medidas',
    titulo: r`Espacios de medida abstractos. Medidas exteriores y el criterio de Carathéodory. El Teorema de extensión de Hahn–Kolmogorov`,
    fuente: 'Stein–Shakarchi, Cap. 6.1; Tao, Cap. 1.7',
    partes: ['5-1', '5-2', '5-3'] },

  { id: 'IV',
    corto: 'Stieltjes',
    titulo: r`La medida de Lebesgue–Stieltjes`,
    fuente: 'Stein–Shakarchi, Cap. 6.3; Tao, Cap. 1.7',
    partes: ['5-4'] }
];

export function tema(id) {
  return TEMAS.find(t => t.id === id) || null;
}
