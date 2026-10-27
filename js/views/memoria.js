/* ============================================================
   views/memoria.js — la sección de memoria

   Dos pantallas:
     #/memoria               el método, los grupos, el mapa de relaciones
                             (ejercicio × herramienta), los parentescos y
                             la hoja de fórmulas completa;
     #/memoria/:g[/:ancla]   un grupo: PRIMERO lo que hay que tener del
                             grupo (mantra, detector, imagen, esqueleto,
                             formulario, cómo se encadenan, trampas) y
                             DESPUÉS cada ejercicio por separado, en su
                             tarjeta de gol. El ancla baja a una tarjeta.

   «Tapar» esconde el cuerpo de las tarjetas para recitar antes de mirar.
   Es solo una clase en el DOM: no se guarda nada (ver README).
   ============================================================ */

import { md, mdInline, tipografiar } from '../math.js';
import { GRUPOS, GOLES, HERRAMIENTAS, PARENTESCOS, METODO, grupo, herramienta } from '../../content/memoria.js';
import { PASADAS } from '../../content/pasadas.js';
import { EJERCICIOS } from '../../content/ejercicios.js';
import { chipsMateria } from './bloques.js';
import { noEncontrado, resaltar } from './comun.js';
import { item, anclaGol, hrefGol } from './items.js';
import { compactoHTML } from './compacto.js';

const TEMAS_H = ['I', 'II', 'III', 'IV'];

/** Un chip que lleva a la tarjeta de gol del ejercicio. */
function chipGol(ref) {
  const it = item(ref);
  if (!it) return '';
  return `<a class="chip me-chip" href="${hrefGol(ref)}" title="${it.etiqueta}">${it.sigla}</a>`;
}

function h2(num, id, txt) {
  return `<h2 class="me-h2" id="${id}"><span class="me-h2-num">${num}</span>${txt}</h2>`;
}

/* ============================================================ el panorama */

function metodoHTML() {
  return `<section class="me-sec" aria-labelledby="me-metodo">
    ${h2('01', 'me-metodo', 'Cómo usar esta sección')}
    <ol class="me-metodo">
      ${METODO.map((m, i) => `<li class="me-metodo-paso">
        <span class="me-metodo-n">${i + 1}</span>
        <div class="me-metodo-cuerpo">
          <div class="me-metodo-tit">${mdInline(m.titulo)}</div>
          <div class="me-metodo-txt">${md(m.md)}</div>
        </div>
      </li>`).join('')}
    </ol>
  </section>`;
}

function tarjetaGrupoHTML(g) {
  return `<a class="me-gtarjeta" href="#/memoria/${g.id}">
    <span class="me-gletra">${g.id}</span>
    <span class="me-gtarjeta-txt">
      <span class="etq">${g.items.length} ejercicios · ${g.formulas.length} fórmulas</span>
      <span class="me-gnombre">${g.nombre}</span>
      <span class="me-gtit">${mdInline(g.titulo)}</span>
      <span class="me-gmantra">${mdInline(g.mantra)}</span>
      <span class="me-gsiglas">${g.items.map(r => item(r).sigla.replace(/ /g, '&nbsp;')).join(' · ')}</span>
    </span>
  </a>`;
}

function mapaHTML() {
  const cols = HERRAMIENTAS;
  const bandas = TEMAS_H.map(t => ({ t, n: cols.filter(h => h.tema === t).length })).filter(b => b.n);
  const fila = (ref) => {
    const it = item(ref);
    const usa = new Set((GOLES[ref] || {}).h || []);
    return `<tr>
      <th class="me-mapa-fila" scope="row"><a href="${hrefGol(ref)}"><span class="me-mapa-sigla">${it.sigla}</span><span class="me-mapa-tit">${mdInline(it.titulo)}</span></a></th>
      ${cols.map(h => usa.has(h.id)
        ? `<td class="me-mapa-c si" title="${it.sigla}: ${h.nombre}"><span class="me-punto"></span></td>`
        : '<td class="me-mapa-c"></td>').join('')}
    </tr>`;
  };
  return `<section class="me-sec" aria-labelledby="me-mapa">
    ${h2('03', 'me-mapa', 'El mapa de relaciones')}
    <p class="me-bajada">Cada fila es un ejercicio y cada columna, una herramienta. Los del mismo grupo comparten sus puntos: esa es la relación que los junta. Una fila con puntos en las columnas de otro grupo es un puente entre los dos.</p>
    <div class="me-mapa-wrap">
      <table class="me-mapa">
        <thead>
          <tr><th class="me-mapa-esq" rowspan="2" scope="col">Ejercicio</th>
            ${bandas.map(b => `<th class="me-mapa-tema" colspan="${b.n}" scope="colgroup" title="Tema ${b.t}">${b.n > 2 ? 'Tema ' : ''}${b.t}</th>`).join('')}</tr>
          <tr>${cols.map(h => `<th class="me-mapa-h" scope="col" title="${h.nombre}"><span>${h.corto}</span></th>`).join('')}</tr>
        </thead>
        <tbody>
          ${GRUPOS.map(g => `
          <tr class="me-mapa-grupo"><th colspan="${cols.length + 1}" scope="rowgroup"><a href="#/memoria/${g.id}"><span class="me-letra">${g.id}</span>${g.nombre}</a></th></tr>
          ${g.items.map(fila).join('')}`).join('')}
        </tbody>
      </table>
    </div>
    <ul class="me-leyenda">
      ${cols.map(h => `<li class="me-leyenda-item">
        <span class="me-leyenda-c">${h.corto}</span>
        <span class="me-leyenda-n">${h.nombre}</span>
        ${h.ref ? chipsMateria([h.ref]) : ''}
      </li>`).join('')}
    </ul>
  </section>`;
}

