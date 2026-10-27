/* ============================================================
   app.js — arranque, barra lateral y tabla de rutas

   Cinco secciones: la MATERIA (el Cap. 3 en español y lo del Cap. 6 que
   pide el temario), los EJERCICIOS (temario, enunciados y desarrollos),
   las PASADAS (los problemas de pruebas anteriores que caen en la I3,
   resueltos), la MEMORIA (todos
   los ejercicios agrupados, con formularios y tarjetas de gol) y el ANKI
   (un enunciado por tarjeta: ¿de dónde es?). La portada es la tapa. Las
   tres últimas solo existen en esta versión: en ellas, el enlace a Duna
   lleva a sus campamentos.

   Como en casino-medida: rutas de hash (el servidor solo ve index.html,
   así que no hacen falta reglas de reescritura), y una ruta que no
   empareja cae en LA PRIMERA REGISTRADA, que es la portada. Por eso el
   orden de registro importa.

   Nada se guarda: ni almacenamiento del navegador ni cookies. Lo único
   que sobrevive a una recarga es el hash.
   ============================================================ */

import * as router from './router.js';
import { mdInline, tipografiar } from './math.js';
import { SECCIONES, REFS } from '../content/index.js';
import { TEMAS } from '../content/temario.js';
import { EJERCICIOS } from '../content/ejercicios.js';
import { PRUEBAS, PASADAS, pasada } from '../content/pasadas.js';
import { GRUPOS } from '../content/memoria.js';

import { vistaPortada } from './views/portada.js';
import { vistaMateria, vistaParte } from './views/materia.js';
import { vistaEjercicios } from './views/ejercicios.js';
import { vistaPasadas } from './views/pasadas.js';
import { vistaMemoria, vistaGrupo } from './views/memoria.js';
import { vistaAnki, MAZOS } from './views/anki.js';

/* Secciones que la versión Duna no tiene. */
const SOLO_CLASICA = new Set(['pasadas', 'memoria', 'anki']);

const vista = () => document.getElementById('view');

/* ------------------------------------------------------------ barra lateral

   Siempre las dos secciones enteras: el árbol de la materia y los temas.
   No cambia con la ruta; solo se marca dónde se está.                  */

function pintarLateral() {
  document.getElementById('sidebar').innerHTML = `
    <div class="lat-grupo">
      <a class="lat-titulo" href="#/materia"><span class="etq">01 · Materia</span></a>
      ${SECCIONES.map(sec => `
        <a class="lat-sec" href="#/materia/${sec.partes[0].id}"><span class="lat-num">§${sec.num}</span>${mdInline(sec.titulo)}</a>
        ${sec.partes.map(p => `
          <a class="lat-link" href="#/materia/${p.id}" data-ruta="#/materia/${p.id}">
            <span class="lat-num">${p.num}</span><span>${mdInline(p.titulo)}</span>
          </a>`).join('')}
      `).join('')}
    </div>

    <div class="lat-grupo">
      <a class="lat-titulo" href="#/ejercicios"><span class="etq">02 · Ejercicios</span></a>
      ${TEMAS.map(t => {
        const ns = EJERCICIOS.filter(e => e.tema === t.id).map(e => e.n);
        return `<a class="lat-link" href="#/ejercicios/${t.id}" data-ruta="#/ejercicios/${t.id}">
          <span class="lat-num">(${t.id})</span><span>${ns.length === 1 ? `Ejercicio ${ns[0]}` : `Ejercicios ${ns[0]}–${ns[ns.length - 1]}`}</span>
        </a>`;
      }).join('')}
    </div>

    <div class="lat-grupo">
      <a class="lat-titulo" href="#/pasadas"><span class="etq">03 · Pasadas</span></a>
      ${PRUEBAS.map(pr => {
        const n = PASADAS.filter(p => p.prueba === pr.id).length;
        return `<a class="lat-link" href="#/pasadas/${pr.id}" data-ruta="#/pasadas/${pr.id}">
          <span class="lat-num">${pr.sigla}</span><span>${pr.corto} · ${n} ${n === 1 ? 'problema' : 'problemas'}</span>
        </a>`;
      }).join('')}
    </div>

    <div class="lat-grupo">
      <a class="lat-titulo" href="#/memoria"><span class="etq">04 · Memoria</span></a>
      ${GRUPOS.map(g => `<a class="lat-link" href="#/memoria/${g.id}" data-ruta="#/memoria/${g.id}">
          <span class="lat-num">${g.id}</span><span>${g.nombre} · ${g.items.length}</span>
        </a>`).join('')}
    </div>

    <div class="lat-grupo">
      <a class="lat-titulo" href="#/anki"><span class="etq">05 · Anki</span></a>
      ${MAZOS.map(m => `<a class="lat-link" href="${m.ruta}" data-ruta="${m.ruta}">
          <span class="lat-num">${m.refs.length}</span><span>${m.nombre}</span>
        </a>`).join('')}
    </div>

    <div class="lat-pie">
      Traducción y notas de estudio para la I3. Lo marcado en azul no es del libro.
      <br><kbd>m</kbd> menú · <kbd>Esc</kbd> cerrar
    </div>`;
}

