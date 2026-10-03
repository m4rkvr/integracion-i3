#!/usr/bin/env python3
"""Arranca la app entera contra un DOM de mentira y recorre TODAS las rutas.

No se llama a las vistas a mano: se carga `js/app.js` tal cual (que arranca
solo, registra sus rutas y pinta la barra lateral) y luego se cambia
`location.hash` y se llama al `resolver` del router, como haría el navegador
con un `hashchange`. Así se prueba también la tabla de rutas.

De cada pantalla se comprueba:
  1. que no revienta y pinta algo;
  2. que no escribe `undefined`, `NaN` ni `[object Object]`;
  3. que no deja titulares vacíos — md() devuelve '' cuando le llega un campo
     que no existe, así que la errata no deja rastro, deja un hueco;
  4. que TODO enlace interno (#/ref/…, #/materia/…, #/ejercicios/…) lleva a
     algo que existe;
  5. que cada ruta pinta lo que tiene que pintar (una marca por pantalla),
     y cada ejercicio, su desarrollo.

    python3 pruebas/probar_vistas.py
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motor

SONDA = r"""
var fallos = [];
var pintadas = 0;
var resolver = __mod_js_router_js.resolver;

function idsDeParte(p) {
  var s = {};
  p.bloques.forEach(function (b) { if (b.id) s[b.id] = 1; });
  return s;
}

function revisarEnlaces(nombre, html) {
  var re = /href="#\/([^"]*)"/g, m;
  while ((m = re.exec(html))) {
    var c = m[1].split('/');
    if (c[0] === '' || (c[0] === 'materia' && c.length === 1) || (c[0] === 'ejercicios' && c.length === 1)) continue;
    if (c[0] === 'ref') {
      if (!REFS.has(decodeURIComponent(c[1]))) fallos.push(nombre + ': enlace roto #/' + m[1]);
    } else if (c[0] === 'materia') {
      var p = parte(c[1]);
      if (!p) fallos.push(nombre + ': enlace a parte inexistente #/' + m[1]);
      else if (c[2] && !idsDeParte(p)[c[2]]) fallos.push(nombre + ': ancla inexistente #/' + m[1]);
    } else if (c[0] === 'ejercicios') {
      if (!ejercicio(c[1]) && !tema(c[1])) fallos.push(nombre + ': enlace a ejercicio/tema inexistente #/' + m[1]);
    } else {
      fallos.push(nombre + ': enlace a una ruta que no existe #/' + m[1]);
    }
  }
}

function revisar(nombre, html, marca) {
  pintadas++;
  if (html.length < 200) { fallos.push(nombre + ': apenas pinta nada (' + html.length + ')'); return; }
  ['undefined', 'NaN', '[object Object]'].forEach(function (x) {
    var i = html.indexOf(x);
    if (i !== -1) fallos.push(nombre + ': escribe "' + x + '" -> …' + html.slice(Math.max(0, i - 60), i + 30).replace(/\s+/g, ' ') + '…');
  });
  var vacio = html.match(/<(h[1-3]|summary|figcaption|cite)[^>]*>\s*<\/\1>/);
  if (vacio) fallos.push(nombre + ': titular vacío ' + vacio[0]);
  if (/class="[^"]*\$\{/.test(html)) fallos.push(nombre + ': plantilla sin interpolar en una clase');
  revisarEnlaces(nombre, html);
  if (marca && html.indexOf(marca) === -1) fallos.push(nombre + ': no pinta lo esperado (falta "' + marca + '")');
}

function ir(hash, marca) {
  HTML = [];
  location.hash = hash;
  try { resolver(); vaciarTimers(); }
  catch (e) { fallos.push(hash + ': REVIENTA -> ' + (e && e.message)); return; }
  revisar(hash, HTML.join('\n'), marca);
}

/* El arranque ya pintó la barra lateral y la portada. */
revisar('barra lateral', document.getElementById('sidebar').innerHTML, 'lat-link');

ir('#/', 'po-puerta');
ir('#/materia', 'ix-parte');
PARTES.forEach(function (p) { ir('#/materia/' + p.id, 'cab-parte-tit'); });
REFS.forEach(function (e, id) { ir('#/materia/' + e.parte.id + '/' + id, 'id="' + id + '"'); });
/* Cada visualización se alcanza por su ancla (los chips de la cabecera de la parte) */
PARTES.forEach(function (p) {
  p.bloques.forEach(function (b) {
    if (b.t !== 'fig') return;
    ir('#/materia/' + p.id + '/' + b.id, 'data-fig="' + b.fig + '"');
  });
});
ir('#/ejercicios', 'temario-lista');
EJERCICIOS.forEach(function (e) {
  ir('#/ejercicios/' + e.n, 'id="ej-' + e.n + '"');
  /* Cada ficha lleva su desarrollo plegado, con su pregunta y lo que se usa. */
  var h = HTML.join('\n');
  if (h.indexOf('id="des-' + e.n + '"') === -1) fallos.push('#/ejercicios/' + e.n + ': falta el desarrollo');
  else if (h.indexOf('des-herr-item') === -1 || h.indexOf('des-pregunta') === -1) fallos.push('#/ejercicios/' + e.n + ': el desarrollo no trae preguntas o su resumen');
});
TEMAS.forEach(function (t) { ir('#/ejercicios/' + t.id, 'id="tema-' + t.id + '"'); });

/* Redirecciones y rutas que no existen */
ir('#/ref/teo-3.11', 'Teorema fundamental del cálculo');
if (location.hash !== '#/materia/3-3/teo-3.11') fallos.push('#/ref/teo-3.11 no redirige a su parte (queda en ' + location.hash + ')');
ir('#/ruta/que/no/existe', 'po-puerta');
ir('#/materia/9-9', 'vacio');
ir('#/ref/no-existe', 'ix-parte');

return JSON.stringify({ FALLOS: fallos, pintadas: pintadas });
"""


def main():
    d = motor.correr(SONDA, {
        'content/index.js': ['PARTES', 'REFS', 'parte'],
        'content/ejercicios.js': ['EJERCICIOS', 'ejercicio'],
        'content/temario.js': ['TEMAS', 'tema'],
    }, 'bundle_vistas.js')
    print(f"vistas: {d['pintadas']} pantallas pintadas")
    for f in d['FALLOS']:
        print('  FALLO', f)
    print('OK' if not d['FALLOS'] else f"{len(d['FALLOS'])} FALLOS")
    return 0 if not d['FALLOS'] else 1


if __name__ == '__main__':
    sys.exit(main())
