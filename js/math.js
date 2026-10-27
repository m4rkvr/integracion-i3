/* ============================================================
   math.js — puente con MathJax 3 (tex-svg vendorizado)
   + un mini-markdown inline para el contenido.
   Copia de casino-medida/js/math.js con dos cambios, ambos en md():
     · [[ej:N|texto]] enlaza a un ejercicio (#/ejercicios/N) en vez de a
       una referencia (#/ref/id), y [[pp:id|texto]] a un problema de una
       prueba pasada (#/pasadas/id). Los dos llevan la clase xref-ej, que
       tiene CSS en las dos versiones; [[pp:…]] solo aparece en el
       contenido que pinta la clásica (pasadas.js y memoria.js);
     · un bloque puede mezclar texto y lista («Entonces:\n- (i) …»): se
       parte en grupos de líneas del mismo tipo, en vez de exigir que TODO
       el bloque sea lista. Las líneas de texto se unen con un espacio y no
       con <br>: aquí casi siempre las separa una fórmula en display, que
       ya es un bloque, y un <br> delante solo añade una línea en blanco.
   ============================================================ */

let listo = null;

function esperarMathJax() {
  if (listo) return listo;
  listo = new Promise(resolve => {
    const t0 = Date.now();
    (function check() {
      if (window.MathJax && window.MathJax.typesetPromise) return resolve(true);
      if (Date.now() - t0 > 15000) {
        console.warn('MathJax no cargó; las fórmulas se mostrarán en TeX crudo.');
        return resolve(false);
      }
      setTimeout(check, 60);
    })();
  });
  return listo;
}

/** Tipografía las fórmulas dentro de los nodos dados. */
export async function tipografiar(nodos) {
  const ok = await esperarMathJax();
  if (!ok) return;
  const lista = Array.isArray(nodos) ? nodos : [nodos];
  const validos = lista.filter(n => n && n.isConnected !== false);
  if (!validos.length) return;
  try {
    if (window.MathJax.typesetClear) window.MathJax.typesetClear(validos);
    await window.MathJax.typesetPromise(validos);
  } catch (e) {
    console.warn('Error tipografiando', e);
  }
}

/* ------------------------------------------------------------ markdown mínimo */

export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Centinelas de control: sobreviven a esc() y ningún regex de markdown los toca.
const AB = String.fromCharCode(1);
const CI = String.fromCharCode(2);

/**
 * Convierte texto a HTML respetando las fórmulas $...$ y $$...$$.
 * Soporta **negrita**, *cursiva*, `código`, [[id|texto]] (referencia interna),
 * [[ej:N|texto]] (un ejercicio), listas con "- " o "1. " y párrafos
 * separados por línea en blanco.
 */
export function md(texto) {
  if (!texto) return '';
  const formulas = [];

  // 1. Aparcar las fórmulas para que el markdown no las toque
  let t = String(texto).replace(
    /\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\\n])+?\$/g,
    m => { formulas.push(m); return AB + (formulas.length - 1) + CI; }
  );

  // 2. Escapar HTML
  t = esc(t);

  // 3. Markdown inline
  t = t
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(¡¿—-])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/\[\[ej:(\d+)\|([^\]]+)\]\]/g, '<a class="xref xref-ej" href="#/ejercicios/$1">$2</a>')
    .replace(/\[\[pp:([a-z0-9-]+)\|([^\]]+)\]\]/g, '<a class="xref xref-ej" href="#/pasadas/$1">$2</a>')
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '<a class="xref" data-ref="$1" href="#/ref/$1">$2</a>')
    .replace(/\[\[([^\]]+)\]\]/g, '<a class="xref" data-ref="$1" href="#/ref/$1">$1</a>');

  // 4. Bloques: listas y párrafos
  const salida = t.split(/\n{2,}/).map(bloque => {
    const b = bloque.trim();
    if (!b) return '';
    // Grupos de líneas consecutivas del mismo tipo: texto, viñeta o número.
    const grupos = [];
    for (const l of b.split('\n')) {
      const tipo = /^\s*[-•]\s+/.test(l) ? 'ul' : /^\s*\d+[.)]\s+/.test(l) ? 'ol' : 'p';
      const ult = grupos[grupos.length - 1];
      if (ult && ult.tipo === tipo) ult.lineas.push(l);
      else grupos.push({ tipo, lineas: [l] });
    }
    return grupos.map(({ tipo, lineas }) => {
      if (tipo === 'ul') return '<ul>' + lineas.map(l => `<li>${l.replace(/^\s*[-•]\s+/, '')}</li>`).join('') + '</ul>';
      if (tipo === 'ol') return '<ol>' + lineas.map(l => `<li>${l.replace(/^\s*\d+[.)]\s+/, '')}</li>`).join('') + '</ol>';
      return `<p>${lineas.map(l => l.trim()).join('\n')}</p>`;
    }).join('');
  }).join('');

  // 5. Devolver las fórmulas a su sitio, ESCAPADAS.
  //
  // Esto es imprescindible y cuesta verlo. Las fórmulas se aparcan antes de
  // esc(), para que el markdown no las toque; si se devolvieran crudas, un
  // `<` seguido de letra —`|x-x_0|<r`, `f(x)<a`, `$x<y$`— lo lee el parser de
  // HTML como el principio de una etiqueta y se traga el texto hasta el
  // siguiente `>`. (Con `<\infty` no pasa: la barra no puede abrir etiqueta.)
  //
  // Escapar aquí es transparente para MathJax, que lee el TeX del
  // `textContent` del nodo, y ahí `&lt;` ya ha vuelto a ser `<`.
  return salida.replace(
    new RegExp(AB + '(\\d+)' + CI, 'g'),
    (_, i) => esc(formulas[+i])
  );
}

/** Igual que md() pero sin el <p> envolvente (para títulos y celdas). */
export function mdInline(texto) {
  return md(texto)
    .replace(/^<p>/, '')
    .replace(/<\/p>$/, '')
    .replace(/<\/p>\s*<p>/g, ' ');
}
