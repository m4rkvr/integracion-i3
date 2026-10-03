#!/usr/bin/env python3
"""El sonido de Duna, contra un AudioContext de mentira que apunta el grafo.

Lo que se oye no se puede probar aquí (eso lo hace `medir` con WebKit y, al
final, el oído de Mark), pero sí todo lo que decide si suena BIEN montado:

  1. nada se crea antes de despertar() — sin gesto, silencio absoluto;
  2. el grafo: buses → master → limitador → medidor → salida, y la reverb
     también por el master (el silencio y el volumen mandan en todo);
  3. el ambiente llega SOLO al bus de ambiente; cada sonido de interfaz SOLO
     al de interfaz; la tormenta y el gusano SOLO al de efectos;
  4. toda fuente de un disparo tiene su stop programado (una que no lo tenga
     sigue sonando —o gastando— para siempre); las del ambiente se paran al
     pararlo;
  5. ninguna automatización con valores no finitos, ninguna rampa
     exponencial a 0 (en Web Audio eso lanza), ninguna ganancia de señal > 1;
  6. una ráfaga de 50 clics en el mismo instante no pasa del límite de voces;
  7. silenciar lleva el master a 0 y volver lo devuelve al volumen;
  8. la escala es Re frigio dominante y sube de octava al pasarse;
  9. el soplo de una transición cruza en la dirección de la tormenta;
 10. los golpeadores caen donde se programan, y el ambiente sigue al viento:
     con un empujón, la ganancia programada del viento es mayor.

    python3 pruebas/probar_duna_sonido.py
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motor
from duna_entorno import ENTORNO_DUNA

AUDIO_FALSO = r"""
var __nodos = [], __malos = [];
function Param(nombre, valor, nodo) { this.nombre = nombre; this.value = valor; this.nodo = nodo; this.eventos = []; }
['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime'].forEach(function (m) {
  Param.prototype[m] = function (v, t, c) {
    this.eventos.push({ m: m, v: v, t: t });
    if (!isFinite(v) || !isFinite(t)) __malos.push(this.nodo.tipo + '.' + this.nombre + '.' + m + '(' + v + ', ' + t + ')');
    if (m === 'exponentialRampToValueAtTime' && !(v > 0)) __malos.push('rampa exponencial de ' + this.nodo.tipo + '.' + this.nombre + ' a ' + v);
    return this;
  };
});
Param.prototype.cancelScheduledValues = function () { return this; };
function NodoA(tipo, ctx) { this.tipo = tipo; this.ctx = ctx; this.salidas = []; this.nace = ctx.currentTime; __nodos.push(this); }
NodoA.prototype.connect = function (d) { this.salidas.push(d); return d; };
NodoA.prototype.disconnect = function () { this.salidas = []; };
function Fuente(tipo, ctx) { NodoA.call(this, tipo, ctx); this.inicio = null; this.fin = null; }
Fuente.prototype = Object.create(NodoA.prototype);
Fuente.prototype.start = function (t) { this.inicio = t || 0; };
Fuente.prototype.stop = function (t) { this.fin = t || 0; };
function AudioFalso() { this.currentTime = 0; this.sampleRate = 8000; this.state = 'running'; this.destination = new NodoA('salida', this); }
AudioFalso.prototype.createGain = function () { var n = new NodoA('gain', this); n.gain = new Param('gain', 1, n); return n; };
AudioFalso.prototype.createBiquadFilter = function () { var n = new NodoA('filtro', this); n.frequency = new Param('frequency', 350, n); n.Q = new Param('Q', 1, n); return n; };
AudioFalso.prototype.createOscillator = function () { var n = new Fuente('osc', this); n.frequency = new Param('frequency', 440, n); n.detune = new Param('detune', 0, n); return n; };
AudioFalso.prototype.createBufferSource = function () { return new Fuente('buffer', this); };
AudioFalso.prototype.createBuffer = function (ch, len, sr) {
  var d = []; for (var c = 0; c < ch; c++) d.push(new Float32Array(len));
  return { numberOfChannels: ch, length: len, sampleRate: sr, duration: len / sr, getChannelData: function (c) { return d[c]; } };
};
AudioFalso.prototype.createDynamicsCompressor = function () {
  var n = new NodoA('limitador', this);
  ['threshold', 'knee', 'ratio', 'attack', 'release'].forEach(function (k) { n[k] = new Param(k, 0, n); });
  return n;
};
AudioFalso.prototype.createAnalyser = function () {
  var n = new NodoA('medidor', this); n.getByteTimeDomainData = function (a) { for (var i = 0; i < a.length; i++) a[i] = 128; }; return n;
};
AudioFalso.prototype.createConvolver = function () { return new NodoA('reverb', this); };
AudioFalso.prototype.createStereoPanner = function () { var n = new NodoA('paneo', this); n.pan = new Param('pan', 0, n); return n; };
AudioFalso.prototype.resume = function () { this.state = 'running'; };
AudioFalso.prototype.suspend = function () { this.state = 'suspended'; };
"""

SONDA = r"""
var fallos = [];
function chk(ok, msg) { if (!ok) fallos.push(msg); }
var M = __mod_duna_js_sonido_motor_js, AM = __mod_duna_js_sonido_ambiente_js, UI = __mod_duna_js_sonido_interfaz_js,
    VI = __mod_duna_js_viento_js, AJ = __mod_duna_js_estado_js.AJUSTES;

