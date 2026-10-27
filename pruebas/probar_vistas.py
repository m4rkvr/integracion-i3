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
  4. que TODO enlace interno (#/ref/…, #/materia/…, #/ejercicios/…,
     #/pasadas/…, #/memoria/…, #/anki/…) lleva a algo que existe — en la
     memoria, hasta el ancla de cada tarjeta de gol;
  5. que cada ruta pinta lo que tiene que pintar (una marca por pantalla),
     cada ejercicio y cada problema pasado, su desarrollo, y cada grupo de
     la memoria, una tarjeta de gol por ejercicio;
  6. que cada mazo del Anki trae sus tarjetas, y que cada tarjeta se pinta
     sin delatar la respuesta en el frente.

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
    } else if (c[0] === 'pasadas') {
      if (c.length > 1 && !prueba(c[1]) && !pasada(c[1])) fallos.push(nombre + ': enlace a prueba/problema inexistente #/' + m[1]);
    } else if (c[0] === 'anki') {
      if (c.length > 1 && !MAZOS.some(function (m) { return m.id === c[1]; }))
        fallos.push(nombre + ': enlace a un mazo inexistente #/' + m[1]);
    } else if (c[0] === 'memoria') {
      if (c.length === 1) continue;
      var g = grupo(c[1]);
      if (!g) fallos.push(nombre + ': enlace a un grupo inexistente #/' + m[1]);
      else if (c[2] && !g.items.some(function (r) { return r.replace(':', '-') === c[2]; }))
        fallos.push(nombre + ': ancla de gol que no está en el grupo #/' + m[1]);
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
ir('#/ejercicios', 'temario-lista');
EJERCICIOS.forEach(function (e) {
  ir('#/ejercicios/' + e.n, 'id="ej-' + e.n + '"');
  /* Cada ficha lleva su desarrollo plegado, con su pregunta y lo que se usa. */
  var h = HTML.join('\n');
  if (h.indexOf('id="des-' + e.n + '"') === -1) fallos.push('#/ejercicios/' + e.n + ': falta el desarrollo');
  else if (h.indexOf('des-herr-item') === -1 || h.indexOf('des-pregunta') === -1) fallos.push('#/ejercicios/' + e.n + ': el desarrollo no trae preguntas o su resumen');
});
TEMAS.forEach(function (t) { ir('#/ejercicios/' + t.id, 'id="tema-' + t.id + '"'); });
/* Cada visualización se alcanza por su ancla (los chips de la cabecera de la parte) */
PARTES.forEach(function (p) {
  p.bloques.forEach(function (b) {
    if (b.t !== 'fig') return;
    ir('#/materia/' + p.id + '/' + b.id, 'data-fig="' + b.fig + '"');
  });
});

/* Cada ficha del temario lleva el puente a su tarjeta de gol. */
ir('#/ejercicios', 'ej-memoria');
var hEj = HTML.join('\n');
function cuantas(h, s) { return h.split(s).length - 1; }
/* Cada ficha, con su desarrollo compacto plegado. */
if (cuantas(hEj, 'class="compacto-plegado"') !== EJERCICIOS.length)
  fallos.push('#/ejercicios: ' + cuantas(hEj, 'class="compacto-plegado"') + ' desarrollos compactos para ' + EJERCICIOS.length + ' ejercicios');
EJERCICIOS.forEach(function (e) {
  var g = grupoDe('ej:' + e.n);
  if (!g) fallos.push('ejercicio ' + e.n + ': no está en ningún grupo de la memoria');
  else if (hEj.indexOf('href="#/memoria/' + g.id + '/ej-' + e.n + '"') === -1) fallos.push('#/ejercicios: la ficha ' + e.n + ' no enlaza a su tarjeta de gol');
});

/* Pruebas pasadas: la pantalla, cada prueba y cada problema con su desarrollo. */
ir('#/pasadas', 'pp-resumen');
var hPP = HTML.join('\n');
if (cuantas(hPP, 'class="compacto-plegado"') !== PASADAS.length)
  fallos.push('#/pasadas: ' + cuantas(hPP, 'class="compacto-plegado"') + ' desarrollos compactos para ' + PASADAS.length + ' problemas');
PRUEBAS.forEach(function (p) { ir('#/pasadas/' + p.id, 'id="prueba-' + p.id + '"'); });
PASADAS.forEach(function (p) {
  ir('#/pasadas/' + p.id, 'id="pp-' + p.id + '"');
  var h = HTML.join('\n');
  if (h.indexOf('id="des-pp-' + p.id + '"') === -1) fallos.push('#/pasadas/' + p.id + ': falta el desarrollo');
  if (h.indexOf('#/memoria/') === -1) fallos.push('#/pasadas/' + p.id + ': no enlaza a su tarjeta de gol');
});

/* Memoria: el panorama, cada grupo (con una tarjeta por ejercicio) y cada ancla. */
ir('#/memoria', 'me-mapa');
GRUPOS.forEach(function (g) {
  ir('#/memoria/' + g.id, 'me-formula');
  var h = HTML.join('\n');
  g.items.forEach(function (r) {
    if (h.indexOf('id="gol-' + r.replace(':', '-') + '"') === -1) fallos.push('#/memoria/' + g.id + ': falta la tarjeta de ' + r);
  });
  if (h.indexOf('me-tapar') === -1) fallos.push('#/memoria/' + g.id + ': falta el botón de tapar');
  /* Una caja de desarrollo compacto por tarjeta, a la vista. */
  if (cuantas(h, 'class="compacto"') !== g.items.length)
    fallos.push('#/memoria/' + g.id + ': ' + cuantas(h, 'class="compacto"') + ' desarrollos compactos para ' + g.items.length + ' tarjetas');
  g.items.forEach(function (r) { ir('#/memoria/' + g.id + '/' + r.replace(':', '-'), 'id="gol-' + r.replace(':', '-') + '"'); });
});

/* Anki: cada mazo con sus tarjetas; cada tarjeta, sin la respuesta al frente. */
var nAnki = { todos: EJERCICIOS.length + PASADAS.length, propuestos: EJERCICIOS.length, pasadas: PASADAS.length };
MAZOS.forEach(function (m) {
  if (m.refs.length !== nAnki[m.id]) fallos.push('anki: el mazo ' + m.id + ' trae ' + m.refs.length + ' tarjetas, no ' + nAnki[m.id]);
  ir(m.ruta, 'anki-carta');
  if (HTML.join('\n').indexOf('Quedan\u00a0' + m.refs.length + ' ') === -1) fallos.push(m.ruta + ': no empieza con las ' + m.refs.length + ' tarjetas del mazo');
});
ir('#/anki/todos', 'anki-carta');
ir('#/anki/no-existe', 'vacio');
MAZOS[0].refs.forEach(function (r) {
  var h = cartaHTML(r);
  revisar('anki ' + r, h, 'anki-num');
  var frente = h.split('anki-dorso')[0];
  var delata = frente.match(/\b(I2|Examen|Interrogaci\S*|20(?:20|21)|[Pp]ropuest\S*|P\d+)\b/);
  if (delata) fallos.push('anki ' + r + ': el frente delata la respuesta ("' + delata[0] + '")');
});
/* En la I3 no hay gemelos (ningún problema pasado repite un enunciado del
   temario): ninguna tarjeta debe anunciar uno. */
MAZOS[0].refs.forEach(function (r) {
  if (cartaHTML(r).indexOf('anki-gemelo') !== -1) fallos.push('anki ' + r + ': anuncia un gemelo que no existe');
});

/* Redirecciones y rutas que no existen */
ir('#/memoria/Z', 'vacio');
ir('#/pasadas/no-existe', 'pp-resumen');
ir('#/ref/teo-3.11', 'Teorema fundamental del cálculo');
if (location.hash !== '#/materia/3-3/teo-3.11') fallos.push('#/ref/teo-3.11 no redirige a su parte (queda en ' + location.hash + ')');
/* Y uno del Cap. 6, cuyo número choca con uno del Cap. 3. */
ir('#/ref/c6-teo-1.5', 'Hahn');
if (location.hash !== '#/materia/5-3/c6-teo-1.5') fallos.push('#/ref/c6-teo-1.5 no redirige a su parte (queda en ' + location.hash + ')');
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
        'content/pasadas.js': ['PRUEBAS', 'PASADAS', 'prueba', 'pasada'],
        'content/memoria.js': ['GRUPOS', 'grupo', 'grupoDe'],
        'js/views/anki.js': ['MAZOS', 'cartaHTML'],
    }, 'bundle_vistas.js')
    print(f"vistas: {d['pintadas']} pantallas pintadas")
    for f in d['FALLOS']:
        print('  FALLO', f)
    print('OK' if not d['FALLOS'] else f"{len(d['FALLOS'])} FALLOS")
    return 0 if not d['FALLOS'] else 1


if __name__ == '__main__':
    sys.exit(main())
