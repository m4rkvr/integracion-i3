#!/usr/bin/env python3
"""El contenido, comprobado contra sí mismo y contra el libro.

Aquí no se pinta nada: se cargan los datos de content/ y se comprueba que
todo lo que se cita existe, que no falta ningún resultado numerado del
Cap. 3, que cada ejercicio presente (hoy ninguno: el profesor aún no los da)
está en un tema del temario y tiene su desarrollo completo (partes con pregunta, lo que se usa y pasos), que las
fórmulas cierran sus `$` y que ningún comando de TeX es una errata.

    python3 pruebas/probar_contenido.py
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motor

# Los resultados numerados del Cap. 3 de Stein–Shakarchi, sacados del
# libro (texto del PDF, grep de Theorem/Proposition/Lemma/Corollary). Si uno
# falta en la materia, esto lo dice.
CANON = [
    'teorema 1.1', 'lema 1.2', 'teorema 1.3', 'teorema 1.4', 'corolario 1.5',
    'corolario 1.6', 'corolario 1.7',
    'teorema 2.1', 'lema 2.2', 'teorema 2.3',
    'teorema 3.1', 'lema 3.2', 'teorema 3.3', 'teorema 3.4', 'lema 3.5',
    'corolario 3.6', 'corolario 3.7', 'teorema 3.8', 'lema 3.9', 'corolario 3.10',
    'teorema 3.11', 'lema 3.12', 'lema 3.13', 'teorema 3.14',
    'teorema 4.1', 'proposicion 4.2', 'teorema 4.3', 'teorema 4.4', 'proposicion 4.5',
    'lema 4.6', 'proposicion 4.7', 'teorema 4.8',
]

# Comandos de TeX que aparecen en el contenido y se han revisado a mano.
# Uno nuevo que no esté aquí hace fallar la prueba: o es una errata
# (\infy, \varespilon) o hay que añadirlo tras comprobar que MathJax lo
# conoce. Las macros propias están en index.html y se listan aparte.
TEX_REVISADOS = set('''
alpha beta chi delta Delta displaystyle dots cdots ldots emptyset varnothing
varepsilon eta xi pi varphi psi le ge leq geq neq to infty int sum
bigcup bigcap cup cap subset supset times mathcal mathbb mathrm operatorname
sup inf lim liminf limsup max min det text frac left right big Big tilde hat
overline underline nearrow searrow triangle tag quad qquad in notin cdot
begin end cases log cos sin exp setminus mid colon prod partial approx
Phi uparrow downarrow ell mapsto pm prec
iff Rightarrow rho theta gamma sqrt arctan Psi equiv longrightarrow not sim
Gamma Omega bar dfrac epsilon lesssim ne ni overset rm substack varepsilon
norm lesssim leq le sum limits atop ln omega tilde big Big bigg Bigg gg ll epsilon circ
'''.split())
MACROS_PROPIAS = {'R', 'N', 'Q', 'Z', 'C', 'abs', 'norm', 'Rd'}

SONDA = r"""
var fallos = [];
function falla(m) { fallos.push(m); }

/* Todas las cadenas md del contenido, con dónde viven. */
var textos = [];
function recoger(obj, donde) {
  if (typeof obj === 'string') { textos.push({ s: obj, donde: donde }); return; }
  if (Array.isArray(obj)) { obj.forEach(function (x, i) { recoger(x, donde + '[' + i + ']'); }); return; }
  if (obj && typeof obj === 'object') for (var k in obj) {
    if (k === 'seccion') continue;          // back-reference en PARTES
    recoger(obj[k], donde + '.' + k);
  }
}
SECCIONES.forEach(function (s) { recoger(s, s.id); });
EJERCICIOS.forEach(function (e) { recoger(e, 'ej' + e.n); });
DESARROLLOS.forEach(function (d) { recoger(d, 'desarrollo ' + d.n); });
TEMAS.forEach(function (t) { recoger(t, 'tema ' + t.id); });

/* ---- ids únicos ---- */
var vistos = {};
PARTES.forEach(function (p) {
  if (vistos[p.id]) falla('id repetido: ' + p.id);
  vistos[p.id] = 1;
  p.bloques.forEach(function (b, i) {
    if (!b.id) return;
    if (vistos[b.id]) falla('id repetido: ' + b.id + ' (en ' + p.id + ')');
    vistos[b.id] = 1;
  });
});

/* ---- cada bloque, con sus campos ---- */
var TIPOS = { h: ['txt'], p: ['md'], quote: ['md'], def: ['id', 'nombre', 'md'],
  thm: ['id', 'kind', 'enunciado'], ejemplo: ['titulo', 'md'], nota: ['tono', 'md'],
  tabla: ['cols', 'filas'], fig: ['fig', 'titulo', 'md'] };