/** ¿Llega `n` a `destino` siguiendo conexiones? (sin contar parámetros) */
function llega(n, destino, visto) {
  if (n === destino) return true;
  visto = visto || [];
  if (visto.indexOf(n) !== -1) return false;
  visto.push(n);
  return (n.salidas || []).some(function (s) { return s instanceof NodoA && llega(s, destino, visto); });
}
function nuevos(desde) { return __nodos.slice(desde); }
/** Un modulador (LFO) no es audio: sus salidas acaban en parámetros, no en la salida. */
function modulador(n, visto) {
  visto = visto || [];
  if (visto.indexOf(n) !== -1) return false;
  visto.push(n);
  return (n.salidas || []).some(function (s) { return s instanceof Param || (s instanceof NodoA && modulador(s, visto)); })
      && !llega(n, M.contexto().destination);
}
function fuentes(lista) { return lista.filter(function (n) { return n instanceof Fuente; }); }

/* 1 · sin gesto no hay nada */
UI.clic(); UI.paso(2); AM.iniciarAmbiente();
chk(__nodos.length === 0, 'antes de despertar() se crearon ' + __nodos.length + ' nodos');
chk(M.despertar() === false, 'despertar() dice que sí sin AudioContext');
window.AudioContext = AudioFalso;
chk(M.despertar() === true, 'despertar() no arranca con un AudioContext disponible');
var ctx = M.contexto();

/* 2 · el grafo */
var salida = ctx.destination;
['ambiente', 'interfaz', 'efectos'].forEach(function (b) {
  chk(M.bus(b) && llega(M.bus(b), salida), 'el bus «' + b + '» no llega a la salida');
});
var reverbs = __nodos.filter(function (n) { return n.tipo === 'reverb'; });
chk(reverbs.length === 1 && llega(reverbs[0], salida), 'la reverb no llega a la salida');
var limitadores = __nodos.filter(function (n) { return n.tipo === 'limitador'; });
chk(limitadores.length === 1, 'hay ' + limitadores.length + ' limitadores');
['ambiente', 'interfaz', 'efectos'].forEach(function (b) {
  chk(llega(M.bus(b), limitadores[0]), 'el bus «' + b + '» se salta el limitador');
});
chk(reverbs.every(function (r) { return llega(r, limitadores[0]); }), 'la reverb se salta el limitador');

/* 3 · cada familia por su bus */
function porBus(nombre, desde, soloNuevos) {
  var otros = ['ambiente', 'interfaz', 'efectos'].filter(function (b) { return b !== nombre; });
  fuentes(nuevos(desde)).forEach(function (f) {
    if (modulador(f)) return;
    var destinoSeco = f.salidas.length && llega(f, M.bus(nombre));
    chk(destinoSeco, soloNuevos + ': una fuente (' + f.tipo + ') no llega al bus «' + nombre + '»');
    otros.forEach(function (o) { chk(!llega(f, M.bus(o)), soloNuevos + ': una fuente (' + f.tipo + ') se cuela en el bus «' + o + '»'); });
  });
}
var n0 = __nodos.length;
chk(AM.iniciarAmbiente({ encadenar: false, escenaT0: 100 }) === true, 'el ambiente no arranca');
var ambientales = fuentes(nuevos(n0));
chk(ambientales.length >= 7, 'el ambiente arrancó solo ' + ambientales.length + ' fuentes (viento, silbido, dron…)');
porBus('ambiente', n0, 'ambiente');
chk(ambientales.every(function (f) { return f.inicio != null; }), 'hay fuentes del ambiente que no arrancan');

