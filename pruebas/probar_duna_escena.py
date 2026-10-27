#!/usr/bin/env python3
"""La escena de Duna: lo que DIBUJA, no solo que no reviente.

La lección de casino-medida: el fallo típico de una escena no lanza una
excepción, dibuja algo que no dice lo que promete (una franja que no pinta
ni un cubo rojo, 118 cubos donde se prometían 200). Aquí se miran los
números:

  · azar y viento: acotados, deterministas, y el empujón de una tormenta
    sube el viento y luego se va;
  · granos: tras 400 pasos siguen siendo los mismos, finitos, dentro del
    lienzo y REPARTIDOS (cobertura de una rejilla 8×6 > 60 %);
  · dunas: perfil continuo, acotado, y ninguna franja sube por encima de la
    mitad de la pantalla;
  · planeta: la textura tiene BANDAS (contraste mínimo), no se nota la
    costura de longitud 0 = 2π, el disco pinta ~πr² píxeles y la luz viene
    de arriba a la izquierda;
  · título de arena: los puntos caen dentro de lo escrito, al principio
    nada está formado y al cabo de unos segundos casi todo;
  · tormenta: tapa la pantalla ENTERA en el pico (ahí se cambia la vista) y
    en ningún otro momento, y el frente y la cola avanzan sin retroceder;
  · mapa: a 390, 768, 1280 y 1920 px de ancho, los hitos (uno por parte) en orden y sin
    solaparse, ninguna etiqueta fuera del lienzo, encima de otra o ENCIMA DE
    LA RUTA, y los campamentos sin pisar nada;
  · el desierto pinta su primer fotograma síncrono, se apunta al bucle una
    sola vez, se desapunta al pararlo, y con movimiento reducido no anima.

    python3 pruebas/probar_duna_escena.py
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import motor
from duna_entorno import ENTORNO_DUNA

SONDA = r"""
var fallos = [];
function chk(ok, msg) { if (!ok) fallos.push(msg); }
var AZ = __mod_duna_js_azar_js, VI = __mod_duna_js_viento_js, GR = __mod_duna_js_escena_granos_js,
    DU = __mod_duna_js_escena_dunas_js, PL = __mod_duna_js_escena_planeta_js, TI = __mod_duna_js_escena_titulo_js,
    TO = __mod_duna_js_escena_tormenta_js, MA = __mod_duna_js_views_mapa_js, DE = __mod_duna_js_escena_desierto_js,
    RE = __mod_duna_js_reloj_js;

/* ---------------------------------------------------------------- azar y viento */
var r1 = AZ.semilla(42), r2 = AZ.semilla(42);
for (var i = 0; i < 50; i++) chk(r1() === r2(), 'azar: la misma semilla no da la misma serie');
var fuera = 0;
for (var i = 0; i < 5000; i++) {
  var a = AZ.ruido1(i * 0.137, 3), b = AZ.ruido2(i * 0.071, i * 0.113, 5), c = AZ.fbm2(i * 0.05, i * 0.03, 4, 9);
  if (!(a >= -1 && a <= 1 && b >= -1 && b <= 1 && c >= -1 && c <= 1)) fuera++;
}
chk(fuera === 0, 'azar: ruido fuera de [-1, 1] en ' + fuera + ' muestras');
var vmin = 1, vmax = 0;
for (var t = 0; t < 600; t += 0.37) { var v = VI.intensidad(t); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v); chk(v >= 0 && v <= 1, 'viento: intensidad fuera de [0,1] en t=' + t); }
chk(vmax - vmin > 0.3, 'viento: casi no varía (de ' + vmin.toFixed(2) + ' a ' + vmax.toFixed(2) + '): no habría ráfagas');
var antes = VI.intensidad(5000.5);
VI.empujar(0.4, 2, 5000);
chk(VI.intensidad(5001) > antes + 0.2 || VI.intensidad(5001) === 1, 'viento: el empujón no sube la intensidad');
chk(Math.abs(VI.intensidad(5003) - VI.intensidad(5003)) < 1e-9 && VI.intensidad(5003) === VI.intensidad(5003), 'viento: no es determinista');

