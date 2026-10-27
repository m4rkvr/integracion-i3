#!/usr/bin/env python3
"""Las figuras interactivas (js/viz/), comprobadas sin navegador.

Cada figura es un objeto declarativo cuyo `dibujar(estado, ctx)` es PURO: el
estado y el ancho entran, una cadena SVG sale. Eso permite probarlo todo en
JavaScriptCore, en cuatro capas:

  1. TODAS las figuras, en muchos estados (cada opción, cada extremo de cada
     deslizador, cada interruptor, combinaciones al azar) y en cuatro anchos
     (320, 390, 640 y 760 px): no revienta, no escribe NaN / undefined /
     Infinity, el SVG está bien formado (etiquetas que cierran), toda clase
     que usa existe en css/figuras.css, las lecturas son texto sano y ninguna
     tarda lo que un lector notaría.
  2. LAS MATEMÁTICAS de cada figura contra lo que el libro afirma (la prueba
     más importante: una figura bonita y falsa es peor que ninguna): el tipo
     débil de la maximal, el factor 3ᵈ del lema de Vitali, la masa 1 de los
     núcleos, que refinar no baja la variación, P − N = F(x) − F(a), el
     contenido de Minkowski, 4π·m(Ω) ≤ ℓ², las medidas de Lebesgue–Stieltjes
     de puntos e intervalos (Ejercicio 16), etc.
  3. EL MOTOR (viz/motor.js) contra un DOM de mentira que recuerda los
     manejadores: mover un deslizador cambia el estado y el dibujo, un botón
     de opciones, un interruptor, «reiniciar», y que una reproducción termina,
     llega al final y se detiene.
  4. EL CONTENIDO: toda figura se usa en la materia (lo comprueba
     probar_contenido.py); aquí, que el pie de cada figura no está vacío.

    python3 pruebas/probar_figuras.py
"""

import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motor

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ENTORNO = r"""
/* ---- lo que el motor de figuras necesita del navegador, gobernable ---- */
var __rafq = [], __rafid = 0, __cancel = {}, __ahora = 0;
function requestAnimationFrame(f) { __rafid++; __rafq.push({ id: __rafid, f: f }); return __rafid; }
function cancelAnimationFrame(id) { __cancel[id] = true; }
function avanzar(ms, pasos) {
  for (var i = 0; i < pasos; i++) {
    __ahora += ms / pasos;
    var q = __rafq; __rafq = [];
    q.forEach(function (x) { if (!__cancel[x.id]) x.f(__ahora); });
  }
}
Nodo.prototype.addEventListener = function (t, f) { this._h = this._h || {}; (this._h[t] = this._h[t] || []).push(f); };
Lista.prototype[Symbol.iterator] = function () { return this.a[Symbol.iterator](); };
window.matchMedia = function () { return { matches: false }; };
"""