function parentescosHTML() {
  const columna = (tipo, titulo, sub, sep) => {
    const ps = PARENTESCOS.filter(p => p.tipo === tipo);
    return `<div class="me-paren-col">
      <div class="etq me-paren-etq">${titulo} · ${ps.length}</div>
      <p class="me-paren-sub">${sub}</p>
      <ul class="me-paren-lista">
        ${ps.map(p => `<li class="me-paren tipo-${tipo}">
          <div class="me-paren-chips">${p.items.map(chipGol).join(`<span class="me-paren-sep" aria-hidden="true">${sep}</span>`)}</div>
          <div class="me-paren-txt">${md(p.md)}</div>
        </li>`).join('')}
      </ul>
    </div>`;
  };
  /* En la I3 ningún problema pasado repite un enunciado del temario: sin
     gemelos, la columna se cambia por una línea y los primos ocupan todo. */
  const hayGemelos = PARENTESCOS.some(p => p.tipo === 'gemelos');
  return `<section class="me-sec" aria-labelledby="me-paren">
    ${h2('04', 'me-paren', 'Parentescos')}
    <p class="me-bajada">Para no aprender nada suelto: cada ejercicio es ${hayGemelos ? 'gemelo o primo' : 'primo'} de otro. Lo nuevo de un ejercicio es solo lo que lo distingue de su pariente.${hayGemelos ? '' : ' En esta interrogación no hay gemelos: ningún problema pasado repite un enunciado del temario.'}</p>
    <div class="me-paren-cols${!hayGemelos ? ' sin-gemelos' : ''}">
      ${hayGemelos ? columna('gemelos', 'Gemelos', 'El mismo enunciado en el temario y en una prueba.', '=') : ''}
      ${columna('primos', 'Primos', 'La misma jugada, aunque estén en grupos distintos.', '~')}
    </div>
  </section>`;
}

function hojaHTML() {
  return `<section class="me-sec" aria-labelledby="me-hoja">
    ${h2('05', 'me-hoja', 'La hoja de fórmulas')}
    <p class="me-bajada">Todas las fórmulas que conviene tener anotadas, grupo por grupo. Es la hoja para copiar a mano: escribirla es la mitad de memorizarla.</p>
    <div class="me-hoja">
      ${GRUPOS.map(g => `<div class="me-hoja-grupo">
        <a class="me-hoja-cab" href="#/memoria/${g.id}"><span class="me-letra">${g.id}</span>${g.nombre}</a>
        <ul class="me-hoja-lista">
          ${g.formulas.map(f => `<li class="me-hoja-item">
            <span class="me-hoja-nombre">${mdInline(f.nombre)}</span>
            <div class="me-hoja-tex">${md(f.tex)}</div>
          </li>`).join('')}
        </ul>
      </div>`).join('')}
    </div>
  </section>`;
}

export function vistaMemoria(host) {
  const n = GRUPOS.reduce((s, g) => s + g.items.length, 0);
  host.innerHTML = `
  <div class="pagina">
    <header class="cab-pagina">
      <div class="etq">Memoria · ${EJERCICIOS.length} del temario y ${PASADAS.length} de pruebas pasadas · ${GRUPOS.length} grupos</div>
      <h1 class="titulo-display">Memoria</h1>
      <p class="cab-bajada">Los ${n} ejercicios, agrupados por jugada. Cada grupo trae lo que hay que tener —el mantra, cómo reconocerlo, el formulario y cómo se encadenan sus fórmulas— y después cada ejercicio por separado, en una tarjeta con lo mínimo para meter el gol. Todo es <span class="marca-estudio">nota de estudio</span>: no es del libro ni del profesor.</p>
    </header>

    ${metodoHTML()}

    <section class="me-sec" aria-labelledby="me-grupos">
      ${h2('02', 'me-grupos', `Los ${GRUPOS.length} grupos`)}
      <div class="me-gtarjetas">${GRUPOS.map(tarjetaGrupoHTML).join('')}</div>
    </section>

    ${mapaHTML()}
    ${parentescosHTML()}
    ${hojaHTML()}
  </div>`;

  tipografiar([host]);
}