/* ---------------------------------------------------------------- granos */
var W = 1280, H = 800;
var g = GR.crearGranos(800, W, H, AZ.semilla(7));
var t0 = 0;
for (var k = 0; k < 400; k++) { GR.avanzarGranos(g, 16, t0, VI.intensidad(t0), VI.rumbo(t0)); t0 += 0.016; }
var malos = 0, fueraL = 0;
for (var i = 0; i < g.n; i++) {
  if (!isFinite(g.x[i]) || !isFinite(g.y[i]) || !isFinite(g.vx[i])) malos++;
  if (g.x[i] < -30 || g.x[i] > W + 30 || g.y[i] < -20 || g.y[i] > H + 20) fueraL++;
}
chk(g.n === 800, 'granos: el número cambió (' + g.n + ')');
chk(malos === 0, 'granos: ' + malos + ' con posición o velocidad no finita');
chk(fueraL === 0, 'granos: ' + fueraL + ' fuera del lienzo');
var cob = GR.cobertura(g);
chk(cob > 0.6, 'granos: amontonados (cobertura ' + (cob * 100).toFixed(0) + ' % de la rejilla)');

/* ---------------------------------------------------------------- dunas */
var saltoMax = 0;
for (var p = 0; p < 1; p += 0.001) {
  var d = DU.duna(p);
  chk(d >= 0 && d <= 1.0001, 'dunas: perfil fuera de [0,1] en p=' + p.toFixed(3));
  saltoMax = Math.max(saltoMax, Math.abs(DU.duna(p + 0.001) - d));
}
chk(saltoMax < 0.05, 'dunas: el perfil da saltos (máx ' + saltoMax.toFixed(3) + ' en un paso de 0,001)');
DU.FRANJAS.forEach(function (f, fi) {
  [0.55, 0.72, 1].forEach(function (alzar) {
    for (var x = 0; x <= W; x += 7) {
      var y = DU.altura(x, f, 12345, W, H, alzar);
      if (!isFinite(y) || y < H * 0.5 || y > H * 1.05) { fallos.push('dunas: la franja ' + fi + ' sale de su sitio (y=' + y.toFixed(0) + ' en x=' + x + ', alzar ' + alzar + ')'); return; }
    }
  });
});

/* ---------------------------------------------------------------- planeta */
var tex = PL.texturaPlaneta(128, 64, 5);
var con = PL.contraste(tex);
chk(con > 14, 'planeta: la textura no tiene bandas (contraste ' + con.toFixed(1) + ')');
var costura = 0, vecinas = 0;
for (var y = 0; y < tex.h; y++) {
  for (var c = 0; c < 3; c++) {
    costura += Math.abs(tex.datos[(y * tex.w) * 3 + c] - tex.datos[(y * tex.w + tex.w - 1) * 3 + c]);
    vecinas += Math.abs(tex.datos[(y * tex.w + 10) * 3 + c] - tex.datos[(y * tex.w + 11) * 3 + c]);
  }
}
chk(costura < vecinas * 2.5 + 200, 'planeta: se nota la costura de longitud 0 = 2π (' + costura + ' frente a ' + vecinas + ' entre columnas vecinas)');
var R = 60, proy = PL.proyeccion(R, tex);
var area = Math.PI * R * R;
chk(Math.abs(proy.idx.length - area) / area < 0.05, 'planeta: el disco pinta ' + proy.idx.length + ' píxeles y deberían ser ~' + area.toFixed(0));
var img = { data: new Uint8ClampedArray(proy.tam * proy.tam * 4) };
PL.pintarPlaneta(img, proy, tex, 0.7);
var izq = 0, der = 0, ni = 0, nd = 0, opacos = 0;
for (var py = 0; py < proy.tam; py++) for (var px = 0; px < proy.tam; px++) {
  var q = (py * proy.tam + px) * 4;
  if (img.data[q + 3] < 200) continue;
  opacos++;
  var l = img.data[q] + img.data[q + 1] + img.data[q + 2];
  if (px + py < proy.tam * 0.8) { izq += l; ni++; } else if (px + py > proy.tam * 1.2) { der += l; nd++; }
}
chk(opacos > area * 0.85, 'planeta: casi no pinta píxeles opacos (' + opacos + ')');
chk(ni && nd && izq / ni > (der / nd) * 1.5, 'planeta: la luz no viene de arriba a la izquierda');

