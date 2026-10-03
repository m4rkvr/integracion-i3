/* ============================================================
   app.js — la versión Duna: rutas, transiciones, sonido, HUD

   Mismas rutas que la versión clásica (paridad de hashes), así que el
   enlace «Clásica» del HUD lleva al MISMO sitio en la otra versión:
       #/                         portada
       #/materia                  el mapa de la travesía
       #/materia/:parte[/:ancla]  una etapa (y un bloque dentro)
       #/ejercicios[/:n|/:tema]   los campamentos
       #/ref/:id                  un resultado, esté donde esté

   Cada ruta se pinta A TRAVÉS de transiciones.js, que decide el efecto
   según de dónde a dónde se va:
       etapa → etapa           viaje (las dunas avanzan una jornada)
       mapa ↔ etapa            metamorfosis (el hito vuela a la cabecera)
       entre secciones         tormenta (portada → mapa, con gusano)
       dentro de la misma      inmediata

   Como en todo el sitio: sin almacenamiento del navegador. El sonido
   arranca con el primer gesto (el navegador no deja antes) y la escena se
   pausa con la pestaña oculta.
   ============================================================ */

import * as router from '../../js/router.js';
import { PARTES, REFS, parte } from '../../content/index.js';
import { AJUSTES, quieto, on } from './estado.js';
import * as reloj from './reloj.js';
import { empujar } from './viento.js';
import { montarDesierto } from './escena/desierto.js';
import { iniciarTransiciones, transicion, estadisticas, dibujarTormenta } from './transiciones.js';
import * as M from './sonido/motor.js';
import * as ambiente from './sonido/ambiente.js';
import * as ui from './sonido/interfaz.js';
import { vistaPortada } from './views/portada.js';
import { vistaMapa } from './views/mapa.js';
import { vistaLectura } from './views/lectura.js';
import { vistaEjercicios } from './views/ejercicios.js';
import { iniciarCajon, abrirCajon, cerrarCajon, cajonAbierto } from './views/cajon.js';
import { iniciarAvances, ocultar as ocultarAvance } from './views/avance.js';
import { medirSonido } from './sonido/medir.js';

const vista = () => document.getElementById('vista');
const SUENAN_SOLOS = '.mp-hito, .mp-camp, [data-entrar], .riel-nodo, .demo-sig, .demo-todos, ' +
                     '.ex-pestana, a.chip[data-ref], .ctx-ficha, #sonidoBtn, #calmaBtn, #cajon';
const ORDEN = { portada: 0, mapa: 1, lectura: 2, ejercicios: 3 };

let desierto = null;
let anterior = null;            // { seccion, parte, idx }
let conGusano = false;          // lo pone «Entrar»: la próxima transición lleva gusano
let actual = { limpiar: null, irA: null };
let lecturaQuieta = 0;          // temporizador: tras 20 s leyendo, el ambiente se retira

/* ------------------------------------------------------------ elegir transición */

export function tipoEntre(a, b) {
  if (!a) return { tipo: 'inmediata', dir: 1 };
  if (a.seccion === 'lectura' && b.seccion === 'lectura') {
    if (a.parte === b.parte) return { tipo: 'inmediata', dir: 1 };
    return { tipo: 'viaje', dir: b.idx > a.idx ? 1 : -1 };
  }
  if (a.seccion === b.seccion) return { tipo: 'inmediata', dir: 1 };
  if (a.seccion === 'mapa' && b.seccion === 'lectura') return { tipo: 'metamorfosis', dir: 1 };
  if (a.seccion === 'lectura' && b.seccion === 'mapa') return { tipo: 'metamorfosis', dir: -1 };
  return { tipo: 'tormenta', dir: ORDEN[b.seccion] >= ORDEN[a.seccion] ? 1 : -1 };
}

function montar(seccion, fn) {
  return (args) => {
    const p = args && args.parte;
    const nuevo = { seccion, parte: p || null, idx: p ? PARTES.findIndex(x => x.id === p) : -1 };
    // Misma etapa, otra ancla: no se repinta, se baja al bloque.
    if (anterior && anterior.seccion === 'lectura' && seccion === 'lectura' &&
        anterior.parte === p && actual.irA && args.ancla) {
      actual.irA(args.ancla);
      return;
    }
    const { tipo, dir } = tipoEntre(anterior, nuevo);
    const gusano = conGusano;
    conGusano = false;
    anterior = nuevo;
    transicion({
      tipo, dir, gusano, modo: seccion,
      pintar: () => {
        if (actual.limpiar) { try { actual.limpiar(); } catch (e) { console.error(e); } }
        actual = { limpiar: null, irA: null };
        cerrarCajon(true);
        ocultarAvance();
        document.querySelectorAll('.mp-vuelo').forEach(n => n.remove());
        const v = vista();
        v.innerHTML = '';
        window.scrollTo(0, 0);
        const r = fn(v, args || {}) || {};
        actual = { limpiar: r.limpiar || null, irA: r.irA || null };
        marcar();
        return r.listo;
      },
      esperar: (listo, avisar) => {
        if (listo && typeof listo.then === 'function') listo.then(avisar, avisar);
        else avisar();
      }
    });
  };
}