[['clic', function () { UI.clic(); }], ['paso', function () { UI.paso(3); }], ['hito', function () { UI.hito(4); }],
 ['nota', function () { UI.nota(2); }], ['abrir', function () { UI.abrir(); }], ['cerrar', function () { UI.cerrar(); }],
 ['emerger', function () { UI.emerger(); }], ['entrar', function () { UI.entrar(); }]].forEach(function (par) {
  ctx.currentTime += 1;                           // separados en el tiempo: que no los frene el límite
  var d = __nodos.length;
  par[1]();
  chk(fuentes(nuevos(d)).length > 0, 'interfaz: «' + par[0] + '» no suena');
  porBus('interfaz', d, 'interfaz «' + par[0] + '»');
});
ctx.currentTime += 1;
var d1 = __nodos.length; UI.soplo(1, 1150, true);
chk(fuentes(nuevos(d1)).length > 0, 'el soplo no suena');
porBus('efectos', d1, 'soplo');
ctx.currentTime += 1;
var d2 = __nodos.length; AM.gusano();
chk(fuentes(nuevos(d2)).length > 0, 'el gusano no suena');
porBus('efectos', d2, 'gusano');
ctx.currentTime += 1;
var d3 = __nodos.length; var tanda = AM.tandaGolpes({ n: 10, desde: 50 });
porBus('ambiente', d3, 'golpeadores');

/* 4 · stops */
var sueltas = fuentes(__nodos).filter(function (f) { return ambientales.indexOf(f) === -1 && f.fin == null && f.inicio != null; });
chk(sueltas.length === 0, sueltas.length + ' fuentes de un disparo sin stop (' + sueltas.map(function (f) { return f.tipo; }).slice(0, 5).join(', ') + ')');
var malOrden = fuentes(__nodos).filter(function (f) { return f.fin != null && f.inicio != null && f.fin < f.inicio; });
chk(malOrden.length === 0, malOrden.length + ' fuentes que paran antes de empezar');

/* 10 · golpeadores en su sitio */
chk(tanda && tanda.n === 10 && tanda.desde === 50, 'la tanda de golpeadores no es la pedida');
var golpes = fuentes(nuevos(d3)).filter(function (f) { return f.tipo === 'osc'; });
chk(golpes.length === 10, 'la tanda de 10 golpes programó ' + golpes.length + ' osciladores');
chk(golpes.every(function (g) { return g.inicio >= 50 && g.inicio <= 50 + 10 * 0.93; }), 'hay golpes fuera de su ventana');
chk(tanda.intervalo >= 0.8 && tanda.intervalo <= 0.95, 'intervalo entre golpes raro: ' + tanda.intervalo);

/* 10 · el ambiente sigue al viento */
function gananciaViento(t) {
  var g = __nodos.filter(function (n) { return n.tipo === 'gain' && n.gain.eventos.some(function (e) { return e.m === 'setTargetAtTime' && Math.abs(e.t - t) < 1e-6; }); });
  return g;
}
AM.programar(200, 200.5);
var sinEmpujon = __nodos.filter(function (n) { return n.tipo === 'gain'; }).map(function (n) {
  var e = n.gain.eventos.filter(function (x) { return Math.abs(x.t - 200.2) < 1e-6; }); return e.length ? e[e.length - 1].v : null; });
VI.empujar(0.6, 4, 100 + 300 - 2);                // escena = 100 + (audio − audioT0): a los 300 s de audio
AM.programar(300, 300.5);
var viento300 = [], viento200 = [];
__nodos.forEach(function (n) {
  if (n.tipo !== 'gain') return;
  n.gain.eventos.forEach(function (e) {
    if (e.m !== 'setTargetAtTime') return;
    if (Math.abs(e.t - 300.2) < 1e-6) viento300.push(e.v);
    if (Math.abs(e.t - 200.2) < 1e-6) viento200.push(e.v);
  });
});
chk(viento300.length && viento200.length && Math.max.apply(null, viento300) > Math.max.apply(null, viento200),
    'con un empujón del viento, el ambiente no sube (' + Math.max.apply(null, viento300) + ' frente a ' + Math.max.apply(null, viento200) + ')');

