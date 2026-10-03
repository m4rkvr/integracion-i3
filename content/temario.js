/* ============================================================
   content/temario.js — lo que evaluará la I3 (PROVISIONAL)

   El profesor todavía no ha publicado el temario ni los ejercicios de la
   I-3. Mientras tanto, los cuatro temas siguen las cuatro secciones del
   Capítulo 3 de Stein–Shakarchi y son criterio nuestro, no del profesor.
   Cuando llegue el documento oficial: reemplazar `TEMAS` por los temas
   literales (cada uno con `partes`, el puente hacia la materia) y rellenar
   ejercicios.js y desarrollos.js.
   ============================================================ */

const r = String.raw;

export const CURSO = {
  sigla: 'MAT 2534/253I',
  nombre: 'Teoría de Integración',
  documento: 'Temario provisional de la I-3 (el oficial aún no se publica)'
};

export const TEMAS = [
  { id: 'I',
    corto: 'Derivación',
    titulo: r`Derivación de la integral: función maximal y teorema de diferenciación de Lebesgue`,
    fuente: 'Stein–Shakarchi, Cap. 3.1',
    partes: ['1-1', '1-2', '1-3'] },

  { id: 'II',
    corto: 'Núcleos',
    titulo: r`Núcleos buenos y aproximaciones de la identidad`,
    fuente: 'Stein–Shakarchi, Cap. 3.2',
    partes: ['2-1', '2-2'] },

  { id: 'III',
    corto: 'Variación',
    titulo: r`Diferenciabilidad de funciones: variación acotada, continuidad absoluta y funciones de salto`,
    fuente: 'Stein–Shakarchi, Cap. 3.3',
    partes: ['3-1', '3-2', '3-3', '3-4'] },

  { id: 'IV',
    corto: 'Curvas',
    titulo: r`Curvas rectificables y desigualdad isoperimétrica`,
    fuente: 'Stein–Shakarchi, Cap. 3.4',
    partes: ['4-1', '4-2', '4-3'] }
];

export function tema(id) {
  return TEMAS.find(t => t.id === id) || null;
}