var TONOS = { idea: 1, trampa: 1, metodo: 1 };
var usadas = {};
PARTES.forEach(function (p) {
  ['id', 'num', 'titulo', 'resumen'].forEach(function (c) {
    if (!p[c]) falla('parte ' + p.id + ': falta "' + c + '"');
  });
  if (!p.bloques || !p.bloques.length) falla('parte ' + p.id + ': sin bloques');
  p.bloques.forEach(function (b, i) {
    var donde = p.id + '[' + i + ']';
    if (!TIPOS[b.t]) { falla(donde + ': tipo de bloque desconocido "' + b.t + '"'); return; }
    TIPOS[b.t].forEach(function (c) { if (!b[c]) falla(donde + ' (' + b.t + '): falta "' + c + '"'); });
    if (b.t === 'thm' && !KINDS[b.kind]) falla(donde + ': kind desconocido "' + b.kind + '"');
    if (b.t === 'nota' && !TONOS[b.tono]) falla(donde + ': tono desconocido "' + b.tono + '"');
    if (b.t === 'fig') {
      if (!FIGURAS[b.fig]) falla(donde + ': la figura "' + b.fig + '" no existe en js/viz/figuras.js');
      if (b.uso !== undefined && !b.uso) falla(donde + ': «uso» vacío');
      usadas[b.fig] = (usadas[b.fig] || 0) + 1;
    }
    if (b.t === 'tabla') b.filas.forEach(function (f, j) {
      if (f.length !== b.cols.length) falla(donde + ': la fila ' + j + ' no tiene ' + b.cols.length + ' celdas');
    });
    (b.usa || []).forEach(function (u) {
      if (!REFS.has(u)) falla(donde + ' (' + (b.id || b.t) + '): "usa" apunta a "' + u + '", que no existe');
    });
    if (b.demo) b.demo.forEach(function (d, j) { if (!d) falla(donde + ': paso ' + j + ' de la demo vacío'); });
  });
});
SECCIONES.forEach(function (s) {
  ['id', 'num', 'titulo', 'bajada', 'resumen', 'dibujo'].forEach(function (c) {
    if (!s[c]) falla('sección ' + s.id + ': falta "' + c + '"');
  });
  (s.temas || []).forEach(function (t) { if (!tema(t)) falla('sección ' + s.id + ': tema "' + t + '" no existe'); });
});

/* ---- toda figura registrada se usa en la materia, y una sola vez ---- */
Object.keys(FIGURAS).forEach(function (k) {
  if (!usadas[k]) falla('la figura "' + k + '" está en js/viz/ pero ninguna parte la usa');
  else if (usadas[k] > 1) falla('la figura "' + k + '" se usa ' + usadas[k] + ' veces');
});

/* ---- los resultados del libro, todos ---- */
var hay = {};
REFS.forEach(function (e) {
  var b = e.bloque;
  if (b.t === 'thm' && b.num) hay[b.kind + ' ' + b.num] = 1;
});
CANON.forEach(function (c) { if (!hay[c]) falla('falta en la materia: ' + c); });
Object.keys(hay).forEach(function (k) {
  if (CANON.indexOf(k) === -1) falla('resultado numerado que no está en el libro: ' + k);
});

/* ---- referencias [[...]] en todo el texto ---- */
textos.forEach(function (t) {
  var re = /\[\[([^\]|]+)(\|[^\]]+)?\]\]/g, m;
  while ((m = re.exec(t.s))) {
    var id = m[1];
    if (id.indexOf('ej:') === 0) {
      if (!ejercicio(id.slice(3))) falla(t.donde + ': [[' + id + ']] no es un ejercicio');
    } else if (!REFS.has(id)) {
      falla(t.donde + ': [[' + id + ']] no existe');
    }
  }
});