function marcarActiva() {
  const h = location.hash.split('?')[0] || '#/';
  const partes = h.replace(/^#\/?/, '').split('/');
  // El enlace a la versión Duna lleva al MISMO sitio: las dos usan los mismos
  // hashes. Salvo en las secciones que Duna no tiene: ahí, a sus campamentos.
  const duna = document.getElementById('dunaLink');
  if (duna) duna.setAttribute('href', 'duna/' + (SOLO_CLASICA.has(partes[0]) ? '#/ejercicios' : h));

  document.body.classList.toggle('en-portada', h === '#/' || h === '#');

  document.querySelectorAll('[data-pestana]').forEach(a => {
    a.classList.toggle('activa', a.dataset.pestana === partes[0]);
  });
  // En un teléfono la tira de pestañas se desplaza: que la activa quede a la vista.
  const tira = document.querySelector('.hud-pestanas');
  const pestana = tira && tira.querySelector('a.activa');
  if (pestana && tira.scrollWidth > tira.clientWidth) {
    tira.scrollLeft = Math.max(0, pestana.offsetLeft - tira.offsetLeft - (tira.clientWidth - pestana.offsetWidth) / 2);
  }

  // En la materia, la parte; en ejercicios, el tema del ejercicio.
  let activa = '';
  if (partes[0] === 'materia' && partes[1]) activa = `#/materia/${partes[1]}`;
  if (partes[0] === 'ejercicios' && partes[1]) {
    const e = EJERCICIOS.find(x => String(x.n) === partes[1]);
    activa = `#/ejercicios/${e ? e.tema : partes[1]}`;
  }
  // En pasadas, la prueba (también si se está en uno de sus problemas).
  if (partes[0] === 'pasadas' && partes[1]) {
    const p = pasada(partes[1]);
    activa = `#/pasadas/${p ? p.prueba : partes[1]}`;
  }
  if (partes[0] === 'memoria' && partes[1]) activa = `#/memoria/${partes[1]}`;
  // En el Anki, el mazo; #/anki es el de todos.
  if (partes[0] === 'anki') activa = partes[1] && partes[1] !== 'todos' ? `#/anki/${partes[1]}` : '#/anki';
  document.querySelectorAll('.lat-link').forEach(a => {
    a.classList.toggle('activa', a.dataset.ruta === activa);
  });
}

/* ------------------------------------------------------------ rutas */

function montar(fn) {
  return (args) => {
    const v = vista();
    v.innerHTML = '';
    document.body.classList.remove('nav-open');
    marcarActiva();
    window.scrollTo(0, 0);
    try {
      fn(v, args || {});
    } catch (e) {
      console.error(e);
      v.innerHTML = `<div class="vacio"><h1>Algo se rompió</h1>
        <p class="muted">${e.message}</p>
        <pre class="error-pila">${e.stack || ''}</pre></div>`;
    }
  };
}

/* `/` VA LA PRIMERA: es la red del router. */
router.ruta('/',                        montar(vistaPortada));
router.ruta('/materia',                 montar(vistaMateria));
router.ruta('/materia/:parte',          montar((v, a) => vistaParte(v, a.parte)));
router.ruta('/materia/:parte/:ancla',   montar((v, a) => vistaParte(v, a.parte, a.ancla)));
router.ruta('/ejercicios',              montar((v) => vistaEjercicios(v)));
router.ruta('/ejercicios/:n',           montar((v, a) => vistaEjercicios(v, a.n)));
router.ruta('/pasadas',                 montar((v) => vistaPasadas(v)));
router.ruta('/pasadas/:id',             montar((v, a) => vistaPasadas(v, a.id)));
router.ruta('/memoria',                 montar((v) => vistaMemoria(v)));
router.ruta('/memoria/:grupo',          montar((v, a) => vistaGrupo(v, a.grupo)));
router.ruta('/memoria/:grupo/:ancla',   montar((v, a) => vistaGrupo(v, a.grupo, a.ancla)));
router.ruta('/anki',                    montar((v) => vistaAnki(v)));
router.ruta('/anki/:mazo',              montar((v, a) => vistaAnki(v, a.mazo)));

/* Un enlace a un resultado, dondequiera que viva. Es lo que usan el
   contenido ([[id]]) y los chips de los ejercicios. */
router.ruta('/ref/:id', (a) => {
  const e = REFS.get(a.id);
  if (!e) return router.navegar('/materia', true);
  router.navegar(`/materia/${e.parte.id}/${encodeURIComponent(a.id)}`, true);
});

/* ------------------------------------------------------------ arranque */

function atajos(ev) {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const t = ev.target;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
  if (ev.key === 'm') document.body.classList.toggle('nav-open');
  if (ev.key === 'Escape') document.body.classList.remove('nav-open');
}

function arrancar() {
  pintarLateral();
  tipografiar([document.getElementById('sidebar')]);

  document.getElementById('navToggle').addEventListener('click', () => {
    document.body.classList.toggle('nav-open');
  });
  document.getElementById('scrim').addEventListener('click', () => {
    document.body.classList.remove('nav-open');
  });
  window.addEventListener('keydown', atajos);

  router.onCambio(marcarActiva);
  router.iniciar();

  setTimeout(() => document.getElementById('boot').classList.add('gone'), 200);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