/* ============================================================ un grupo */

function formulaHTML(f) {
  return `<li class="me-formula">
    <div class="me-formula-cab">
      <span class="me-formula-nombre">${mdInline(f.nombre)}</span>
      ${f.ref ? chipsMateria([f.ref]) : ''}
    </div>
    <div class="me-formula-tex">${md(f.tex)}</div>
    <div class="me-formula-cuando"><span class="etq">Cuándo</span> ${mdInline(f.cuando)}</div>
  </li>`;
}

function golHTML(ref) {
  const it = item(ref);
  const go = GOLES[ref];
  const gem = PARENTESCOS.find(p => p.tipo === 'gemelos' && p.items.indexOf(ref) !== -1);
  const otro = gem ? item(gem.items.find(r => r !== ref)) : null;
  const meta = `${it.tipo === 'ej' ? 'Temario' : 'Prueba pasada'} · tema ${it.tema}${it.puntos ? ` · ${it.puntos} pts` : ''}`;
  return `<article class="gol" id="gol-${anclaGol(ref)}">
    <header class="gol-cab">
      <a class="gol-sigla" href="${it.href}" title="Enunciado completo y desarrollo">${it.sigla}</a>
      <div class="gol-cab-txt">
        <h3 class="gol-tit">${mdInline(it.titulo)}</h3>
        <div class="gol-meta">
          <span class="etq">${meta}</span>
          ${otro ? `<a class="etq gol-gemelo" href="${otro.href}">Gemelo: ${otro.sigla}</a>` : ''}
        </div>
      </div>
      <button class="gol-destapar" type="button" aria-expanded="false">Destapar</button>
    </header>
    <p class="gol-tapa">Recita qué tener, la jugada y el gol. Después, destapa.</p>
    <div class="gol-cuerpo">
      <div class="gol-fila">
        <div class="etq gol-etq">Tener</div>
        <ul class="gol-lista">${go.tener.map(x => `<li>${mdInline(x)}</li>`).join('')}</ul>
      </div>
      <div class="gol-fila">
        <div class="etq gol-etq">Jugada</div>
        <ol class="gol-pasos">${go.jugada.map(x => `<li>${mdInline(x)}</li>`).join('')}</ol>
      </div>
      <div class="gol-gol"><div class="etq gol-etq">Gol</div>${md(go.gol)}</div>
      <div class="gol-ojo"><div class="etq gol-etq">Ojo</div><div class="gol-ojo-txt">${mdInline(go.ojo)}</div></div>
      ${compactoHTML(ref)}
    </div>
    <footer class="gol-pie">
      <span class="gol-hs">${(go.h || []).map(id => herramienta(id)).filter(Boolean)
        .map(h => `<span class="gol-h" title="${h.nombre}">${h.corto}</span>`).join('')}</span>
      <a class="gol-ir" href="${it.href}">Enunciado y desarrollo →</a>
    </footer>
  </article>`;
}

/* La clase se arma fuera de la plantilla: dentro de un atributo class, la
   prueba de módulos solo entiende la forma «condición ? 'x' : ''». */
function cajaHTML(etq, cuerpo, extra = '') {
  const clases = extra ? 'me-caja ' + extra : 'me-caja';
  return `<div class="${clases}"><div class="etq me-caja-etq">${etq}</div>${cuerpo}</div>`;
}

const vinetas = xs => `<ul class="me-lista">${xs.map(x => `<li>${mdInline(x)}</li>`).join('')}</ul>`;

