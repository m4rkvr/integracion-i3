#!/usr/bin/env python3
"""La versión Duna, arrancada entera contra el DOM de mentira, ruta a ruta.

Igual que probar_vistas.py para la clásica —sin `undefined`, sin titulares
vacíos, todos los enlaces internos llevan a algo que existe, cada pantalla
pinta lo suyo— y además lo propio de Duna, que son las TRANSICIONES. Tras
cada navegación se avanza el reloj hasta que todo se asienta y se exige:

  1. que la vista nueva se haya pintado EXACTAMENTE una vez;
  2. que no quede ninguna transición en curso ni la capa de la tormenta
     atrapando clics;
  3. que no se acumulen tareas en el bucle de animación (una vista que se
     desmonta y deja su tarea girando es un fallo que no se ve y gasta
     batería para siempre).

Y tres casos aparte: dos navegaciones seguidas (gana la última), el modo de
movimiento reducido (fundido, nunca tormenta) y el camino con la API de
View Transitions (una falsa que llama al callback y termina).

    python3 pruebas/probar_duna_vistas.py
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motor
from duna_entorno import ENTORNO_DUNA

SONDA = r"""
var fallos = [];
var resolver = __mod_js_router_js.resolver;
var est = __mod_duna_js_transiciones_js.estadisticas;
var tareas = __mod_duna_js_reloj_js.activas;
var vistaNodo = document.getElementById('vista');
var capa = document.getElementById('tormenta');
var pintadas = 0;

function idsDeParte(p) { var s = {}; p.bloques.forEach(function (b) { if (b.id) s[b.id] = 1; }); return s; }

function revisarEnlaces(nombre, html) {
  var re = /href="#\/([^"]*)"/g, m;
  while ((m = re.exec(html))) {
    var c = m[1].split('/');
    if (c[0] === '' || (c.length === 1 && (c[0] === 'materia' || c[0] === 'ejercicios'))) continue;
    if (c[0] === 'ref') { if (!REFS.has(decodeURIComponent(c[1]))) fallos.push(nombre + ': enlace roto #/' + m[1]); }
    else if (c[0] === 'materia') {
      var p = parte(c[1]);
      if (!p) fallos.push(nombre + ': etapa inexistente #/' + m[1]);
      else if (c[2] && !idsDeParte(p)[decodeURIComponent(c[2])]) fallos.push(nombre + ': ancla inexistente #/' + m[1]);
    } else if (c[0] === 'ejercicios') { if (!ejercicio(c[1]) && !tema(c[1])) fallos.push(nombre + ': ejercicio/tema inexistente #/' + m[1]); }
    else fallos.push(nombre + ': ruta que no existe #/' + m[1]);
  }
  var re2 = /data-ref="([^"]+)"/g;
  while ((m = re2.exec(html))) {
    var id = m[1];
    if (id.indexOf('ej:') === 0 ? !ejercicio(id.slice(3)) : !REFS.has(id)) fallos.push(nombre + ': data-ref a algo que no existe: ' + id);
  }
}

function revisar(nombre, html, marca) {
  pintadas++;
  if (html.length < 200) { fallos.push(nombre + ': apenas pinta nada (' + html.length + ')'); return; }
  ['undefined', 'NaN', '[object Object]'].forEach(function (x) {
    var i = html.indexOf(x);
    if (i !== -1) fallos.push(nombre + ': escribe "' + x + '" -> …' + html.slice(Math.max(0, i - 60), i + 30).replace(/\s+/g, ' ') + '…');
  });
  var vacio = html.match(/<(h[1-3]|summary|cite|button)[^>]*>\s*<\/\1>/);
  if (vacio) fallos.push(nombre + ': elemento vacío ' + vacio[0]);
  revisarEnlaces(nombre, html);
  if (marca && html.indexOf(marca) === -1) fallos.push(nombre + ': no pinta lo esperado (falta "' + marca + '")');
}

/* Una tormenta dura 1,15 s y puede retenerse 0,8 s en el pico esperando a MathJax
   (que aquí no existe): 2,6 s en fotogramas de 65 ms bastan y sobran. */
function asentar() { correr(2600, 40); }

function comprobarAsentado(nombre) {
  var e = est();
  if (e.enCurso) fallos.push(nombre + ': la transición «' + e.enCurso + '» no terminó');
  if (e.pendiente) fallos.push(nombre + ': quedó una navegación pendiente sin salir');
  if (capa.classList.contains('activa') || capa.style.pointerEvents === 'auto') fallos.push(nombre + ': la capa de la tormenta sigue atrapando clics');
}