/* 5 · automatizaciones sanas */
__malos.forEach(function (m) { fallos.push('automatización inválida: ' + m); });
__nodos.forEach(function (n) {
  if (n.tipo !== 'gain') return;
  var modula = n.salidas.some(function (s) { return s instanceof Param; });   // profundidad de un LFO: puede pasar de 1
  if (modula) return;
  n.gain.eventos.forEach(function (e) { if (e.v > 1) fallos.push('una ganancia de señal pasa de 1: ' + e.v); });
});

/* 6 · límite de voces */
ctx.currentTime = 1000;
var d4 = __nodos.length;
for (var i = 0; i < 50; i++) UI.clic();
var clics = fuentes(nuevos(d4)).filter(function (f) { return f.tipo === 'osc'; }).length;
chk(clics <= M.MAX_VOCES, '50 clics a la vez sonaron ' + clics + ' veces (límite ' + M.MAX_VOCES + ')');
chk(clics >= 1, 'el límite de voces no deja sonar ni un clic');

/* 7 · silencio y volumen */
var master = __nodos.filter(function (n) { return n.tipo === 'gain' && llega(n, limitadores[0]) && n.salidas.indexOf(limitadores[0]) !== -1; })[0];
M.silenciar(true);
var ult = master.gain.eventos[master.gain.eventos.length - 1];
chk(ult && ult.v === 0, 'silenciar no lleva el master a 0');
M.silenciar(false);
ult = master.gain.eventos[master.gain.eventos.length - 1];
chk(ult && Math.abs(ult.v - AJ.volumen) < 1e-9, 'al volver, el master no vuelve al volumen');

/* 8 · la escala */
chk(Math.abs(UI.grado(0) - 146.83) < 0.01, 'el grado 0 no es Re3');
chk(Math.abs(UI.grado(7) - 2 * UI.grado(0)) < 0.01, 'el grado 7 no es la octava');
chk(Math.abs(UI.grado(-7) - UI.grado(0) / 2) < 0.01, 'el grado −7 no es la octava de abajo');
chk(JSON.stringify(UI.MODO) === JSON.stringify([0, 1, 4, 5, 7, 8, 10]), 'la escala no es Re frigio dominante');

/* 9 · el soplo cruza en la dirección de la tormenta */
[1, -1].forEach(function (dir) {
  ctx.currentTime += 5;
  var d = __nodos.length;
  UI.soplo(dir, 1000, false);
  var p = nuevos(d).filter(function (n) { return n.tipo === 'paneo'; })[0];
  var ini = p && p.pan.eventos[0], fin = p && p.pan.eventos[p.pan.eventos.length - 1];
  chk(p && ini.v * dir > 0 && fin.v * dir < 0, 'el soplo con dir=' + dir + ' no cruza de ' + (dir > 0 ? 'derecha a izquierda' : 'izquierda a derecha'));
});

/* 4 · al parar el ambiente se paran sus fuentes */
AM.pararAmbiente();
chk(ambientales.every(function (f) { return f.fin != null; }), 'al parar el ambiente quedan fuentes sin stop');
chk(AM.estadoAmbiente() === null, 'el ambiente sigue vivo tras pararlo');

return JSON.stringify({ FALLOS: fallos, nodos: __nodos.length });
"""


def main():
    d = motor.correr(SONDA, {}, 'bundle_duna_sonido.js', entrada='duna/js/app.js',
                     entorno=ENTORNO_DUNA + AUDIO_FALSO)
    print(f"duna · sonido: {d['nodos']} nodos de audio revisados")
    for f in d['FALLOS']:
        print('  FALLO', f)
    print('OK' if not d['FALLOS'] else f"{len(d['FALLOS'])} FALLOS")
    return 0 if not d['FALLOS'] else 1


if __name__ == '__main__':
    sys.exit(main())