SONDA = r"""
var fallos = [];
function chk(c, m) { if (!c) fallos.push(m); }
function cerca(a, b, tol, m) { if (!(Math.abs(a - b) <= tol)) fallos.push(m + ' (' + a + ' vs ' + b + ', tol ' + tol + ')'); }

var MODS = {
  figuras: __mod_js_viz_figuras_js, util: __mod_js_viz_util_js, motor: __mod_js_viz_motor_js, promedios: __mod_js_viz_promedios_js,
  maximal: __mod_js_viz_maximal_js, vitali: __mod_js_viz_vitali_js, densidad: __mod_js_viz_densidad_js, nucleos: __mod_js_viz_nucleos_js,
  variacion: __mod_js_viz_variacion_js, cantor: __mod_js_viz_cantor_js, derivadas: __mod_js_viz_derivadas_js,
  curvas: __mod_js_viz_curvas_js, geom: __mod_js_viz_geom_js, tramos: __mod_js_viz_tramos_js,
  stieltjes: __mod_js_viz_stieltjes_js
};
var V = function (n) { return MODS[n]; };
var FIG = V('figuras').FIGURAS;
var U = V('util'), M = V('motor');
var clases = {}, tiempos = {}, nDibujos = 0, malos = 0;

/* ================================================================ 1. todas las figuras, en muchos estados */

function lim(c, e, k) { var v = c[k]; return typeof v === 'function' ? v(e) : v; }
function copia(o) { return JSON.parse(JSON.stringify(o)); }
function ajustar(def, e) {
  (def.controles || []).forEach(function (c) {
    if (c.tipo === 'rango' || c.tipo === 'entero') {
      var a = lim(c, e, 'min'), b = lim(c, e, 'max');
      e[c.id] = Math.min(b, Math.max(a, e[c.id]));
      if (c.tipo === 'entero') e[c.id] = Math.round(e[c.id]);
    }
  });
}

function combinaciones(def) {
  /* el producto de las «opciones» (acotado), y sobre cada una, variaciones de uno en uno */
  var opc = (def.controles || []).filter(function (c) { return c.tipo === 'opciones'; });
  var base = [def.inicial()];
  opc.forEach(function (c) {
    var sig = [];
    base.forEach(function (e) { c.opciones.forEach(function (o) { var x = copia(e); x[c.id] = o[0]; sig.push(x); }); });
    base = sig;
  });
  var salida = [];
  var R = U.azar(11);
  base.forEach(function (e0) {
    salida.push(e0);
    (def.controles || []).forEach(function (c) {
      if (c.tipo === 'rango' || c.tipo === 'entero') {
        [0, 0.5, 1].forEach(function (u) {
          var e = copia(e0);
          var a = lim(c, e, 'min'), b = lim(c, e, 'max');
          e[c.id] = c.curva === 'log' ? a * Math.pow(b / a, u) : a + (b - a) * u;
          salida.push(e);
        });
      } else if (c.tipo === 'interruptor') {
        var e = copia(e0); e[c.id] = !e0[c.id]; salida.push(e);
      }
    });
    for (var k = 0; k < 4; k++) {                       // y unos cuantos al azar
      var e = copia(e0);
      (def.controles || []).forEach(function (c) {
        if (c.tipo === 'rango' || c.tipo === 'entero') {
          var a = lim(c, e, 'min'), b = lim(c, e, 'max'), u = R();
          e[c.id] = c.curva === 'log' ? a * Math.pow(b / a, u) : a + (b - a) * u;
        } else if (c.tipo === 'interruptor') e[c.id] = R() < 0.5;
      });
      salida.push(e);
    }
  });
  return salida;
}

function etiquetasOk(svg) {
  var re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g, pila = [], m;
  while ((m = re.exec(svg))) {
    if (m[4] === '/') continue;
    if (m[1] === '/') { var t = pila.pop(); if (t !== m[2]) return 'cierra </' + m[2] + '> y se esperaba </' + t + '>'; }
    else pila.push(m[2]);
  }
  return pila.length ? 'sin cerrar: ' + pila.join(',') : '';
}

var MAL = /NaN|undefined|Infinity|\[object|null/;
var SW = { c1: 1, v: 1, l: 1, a: 1, x: 1 };
var uid = 0;

Object.keys(FIG).forEach(function (nombre) {
  var def = FIG[nombre];
  chk(typeof def.dibujar === 'function', nombre + ': sin dibujar');
  chk(typeof def.inicial === 'function', nombre + ': sin inicial');
  chk(def.alt && def.alt.length > 30, nombre + ': sin texto alternativo');
  var ids = {};
  (def.controles || []).forEach(function (c) {
    chk(!ids[c.id], nombre + ': control repetido ' + c.id); ids[c.id] = 1;
    chk(['rango', 'entero', 'opciones', 'interruptor', 'boton', 'botones'].indexOf(c.tipo) >= 0, nombre + ': tipo de control raro ' + c.tipo);
    chk(c.etq, nombre + ': control ' + c.id + ' sin etiqueta');
    if (c.tipo === 'rango' || c.tipo === 'entero') chk(c.fmt, nombre + ': ' + c.id + ' sin fmt');
    if (c.tipo === 'rango' || c.tipo === 'entero' || c.tipo === 'opciones' || c.tipo === 'interruptor')
      chk(def.inicial()[c.id] !== undefined, nombre + ': el estado inicial no trae «' + c.id + '»');
  });
  if (def.reproducir) {
    var cp = (def.controles || []).filter(function (c) { return c.id === def.reproducir.control; })[0];
    chk(cp, nombre + ': reproducir apunta a un control que no existe');
    chk(def.reproducir.cada || (def.reproducir.seg > 0), nombre + ': reproducir sin duración');
  }

  var t0 = Date.now();
  combinaciones(def).forEach(function (e, idx) {
    ajustar(def, e);
    [320, 390, 640, 760].forEach(function (w) {
      var prop = typeof def.proporcion === 'function' ? def.proporcion(w) : (def.proporcion || 0.56);
      var ctx = { w: w, h: Math.round(Math.min(def.altoMax || 460, Math.max(def.altoMin || 240, w * prop))), uid: 'tf' + (++uid), estrecho: w < 520 };
      var donde = nombre + ' ' + JSON.stringify(e) + ' @' + w;
      var r;
      var t1 = Date.now();
      try { r = def.dibujar(copia(e), ctx); } catch (x) { fallos.push(donde + ': REVIENTA ' + (x && x.message)); return; }
      var dt = Date.now() - t1;
      tiempos[nombre] = Math.max(tiempos[nombre] || 0, dt);
      nDibujos++;
      chk(r && typeof r.svg === 'string' && r.svg.length > 100, donde + ': sin svg');
      if (!r || typeof r.svg !== 'string') return;
      var mm = r.svg.match(MAL);
      if (mm) {
        malos++;
        var i = r.svg.search(MAL);
        if (malos < 12) fallos.push(donde + ': el SVG escribe «' + mm[0] + '» -> …' + r.svg.slice(Math.max(0, i - 70), i + 30) + '…');
      }
      var eo = etiquetasOk(r.svg);
      if (eo && malos < 12) { malos++; fallos.push(donde + ': SVG mal formado: ' + eo); }
      var re = /class="([^"]*)"/g, m;
      while ((m = re.exec(r.svg))) m[1].split(/\s+/).forEach(function (c) { if (c) clases[c] = nombre; });
      chk(Array.isArray(r.lecturas), donde + ': sin lecturas');
      (r.lecturas || []).forEach(function (l) {
        chk(typeof l[0] === 'string' && typeof l[1] === 'string' && l[0] && l[1], donde + ': lectura rara ' + JSON.stringify(l));
        if (MAL.test(l[0] + ' ' + l[1]) && malos < 12) { malos++; fallos.push(donde + ': lectura con ' + JSON.stringify(l)); }
        if (l[2] !== undefined) chk(SW[l[2]], donde + ': muestra de color desconocida «' + l[2] + '»');
      });
      /* los formateadores de los controles */
      if (w === 640) (def.controles || []).forEach(function (c) {
        if (c.fmt) { var s = String(c.fmt(e[c.id], e)); if (MAL.test(s)) fallos.push(donde + ': fmt de ' + c.id + ' -> ' + s); }
      });
    });
  });
  if (def.arrastre) chk(typeof def.arrastre.inicio === 'function' && typeof def.arrastre.mover === 'function', nombre + ': arrastre incompleto');
});

Object.keys(tiempos).forEach(function (k) { chk(tiempos[k] < 400, k + ': un dibujo tarda ' + tiempos[k] + ' ms (en JavaScriptCore sin JIT; en el navegador es mucho menos)'); });

/* ================================================================ 2. las matemáticas */

/* ---- promedios: el problema de los promedios ---- */
(function () {
  var P = V('promedios');
  var c = P.modelo('continua'), x = 0.47, L = 0.002;
  var I = P.intervalo(x, L, 0);
  cerca(c.promedio(I[0], I[1]), c.f(x), 0.003, 'promedios: en un punto de continuidad el promedio tiende a f(x)');
  var J = P.intervalo(0.3, 0.1, 0.5);
  chk(J[0] <= 0.3 && 0.3 <= J[1] && Math.abs(J[1] - J[0] - 0.1) < 1e-12, 'promedios: el intervalo descentrado contiene a x y mide L');
  var s = P.modelo('saltos'), I2 = P.intervalo(0.28, 0.0008, 0);
  var izq = 0.30 + 0.25 * 0.28, der = 0.85;
  cerca(s.promedio(I2[0], I2[1]), (izq + der) / 2, 0.004, 'promedios: en un salto el promedio es el punto medio');
  chk(Math.abs(s.f(0.28) - (izq + der) / 2) > 0.2, 'promedios: f(x) del salto no es el punto medio (si lo fuera, la figura no enseñaría nada)');
  var a = P.modelo('alterado'), I3 = P.intervalo(0.5, 0.001, 0);
  cerca(a.promedio(I3[0], I3[1]), a.g(0.5), 0.003, 'promedios: el promedio no ve el valor alterado');
  chk(a.f(0.5) === 0.97, 'promedios: f(0,5) es el valor alterado');
  cerca(a.promedioAbs(I3[0], I3[1], a.f(0.5)), Math.abs(a.g(0.5) - 0.97), 0.01, 'promedios: el promedio de |f − f(x)| tiende a |g(x) − f(x)| ≠ 0');
  /* la integral acumulada: ∫₀¹ de la continua */
  var tot = c.integral(1) - c.integral(0);
  var exacto = (function () { var s = 0, N = 20000; for (var i = 0; i < N; i++) s += c.g((i + 0.5) / N) / N; return s; })();
  cerca(tot, exacto, 1e-4, 'promedios: la integral acumulada');
})();

/* ---- maximal: Teo. 1.1 ---- */
(function () {
  var X = V('maximal');
  ['indicador', 'picos', 'singular'].forEach(function (nom) {
    var m = X.modelo(nom);
    for (var i = 0; i < m.f.length; i++) { if (m.fs[i] + 1e-9 < m.f[i]) { fallos.push('maximal ' + nom + ': f* < f en la celda ' + i); break; } }
    var prev = Infinity;
    [0.2, 0.3, 0.5, 0.8, 1.2, 2, 3].forEach(function (alfa) {
      var S = X.conjuntoSobre(m.fs, alfa);
      chk(S.medida <= 3 * m.norma1 / alfa + 1e-9, 'maximal ' + nom + ': el tipo débil falla en α = ' + alfa + ' (' + S.medida + ' > ' + 3 * m.norma1 / alfa + ')');
      chk(S.medida <= prev + 1e-9, 'maximal ' + nom + ': m({f* > α}) debe bajar al subir α');
      prev = S.medida;
    });
  });
  var m = X.modelo('indicador');
  /* f* del indicador de [0,1]: 1 dentro, 1/x a la derecha, 1/(1 − x) a la izquierda (exacto: los extremos son nodos) */
  function en(x) { return m.fs[Math.floor((x + 2) * 60)]; }
  cerca(en(0.5), 1, 1e-9, 'maximal: f* = 1 dentro del intervalo');
  cerca(en(2.0), 1 / 2.0083, 0.01, 'maximal: f*(x) ≈ 1/x a la derecha');
  cerca(en(-1.0), 1 / 2.0083, 0.01, 'maximal: f*(x) ≈ 1/(1 − x) a la izquierda');
  cerca(m.norma1, 1, 1e-9, 'maximal: ‖χ‖₁ = 1');
  /* {f* > α} para α < 1 es (1 − 1/α, 1/α): medida 2/α − 1 */
  var S = X.conjuntoSobre(m.fs, 0.6);
  cerca(S.medida, 2 / 0.6 - 1, 0.03, 'maximal: m({f* > 0,6}) = 2/α − 1');
})();

/* ---- vitali: lema 1.2 y lema 3.9 ---- */
(function () {
  var W = V('vitali');
  for (var sem = 1; sem <= 40; sem++) {
    var d = W.generar(sem), pasos = W.golosa(d), vistos = {};
    var elegidas = pasos.map(function (p) { return p.i; });
    pasos.forEach(function (p, k) {
      p.borradas.forEach(function (j) {
        chk(!vistos[j], 'vitali sem ' + sem + ': la bola ' + j + ' se elimina dos veces'); vistos[j] = 1;
        chk(d[p.i].r >= d[j].r - 1e-12, 'vitali sem ' + sem + ': se elige una bola más pequeña que la que elimina');
        /* la eliminada cabe en la bola de triple radio de la elegida */
        chk(Math.hypot(d[j].x - d[p.i].x, d[j].y - d[p.i].y) + d[j].r <= 3 * d[p.i].r + 1e-9, 'vitali sem ' + sem + ': una bola eliminada se sale de la de triple radio');
      });
    });
    chk(Object.keys(vistos).length === d.length, 'vitali sem ' + sem + ': alguna bola ni se elige ni se elimina');
    for (var a = 0; a < elegidas.length; a++) for (var b = a + 1; b < elegidas.length; b++)
      chk(!W.corta(d[elegidas[a]], d[elegidas[b]]), 'vitali sem ' + sem + ': dos elegidas se cortan');
    var suma = elegidas.reduce(function (s, i) { return s + Math.PI * d[i].r * d[i].r; }, 0);
    chk(W.areaUnion(d) <= 9 * suma * 1.02, 'vitali sem ' + sem + ': m(unión) > 9·Σ m(elegidas)');
  }
  /* el agotamiento: cada ronda elige al menos un tercio de lo que quedaba */
  var X = W.rondasAgotar();
  chk(X.rondas.length >= 3, 'exhausto: debería hacer al menos tres rondas para que se vea algo (hizo ' + X.rondas.length + ')');
  X.rondas.forEach(function (r, k) {
    chk(X.elegido[k] >= X.minimo[k] - 1e-9, 'exhausto ronda ' + (k + 1) + ': elegido ' + X.elegido[k] + ' < mínimo ' + X.minimo[k]);
    chk(X.medidas[k + 1] <= X.medidas[k] + 1e-12, 'exhausto: lo que queda no puede crecer');
    for (var i = 0; i < r.length; i++) {
      chk(r[i].b > r[i].a, 'exhausto: intervalo vacío');
      for (var j = i + 1; j < r.length; j++) chk(r[i].b <= r[j].a + 1e-12 || r[j].b <= r[i].a + 1e-12, 'exhausto ronda ' + (k + 1) + ': dos intervalos de la misma ronda se cortan');
    }
  });
  var todos = [];
  X.rondas.forEach(function (r, k) { r.forEach(function (iv) { todos.push([iv.a, iv.b, k]); }); });
  for (var i = 0; i < todos.length; i++) for (var j = i + 1; j < todos.length; j++)
    if (todos[i][0] < todos[j][1] - 1e-12 && todos[j][0] < todos[i][1] - 1e-12) { fallos.push('exhausto: dos intervalos elegidos se cortan'); i = todos.length; break; }
  chk(X.medidas[X.medidas.length - 1] < 0.012 || X.rondas.length === 14, 'exhausto: no termina con lo que queda < δ');
  var total = todos.reduce(function (s, t) { return s + t[1] - t[0]; }, 0);
  var Oc = 0; for (var i = 0; i < X.O.length; i++) Oc += X.O[i];
  chk(total <= Oc * X.dx + 1e-9, 'exhausto: lo elegido pasa de m(O)');
})();

/* ---- densidad y familias regulares ---- */
(function () {
  var D = V('densidad'), F = D.FORMAS;
  cerca(D.razonDensidad(F.disco, 0.8, 0.5, 0.1), 1, 1e-12, 'densidad: interior → 1');
  cerca(D.razonDensidad(F.disco, 0.28, 0.5, 0.1), 0, 1e-12, 'densidad: exterior → 0');
  cerca(D.razonDensidad(F.disco, 1.14, 0.5, 1e-3), 0.5, 0.02, 'densidad: borde liso → 1/2');
  cerca(D.razonDensidad(F.cuadrado, 1.15, 0.5, 1e-3), 0.5, 0.02, 'densidad: lado del cuadrado → 1/2');
  cerca(D.razonDensidad(F.cuadrado, 1.15, 0.85, 1e-3), 0.25, 0.02, 'densidad: esquina del cuadrado → 1/4');
  cerca(D.razonDensidad(F.ele, 0.4, 0.9, 1e-3), 0.25, 0.02, 'densidad: esquina de la L → 1/4');
  cerca(D.razonDensidad(F.ele, 0.8, 0.5, 1e-3), 0.75, 0.02, 'densidad: esquina entrante → 3/4');
  Object.keys(F).forEach(function (k) {
    var p = F[k].puntos;
    chk(F[k].inE(p.int[0], p.int[1]), 'densidad ' + k + ': el punto «interior» no está dentro');
    chk(!F[k].inE(p.ext[0], p.ext[1]), 'densidad ' + k + ': el punto «exterior» está dentro');
  });
  cerca(D.cRho(1), 2 / Math.PI, 1e-12, 'regular: c(1) = 2/π (los cubos)');
  chk(D.cRho(60) < 0.03, 'regular: c(ρ) → 0');
  var prev = D.cRho(1);
  for (var r = 1.5; r <= 60; r *= 1.5) { chk(D.cRho(r) < prev, 'regular: c(ρ) debe bajar'); prev = D.cRho(r); }
  /* c(ρ) es de verdad m(U)/m(B): rectángulo inscrito de lados 2Rρ/√(1+ρ²) y 2R/√(1+ρ²) */
  [1, 3, 10].forEach(function (rho) {
    var R = 1, w = 2 * R * rho / Math.hypot(1, rho), h = 2 * R / Math.hypot(1, rho);
    cerca(w * h / (Math.PI * R * R), D.cRho(rho), 1e-12, 'regular: c(ρ) = área del rectángulo / área de la bola');
  });
})();

/* ---- núcleos y convolución ---- */
(function () {
  var N = V('nucleos'), K = N.NUCLEOS;
  Object.keys(K).forEach(function (k) {
    [0.08, 0.3, 1.0].forEach(function (d) {
      var ventana = k === 'fejer' ? Math.PI : 400;
      cerca(K[k].masa(-ventana, ventana, d), 1, k === 'fejer' ? 1e-9 : (k === 'poisson' ? 2 * d / (Math.PI * 400) + 1e-9 : 1e-6), 'núcleos ' + k + ' δ=' + d + ': la masa total es 1');
      /* la masa exacta coincide con la integral numérica */
      var num = U.integrar(function (x) { return K[k].K(x, d); }, -Math.PI, Math.PI, 8000);
      cerca(num, K[k].masa(-Math.PI, Math.PI, d), 2e-3, 'núcleos ' + k + ' δ=' + d + ': masa exacta frente a integral numérica');
      var peor = 0;
      for (var i = -50; i <= 50; i++) peor = Math.min(peor, K[k].K(i * 0.06, d));
      chk(peor >= -1e-12, 'núcleos ' + k + ': K ≥ 0');
    });
    chk(K[k].masa(-0.5, 0.5, 0.08) > K[k].masa(-0.5, 0.5, 1.0), 'núcleos ' + k + ': con δ pequeño hay más masa cerca del origen (condición (iii))');
    var A = N.constanteA(k, 0.2);
    chk(A > 0 && A < 3, 'núcleos ' + k + ': la constante A de (ii′)/(iii′) es razonable (' + A + ')');
    for (var i = 1; i <= 300; i++) {
      var x = i * Math.PI / 300, d = 0.2;
      chk(K[k].K(x, d) <= A * Math.min(1 / d, d / (x * x)) * (1 + 1e-9), 'núcleos ' + k + ': K no respeta A·min(δ⁻¹, δ/x²) en x = ' + x);
    }
  });
  cerca(K.caja.K(0, 0.2), 1 / 0.4, 1e-12, 'núcleos: altura de la caja 1/(2δ)');
  cerca(K.poisson.K(0, 0.2), 1 / (Math.PI * 0.2), 1e-12, 'núcleos: altura de Poisson 1/(πδ)');
  cerca(K.calor.K(0, 0.2), 1 / (2 * Math.sqrt(Math.PI) * 0.2), 1e-12, 'núcleos: altura del calor 1/(2√π δ)');
  cerca(K.fejer.K(0, 0.125), 8 / (2 * Math.PI), 1e-9, 'núcleos: altura de Fejér N/2π con N = 8');
  /* la convolución */
  cerca(N.convolver('escalones', 'calor', 0.01, 0.1), 0.25, 0.005, 'convolución: lejos de los saltos f*K ≈ f (calor)');
  cerca(N.convolver('escalones', 'poisson', 0.01, 0.1), 0.25, 0.03, 'convolución: lejos de los saltos f*K ≈ f (Poisson, colas largas)');
  cerca(N.convolver('escalones', 'calor', 0.01, -0.1), (0.85 + 0.25) / 2, 0.02, 'convolución: en un salto da el punto medio');
  var masaF = U.integrar(function (x) { return N.valorF('escalones', x); }, -1.2, 1.2, 4000);
  var masaC = U.integrar(function (x) { return N.convolver('escalones', 'caja', 0.05, x); }, -1.5, 1.5, 600);
  cerca(masaC, masaF, 0.02 * masaF, 'convolución: ∫ f*K = ∫ f (los núcleos tienen masa 1)');
  var e1 = 0, e2 = 0;
  U.malla(-1.5, 1.5, 300).forEach(function (x) { e1 += Math.abs(N.convolver('picos', 'poisson', 0.4, x) - N.valorF('picos', x)); e2 += Math.abs(N.convolver('picos', 'poisson', 0.02, x) - N.valorF('picos', x)); });
  chk(e2 < e1 * 0.25, 'convolución: el error en L¹ debe bajar al reducir δ (' + e1 + ' → ' + e2 + ')');
})();

/* ---- variación acotada ---- */
(function () {
  var W = V('variacion'), FV = W.FUN_V;
  var mono = W.sumasParticion(FV.monotona.F, 16);
  cerca(mono.V, FV.monotona.F(1) - FV.monotona.F(0), 1e-12, 'variación: una monótona tiene V = F(b) − F(a)');
  Object.keys(FV).forEach(function (k) {
    var prev = 0;
    for (var j = 0; j <= 10; j++) {
      var q = W.sumasParticion(FV[k].F, Math.pow(2, j));
      chk(q.V >= prev - 1e-12, 'variación ' + k + ': refinar no puede bajar la variación (j = ' + j + ')');
      cerca(q.P - q.N, FV[k].F(1) - FV[k].F(0), 1e-9, 'variación ' + k + ': P − N = F(b) − F(a)');
      prev = q.V;
    }
  });
  /* x^a sen(x^-b) */
  var S = W.sumasExtremos(2, 1, 4000);
  for (var i = 1; i < S.length; i++) if (S[i] < S[i - 1] - 1e-12) { fallos.push('bvOscilante: S_N debe crecer'); break; }
  chk(S[4000] - S[2000] < 5e-4, 'bvOscilante a = 2, b = 1: S_N converge');
  chk(W.limiteS(2, 1) >= S[4000] - 1e-9 && W.limiteS(2, 1) < S[4000] + 0.01, 'bvOscilante: la estimación de S_∞ es coherente');
  var S2 = W.sumasExtremos(0.5, 1, 400);
  chk(S2[400] > 20, 'bvOscilante a = ½, b = 1: S_N crece sin cota (S_400 = ' + S2[400] + ')');
  chk(W.limiteS(0.5, 1) === Infinity, 'bvOscilante: a ≤ b no tiene límite');
  var S3 = W.sumasExtremos(1, 1, 400);
  cerca(S3[400] - S3[100], (2 / Math.PI) * Math.log(4), 0.15, 'bvOscilante a = b = 1: crece como (2/π) ln N');
  /* la variación de una partición cualquiera de x sen(1/x) coincide con la de extremos en orden de magnitud: se comprueba con una malla fina */
  var Fb = function (x) { return x <= 0 ? 0 : Math.pow(x, 2) * Math.sin(1 / x); };
  var fina = W.sumasParticion(Fb, 200000);
  chk(fina.V >= S[4000] - 0.05 && fina.V < S[4000] + 0.05, 'bvOscilante: la variación de una malla fina (' + fina.V + ') ≈ S_∞ (' + S[4000] + ')');
  /* Jordan */
  ['ondulada', 'zigzag', 'salto'].forEach(function (k) {
    var N = 1200, F = U.malla(0, 1, N).map(FV[k].F), P = [0], Mn = [0];
    for (var i = 1; i <= N; i++) { var d = F[i] - F[i - 1]; P.push(P[i - 1] + Math.max(d, 0)); Mn.push(Mn[i - 1] + Math.max(-d, 0)); }
    for (var i = 0; i <= N; i += 100) cerca(P[i] - Mn[i], F[i] - F[0], 1e-9, 'jordan ' + k + ': F(x) − F(a) = P − N');
    chk(P[N] > 0 && Mn[N] > 0, 'jordan ' + k + ': tiene subidas y bajadas');
  });
  /* poligonales */
  ['espiral', 'ocho'].forEach(function (k) {
    var prev = 0, fina = W.longitud(U.malla(0, 1, 8192).map(W.CURVAS[k].z));
    for (var m = 0; m <= 8; m++) {
      var L = W.longitud(W.poligonal(k, m));
      chk(L >= prev - 1e-12, 'poligonales ' + k + ': refinar no baja la longitud (m = ' + m + ')');
      chk(L <= fina + 1e-9, 'poligonales ' + k + ': ninguna poligonal inscrita es más larga que la curva');
      prev = L;
    }
    cerca(prev, fina, 0.01 * fina, 'poligonales ' + k + ': con 256 trozos ya está a menos del 1 %');
  });
  var a = W.longitud(W.poligonal('mala', 4)), b = W.longitud(W.poligonal('mala', 8));
  chk(b > a + 0.3, 'poligonales mala: la longitud sigue creciendo (' + a + ' → ' + b + ')');
  cerca(b - a, (2 / Math.PI) * Math.log(256 / 16), 0.2, 'poligonales mala: crece como (2/π) ln N');
})();

/* ---- Cantor, continuidad absoluta, saltos, la curva de Cantor ---- */
(function () {
  var C = V('cantor');
  cerca(C.cantorF(1 / 3), 0.5, 1e-9, 'cantor: F(1/3) = 1/2'); cerca(C.cantorF(2 / 3), 0.5, 1e-9, 'cantor: F(2/3) = 1/2');
  cerca(C.cantorF(0.5), 0.5, 1e-9, 'cantor: F(1/2) = 1/2'); cerca(C.cantorF(1 / 9), 0.25, 1e-9, 'cantor: F(1/9) = 1/4');
  cerca(C.cantorF(7 / 9), 0.75, 1e-9, 'cantor: F(7/9) = 3/4'); cerca(C.cantorF(0.25), 1 / 3, 1e-6, 'cantor: F(1/4) = 1/3');
  cerca(C.cantorF(0), 0, 0, 'cantor: F(0) = 0'); cerca(C.cantorF(1), 1, 0, 'cantor: F(1) = 1');
  var prev = 0;
  U.malla(0, 1, 2000).forEach(function (x) { var y = C.cantorF(x); chk(y >= prev - 1e-12, 'cantor: F es creciente'); prev = y; });
  for (var m = 0; m <= 7; m++) {
    var I = C.intervalosC(m);
    chk(I.length === Math.pow(2, m), 'cantor: C_' + m + ' tiene 2^m intervalos');
    cerca(I.reduce(function (s, t) { return s + t[1] - t[0]; }, 0), Math.pow(2 / 3, m), 1e-12, 'cantor: m(C_' + m + ') = (2/3)^m');
    var v = C.verticesFn(m);
    cerca(v[v.length - 1][1], 1, 1e-12, 'cantor: F_m(1) = 1');
    var worst = 0;
    U.malla(0, 1, 800).forEach(function (x) { worst = Math.max(worst, Math.abs(C.cantorF(x) - C.Fn(m, x))); });
    chk(worst <= Math.pow(2, -m) + 1e-9, 'cantor: |F − F_' + m + '| ≤ 2^−m (vale ' + worst + ')');
    /* pendiente (3/2)^m sobre cada intervalo de C_m */
    var k = 0;
    I.forEach(function (t) { var s = (C.Fn(m, t[1]) - C.Fn(m, t[0])) / (t[1] - t[0]); cerca(s, Math.pow(1.5, m), 1e-9, 'cantor: pendiente de F_m en C_m'); });
    /* la velocidad de la curva: ∫|z′| = √2 para todo n finito */
    var integral = I.reduce(function (s, t) { return s + (t[1] - t[0]) * C.velocidadN(m, (t[0] + t[1]) / 2); }, 0);
    cerca(integral, Math.SQRT2, 1e-9, 'cantorCurva: ∫|z′_n| = √2 (n = ' + m + ')');
  }
  chk(C.velocidadN(8, 0.1) === 0 && C.velocidadN(3, 0.5) === 0, 'cantorCurva: la velocidad es 0 en los huecos y en el límite');
  /* continuidad absoluta */
  [0.03, 0.1, 0.3, 0.7, 1].forEach(function (d) {
    Object.keys(C.FUN_AC).forEach(function (k) {
      var D = C.FUN_AC[k], I = D.intervalos(d);
      var tot = I.reduce(function (s, t) { return s + t[1] - t[0]; }, 0);
      var suma = I.reduce(function (s, t) { return s + Math.abs(D.F(t[1]) - D.F(t[0])); }, 0);
      chk(tot <= d + 1e-9, 'ac ' + k + ' δ=' + d + ': la longitud total ' + tot + ' pasa de δ');
      cerca(suma, D.omega(d), 1e-6, 'ac ' + k + ' δ=' + d + ': Σ|ΔF| = ω(δ)');
    });
  });
  cerca(C.FUN_AC.cuad.omega(C.FUN_AC.cuad.invOmega(0.3)), 0.3, 1e-9, 'ac: ω(ω⁻¹(ε)) = ε para x²');
  cerca(C.FUN_AC.raiz.omega(C.FUN_AC.raiz.invOmega(0.3)), 0.3, 1e-9, 'ac: ω(ω⁻¹(ε)) = ε para √x');
  chk(C.FUN_AC.cantor.invOmega(0.3) === null, 'ac: para Cantor no hay δ');
  /* saltos */
  var J = C.saltosJ(60), sum = J.reduce(function (s, j) { return s + j.a; }, 0);
  cerca(sum, 0.7 * (1 - Math.pow(0.82, 60)), 1e-12, 'saltos: Σ αₙ');
  prev = 0;
  U.malla(0, 1, 500).forEach(function (x) { var y = C.Jde(60, x); chk(y >= prev - 1e-12, 'saltos: J es creciente'); prev = y; });
  J.slice(0, 8).forEach(function (j) { cerca(C.Jde(60, j.x + 1e-9) - C.Jde(60, j.x - 1e-9), j.a, 1e-9, 'saltos: el salto de J en xₙ es αₙ'); });
  var dist = 1; J.slice(0, 60).forEach(function (a, i) { J.slice(i + 1, 60).forEach(function (b) { dist = Math.min(dist, Math.abs(a.x - b.x)); }); });
  chk(dist > 1e-6, 'saltos: dos saltos no caen en el mismo punto');
})();

/* ---- el sol naciente, Dini, el teorema fundamental ---- */
(function () {
  var D = V('derivadas');
  var Fs = D.FUN_S.suave.F, Fc = D.FUN_S.cantor.F;
  var Ft = function (F, x) { return U.interp(U.malla(0, 1, 1000), F, x); };
  [[Fs, 'suave'], [Fc, 'cantor']].forEach(function (par) {
    var F = par[0];
    [0.2, 0.5, 1, 2, 5, 8].forEach(function (g) {
      var S = D.conjuntoSol(F, g), cota = (F[1000] - F[0]) / g;
      chk(S.medida <= cota + 1e-12, 'solNaciente ' + par[1] + ' γ=' + g + ': m(E_γ) = ' + S.medida + ' pasa de (F(b) − F(a))/γ = ' + cota);
      var suma = 0;
      S.tramos.forEach(function (t, k) {
        chk(t.b > t.a, 'solNaciente: intervalo vacío');
        if (k) chk(t.a >= S.tramos[k - 1].b - 1e-12, 'solNaciente: los intervalos se solapan');
        var Ga = Ft(F, t.a) - g * t.a, Gb = Ft(F, t.b) - g * t.b;
        /* G(aₖ) = G(bₖ) exactamente, salvo el primero si empieza en 0 (allí solo G(a) ≤ G(b)) */
        if (t.a === 0) chk(Ga <= Gb + 1e-12, 'solNaciente ' + par[1] + ' γ=' + g + ': G(a) ≤ G(b) en el primero');
        else cerca(Ga, Gb, 1e-9, 'solNaciente ' + par[1] + ' γ=' + g + ': G(aₖ) = G(bₖ)');
        suma += g * (t.b - t.a);
        chk(Ft(F, t.b) - Ft(F, t.a) >= g * (t.b - t.a) - 1e-12, 'solNaciente: la cuerda tiene pendiente ≥ γ');
      });
      chk(suma <= F[1000] - F[0] + 1e-12, 'solNaciente ' + par[1] + ' γ=' + g + ': γ·Σ(bₖ − aₖ) ≤ F(b) − F(a)');
      /* un punto está en E exactamente si algo a su derecha lo supera */
      var G = F.map(function (v, i) { return v - g * i / 1000; });
      for (var i = 1; i < 1000; i += 29) {
        var mx = -Infinity; for (var j = i + 1; j <= 1000; j++) mx = Math.max(mx, G[j]);
        if (Math.abs(mx - G[i]) < 1e-9) continue;
        var x = i / 1000, dentro = S.tramos.some(function (t) { return t.a < x && x < t.b; });
        chk(dentro === (mx > G[i]), 'solNaciente ' + par[1] + ' γ=' + g + ': el punto ' + i + ' está mal clasificado');
      }
    });
    var chico = D.conjuntoSol(F, 8).medida, grande = D.conjuntoSol(F, 0.2).medida;
    chk(grande >= chico - 1e-9, 'solNaciente ' + par[1] + ': E_γ crece al bajar γ');
  });
  /* Dini: el cociente 2 + sen(ln h) alcanza 1 y 3 y F crece */
  var q = function (s) { return 2 + Math.sin(Math.log(0.75) - s); }, lo = 9, hi = -9;
  U.malla(0, 30, 4000).forEach(function (s) { lo = Math.min(lo, q(s)); hi = Math.max(hi, q(s)); });
  cerca(lo, 1, 1e-4, 'dini: lím inf = 1'); cerca(hi, 3, 1e-4, 'dini: lím sup = 3');
  var Fd = function (x) { return x === 0 ? 0 : x * (2 + Math.sin(Math.log(Math.abs(x)))); }, prev = -1, creciente = true;
  for (var t = -12; t <= 0; t += 0.001) { var y = Fd(Math.exp(t)); if (!(y > prev)) { creciente = false; break; } prev = y; }
  chk(creciente, 'dini: F(x) = x(2 + sen ln x) es creciente en (0,1]');
})();

/* ---- geometría: Minkowski e isoperimetría ---- */
(function () {
  var G = V('geom'), K = V('curvas');
  var R = 0.3, circ = U.malla(0, 1, 360).slice(0, 360).map(function (t) { return [R * Math.cos(2 * Math.PI * t), R * Math.sin(2 * Math.PI * t)]; });
  [0.02, 0.05, 0.1].forEach(function (d) {
    var A = G.areasEntorno(circ, true, d);
    cerca(A.tubo, 4 * Math.PI * R * d, 0.02 * 4 * Math.PI * R * d, 'geom círculo δ=' + d + ': m(Γ^δ) = 4πRδ');
    cerca(A.mas, Math.PI * Math.pow(R + d, 2), 0.02 * Math.PI * Math.pow(R + d, 2), 'geom círculo δ=' + d + ': m(Ω⁺) = π(R+δ)²');
    cerca(A.menos, Math.PI * Math.pow(R - d, 2), 0.02 * Math.PI * Math.pow(R - d, 2) + 0.002, 'geom círculo δ=' + d + ': m(Ω⁻) = π(R−δ)²');
    cerca(A.dentro, Math.PI * R * R, 0.01 * Math.PI * R * R, 'geom círculo: m(Ω) = πR²');
    cerca(A.mas, A.menos + A.tubo, 1e-9, 'geom: Ω⁺ = Ω⁻ ⊔ Γ^δ (17)');
  });
  var seg = [[0, 0], [1, 0]], As = G.areasEntorno(seg, false, 0.05);
  cerca(As.tubo, 2 * 0.05 * 1 + Math.PI * 0.05 * 0.05, 0.02 * 0.108, 'geom segmento: m(Γ^δ) = 2δL + πδ²');
  cerca(G.longitudPol(circ, true), 2 * Math.PI * R, 1e-3, 'geom: longitud del círculo');
  cerca(G.areaPol(circ), Math.PI * R * R, 1e-3, 'geom: área del círculo');
  /* isoperimetría */
  Object.keys(K.FORMAS_I).forEach(function (k) {
    var P = K.FORMAS_I[k].pts(), area = G.areaPol(P), per = G.longitudPol(P, true);
    chk(4 * Math.PI * area <= per * per + 1e-9, 'isoperimétrica ' + k + ': 4π·m ≤ ℓ² (' + 4 * Math.PI * area + ' vs ' + per * per + ')');
    [0.02, 0.07, 0.14].forEach(function (d) {
      var A = G.areasEntorno(P, true, d);
      var bm = Math.pow(Math.sqrt(area) + Math.sqrt(Math.PI) * d, 2);
      chk(A.mas >= bm * 0.985, 'isoperimétrica ' + k + ' δ=' + d + ': Brunn–Minkowski m(Ω⁺) ≥ (√m + √π δ)² (' + A.mas + ' vs ' + bm + ')');
      cerca(A.mas, A.menos + A.tubo, 1e-9, 'isoperimétrica ' + k + ': Ω⁺ = Ω⁻ ⊔ Γ^δ');
      chk(A.menos <= area * 1.005 && area <= A.mas * 1.005, 'isoperimétrica ' + k + ': Ω⁻ ⊂ Ω ⊂ Ω⁺');
    });
  });
  var circ2 = K.FORMAS_I.circulo.pts();
  cerca(4 * Math.PI * G.areaPol(circ2) / Math.pow(G.longitudPol(circ2, true), 2), 1, 2e-3, 'isoperimétrica: igualdad en el círculo');
  /* Minkowski: m(Γ^δ)/2δ → L, y el lema 4.6 */
  Object.keys(K.CURVAS_M).forEach(function (k) {
    var C = K.CURVAS_M[k], P = C.pts(300), L = G.longitudPol(P, C.cerrada);
    [0.012, 0.05, 0.12, 0.2].forEach(function (d) {
      var A = G.areasEntorno(P, C.cerrada, d);
      if (!C.cerrada) chk(A.tubo >= 2 * d * C.delta * 0.995, 'lema 4.6 ' + k + ' δ=' + d + ': m(Γ^δ) ≥ 2δΔ (' + A.tubo + ' vs ' + 2 * d * C.delta + ')');
    });
    var A0 = G.areasEntorno(P, C.cerrada, 0.012);
    cerca(A0.tubo / (2 * 0.012), L, 0.04 * L, 'minkowski ' + k + ': con δ = 0,012 el cociente está a menos del 4 % de L');
  });
  cerca(K.CURVAS_M.arco.pts(400).length, 401, 0, 'minkowski: el arco tiene 401 puntos');
  /* Prop. 4.7: el rectángulo de cada trozo contiene al δ-entorno del trozo; todos juntos, a Γ^δ */
  ['arco', 'ese', 'circulo'].forEach(function (k) {
    var C = K.CURVAS_M[k], P = C.pts(600);
    [[4, 0.05], [12, 0.02], [40, 0.01]].forEach(function (nd) {
      var R = K.rectangulosCubren(P, nd[0], nd[1], C.cerrada), suma = 0;
      R.forEach(function (r, j) {
        suma += r.area;
        r.trozo.forEach(function (p, i) {
          if (i % 7) return;
          for (var a = 0; a < 6; a++) {
            var ang = a * Math.PI / 3, q = [p[0] + nd[1] * 0.999 * Math.cos(ang), p[1] + nd[1] * 0.999 * Math.sin(ang)];
            var u = (q[0] - r.p[0]) * r.e1[0] + (q[1] - r.p[1]) * r.e1[1], v = (q[0] - r.p[0]) * r.e2[0] + (q[1] - r.p[1]) * r.e2[1];
            chk(u >= r.u0 - 1e-9 && u <= r.u1 + 1e-9 && v >= r.v0 - 1e-9 && v <= r.v1 + 1e-9, 'rectángulos ' + k + ' n=' + nd[0] + ': un punto del δ-entorno se sale del rectángulo ' + j);
          }
        });
      });
      var A = G.areasEntorno(P, C.cerrada, nd[1]);
      chk(suma >= A.tubo * 0.99, 'rectángulos ' + k + ' n=' + nd[0] + ': Σ áreas = ' + suma + ' < m(Γ^δ) = ' + A.tubo);
      chk(R.length === nd[0], 'rectángulos: n trozos');
    });
  });
  /* los huecos de los saltos son disjuntos (lema 3.12) */
  (function () {
    var H = V('cantor').huecosY(60), J = V('cantor').saltosJ(60);
    for (var i = 1; i < H.length; i++) chk(H[i][0] >= H[i - 1][1] - 1e-9, 'saltos: los huecos del eje y deben ser disjuntos (' + H[i - 1] + ' y ' + H[i] + ')');
    var longs = H.map(function (h) { return h[1] - h[0]; }).sort(), as = J.map(function (j) { return j.a; }).sort();
    for (var i = 0; i < as.length; i++) cerca(longs[i], as[i], 1e-8, 'saltos: la longitud de un hueco es el salto αₙ');
  })();
  /* el lema 4.6 sobre los segmentos verticales: cada (x, y±δ) está en Γ^δ */
  ['arco', 'ese'].forEach(function (k) {
    var C = K.CURVAS_M[k], P = C.pts(800);
    U.malla(C.x0, C.x1, 20).forEach(function (x) {
      var y = C.yDe(x), mejor = Infinity;
      P.forEach(function (p) { mejor = Math.min(mejor, Math.hypot(p[0] - x, p[1] - y)); });
      chk(mejor < 0.01, 'lema 4.6 ' + k + ': yDe(x) no está sobre la curva (x = ' + x + ', distancia ' + mejor + ')');
    });
  });
})();

/* ---- el teorema fundamental: la F de la figura tfc es ∫ f ---- */
(function () {
  var D = V('derivadas');
  var cont = D.modeloT('cont');
  cerca(cont.Fx(1), 0.9 + 0.55 / (2 * Math.PI * 1.2) * (Math.cos(0.5) - Math.cos(2 * Math.PI * 1.2 + 0.5)), 1e-3, 'tfc: ∫₀¹ de la continua');
  cerca(D.modeloT('saltos').Fx(1), 0.5 * 0.3 + 1.4 * 0.3 + 0.9 * 0.4 - 1.25 * 0.08, 2e-3, 'tfc: ∫₀¹ de la de saltos');
  cerca(D.modeloT('singular').Fx(0.25), 0.5, 1e-12, 'tfc: ∫₀^¼ x^(−1/2)/2 = ½');
  ['cont', 'saltos'].forEach(function (k) {
    var M_ = D.modeloT(k);
    /* el cociente incremental converge a f en un punto de continuidad */
    var x = 0.42, h = 1e-4, f = D.FUN_T[k].f;
    cerca((M_.Fx(x + h) - M_.Fx(x)) / h, f(x), 2e-3, 'tfc ' + k + ': (F(x+h) − F(x))/h → f(x)');
  });
})();


/* ---- funciones por trozos, el lema 2.2, la aproximación del Teo. 1.3 y la Prop. 4.2 ---- */
(function () {
  var T = V('tramos'), N2 = V('nucleos'), X = V('maximal'), W = V('variacion');
  /* integrales exactas por trozos frente a una suma de Riemann muy fina */
  var P = T.porTramos([[0, 0.3, function (x) { return 1 + x; }], [0.3, 0.7, function () { return -0.5; }], [0.7, 1, function (x) { return Math.sin(5 * x); }]], 'cero');
  [[0, 1, 0], [0.1, 0.9, 0.3], [-0.5, 1.5, 0], [0.29, 0.31, 0.2], [0.5, 0.5, 0]].forEach(function (c) {
    var N = 200000, s = 0, s2 = 0, h = (c[1] - c[0]) / N;
    for (var i = 0; i < N; i++) { var x = c[0] + (i + 0.5) * h; s += P.g(x) * h; s2 += Math.abs(P.g(x) - c[2]) * h; }
    cerca(P.integral(c[0], c[1]), s, 2e-4, 'tramos: ∫ ' + c);
    cerca(P.integralAbs(c[0], c[1], c[2]), s2, 2e-3, 'tramos: ∫|g − c| ' + c);
  });
  cerca(P.integral(1, 0), -P.integral(0, 1), 1e-12, 'tramos: ∫ₐᵇ = −∫ᵦᵃ');
  cerca(T.porTramos([[0, 1, function () { return 2; }]], 'cte').integral(-1, 3), 8, 1e-12, 'tramos: la prolongación constante');

  /* lema 2.2: A(r) */
  ['continua', 'saltos'].forEach(function (k) {
    var m = N2.modelo22(k);
    var xs = [0.1, 0.35, 0.47, 0.8, 0.95];
    xs.forEach(function (x) {
      var c = m.P.g(x);
      for (var r = 0.003; r <= 50; r *= 1.6) {
        var A = N2.A22(k, x, r);
        chk(A <= m.norma1 / r + 2 * Math.abs(c) + 1e-9, 'lema22 ' + k + ' x=' + x + ': A(' + r + ') = ' + A + ' pasa de la cota ‖f‖₁/r + 2|f(x)|');
        var B = N2.A22(k, x, r * 1.001);
        chk(Math.abs(A - B) < 0.01, 'lema22 ' + k + ': A no es continua en r = ' + r);
      }
    });
  });
  [0.1, 0.35, 0.47, 0.8].forEach(function (x) {
    chk(N2.A22('continua', x, 1e-4) < 0.005, 'lema22: A(r) → 0 en un punto de continuidad (x = ' + x + ')');
    chk(N2.esLebesgue22('continua', x).lebesgue, 'lema22: la figura clasifica x = ' + x + ' como punto de Lebesgue');
    chk(N2.esLebesgue22('saltos', x).lebesgue, 'lema22: x = ' + x + ' (punto liso) en la función con saltos');
  });
  chk(N2.A22('saltos', 0.47, 1e-4) < 0.005, 'lema22: A(r) → 0 en un punto liso de la función con saltos');
  chk(!N2.esLebesgue22('saltos', 0.28).lebesgue && !N2.esLebesgue22('saltos', 0.62).lebesgue, 'lema22: los saltos NO son puntos de Lebesgue');
  cerca(N2.A22('saltos', 0.28, 0.0005), Math.abs((0.30 + 0.25 * 0.28) - 0.85), 0.02, 'lema22: en un salto A(r) → el tamaño del salto');
  cerca(N2.A22('saltos', 0.62, 0.0005), Math.abs((0.85 - 0.35 * 0.34) - 0.35), 0.02, 'lema22: en el segundo salto A(r) → su tamaño');

  /* aproximación (Teo. 1.3): ε = ‖f − g‖₁ y los dos conjuntos excepcionales */
  ['escalones', 'sierra', 'picos'].forEach(function (k) {
    cerca(X.modeloAprox(k, 0).eps, 0, 1e-12, 'aproximación ' + k + ': con w = 0, g = f');
    var prev = -1;
    [1, 4, 10, 20].forEach(function (w) {
      var A = X.modeloAprox(k, w);
      chk(A.eps > 0, 'aproximación ' + k + ': ε > 0');
      [0.04, 0.1, 0.2, 0.5, 0.8].forEach(function (alfa) {
        var sc = X.conjuntoSobre(A.h, alfa, -1.6, 1 / 60), sh = X.conjuntoSobre(A.hs, alfa, -1.6, 1 / 60);
        chk(sc.medida <= A.eps / alfa + 1e-9, 'aproximación ' + k + ' w=' + w + ' α=' + alfa + ': Chebyshev m({|h|>α}) ≤ ε/α (' + sc.medida + ' > ' + A.eps / alfa + ')');
        chk(sh.medida <= 3 * A.eps / alfa + 1e-9, 'aproximación ' + k + ' w=' + w + ' α=' + alfa + ': tipo débil m({h*>α}) ≤ 3ε/α (' + sh.medida + ' > ' + 3 * A.eps / alfa + ')');
      });
      for (var i = 0; i < A.h.length; i++) if (A.hs[i] + 1e-9 < A.h[i]) { fallos.push('aproximación ' + k + ': h* < |h|'); break; }
    });
    chk(X.modeloAprox(k, 20).eps > X.modeloAprox(k, 1).eps, 'aproximación ' + k + ': más suavizado, más error');
  });

  /* Prop. 4.2: la variación de la partición es ∫|gₙ|, crece con n y se acerca a ∫|F′| */
  ['suave', 'saltos'].forEach(function (k) {
    var prev = -1, T = W.modeloTV(k, 0).T;
    for (var j = 0; j <= 8; j++) {
      var M = W.modeloTV(k, j);
      var suma = 0; M.gj.forEach(function (g) { suma += Math.abs(g) / M.n; });
      cerca(M.V, suma, 1e-9, 'tvariacion ' + k + ' k=' + j + ': variación de la partición = ∫|gₙ|');
      chk(M.V >= prev - 1e-9, 'tvariacion ' + k + ': refinar no baja la variación (k = ' + j + ')');
      chk(M.V <= M.T + 1e-6, 'tvariacion ' + k + ' k=' + j + ': V ≤ ∫|F′|');
      chk(M.T - M.V <= M.eps + 1e-6, 'tvariacion ' + k + ' k=' + j + ': ∫|F′| − V ≤ ∫|F′ − gₙ| (' + (M.T - M.V) + ' vs ' + M.eps + ')');
      cerca(M.T, T, 1e-9, 'tvariacion: ∫|F′| no depende de la partición');
      cerca(M.nodos[M.n], W.modeloTV(k, 0).nodos[1], 1e-9, 'tvariacion: F(1) − F(0) no depende de la partición');
      prev = M.V;
    }
    var f8 = W.modeloTV(k, 8);
    chk(f8.T - f8.V < 0.02 * f8.T, 'tvariacion ' + k + ': con n = 256 la variación está a menos del 2 % de ∫|F′| (' + f8.V + ' vs ' + f8.T + ')');
    chk(W.modeloTV(k, 8).eps < W.modeloTV(k, 2).eps, 'tvariacion ' + k + ': ε baja al afinar');
  });
})();

/* ---- Lebesgue–Stieltjes: el Ejercicio 16 y la unicidad del Teo. 3.5 del Cap. 6 ---- */
(function () {
  var S = V('stieltjes'), TIPOS = ['oc', 'cc', 'oo', 'co', 'p'];
  ['piso', 'mixta', 'heaviside'].forEach(function (k) {
    var m = S.modeloLS(k), prev = -Infinity;
    /* F creciente, continua por la derecha, y sus saltos son los αₖ */
    U.malla(m.x0, m.x1, 400).forEach(function (x) { var y = S.Fde(m, x); chk(y >= prev - 1e-12, 'stieltjes ' + k + ': F no es creciente en ' + x); prev = y; });
    m.saltos.forEach(function (j) {
      cerca(S.Fde(m, j.x + 1e-9), S.Fde(m, j.x), 1e-6, 'stieltjes ' + k + ': F no es continua por la derecha en ' + j.x);
      cerca(S.FizqDe(m, j.x), S.Fde(m, j.x - 1e-9), 1e-6, 'stieltjes ' + k + ': F(x⁻) no es el límite por la izquierda en ' + j.x);
      cerca(S.Fde(m, j.x) - S.FizqDe(m, j.x), j.a, 1e-9, 'stieltjes ' + k + ': el salto en ' + j.x + ' no es su α');
    });
    /* la densidad es la derivada de la parte continua */
    cerca(U.integrar(m.dens, m.x0 + 0.1, m.x1 - 0.2, 400), m.cont(m.x1 - 0.2) - m.cont(m.x0 + 0.1), 1e-6, 'stieltjes ' + k + ': la densidad no integra a la parte continua');
    /* en todo intervalo: F(arriba) − F(abajo) = parte continua + átomos dentro; y la aditividad */
    var R = U.azar(5);
    for (var i = 0; i < 80; i++) {
      var a = m.x0 + (m.x1 - m.x0) * R(), b = a + (m.x1 - a) * R();
      if (i % 4 === 0) { a = m.saltos[i % m.saltos.length].x; b = a + (m.x1 - a) * R(); }   // extremos justo en un salto
      if (i % 3 === 0) b = Math.max(a, m.saltos[(i + 1) % m.saltos.length].x);
      TIPOS.forEach(function (t) {
        var mu = S.medidaLS(m, t, a, b), pz = S.partesLS(m, t, a, b);
        cerca(mu, pz.cont + pz.atomos, 1e-9, 'stieltjes ' + k + ' ' + t + ' a=' + a + ' b=' + b + ': F(arriba) − F(abajo) no es la parte continua más los átomos');
        chk(mu >= -1e-12, 'stieltjes ' + k + ' ' + t + ': medida negativa');
      });
      /* Ejercicio 16 (a): μ{a} = F(a) − F(a⁻), μ[a,b] = F(b) − F(a⁻), μ(a,b) = F(b⁻) − F(a) */
      cerca(S.medidaLS(m, 'p', a, a), S.Fde(m, a) - S.FizqDe(m, a), 1e-12, 'stieltjes ' + k + ': μ{a}');
      cerca(S.medidaLS(m, 'cc', a, b), S.Fde(m, b) - S.FizqDe(m, a), 1e-12, 'stieltjes ' + k + ': μ[a,b]');
      if (b > a) {
        cerca(S.medidaLS(m, 'oo', a, b), S.FizqDe(m, b) - S.Fde(m, a), 1e-12, 'stieltjes ' + k + ': μ(a,b)');
        cerca(S.medidaLS(m, 'cc', a, b), S.medidaLS(m, 'p', a, a) + S.medidaLS(m, 'oc', a, b), 1e-9, 'stieltjes ' + k + ': μ[a,b] ≠ μ{a} + μ(a,b]');
        cerca(S.medidaLS(m, 'oc', a, b), S.medidaLS(m, 'oo', a, b) + S.medidaLS(m, 'p', b, b), 1e-9, 'stieltjes ' + k + ': μ(a,b] ≠ μ(a,b) + μ{b}');
      }
    }
  });
  /* Ejercicio 16 (b): con F = x + ⌊x⌋, μ_F((a,b]) = (b − a) + #(Z ∩ (a,b]), es decir, μ_F = m + Σ δ_n */
  var P = S.modeloLS('piso');
  [[-0.5, 1], [-1.2, 2.4], [0, 1], [0.3, 0.7], [-1, -1], [-1, 2]].forEach(function (ab) {
    var a = ab[0], b = ab[1], z, enteros = 0;
    for (z = -3; z <= 3; z++) if (z > a && z <= b) enteros++;
    cerca(S.medidaLS(P, 'oc', a, b), (b - a) + enteros, 1e-9, 'stieltjes: con x + ⌊x⌋, μ((' + a + ',' + b + ']) no es m + Σ δ_n');
  });
  /* Heaviside: la delta de Dirac en 0 */
  var H = S.modeloLS('heaviside');
  cerca(S.medidaLS(H, 'oc', -1, 0), 1, 1e-12, 'stieltjes: δ₀((−1,0]) debe ser 1');
  cerca(S.medidaLS(H, 'oo', -1, 0), 0, 1e-12, 'stieltjes: δ₀((−1,0)) debe ser 0');
  cerca(S.medidaLS(H, 'oc', 0, 1), 0, 1e-12, 'stieltjes: δ₀((0,1]) debe ser 0');
  cerca(S.medidaLS(H, 'cc', 0, 1), 1, 1e-12, 'stieltjes: δ₀([0,1]) debe ser 1');
})();

/* ================================================================ 3. el motor, contra un DOM que recuerda manejadores */

(function () {
  Object.keys(FIG).forEach(function (nombre) {
    var def = FIG[nombre];
    var host = new Nodo('div');
    var m;
    try { m = M.montar(host, def, { ancho: 640 }); } catch (x) { fallos.push('motor ' + nombre + ': REVIENTA al montar -> ' + (x && x.message)); return; }
    var h = host._html;
    chk(h.indexOf('fg-svg') >= 0 && h.indexOf('fg-controles') >= 0, 'motor ' + nombre + ': falta el lienzo o los controles');
    chk(!MAL.test(h), 'motor ' + nombre + ': el HTML de los controles lleva NaN/undefined: ' + h.match(MAL));
    if (def.reproducir) chk(h.indexOf('fg-play') >= 0, 'motor ' + nombre + ': tiene reproducir pero no hay botón');
    chk(h.indexOf('fg-reiniciar') >= 0, 'motor ' + nombre + ': sin botón de reiniciar');
    var oyentes = host._h || {};
    chk(oyentes.input && oyentes.change && oyentes.click, 'motor ' + nombre + ': el motor no engancha input/change/click');

    (def.controles || []).forEach(function (c) {
      if (c.tipo === 'rango' || c.tipo === 'entero') {
        [0, 1000].forEach(function (p) {
          var v = c.tipo === 'entero' ? (p === 0 ? lim(c, m.estado, 'min') : lim(c, m.estado, 'max')) : p;
          var antes = JSON.stringify(m.estado);
          oyentes.input.forEach(function (f) { f({ target: { dataset: { c: c.id }, value: String(v) } }); });
          var obtenido = m.estado[c.id];
          if (c.tipo === 'entero') cerca(obtenido, v, 0, 'motor ' + nombre + ' ' + c.id + ': deslizador entero');
          else {
            var a = lim(c, m.estado, 'min'), b = lim(c, m.estado, 'max');
            cerca(obtenido, p === 0 ? a : b, 1e-9 * Math.abs(b), 'motor ' + nombre + ' ' + c.id + ': deslizador continuo en la posición ' + p);
          }
        });
      } else if (c.tipo === 'opciones') {
        c.opciones.forEach(function (o) {
          var btn = { classList: { contains: function () { return false; } }, dataset: { c: c.id, o: o[0] } };
          oyentes.click.forEach(function (f) { f({ target: { closest: function () { return btn; } } }); });
          chk(m.estado[c.id] === o[0], 'motor ' + nombre + ' ' + c.id + ': la opción ' + o[0] + ' no se aplica');
        });
      } else if (c.tipo === 'interruptor') {
        [true, false].forEach(function (v) {
          oyentes.change.forEach(function (f) { f({ target: { dataset: { c: c.id }, checked: v } }); });
          chk(m.estado[c.id] === v, 'motor ' + nombre + ' ' + c.id + ': el interruptor no se aplica');
        });
      } else if (c.tipo === 'boton') {
        var btn = { classList: { contains: function () { return false; } }, dataset: { b: c.id } };
        try { oyentes.click.forEach(function (f) { f({ target: { closest: function () { return btn; } } }); }); } catch (x) { fallos.push('motor ' + nombre + ' ' + c.id + ': el botón revienta ' + x.message); }
      } else if (c.tipo === 'botones') {
        c.opciones.forEach(function (o) {
          if (c.activo && !c.activo(m.estado, o[0])) return;
          var btn = { classList: { contains: function () { return false; } }, dataset: { b: c.id, o: o[0] } };
          try { oyentes.click.forEach(function (f) { f({ target: { closest: function () { return btn; } } }); }); } catch (x) { fallos.push('motor ' + nombre + ' ' + c.id + ': el botón ' + o[0] + ' revienta ' + x.message); }
        });
      }
      m.dibujar();
    });

    chk(m.errores() === 0, 'motor ' + nombre + ': dibujar lanzó ' + m.errores() + ' excepción(es) al tocar los controles');

    /* reiniciar */
    var ini = JSON.stringify(def.inicial());
    var rb = { classList: { contains: function (k) { return k === 'fg-reiniciar'; } }, dataset: {} };
    oyentes.click.forEach(function (f) { f({ target: { closest: function () { return rb; } } }); });
    cerca(JSON.stringify(m.estado).length, ini.length, 0, 'motor ' + nombre + ': reiniciar no devuelve el estado inicial');

    /* reproducir: termina, llega al final y se detiene */
    if (def.reproducir) {
      var c = def.controles.filter(function (x) { return x.id === def.reproducir.control; })[0];
      __ahora = 1000; __rafq = []; __cancel = {};
      m.reproducir();
      chk(m.jugando(), 'motor ' + nombre + ': reproducir no arranca');
      var pasos = 0, maxPasos = def.reproducir.cada ? 4000 : 3000;
      var vistos = [];
      while (m.jugando() && pasos < maxPasos && !def.reproducir.bucle) { avanzar(50, 1); pasos++; vistos.push(m.estado[c.id]); }
      chk(!m.jugando(), 'motor ' + nombre + ': la reproducción no termina en ' + maxPasos + ' fotogramas');
      var fin = def.reproducir.cada ? lim(c, m.estado, 'max') : (def.reproducir.hasta !== undefined ? (typeof def.reproducir.hasta === 'function' ? def.reproducir.hasta(m.estado) : def.reproducir.hasta) : lim(c, m.estado, 'max'));
      cerca(m.estado[c.id], fin, 1e-6 * Math.max(1, Math.abs(fin)), 'motor ' + nombre + ': la reproducción llega al valor final');
      /* monótona: nunca va hacia atrás */
      var sube = vistos.length > 1 && vistos[vistos.length - 1] >= vistos[0];
      for (var i = 1; i < vistos.length; i++) if (sube ? vistos[i] < vistos[i - 1] - 1e-12 : vistos[i] > vistos[i - 1] + 1e-12) { fallos.push('motor ' + nombre + ': la reproducción retrocede'); break; }
      /* tocar un control durante la reproducción la detiene */
      __rafq = []; m.reproducir();
      avanzar(50, 1);
      oyentes.input.forEach(function (f) { var cc = def.controles.filter(function (x) { return x.tipo === 'rango' || x.tipo === 'entero'; })[0]; if (cc) f({ target: { dataset: { c: cc.id }, value: '500' } }); });
      chk(!m.jugando(), 'motor ' + nombre + ': mover un control no detiene la reproducción');
      m.reproducir(); m.destruir();
      avanzar(50, 3);
      chk(!m.jugando(), 'motor ' + nombre + ': destruir no detiene la reproducción');
    }
    /* autoplay: una sola vez */
    var m2 = M.montar(new Nodo('div'), def, { ancho: 640 });
    __rafq = []; __cancel = {};
    m2.autoplay();
    var arranco = m2.jugando();
    if (def.autoplay && def.reproducir) chk(arranco, 'motor ' + nombre + ': autoplay no arranca'); else chk(!arranco, 'motor ' + nombre + ': arranca sin autoplay');
    while (m2.jugando()) avanzar(100, 1);
    m2.autoplay();
    chk(!m2.jugando(), 'motor ' + nombre + ': el autoplay se repite');
    m2.destruir();
    /* arrastre */
    if (def.arrastre) {
      var m3 = M.montar(new Nodo('div'), def, { ancho: 640 });
      var ctx = m3.ctx();
      var dentro = false;
      for (var py = 20; py < ctx.h && !dentro; py += 25) for (var px = 20; px < ctx.w && !dentro; px += 25) { var e0 = JSON.parse(JSON.stringify(m3.estado)); if (def.arrastre.inicio(e0, px, py, ctx)) { dentro = true; def.arrastre.mover(e0, px + 5, py + 5, ctx); var r = def.dibujar(e0, ctx); chk(!MAL.test(r.svg), 'motor ' + nombre + ': tras arrastrar el SVG lleva NaN'); } }
      chk(dentro, 'motor ' + nombre + ': el arrastre no se puede iniciar en ningún sitio');
    }
  });
})();

/* ================================================================ 4. el montaje en la página (sin DOM real) */

(function () {
  var F = V('figuras');
  var html = F.figuraHTML({ t: 'fig', fig: 'promedios', titulo: 'Un título', uso: 'Una línea de uso', md: 'Una explicación con $x$.' });
  chk(/<figure[^>]*data-fig="promedios"/.test(html), 'figuraHTML: falta data-fig');
  chk(html.indexOf('Nota de estudio · Visualización') >= 0, 'figuraHTML: debe llevar la etiqueta «Nota de estudio · Visualización» (no es del libro)');
  chk(/<figcaption[^>]*>\s*<p>/.test(html), 'figuraHTML: el pie lleva la explicación');
  chk(html.indexOf('fg-uso') >= 0 && html.indexOf('fg-escena') >= 0, 'figuraHTML: línea de uso y hueco de la escena');
  var sin = F.figuraHTML({ t: 'fig', fig: 'promedios', titulo: 't', md: 'm' });
  chk(sin.indexOf('fg-uso') < 0, 'figuraHTML: sin «uso» no hay línea de uso');
  var raiz = new Nodo('div'), quita = F.montarFiguras(raiz);       // una raíz sin figuras: no hace nada
  chk(typeof quita === 'function', 'montarFiguras devuelve la función que retira');
  quita();
})();

return JSON.stringify({ FALLOS: fallos, clases: clases, tiempos: tiempos, dibujos: nDibujos });
"""


def css_figuras():
    css = open(os.path.join(RAIZ, 'css', 'figuras.css'), encoding='utf-8').read()
    css = re.sub(r'/\*[\s\S]*?\*/', '', css)
    return set(re.findall(r'\.([A-Za-z_][\w-]*)', css))


def main():
    d = motor.correr(SONDA, {}, 'bundle_figuras.js', entorno=ENTORNO)
    fallos = list(d['FALLOS'])
    css = css_figuras()
    for cl, fig in sorted(d['clases'].items()):
        if cl not in css:
            fallos.append(f'{fig}: la clase «{cl}» que pinta el SVG no tiene regla en css/figuras.css')
    lento = sorted(d['tiempos'].items(), key=lambda kv: -kv[1])[:3]
    print(f"figuras: {d['dibujos']} dibujos en {len(d['tiempos'])} figuras; los más lentos (JavaScriptCore): " +
          ', '.join(f'{k} {v} ms' for k, v in lento))
    for f in fallos[:60]:
        print('  FALLO', f)
    if len(fallos) > 60:
        print(f'  … y {len(fallos) - 60} más')
    print('OK' if not fallos else f'{len(fallos)} FALLOS')
    return 0 if not fallos else 1


if __name__ == '__main__':
    sys.exit(main())