/* ---------------------------------------------------------------- título de arena */
var TW = 300, TH = 100, datos = new Uint8ClampedArray(TW * TH * 4);
for (var y = 40; y < 60; y++) for (var x = 50; x < 150; x++) datos[(y * TW + x) * 4 + 3] = 255;
var pts = TI.puntosDeTexto(datos, TW, TH, 3);
var dentro = true;
for (var i = 0; i < pts.length; i += 2) if (pts[i] < 50 || pts[i] >= 150 || pts[i + 1] < 40 || pts[i + 1] >= 60) dentro = false;
chk(dentro, 'título: hay puntos fuera de lo escrito');
chk(Math.abs(pts.length / 2 - (100 / 3) * (20 / 3)) < 40, 'título: salen ' + pts.length / 2 + ' puntos para un bloque de 100×20 con paso 3');
var st = TI.crearTitulo(pts, TW, TH, AZ.semilla(3));
TI.avanzarTitulo(st, 16, 0, 0.5);
chk(TI.formado(st) < 0.1, 'título: ya está formado al empezar (' + TI.formado(st).toFixed(2) + ')');
for (var k = 0; k < 250; k++) TI.avanzarTitulo(st, 16, k * 0.016, 0.5);
chk(TI.formado(st) > 0.85, 'título: tras 4 s solo está formado el ' + (TI.formado(st) * 100).toFixed(0) + ' %');

/* ---------------------------------------------------------------- tormenta */
var TWd = 1280;
chk(TO.tapaTodo(0.5, TWd), 'tormenta: en el pico no tapa toda la pantalla (se vería el cambio de vista)');
[0.05, 0.2, 0.35, 0.65, 0.8, 0.95].forEach(function (p) { chk(!TO.tapaTodo(p, TWd), 'tormenta: tapa todo también en p=' + p); });
var fAnt = -1e9, cAnt = -1e9;
for (var p = 0; p <= 1.0001; p += 0.02) {
  var b = TO.bordes(p, TWd);
  chk(b.frente >= fAnt - 1e-6, 'tormenta: el frente retrocede en p=' + p.toFixed(2));
  chk(b.cola >= cAnt - 1e-6, 'tormenta: la cola retrocede en p=' + p.toFixed(2));
  chk(b.frente >= b.cola - 1e-6, 'tormenta: la cola adelanta al frente en p=' + p.toFixed(2));
  fAnt = b.frente; cAnt = b.cola;
}
var lienzoT = document.createElement('canvas'), ctxT = lienzoT.getContext('2d');
[-1, 1].forEach(function (dir) { for (var p = 0; p <= 1; p += 0.1) { try { TO.pintarTormenta(ctxT, 1280, 800, p, dir, p * 3); } catch (e) { fallos.push('tormenta: revienta al pintar p=' + p.toFixed(1) + ' dir=' + dir + ': ' + e.message); } } });