/* `/` VA LA PRIMERA: una ruta que no empareja cae en la primera registrada. */
router.ruta('/',                        montar('portada', v => vistaPortada(v, { alEntrar: entrar })));
router.ruta('/materia',                 montar('mapa', v => vistaMapa(v)));
router.ruta('/materia/:parte',          montar('lectura', (v, a) => vistaLectura(v, a.parte, null)));
router.ruta('/materia/:parte/:ancla',   montar('lectura', (v, a) => vistaLectura(v, a.parte, a.ancla)));
router.ruta('/ejercicios',              montar('ejercicios', v => vistaEjercicios(v, null)));
router.ruta('/ejercicios/:n',           montar('ejercicios', (v, a) => vistaEjercicios(v, a.n)));
router.ruta('/ref/:id', (a) => {
  const e = REFS.get(a.id);
  if (!e) return router.navegar('/materia', true);
  router.navegar(`/materia/${e.parte.id}/${encodeURIComponent(a.id)}`, true);
});

/* ------------------------------------------------------------ sonido */

function arrancarSonido() {
  if (!AJUSTES.sonido) return false;
  if (!M.despertar()) return false;
  ambiente.iniciarAmbiente();
  pintarSonido();
  return true;
}

/** «Entrar ♪»: el gesto que arranca el sonido, y la tormenta con gusano hacia la travesía. */
function entrar() {
  arrancarSonido();
  ui.entrar();
  conGusano = true;
  router.navegar('/materia');
}

function alEmpezar(tr) {
  if (desierto && tr.modo) desierto.modo(tr.modo);
  const s = reloj.segundos();
  if (tr.tipo === 'tormenta') {
    ui.soplo(tr.dir, tr.dur, !tr.ligera);
    empujar(tr.ligera ? 0.3 : 0.5, tr.dur / 1000 + 0.6, s);
  }
  if (tr.tipo === 'vt') {
    if (tr.clase === 'viaje' && desierto) desierto.jornada(tr.dir);
    ui.soplo(tr.dir, 700, false);
    empujar(0.25, 1.2, s);
  }
  if (tr.gusano) {
    ambiente.gusano();
    if (desierto) desierto.temblor(6500, 3);
    empujar(0.55, 7, s);
  }
  // Leyendo sin moverse, el ambiente se retira; al navegar vuelve.
  clearTimeout(lecturaQuieta);
  ambiente.modoLectura(false);
  if (tr.modo === 'lectura') lecturaQuieta = setTimeout(() => ambiente.modoLectura(true), 20000);
}

/* ------------------------------------------------------------ HUD */