export function vistaGrupo(host, id, ancla) {
  const g = grupo(id);
  if (!g) {
    return noEncontrado(host, {
      que: 'Ese grupo no existe',
      sub: `La memoria tiene ${GRUPOS.length} grupos, de la ${GRUPOS[0].id} a la ${GRUPOS[GRUPOS.length - 1].id}.`,
      volver: '#/memoria', volverTxt: 'Ver los grupos'
    });
  }
  const i = GRUPOS.indexOf(g);
  const prev = GRUPOS[i - 1];
  const sig = GRUPOS[i + 1];

  host.innerHTML = `
  <div class="pagina me-grupo">
    <header class="me-cab">
      <span class="me-cab-letra">${g.id}</span>
      <div class="me-cab-txt">
        <a class="etq cab-miga" href="#/memoria">Memoria · grupo ${g.id} de ${GRUPOS.length} · ${g.items.length} ejercicios</a>
        <h1 class="me-cab-nombre">${g.nombre}</h1>
        <p class="me-cab-tit">${mdInline(g.titulo)}</p>
      </div>
    </header>

    <nav class="me-gnav" aria-label="Los grupos">
      ${GRUPOS.map(x => `<a class="me-gnav-a${x.id === g.id ? ' activa' : ''}" href="#/memoria/${x.id}"><b>${x.id}</b> ${x.nombre}</a>`).join('')}
    </nav>

    <section class="me-sec" aria-labelledby="me-tener">
      ${h2(`${g.id}·1`, 'me-tener', 'Lo que hay que tener del grupo')}
      <div class="me-mantra"><span class="etq">Mantra</span><div class="me-mantra-txt">${mdInline(g.mantra)}</div></div>
      <div class="me-dos">
        ${cajaHTML('Cómo reconocerlo', vinetas(g.detector))}
        ${cajaHTML('La imagen', `<div class="me-caja-txt">${md(g.imagen)}</div>`)}
      </div>
      ${cajaHTML('El esqueleto de la solución',
        `<ol class="me-esqueleto">${g.esqueleto.map(x => `<li>${mdInline(x)}</li>`).join('')}</ol>`)}
    </section>

    <section class="me-sec" aria-labelledby="me-formulario">
      ${h2(`${g.id}·2`, 'me-formulario', 'El formulario: lo que conviene tener anotado')}
      <ol class="me-formulas">${g.formulas.map(formulaHTML).join('')}</ol>
      ${cajaHTML('Cómo se encadenan', `<div class="me-caja-txt">${md(g.cadena)}</div>`, 'me-cadena')}
      <div class="me-dos">
        ${cajaHTML('Trampas', vinetas(g.trampas), 'me-trampas')}
        ${cajaHTML('Parentesco', `<div class="me-caja-txt">${md(g.parentesco)}</div>`)}
      </div>
    </section>

    <section class="me-sec me-goles" aria-labelledby="me-goles">
      <div class="me-goles-cab">
        ${h2(`${g.id}·3`, 'me-goles', 'El gol de cada ejercicio, por separado')}
        <button class="btn me-tapar" type="button" aria-pressed="false">Tapar</button>
      </div>
      <p class="me-bajada">Lo mínimo para sacar cada ejercicio solo: qué tener, la jugada y la línea que lo resuelve. Con <b>Tapar</b> quedan solo los títulos, para recitar antes de mirar.</p>
      <div class="me-goles-lista">${g.items.map(golHTML).join('')}</div>
    </section>

    <nav class="parte-nav" aria-label="Grupo anterior y siguiente">
      ${prev
        ? `<a class="parte-nav-a" href="#/memoria/${prev.id}"><span class="etq">← Grupo ${prev.id}</span><span>${prev.nombre}</span></a>`
        : `<a class="parte-nav-a" href="#/memoria"><span class="etq">← Memoria</span><span>El mapa y los grupos</span></a>`}
      ${sig
        ? `<a class="parte-nav-a sig" href="#/memoria/${sig.id}"><span class="etq">Grupo ${sig.id} →</span><span>${sig.nombre}</span></a>`
        : `<a class="parte-nav-a sig" href="#/memoria"><span class="etq">Fin de los grupos →</span><span>Volver al mapa</span></a>`}
    </nav>
  </div>`;

  /* Tapar y destapar: solo clases. Tapar todo vuelve a tapar cada tarjeta. */
  const goles = host.querySelector('.me-goles');
  const tapar = host.querySelector('.me-tapar');
  const botones = () => host.querySelectorAll('.gol-destapar');
  if (goles && tapar) {
    tapar.addEventListener('click', () => {
      const tapado = goles.classList.toggle('tapado');
      tapar.setAttribute('aria-pressed', String(tapado));
      tapar.textContent = tapado ? 'Destapar todo' : 'Tapar';
      host.querySelectorAll('.gol').forEach(c => c.classList.remove('destapada'));
      botones().forEach(b => { b.setAttribute('aria-expanded', 'false'); b.textContent = 'Destapar'; });
    });
  }
  botones().forEach(b => b.addEventListener('click', () => {
    const tarjeta = b.closest('.gol');
    if (!tarjeta) return;
    const abierta = tarjeta.classList.toggle('destapada');
    b.setAttribute('aria-expanded', String(abierta));
    b.textContent = abierta ? 'Tapar' : 'Destapar';
  }));

  tipografiar([host]).then(() => {
    if (ancla) resaltar(host, `gol-${ancla}`);
  });
}
