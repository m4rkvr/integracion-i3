/* ============================================================
   sonido/medir.js — medir el sonido sin oírlo

   Solo para la depuración (?depurar): renderiza con OfflineAudioContext
   un guion fijo —ambiente de fondo, una tanda de golpeadores, clics,
   pasos, una tormenta, el gusano, el cajón— y devuelve pico, RMS por
   tramos y cuántas muestras recortan. Así se comprueba que los niveles
   caen donde deben sin fiarse del oído de nadie.

   Medido el 2026-09-26 (volumen 0,7): ambiente estable ≈ −31 dBFS RMS;
   picos: clic −23, pasos e hitos −16, cajón −20, tormenta −14,
   golpeadores −17, gusano −10 (lo más fuerte); ningún recorte. La primera
   versión dejaba el ambiente en −42: inaudible en un portátil.

   Hay que llamarlo en una página recién cargada: monta el grafo sobre el
   contexto offline y no devuelve el real.
   ============================================================ */

import { AJUSTES } from '../estado.js';
import * as M from './motor.js';
import * as ambiente from './ambiente.js';
import * as ui from './interfaz.js';

const db = v => (v > 0 ? 20 * Math.log10(v) : -Infinity);

/** El guion: qué suena y cuándo (segundos). */
export const GUION = [
  { t: 2.0, que: 'clic' }, { t: 2.6, que: 'clic' },
  { t: 4.0, que: 'pasos' },
  { t: 8.0, que: 'hitos' },
  { t: 12.0, que: 'tormenta' },
  { t: 16.0, que: 'gusano' },
  { t: 25.0, que: 'cajon' }
];

export async function medirSonido(seg = 30) {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OAC) return { error: 'sin OfflineAudioContext' };
  const sr = 44100;
  const off = new OAC(2, sr * seg, sr);
  AJUSTES.sonido = true;
  M.preparar(off);
  ambiente.iniciarAmbiente({ encadenar: false, escenaT0: 100 });
  ambiente.programar(0, seg);
  ambiente.tandaGolpes({ n: 10, desde: 17 });
  for (const g of GUION) {
    if (g.que === 'clic') ui.clic(g.t);
    if (g.que === 'pasos') for (let i = 0; i < 5; i++) ui.paso(i, g.t + i * 0.45);
    if (g.que === 'hitos') for (let i = 0; i < 13; i++) ui.hito(i, g.t + i * 0.12);
    if (g.que === 'tormenta') ui.soplo(1, 1150, true, g.t);
    if (g.que === 'gusano') ambiente.gusano(g.t);
    if (g.que === 'cajon') { ui.abrir(g.t); ui.cerrar(g.t + 1.5); }
  }
  const buf = await off.startRendering();

  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  let pico = 0, recortes = 0, suma = 0;
  const tramos = [];
  const ventana = Math.round(sr * 0.5);
  for (let i0 = 0; i0 < L.length; i0 += ventana) {
    let s = 0, p = 0;
    for (let i = i0; i < Math.min(L.length, i0 + ventana); i++) {
      const v = Math.max(Math.abs(L[i]), Math.abs(R[i]));
      if (v > p) p = v;
      if (v > 0.999) recortes++;
      s += (L[i] * L[i] + R[i] * R[i]) / 2;
    }
    suma += s;
    if (p > pico) pico = p;
    tramos.push({ t: +(i0 / sr).toFixed(1), rms: +db(Math.sqrt(s / ventana)).toFixed(1), pico: +db(p).toFixed(1) });
  }
  const ambienteSolo = tramos.filter(x => x.t >= 0.5 && x.t < 2 || x.t >= 30 - 2);
  return {
    pico: +db(pico).toFixed(2),
    recortes,
    rms: +db(Math.sqrt(suma / L.length)).toFixed(1),
    ambienteRms: ambienteSolo.length ? +(ambienteSolo.reduce((a, x) => a + x.rms, 0) / ambienteSolo.length).toFixed(1) : null,
    tramos
  };
}