function marcar() {
  const h = location.hash.split('?')[0] || '#/';
  const trozos = h.replace(/^#\/?/, '').split('/');
  document.querySelectorAll('[data-pestana]').forEach(a => {
    a.classList.toggle('activa', a.dataset.pestana === trozos[0]);
  });
  const version = document.getElementById('versionLink');
  if (version) version.setAttribute('href', '../' + h);
  const migas = document.getElementById('migas');
  if (migas) {
    let txt = '';
    if (trozos[0] === 'materia') {
      const p = trozos[1] ? parte(trozos[1]) : null;
      txt = p ? `<a href="#/materia">Travesía</a><span>/</span><b>${p.num} · ${p.corto || ''}</b>` : '<b>Travesía</b>';
    } else if (trozos[0] === 'ejercicios') txt = '<b>Campamentos</b>';
    migas.innerHTML = txt;
  }
  document.body.classList.toggle('en-portada', trozos[0] === '');
}

function pintarSonido() {
  const b = document.getElementById('sonidoBtn');
  if (!b) return;
  b.setAttribute('aria-pressed', String(AJUSTES.sonido));
  b.title = AJUSTES.sonido ? 'Silenciar (s)' : 'Activar sonido (s)';
  b.classList.toggle('mudo', !AJUSTES.sonido);
}

function alternarSonido() {
  if (AJUSTES.sonido) { M.silenciar(true); }
  else {
    M.silenciar(false);
    if (!M.contexto()) arrancarSonido(); else { M.despertar(); ambiente.iniciarAmbiente(); }
  }
  pintarSonido();
}

function alternarCalma() {
  AJUSTES.calma = !AJUSTES.calma;
  document.documentElement.classList.toggle('calma', AJUSTES.calma);
  const b = document.getElementById('calmaBtn');
  if (b) b.setAttribute('aria-pressed', String(AJUSTES.calma));
  if (desierto) desierto.refrescar();
  ui.clic();
}

/* Las barras del botón de sonido siguen el nivel real de la salida. */
function medidor() {
  const barras = [...document.querySelectorAll('#sonidoBtn .barra')];
  if (!barras.length) return;
  let acum = 0;
  reloj.cada((t, dt) => {
    acum += dt;
    if (acum < 66) return true;          // ~15 fps sobran para unas barras
    acum = 0;
    const n = AJUSTES.sonido ? M.nivel() : 0;
    barras.forEach((b, i) => {
      const f = Math.min(1, 0.12 + n * (5 + i * 2.2) * (0.7 + 0.3 * Math.sin(t / (180 + i * 70))));
      if (b.style) b.style.transform = `scaleY(${f.toFixed(3)})`;
    });
    return true;
  });
}

/* ------------------------------------------------------------ teclado */

function atajos(ev) {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const t = ev.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (ev.key === 'Escape') { if (cajonAbierto()) cerrarCajon(); ocultarAvance(); return; }
  if (ev.key === 'm') router.navegar('/materia');
  else if (ev.key === 'e') router.navegar('/ejercicios');
  else if (ev.key === 's') alternarSonido();
  else if ((ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') && anterior && anterior.seccion === 'lectura') {
    const i = anterior.idx + (ev.key === 'ArrowRight' ? 1 : -1);
    if (PARTES[i]) router.navegar('/materia/' + PARTES[i].id);
  }
}

/* ------------------------------------------------------------ arranque */

function arrancar() {
  desierto = montarDesierto(document.getElementById('desierto'));
  iniciarTransiciones({
    capa: document.getElementById('tormenta'),
    vista: vista(),
    alEmpezar
  });
  iniciarCajon(document.getElementById('cajon'));
  iniciarAvances(document.getElementById('avance'));

  // Chips con referencia (fuera del cajón): abren el cajón en vez de navegar.
  document.addEventListener('click', ev => {
    const a = ev.target && ev.target.closest ? ev.target.closest('a.chip[data-ref], .ctx-ficha[data-ref]') : null;
    if (!a || a.closest('#cajon') || ev.metaKey || ev.ctrlKey) return;
    ev.preventDefault();
    abrirCajon(a.dataset.ref);
  });
  document.addEventListener('keydown', ev => {
    const a = ev.target && ev.target.closest ? ev.target.closest('.ctx-ficha[data-ref]') : null;
    if (a && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); abrirCajon(a.dataset.ref); }
  });

  // Sonido: el primer gesto cuenta como «entrar» (enlaces directos a una etapa).
  const primerGesto = () => {
    window.removeEventListener('pointerdown', primerGesto);
    window.removeEventListener('keydown', primerGesto);
    arrancarSonido();
  };
  window.addEventListener('pointerdown', primerGesto);
  window.addEventListener('keydown', primerGesto);

  const sb = document.getElementById('sonidoBtn');
  if (sb) sb.addEventListener('click', ev => { ev.stopPropagation(); alternarSonido(); });
  const vol = document.getElementById('volumen');
  if (vol) vol.addEventListener('input', () => M.volumen(Number(vol.value) / 100));
  const cb = document.getElementById('calmaBtn');
  if (cb) cb.addEventListener('click', alternarCalma);

  // Clic suave en lo pulsable (una sola capa, como en casino-medida).
  document.addEventListener('click', ev => {
    const el = ev.target && ev.target.closest ? ev.target.closest('a, button, summary') : null;
    // Los que ya suenan por su cuenta no se doblan.
    if (el && !el.closest(SUENAN_SOLOS)) ui.clic();
  });

  document.addEventListener('visibilitychange', () => {
    reloj.pausar(document.hidden);
    M.suspender(document.hidden);
  });
  window.addEventListener('keydown', atajos);
  on('sonido:listo', pintarSonido);

  pintarSonido();
  medidor();
  router.onCambio(marcar);
  router.iniciar();

  if (/[?&]depurar/.test(location.search || '')) {
    window.__duna = {
      avanzar: reloj.avanzar,
      tormenta: (p, dir = 1) => {
        const c = document.getElementById('tormenta');
        c.classList.add('activa');
        dibujarTormenta(p, dir, reloj.segundos());
      },
      estado: () => ({ transiciones: estadisticas(), escena: desierto.estado(), tareas: reloj.activas(), quieto: quieto() }),
      medirSonido
    };
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();

/* Este archivo no exporta nada que otro importe salvo `tipoEntre` (para
   las pruebas): es el punto de entrada, y si una vista importara de aquí
   se crearía un ciclo. */
