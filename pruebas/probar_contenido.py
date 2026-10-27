#!/usr/bin/env python3
"""El contenido, comprobado contra sí mismo y contra el libro.

Aquí no se pinta nada: se cargan los datos de content/ y se comprueba que
todo lo que se cita existe, que no falta ningún resultado numerado del
Cap. 3 ni de lo que se trae del Cap. 6, que toda figura registrada se usa
una vez, que los 16 ejercicios están y en su tema, que cada uno tiene su
desarrollo completo (partes con pregunta, lo que se usa y pasos), que las
fórmulas cierran sus `$` y que ningún comando de TeX es una errata.

Y lo de las pruebas pasadas y la memoria: cada problema pasado con su
desarrollo completo, los puntos de cada prueba cuadran con la pauta (lo
que entra más lo que no suma el total), el veredicto de cada «cierto o
falso» es el que dice su desarrollo, cada ejercicio está en UN grupo con
su tarjeta de gol, y los gemelos coinciden con los `gemelo` de las pruebas
(en la I3 no hay ninguno). Y el formulario: todos los numerados del
temario, en el orden del libro, abreviado con su leyenda.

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
    # Del Cap. 6, lo que pide el temario de la I3 (§1 y §3.3): llevan `cap: 6`.
    'c6 teorema 1.1', 'c6 teorema 1.2', 'c6 proposicion 1.3', 'c6 lema 1.4',
    'c6 teorema 1.5', 'c6 proposicion 1.6', 'c6 teorema 3.5',
]

# El formulario trae lo que pide el temario: todo lo anterior salvo §4 del
# Cap. 3 (curvas rectificables, que no entra en la I3), en el mismo orden.
CANON_FORMULARIO = [c for c in CANON if not c.split(' ')[-1].startswith('4.')]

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
mu nu sigma Sigma lambda lfloor rfloor tfrac iint xrightarrow leftrightarrow Leftarrow
exists forall therefore mp subseteq supseteq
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
PASADAS.forEach(function (p) { recoger(p, 'pasada ' + p.id); });
FUERA.forEach(function (f, i) { recoger(f, 'fuera[' + i + ']'); });
GRUPOS.forEach(function (g) { recoger(g, 'grupo ' + g.id); });
recoger(GOLES, 'goles');
recoger(PARENTESCOS, 'parentescos');
recoger(METODO, 'metodo');
recoger(HERRAMIENTAS, 'herramientas');
recoger(COMPACTOS, 'compactos');
recoger(CITAS, 'citas');
recoger(FORMULARIO, 'formulario');
recoger(ABREVIATURAS, 'abreviaturas');

/* «teorema 1.5», o «c6 teorema 1.5» si el resultado es del Cap. 6. */
function clave(b) { return (b.cap ? 'c' + b.cap + ' ' : '') + b.kind + ' ' + b.num; }

/* 'ej:8' o 'pp:ex-2020-p2' → el objeto, o null. */
function itemDe(ref) {
  if (typeof ref !== 'string') return null;
  if (ref.indexOf('ej:') === 0) return ejercicio(ref.slice(3));
  if (ref.indexOf('pp:') === 0) return pasada(ref.slice(3));
  return null;
}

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
  if (b.t === 'thm' && b.num) hay[clave(b)] = 1;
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
    } else if (id.indexOf('pp:') === 0) {
      if (!pasada(id.slice(3))) falla(t.donde + ': [[' + id + ']] no es un problema de una prueba pasada');
    } else if (!REFS.has(id)) {
      falla(t.donde + ': [[' + id + ']] no existe');
    }
  }
});

/* ---- ejercicios y temario ---- */
for (var n = 1; n <= 16; n++) if (!ejercicio(n)) falla('falta el ejercicio ' + n);
if (EJERCICIOS.length !== 16) falla('hay ' + EJERCICIOS.length + ' ejercicios y el temario tiene 16');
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
  if (!EJERCICIOS.some(function (e) { return e.tema === t.id; })) falla('tema ' + t.id + ' sin ejercicios');
  t.partes.forEach(function (p) { if (!parte(p)) falla('tema ' + t.id + ': la parte "' + p + '" no existe'); });
});
/* El reparto del temario oficial: 1-6 (I), 7-12 (II), 13-15 (III), 16 (IV). */
var REPARTO = { I: [1, 6], II: [7, 12], III: [13, 15], IV: [16, 16] };
EJERCICIOS.forEach(function (e) {
  var r = REPARTO[e.tema];
  if (r && (e.n < r[0] || e.n > r[1])) falla('ejercicio ' + e.n + ' está en el tema ' + e.tema + ', y el temario lo pone en otro');
});

/* ---- desarrollos: uno por ejercicio, y completos ---- */
var conDes = {};
DESARROLLOS.forEach(function (d) {
  var donde = 'desarrollo ' + d.n;
  if (!ejercicio(d.n)) falla(donde + ': no hay ejercicio ' + d.n);
  if (conDes[d.n]) falla(donde + ': repetido');
  conDes[d.n] = 1;
  revisarDesarrollo(d, donde);
});
EJERCICIOS.forEach(function (e) { if (!conDes[e.n]) falla('el ejercicio ' + e.n + ' no tiene desarrollo'); });

/* Un desarrollo completo: estrategia, y partes con pregunta, lo que se usa y pasos.
   Lo comparten los del temario y los de las pruebas pasadas. */
function revisarDesarrollo(d, donde) {
  if (!d) { falla(donde + ': no hay desarrollo'); return; }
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
}

/* ---- pruebas pasadas ---- */
var idsPP = {};
PRUEBAS.forEach(function (pr) {
  ['id', 'sigla', 'corto', 'nombre', 'semestre', 'total'].forEach(function (c) { if (!pr[c]) falla('prueba ' + pr.id + ': falta "' + c + '"'); });
});
PASADAS.forEach(function (p) {
  var donde = 'pasada ' + p.id;
  if (idsPP[p.id]) falla(donde + ': id repetido');
  idsPP[p.id] = 1;
  if (!prueba(p.prueba)) falla(donde + ': la prueba "' + p.prueba + '" no existe');
  ['num', 'puntos', 'tema', 'titulo', 'md'].forEach(function (c) { if (!p[c]) falla(donde + ': falta "' + c + '"'); });
  /* El id dice de dónde es: <prueba>-p<n><parte>. */
  var esperado = p.prueba + '-' + String(p.num).toLowerCase() + (p.parte ? p.parte.replace(/[()]/g, '') : '');
  if (p.id !== esperado) falla(donde + ': el id no cuadra con su prueba, número y parte (esperaba ' + esperado + ')');
  if (!tema(p.tema)) falla(donde + ': tema "' + p.tema + '" no existe');
  if (!p.usa || !p.usa.length) falla(donde + ': no enlaza a ninguna materia');
  (p.usa || []).forEach(function (u) { if (!REFS.has(u) && !parte(u)) falla(donde + ': "usa" apunta a "' + u + '", que no existe'); });
  if (p.gemelo && !ejercicio(p.gemelo)) falla(donde + ': el gemelo ' + p.gemelo + ' no es un ejercicio');
  revisarDesarrollo(p.des, donde);
  /* Un «cierto o falso»: el veredicto es el que abre su desarrollo. */
  if (p.veredicto) {
    if (p.veredicto !== 'Cierto' && p.veredicto !== 'Falso') falla(donde + ': veredicto "' + p.veredicto + '"');
    else if (!p.des || (p.des.idea || '').indexOf('**' + p.veredicto + '.**') !== 0)
      falla(donde + ': el desarrollo no abre con «**' + p.veredicto + '.**»');
  }
});
FUERA.forEach(function (f, i) {
  if (!prueba(f.prueba)) falla('fuera[' + i + ']: la prueba "' + f.prueba + '" no existe');
  ['num', 'puntos', 'titulo', 'porque'].forEach(function (c) { if (!f[c]) falla('fuera[' + i + ']: falta "' + c + '"'); });
});
/* Lo que entra más lo que no entra es la prueba entera. */
PRUEBAS.forEach(function (pr) {
  var s = 0;
  PASADAS.forEach(function (p) { if (p.prueba === pr.id) s += p.puntos; });
  FUERA.forEach(function (f) { if (f.prueba === pr.id) s += f.puntos; });
  if (s !== pr.total) falla('prueba ' + pr.id + ': los puntos suman ' + s + ' y la prueba tiene ' + pr.total);
});

/* ---- memoria ---- */
var HERR = {};
HERRAMIENTAS.forEach(function (h) {
  if (HERR[h.id]) falla('herramienta ' + h.id + ': repetida');
  HERR[h.id] = 0;
  if (!h.corto || !h.nombre) falla('herramienta ' + h.id + ': sin nombre');
  if (['I', 'II', 'III', 'IV'].indexOf(h.tema) === -1) falla('herramienta ' + h.id + ': tema "' + h.tema + '"');
  if (h.ref && !REFS.has(h.ref)) falla('herramienta ' + h.id + ': ref "' + h.ref + '" no existe');
  if (h.nombre.indexOf('$') !== -1) falla('herramienta ' + h.id + ': el nombre va sin TeX (sale en un title)');
});
var enGrupo = {};
GRUPOS.forEach(function (g) {
  var donde = 'grupo ' + g.id;
  ['id', 'nombre', 'titulo', 'mantra', 'imagen', 'cadena', 'parentesco'].forEach(function (c) { if (!g[c]) falla(donde + ': falta "' + c + '"'); });
  ['detector', 'esqueleto', 'trampas', 'formulas', 'items'].forEach(function (c) {
    if (!g[c] || !g[c].length) falla(donde + ': "' + c + '" vacío');
  });
  (g.formulas || []).forEach(function (f, i) {
    if (!f.nombre || !f.tex || !f.cuando) falla(donde + ': la fórmula ' + i + ' está incompleta');
    if (f.tex && f.tex.indexOf('$$') !== 0) falla(donde + ': la fórmula ' + i + ' no va en display');
    if (f.ref && !REFS.has(f.ref)) falla(donde + ': la fórmula ' + i + ' cita "' + f.ref + '", que no existe');
  });
  (g.items || []).forEach(function (r) {
    if (!itemDe(r)) falla(donde + ': "' + r + '" no es un ejercicio ni un problema pasado');
    if (enGrupo[r]) falla(donde + ': "' + r + '" ya está en el grupo ' + enGrupo[r]);
    enGrupo[r] = g.id;
  });
});
EJERCICIOS.forEach(function (e) { if (!enGrupo['ej:' + e.n]) falla('el ejercicio ' + e.n + ' no está en ningún grupo'); });
PASADAS.forEach(function (p) { if (!enGrupo['pp:' + p.id]) falla('la pasada ' + p.id + ' no está en ningún grupo'); });
Object.keys(GOLES).forEach(function (r) {
  var go = GOLES[r], donde = 'gol ' + r;
  if (!enGrupo[r]) falla(donde + ': no es un ejercicio de ningún grupo');
  ['tener', 'jugada', 'h'].forEach(function (c) { if (!go[c] || !go[c].length) falla(donde + ': "' + c + '" vacío'); });
  if (!go.gol || go.gol.indexOf('$') === -1) falla(donde + ': el gol no trae su fórmula');
  if (!go.ojo) falla(donde + ': sin "ojo"');
  (go.h || []).forEach(function (h) {
    if (!(h in HERR)) falla(donde + ': la herramienta "' + h + '" no existe');
    else HERR[h]++;
  });
  (go.jugada || []).forEach(function (x, j) { if (/^\s*\d+[.)]\s/.test(x)) falla(donde + ': el paso ' + j + ' empieza como una lista numerada'); });
});
Object.keys(enGrupo).forEach(function (r) { if (!GOLES[r]) falla('"' + r + '" no tiene tarjeta de gol'); });
Object.keys(HERR).forEach(function (h) { if (!HERR[h]) falla('la herramienta "' + h + '" no la usa ningún ejercicio'); });
PARENTESCOS.forEach(function (p, i) {
  var donde = 'parentesco ' + i;
  if (p.tipo !== 'gemelos' && p.tipo !== 'primos') falla(donde + ': tipo "' + p.tipo + '"');
  if (!p.items || p.items.length < 2) falla(donde + ': menos de dos ejercicios');
  (p.items || []).forEach(function (r) { if (!itemDe(r)) falla(donde + ': "' + r + '" no existe'); });
  if (!p.md) falla(donde + ': sin texto');
});
/* ---- desarrollos compactos: uno por ejercicio, cortos de verdad ---- */
var MAX_COMPACTO = 1200;   // caracteres de fuente; el más largo (Ej. 14) ronda los 990
Object.keys(COMPACTOS).forEach(function (r) {
  var t = COMPACTOS[r], donde = 'compacto ' + r;
  if (!itemDe(r)) falla(donde + ': no es un ejercicio ni un problema pasado');
  if (!t || !t.trim()) { falla(donde + ': vacío'); return; }
  if (t.length > MAX_COMPACTO) falla(donde + ': ' + t.length + ' caracteres; el compacto es de ' + MAX_COMPACTO + ' como mucho');
  if (t.indexOf('∎') !== -1) falla(donde + ': trae «∎», que lo pone el CSS');
});
EJERCICIOS.forEach(function (e) { if (!COMPACTOS['ej:' + e.n]) falla('el ejercicio ' + e.n + ' no tiene desarrollo compacto'); });
PASADAS.forEach(function (p) {
  var t = COMPACTOS['pp:' + p.id];
  if (!t) { falla('la pasada ' + p.id + ' no tiene desarrollo compacto'); return; }
  if (p.veredicto && t.indexOf('**' + p.veredicto + '.**') !== 0) falla('compacto pp:' + p.id + ': no abre con «**' + p.veredicto + '.**»');
});

/* ---- anotaciones de la hoja de fórmulas (las usa el PDF) ---- */
var enFormula = {};
GRUPOS.forEach(function (g) {
  (g.formulas || []).forEach(function (f, i) {
    var donde = 'grupo ' + g.id + ', fórmula ' + i;
    if (!f.en || !f.en.length) falla(donde + ': sin "en" (los compactos que la usan)');
    (f.en || []).forEach(function (r) {
      if (!itemDe(r)) falla(donde + ': "en" apunta a "' + r + '", que no existe');
      enFormula[r] = 1;
    });
  });
});
EJERCICIOS.forEach(function (e) { if (!enFormula['ej:' + e.n]) falla('el ejercicio ' + e.n + ' no usa ninguna fórmula de la hoja'); });
PASADAS.forEach(function (p) { if (!enFormula['pp:' + p.id]) falla('la pasada ' + p.id + ' no usa ninguna fórmula de la hoja'); });

/* ---- lo que citan los compactos: la lista y los textos cuadran en las dos direcciones ---- */
CITAS.forEach(function (c, i) {
  var donde = 'cita ' + (c.ref || c.nombre || i);
  if (c.ref && !REFS.has(c.ref)) falla(donde + ': ref "' + c.ref + '" no existe');
  if (!c.ref && !c.nombre) falla(donde + ': ni "ref" ni "nombre"');
  if (!c.md) falla(donde + ': sin enunciado');
  if (!c.busca || !c.busca.length) { falla(donde + ': sin "busca"'); return; }
  if (!c.en || !c.en.length) falla(donde + ': no la cita nadie');
  var cita = function (t) { return c.busca.some(function (b) { return t.indexOf(b) !== -1; }); };
  (c.en || []).forEach(function (r) {
    if (!COMPACTOS[r]) falla(donde + ': "' + r + '" no tiene compacto');
    else if (!cita(COMPACTOS[r])) falla(donde + ': el compacto ' + r + ' no la cita (busca ' + c.busca.join(' / ') + ')');
  });
  Object.keys(COMPACTOS).forEach(function (r) {
    if ((c.en || []).indexOf(r) === -1 && cita(COMPACTOS[r])) falla(donde + ': el compacto ' + r + ' la cita y no está en "en"');
  });
});

/* ---- el formulario: todos los numerados del temario, una vez cada uno, en orden ----
   Entre ellos van algunas definiciones (`Def.`); los resultados del Cap. 6
   llevan su prefijo, como en CANON. */
var enForm = {}, ordenForm = [];
/* El nombre que lleva su rótulo: el abreviado, o la sigla, o el de la materia. */
function nombreDe(x) {
  var e = REFS.get(x.ref), b = e ? e.bloque : {};
  return x.nombre || b.sigla || b.nombre || '';
}
FORMULARIO.forEach(function (x, i) {
  var donde = 'formulario[' + i + ']';
  var e = REFS.get(x.ref);
  if (!e) { falla(donde + ': ref "' + x.ref + '" no existe'); return; }
  var especie = e.bloque.t === 'def' ? 'def' : e.bloque.kind;
  if (e.bloque.t !== 'thm' && e.bloque.t !== 'def') falla(donde + ': "' + x.ref + '" no es un resultado ni una definición');
  else if (e.bloque.t === 'thm' && !e.bloque.num && e.bloque.kind !== 'observacion') falla(donde + ': "' + x.ref + '" no tiene número');
  if (enForm[x.ref]) falla(donde + ': "' + x.ref + '" repetido');
  enForm[x.ref] = 1;
  if (!x.md) falla(donde + ': sin enunciado');
  if (!ESPECIES[especie]) falla(donde + ': la clase "' + especie + '" no tiene abreviatura en ESPECIES');
  // La pista suple al nombre en la versión para anotar: va donde no lo hay, y solo ahí.
  if (!nombreDe(x) && !x.pista) falla(donde + ': "' + x.ref + '" no tiene nombre: le falta la pista');
  if (nombreDe(x) && x.pista) falla(donde + ': "' + x.ref + '" ya tiene nombre: sobra la pista');
  if (e.bloque.t === 'thm' && e.bloque.num) ordenForm.push(clave(e.bloque));
});
CANON_FORMULARIO.forEach(function (c) { if (ordenForm.indexOf(c) === -1) falla('el formulario no trae ' + c); });
if (ordenForm.join('|') !== CANON_FORMULARIO.join('|')) falla('el formulario no sigue el orden del libro');

/* ---- el formulario va abreviado: toda «palabra.» está en la leyenda, la
   leyenda se usa entera y no queda una palabra que tenga abreviatura ----
   Fuera de las fórmulas. Lo no ASCII cuenta como letra: osascript lee el
   bundle como Mac Roman y una «ó» llega como dos caracteres raros. */
var LETRA = 'A-Za-z\\u0080-\\uFFFF';
var leyenda = {}, buscas = [];
ABREVIATURAS.forEach(function (a, i) {
  if (!a.abr || !a.dice) falla('abreviaturas[' + i + ']: falta "abr" o "dice"');
  else if (a.abr.charAt(0) === '$') {
    if (!a.busca || !a.busca.length) falla('abreviaturas[' + i + ']: un símbolo necesita "busca"');
    (a.busca || []).forEach(function (b) { buscas.push(b); });
  } else a.abr.split(', ').forEach(function (t) { leyenda[t] = 0; });
});
var escritos = [];   // lo que el PDF escribe: enunciados, pistas, nombres y clases
FORMULARIO.forEach(function (x, i) {
  if (!REFS.get(x.ref)) return;
  [['md', x.md], ['pista', x.pista], ['nombre', nombreDe(x)]].forEach(function (c) {
    if (c[1]) escritos.push({ s: c[1], donde: 'formulario[' + i + '] (' + x.ref + ').' + c[0] });
  });
});
Object.keys(ESPECIES).forEach(function (k) { escritos.push({ s: ESPECIES[k], donde: 'especies.' + k }); });
var PROHIBIDAS = ['medible', 'medibles', 'acotada', 'acotadas', 'acotado', 'acotados',
  'continua', 'continuas', 'continuidad', 'discontinua', 'creciente', 'crecientes',
  'absolutamente', 'disjuntos', 'disjuntas', 'numerable', 'numerables', 'constante',
  'función', 'funciones', 'conjunto', 'conjuntos', 'punto', 'puntos', 'aproximación',
  'integrable', 'integrables', 'entonces', 'existe', 'existen', 'para todo', 'cuando',
  'casi', 'teorema', 'proposición', 'corolario', 'definición'];
var palabraAbr = new RegExp('(^|[^' + LETRA + '.])((?:[' + LETRA + ']+\\.)+)', 'g');
escritos.forEach(function (t) {
  var texto = t.s.replace(/\$[^$]*\$/g, ' '), m;
  palabraAbr.lastIndex = 0;
  while ((m = palabraAbr.exec(texto))) {
    if (!(m[2] in leyenda)) falla(t.donde + ': "' + m[2] + '" no está en la leyenda (¿o sobra un punto final?)');
    else leyenda[m[2]]++;
  }
  PROHIBIDAS.forEach(function (w) {
    if (new RegExp('(^|[^' + LETRA + '])' + w + '(?![' + LETRA + '])', 'i').test(texto))
      falla(t.donde + ': dice "' + w + '", que va abreviado o con símbolo');
  });
});
Object.keys(leyenda).forEach(function (t) {
  // Las siglas sin punto (TCA…) no las ve la búsqueda de «palabra.»: se buscan sueltas.
  if (t.slice(-1) !== '.') leyenda[t] = escritos.some(function (e) {
    return new RegExp('(^|[^' + LETRA + '])' + t + '(?![' + LETRA + '])').test(e.s);
  }) ? 1 : 0;
  if (!leyenda[t]) falla('leyenda: "' + t + '" no se usa en el formulario');
});
buscas.forEach(function (b) {
  if (!escritos.some(function (e) { return e.s.indexOf(b) !== -1; })) falla('leyenda: "' + b + '" no se usa en el formulario');
});

/* Los gemelos de la memoria son exactamente los `gemelo` de las pruebas. */
var gem = {};
PARENTESCOS.forEach(function (p) {
  if (p.tipo !== 'gemelos') return;
  var ej = p.items.filter(function (r) { return r.indexOf('ej:') === 0; });
  var pp = p.items.filter(function (r) { return r.indexOf('pp:') === 0; });
  if (ej.length !== 1 || pp.length !== 1) { falla('gemelos ' + p.items.join(' / ') + ': deben ser un ejercicio y un problema'); return; }
  gem[pp[0].slice(3)] = Number(ej[0].slice(3));
});
PASADAS.forEach(function (p) {
  if ((p.gemelo || null) !== (gem[p.id] || null)) falla('pasada ' + p.id + ': su gemelo (' + p.gemelo + ') no coincide con los parentescos (' + gem[p.id] + ')');
});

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
    sonda = ('var CANON = %s;\nvar CANON_FORMULARIO = %s;\n' % (CANON, CANON_FORMULARIO)) + SONDA
    d = motor.correr(sonda, {
        'content/index.js': ['SECCIONES', 'PARTES', 'REFS', 'KINDS', 'parte'],
        'content/ejercicios.js': ['EJERCICIOS', 'ejercicio'],
        'content/temario.js': ['TEMAS', 'tema'],
        'content/desarrollos.js': ['DESARROLLOS'],
        'content/pasadas.js': ['PRUEBAS', 'PASADAS', 'FUERA', 'prueba', 'pasada'],
        'content/memoria.js': ['GRUPOS', 'GOLES', 'HERRAMIENTAS', 'PARENTESCOS', 'METODO', 'CITAS'],
        'content/compactos.js': ['COMPACTOS'],
        'content/formulario.js': ['FORMULARIO', 'ESPECIES', 'ABREVIATURAS'],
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