var ultimaParte = null;
function ir(hash, marca) {
  var antes = est().pintadas;
  var trozos = hash.replace(/^#\//, '').split('/');
  var mismaEtapa = trozos[0] === 'materia' && trozos[2] && ultimaParte === trozos[1];
  location.hash = hash;
  try { resolver(); asentar(); }
  catch (e) { fallos.push(hash + ': REVIENTA -> ' + (e && e.message)); return; }
  comprobarAsentado(hash);
  var hechas = est().pintadas - antes;
  var esperadas = mismaEtapa ? 0 : 1;
  if (hechas !== esperadas) fallos.push(hash + ': pintó ' + hechas + ' veces (esperaba ' + esperadas + ')');
  ultimaParte = trozos[0] === 'materia' && trozos[1] ? trozos[1] : null;
  revisar(hash, vistaNodo.innerHTML, marca);
}

/* El arranque ya pintó la portada, sin transición. */
asentar();
if (est().pintadas !== 1) fallos.push('arranque: pintó ' + est().pintadas + ' veces');
revisar('arranque', vistaNodo.innerHTML, 'po-entrar');

ir('#/materia', 'mp-hito');
PARTES.forEach(function (p) { ir('#/materia/' + p.id, 'le-titulo'); });
REFS.forEach(function (e, id) { ir('#/materia/' + e.parte.id + '/' + id, e.parte.num); });
PARTES.forEach(function (p) {
  p.bloques.forEach(function (b) { if (b.t === 'fig') ir('#/materia/' + p.id + '/' + b.id, 'data-fig="' + b.fig + '"'); });
});
ir('#/ejercicios', 'ex-pestana');
EJERCICIOS.forEach(function (e) {
  ir('#/ejercicios/' + e.n, 'id="ej-' + e.n + '"');
  if (vistaNodo.innerHTML.indexOf('id="des-' + e.n + '"') === -1) fallos.push('#/ejercicios/' + e.n + ': la tarjeta no trae su desarrollo');
});
TEMAS.forEach(function (t) { ir('#/ejercicios/' + t.id, 'id="tema-' + t.id + '"'); });
ir('#/', 'po-entrar');

/* Redirecciones y rutas que no existen */
ir('#/ref/teo-3.11', 'Teorema fundamental del cálculo');
if (location.hash !== '#/materia/3-3/teo-3.11') fallos.push('#/ref/teo-3.11 no redirige a su etapa (queda en ' + location.hash + ')');
ir('#/ruta/que/no/existe', 'po-entrar');
ir('#/materia/9-9', 'vacio');
ir('#/ref/no-existe', 'mp-hito');

/* Dos navegaciones seguidas: gana la última y no queda nada colgando. */
location.hash = '#/materia/1-1'; resolver();
correr(200, 12);
location.hash = '#/materia/4-3'; resolver();
asentar();
comprobarAsentado('doble navegación');
if (vistaNodo.innerHTML.indexOf('La desigualdad isoperim') === -1) fallos.push('doble navegación: no quedó pintada la última etapa (4.3)');

/* Tareas del bucle: tras tanto ir y venir, solo las fijas (escena y medidor). */
if (tareas() > 3) fallos.push('quedan ' + tareas() + ' tareas en el bucle de animación (¿una vista que no se limpia?)');

/* Movimiento reducido: fundido, nunca tormenta. */
__reducido = true;
location.hash = '#/ejercicios'; resolver();
correr(50, 3);
if (capa.classList.contains('activa')) fallos.push('movimiento reducido: salió la tormenta');
asentar();
comprobarAsentado('movimiento reducido');
if (vistaNodo.innerHTML.indexOf('ex-pestana') === -1) fallos.push('movimiento reducido: no pintó los ejercicios');
__reducido = false;

/* Con View Transitions (una falsa que llama al callback y termina al momento). */
var vtLlamadas = 0;
document.startViewTransition = function (cb) {
  vtLlamadas++;
  cb();
  return { finished: { then: function (ok) { ok(); } } };
};
location.hash = '#/materia/2-1'; resolver(); asentar();
location.hash = '#/materia/2-2'; resolver(); asentar();
comprobarAsentado('view transitions');
if (!vtLlamadas) fallos.push('view transitions: el viaje entre etapas no usó la API');
if (document.documentElement.dataset.viaje) fallos.push('view transitions: quedó puesto data-viaje');
if (vistaNodo.innerHTML.indexOf('Convergencia puntual') === -1) fallos.push('view transitions: no pintó la etapa 2.2');
delete document.startViewTransition;

__errores.forEach(function (e) { fallos.push('error en segundo plano: ' + e); });
return JSON.stringify({ FALLOS: fallos, pintadas: pintadas });
"""


def main():
    d = motor.correr(SONDA, {
        'content/index.js': ['PARTES', 'REFS', 'parte'],
        'content/ejercicios.js': ['EJERCICIOS', 'ejercicio'],
        'content/temario.js': ['TEMAS', 'tema'],
    }, 'bundle_duna_vistas.js', entrada='duna/js/app.js', entorno=ENTORNO_DUNA)
    print(f"duna · vistas: {d['pintadas']} pantallas pintadas")
    for f in d['FALLOS']:
        print('  FALLO', f)
    print('OK' if not d['FALLOS'] else f"{len(d['FALLOS'])} FALLOS")
    return 0 if not d['FALLOS'] else 1


if __name__ == '__main__':
    sys.exit(main())
