"""Ampliación del DOM de mentira de motor.py para la versión Duna.

La versión clásica solo pinta cadenas de HTML; Duna además dibuja en
<canvas>, observa el scroll con IntersectionObserver, anima con
requestAnimationFrame y programa cosas con setTimeout. Aquí se da todo eso,
y GOBERNABLE: el reloj (`Date.now`) y la cola de rAF avanzan solo cuando la
sonda llama a `correr(ms, n)`, y los setTimeout se disparan cuando les toca
según ese reloj (el `vaciarTimers` de motor.py los disparaba todos de golpe,
que para Duna sería mentir: el vigía de una transición saltaría antes de
tiempo).

Se ejecuta DESPUÉS del entorno de motor.py y ANTES de los módulos.
"""

ENTORNO_DUNA = r"""
/* ---------- listas iterables (los módulos hacen [...querySelectorAll()]) ---------- */
Lista.prototype[Symbol.iterator] = function () { return this.a[Symbol.iterator](); };

/* ---------- contexto 2D que acepta todo y cuenta ---------- */
var __llamadas2d = 0;
function Ctx2D(lienzo) { this.canvas = lienzo; }
['fillRect', 'clearRect', 'beginPath', 'moveTo', 'lineTo', 'closePath', 'fill', 'stroke', 'arc',
 'rect', 'save', 'restore', 'clip', 'setTransform', 'drawImage', 'putImageData', 'fillText',
 'translate', 'scale', 'rotate', 'ellipse', 'quadraticCurveTo', 'bezierCurveTo'
].forEach(function (m) { Ctx2D.prototype[m] = function () { __llamadas2d++; }; });
Ctx2D.prototype.createLinearGradient = function () { return { addColorStop: function () {} }; };
Ctx2D.prototype.createRadialGradient = Ctx2D.prototype.createLinearGradient;
Ctx2D.prototype.createImageData = function (w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; };
Ctx2D.prototype.getImageData = function (x, y, w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; };
Ctx2D.prototype.measureText = function (s) { return { width: String(s).length * 10 }; };

/* ---------- lo que le falta al Nodo ---------- */
Nodo.prototype.getContext = function () { return this._ctx || (this._ctx = new Ctx2D(this)); };
Nodo.prototype.getBoundingClientRect = function () { return { left: 0, top: 0, width: 1280, height: 40, right: 1280, bottom: 40 }; };
Nodo.prototype.closest = function () { return null; };
Nodo.prototype.contains = function () { return false; };
Nodo.prototype.after = function () {};
Nodo.prototype.remove = function () {};
Nodo.prototype.appendChild = function (n) { return n; };
Nodo.prototype.matches = function () { return false; };
Nodo.prototype.scrollTo = function () {};
Object.defineProperty(Nodo.prototype, 'children', { get: function () { return []; } });
Object.defineProperty(Nodo.prototype, 'firstElementChild', { get: function () { return null; } });
Object.defineProperty(Nodo.prototype, 'parentElement', { get: function () { return null; } });

document.documentElement = new Nodo('html');
document.activeElement = null;
document.hidden = false;
document.removeEventListener = function () {};

/* ---------- reloj, rAF y temporizadores gobernables ---------- */
var __t = 1000000;
Date.now = function () { return __t; };
var __cola = [];
var __errores = [];
function requestAnimationFrame(f) { __cola.push(f); return __cola.length; }
function cancelAnimationFrame() {}

var __temps = [], __idT = 0;
setTimeout = function (fn, ms) { var id = ++__idT; __temps.push({ id: id, fn: fn, at: __t + (ms || 0) }); return id; };
clearTimeout = function (id) { __temps = __temps.filter(function (x) { return x.id !== id; }); };
setInterval = function () { return 0; };
var clearInterval = function () {};
vaciarTimers = function () {
  for (var vuelta = 0; vuelta < 60; vuelta++) {
    var toca = __temps.filter(function (x) { return x.at <= __t; });
    if (!toca.length) return;
    __temps = __temps.filter(function (x) { return x.at > __t; });
    toca.forEach(function (x) { try { x.fn(); } catch (e) { __errores.push('temporizador: ' + (e && e.message)); } });
  }
};

/** Avanza `ms` en `n` fotogramas: reloj, rAF y temporizadores. */
function correr(ms, n) {
  for (var i = 0; i < n; i++) {
    __t += ms / n;
    var c = __cola; __cola = [];
    for (var j = 0; j < c.length; j++) {
      try { c[j](); } catch (e) { __errores.push('fotograma: ' + (e && e.message)); }
    }
    vaciarTimers();
  }
}

/* ---------- IntersectionObserver que no observa nada (se puede disparar a mano) ---------- */
var __observadores = [];
function IntersectionObserver(cb) { this.cb = cb; this.els = []; __observadores.push(this); }
IntersectionObserver.prototype.observe = function (el) { this.els.push(el); };
IntersectionObserver.prototype.unobserve = function () {};
IntersectionObserver.prototype.disconnect = function () { this.els = []; };

/* ---------- ventana ---------- */
var __reducido = false;
window.innerWidth = 1280; window.innerHeight = 800; window.devicePixelRatio = 2; window.scrollY = 0;
window.matchMedia = function (q) { return { matches: __reducido && /reduce/.test(q) }; };
window.getComputedStyle = function () { return { fontSize: '120px', letterSpacing: '10px', getPropertyValue: function () { return ''; } }; };
window.CSS = CSS;
var navigator = { maxTouchPoints: 0 };
"""