/* ---------------------------------------------------------------- mapa */
function cruza(a, b) { return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; }
function puntosRuta(d) {
  var nums = d.replace(/[MC]/g, ' ').trim().split(/[\s,]+/).map(Number);
  var pts = [[nums[0], nums[1]]], sal = [];
  for (var i = 2; i + 5 < nums.length; i += 6) {
    var p0 = pts[pts.length - 1], c1 = [nums[i], nums[i + 1]], c2 = [nums[i + 2], nums[i + 3]], p3 = [nums[i + 4], nums[i + 5]];
    for (var s = 0; s <= 1; s += 0.05) {
      var u = 1 - s;
      sal.push([u * u * u * p0[0] + 3 * u * u * s * c1[0] + 3 * u * s * s * c2[0] + s * s * s * p3[0],
                u * u * u * p0[1] + 3 * u * u * s * c1[1] + 3 * u * s * s * c2[1] + s * s * s * p3[1]]);
    }
    pts.push(p3);
  }
  return sal;
}
/* Un hito por parte de la materia y un campamento por tema: salen del contenido. */
var NPARTES = __mod_content_index_js.PARTES.length, NTEMAS = __mod_content_temario_js.TEMAS.length;
[390, 768, 1280, 1920].forEach(function (ancho) {
  var T = MA.trazado(ancho), n = 'mapa ' + ancho + 'px';
  chk(T.hitos.length === NPARTES, n + ': ' + T.hitos.length + ' hitos para ' + NPARTES + ' partes');
  chk(T.campamentos.length === NTEMAS, n + ': ' + T.campamentos.length + ' campamentos para ' + NTEMAS + ' temas');
  chk(/^M/.test(T.ruta) && (T.ruta.match(/C/g) || []).length === NPARTES + 1, n + ': la ruta no pasa por los ' + NPARTES + ' hitos');
  T.hitos.forEach(function (h, i) {
    chk(h.x > 10 && h.x < T.W - 10 && h.y > 10 && h.y < T.H - 10, n + ': el hito ' + h.num + ' cae fuera');
    if (i) {
      var a = T.hitos[i - 1];
      chk(T.vertical ? h.y > a.y : h.x > a.x, n + ': los hitos ' + a.num + ' y ' + h.num + ' no van en orden');
    }
    T.hitos.forEach(function (o, j) { if (j > i) chk(Math.hypot(h.x - o.x, h.y - o.y) > 60, n + ': los hitos ' + h.num + ' y ' + o.num + ' se pisan'); });
  });
  var ruta = puntosRuta(T.ruta);
  var cajas = T.hitos.map(function (h) { return MA.cajaEtiqueta(h, T.tamEtiqueta); });
  cajas.forEach(function (c, i) {
    var h = T.hitos[i];
    chk(c[0] >= 0 && c[2] <= T.W && c[1] >= 0 && c[3] <= T.H, n + ': la etiqueta «' + h.corto + '» se sale del lienzo');
    cajas.forEach(function (o, j) { if (j > i && cruza(c, o)) fallos.push(n + ': las etiquetas «' + h.corto + '» y «' + T.hitos[j].corto + '» se pisan'); });
    T.hitos.forEach(function (o) { if (cruza(c, [o.x - 17, o.y - 17, o.x + 17, o.y + 17])) fallos.push(n + ': la etiqueta «' + h.corto + '» tapa el hito ' + o.num); });
    var dentro = ruta.filter(function (q) { return q[0] > c[0] + 2 && q[0] < c[2] - 2 && q[1] > c[1] + 2 && q[1] < c[3] - 2; });
    if (dentro.length) fallos.push(n + ': la ruta pasa por encima de la etiqueta «' + h.corto + '»');
  });
  T.campamentos.forEach(function (c, i) {
    var w = MA.anchoEtiqueta(c.tema + ' · ' + c.corto, T.tamCamp);
    var caja = [c.x - w / 2, c.y + 32 - T.tamCamp, c.x + w / 2, c.y + 52];
    chk(caja[0] >= 0 && caja[2] <= T.W, n + ': el rótulo del campamento ' + c.tema + ' se sale del lienzo');
    T.hitos.forEach(function (h) { chk(Math.hypot(c.x - h.x, c.y - h.y) > 60, n + ': el campamento ' + c.tema + ' pisa el hito ' + h.num); });
    cajas.forEach(function (o, j) { if (cruza(caja, o)) fallos.push(n + ': el rótulo del campamento ' + c.tema + ' pisa la etiqueta «' + T.hitos[j].corto + '»'); });
    T.campamentos.forEach(function (o, j) { if (j > i) chk(Math.hypot(c.x - o.x, c.y - o.y) > 100, n + ': los campamentos ' + c.tema + ' y ' + o.tema + ' se pisan'); });
  });
});

/* ---------------------------------------------------------------- el desierto y el bucle */
var tareas0 = RE.activas();
var llamadas0 = __llamadas2d;
var des = DE.montarDesierto(document.createElement('canvas'));
chk(__llamadas2d > llamadas0 + 50, 'desierto: el primer fotograma no se pinta síncrono');
chk(RE.activas() === tareas0 + 1, 'desierto: se apunta al bucle ' + (RE.activas() - tareas0) + ' veces');
var l1 = __llamadas2d;
correr(160, 10);
chk(__llamadas2d > l1, 'desierto: el bucle no pinta más fotogramas');
des.modo('mapa');
correr(1500, 30);
chk(des.estado().modo === 'mapa', 'desierto: no cambió de modo');
des.parar();
chk(RE.activas() === tareas0, 'desierto: al pararlo sigue apuntado al bucle');
__reducido = true;
var l2 = __llamadas2d;
var quieto = DE.montarDesierto(document.createElement('canvas'));
chk(__llamadas2d > l2, 'desierto (quieto): no pinta ni el primer fotograma');
chk(RE.activas() === tareas0, 'desierto (quieto): se apunta al bucle aunque no debe animar');
var l3 = __llamadas2d;
quieto.modo('lectura');
chk(__llamadas2d > l3, 'desierto (quieto): al cambiar de modo no se repinta');
__reducido = false;

__errores.forEach(function (e) { fallos.push('error en segundo plano: ' + e); });
return JSON.stringify({ FALLOS: fallos });
"""


def main():
    d = motor.correr(SONDA, {}, 'bundle_duna_escena.js', entrada='duna/js/app.js', entorno=ENTORNO_DUNA)
    print('duna · escena: azar, viento, granos, dunas, planeta, título, tormenta, mapa, bucle')
    for f in d['FALLOS']:
        print('  FALLO', f)
    print('OK' if not d['FALLOS'] else f"{len(d['FALLOS'])} FALLOS")
    return 0 if not d['FALLOS'] else 1


if __name__ == '__main__':
    sys.exit(main())