/* ---- ejercicios y temario ---- */
var numeros = {};
EJERCICIOS.forEach(function (e) {
  if (numeros[e.n]) falla('el ejercicio ' + e.n + ' está repetido');
  numeros[e.n] = 1;
});
EJERCICIOS.forEach(function (e) {
  if (!tema(e.tema)) falla('ejercicio ' + e.n + ': tema "' + e.tema + '" no existe');
  if (!e.titulo || !e.md) falla('ejercicio ' + e.n + ': sin título o sin enunciado');
  if (!e.usa || !e.usa.length) falla('ejercicio ' + e.n + ': no enlaza a ninguna materia');
  (e.usa || []).forEach(function (u) {
    if (!REFS.has(u) && !parte(u)) falla('ejercicio ' + e.n + ': "usa" apunta a "' + u + '", que no existe');
  });
});
TEMAS.forEach(function (t) {
  t.partes.forEach(function (p) { if (!parte(p)) falla('tema ' + t.id + ': la parte "' + p + '" no existe'); });
});
/* ---- desarrollos: uno por ejercicio, y completos ---- */
var conDes = {};
DESARROLLOS.forEach(function (d) {
  var donde = 'desarrollo ' + d.n;
  if (!ejercicio(d.n)) falla(donde + ': no hay ejercicio ' + d.n);
  if (conDes[d.n]) falla(donde + ': repetido');
  conDes[d.n] = 1;
  if (!d.idea) falla(donde + ': sin "idea"');
  if (!d.partes || !d.partes.length) { falla(donde + ': sin partes'); return; }
  var ets = {};
  d.partes.forEach(function (p, i) {
    var dp = donde + ' parte ' + (p.et || i);
    ['et', 'titulo', 'pregunta'].forEach(function (c) { if (!p[c]) falla(dp + ': falta "' + c + '"'); });
    if (ets[p.et]) falla(dp + ': etiqueta repetida');
    ets[p.et] = 1;
    if (!p.herramientas || !p.herramientas.length) falla(dp + ': sin "herramientas" (el mini resumen de lo que se usa)');
    (p.herramientas || []).forEach(function (h, j) {
      if (!h.md) falla(dp + ': la herramienta ' + j + ' no tiene texto');
      if (h.ref && !REFS.has(h.ref)) falla(dp + ': la herramienta apunta a "' + h.ref + '", que no existe');
      if (!h.ref && !h.nombre) falla(dp + ': la herramienta ' + j + ' no tiene ni "ref" ni "nombre"');
    });
    if (!p.pasos || !p.pasos.length) falla(dp + ': sin pasos');
    (p.pasos || []).forEach(function (x, j) {
      if (!x) falla(dp + ': paso ' + j + ' vacío');
      /* Un paso que empieza por «1. » lo leería md() como una lista numerada. */
      if (/^\s*\d+[.)]\s/.test(x)) falla(dp + ': el paso ' + j + ' empieza como una lista numerada');
    });
  });
  /* O todas las partes son del enunciado —(a), (b)…— o todas son nuestras (1, 2…). */
  var conLetra = d.partes.filter(function (p) { return /^\(/.test(p.et || ''); }).length;
  if (conLetra && conLetra !== d.partes.length) falla(donde + ': mezcla partes del enunciado y partes nuestras');
});
EJERCICIOS.forEach(function (e) { if (!conDes[e.n]) falla('el ejercicio ' + e.n + ' no tiene desarrollo'); });

/* ---- fórmulas: $ y $$ cerrados, y comandos de TeX conocidos ---- */
var comandos = {};
textos.forEach(function (t) {
  var s = t.s.replace(/\\\$/g, '');
  var dd = s.split('$$').length - 1;
  if (dd % 2) { falla(t.donde + ': $$ sin cerrar'); return; }
  var sin = s.replace(/\$\$[\s\S]*?\$\$/g, '');
  if ((sin.split('$').length - 1) % 2) falla(t.donde + ': $ sin cerrar -> ' + sin.slice(0, 90));
  var mates = s.match(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g) || [];
  mates.forEach(function (f) {
    var re = /\\([A-Za-z]+)/g, m;
    while ((m = re.exec(f))) comandos[m[1]] = comandos[m[1]] || t.donde;
    var ab = (f.match(/\{/g) || []).length - (f.match(/\\\{/g) || []).length;
    var ce = (f.match(/\}/g) || []).length - (f.match(/\\\}/g) || []).length;
    if (ab !== ce) falla(t.donde + ': llaves desbalanceadas en ' + f.slice(0, 80));
  });
});

return JSON.stringify({ FALLOS: fallos, COMANDOS: comandos, textos: textos.length });
"""


def main():
    sonda = ('var CANON = %s;\n' % CANON) + SONDA
    d = motor.correr(sonda, {
        'content/index.js': ['SECCIONES', 'PARTES', 'REFS', 'KINDS', 'parte'],
        'content/ejercicios.js': ['EJERCICIOS', 'ejercicio'],
        'content/temario.js': ['TEMAS', 'tema'],
        'content/desarrollos.js': ['DESARROLLOS'],
        'js/viz/figuras.js': ['FIGURAS'],
    }, 'bundle_contenido.js')

    fallos = list(d['FALLOS'])
    for cmd, donde in sorted(d['COMANDOS'].items()):
        if cmd not in TEX_REVISADOS and cmd not in MACROS_PROPIAS:
            fallos.append(f'{donde}: comando de TeX sin revisar \\{cmd} (¿errata?)')

    print(f"contenido: {d['textos']} textos revisados")
    for f in fallos:
        print('  FALLO', f)
    print('OK' if not fallos else f'{len(fallos)} FALLOS')
    return 0 if not fallos else 1


if __name__ == '__main__':
    sys.exit(main())
