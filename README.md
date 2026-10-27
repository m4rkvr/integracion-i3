# I3 · Integración

Página de estudio para la **Interrogación 3** de Teoría de Integración
(MAT 2534): el **Capítulo 3 de Stein–Shakarchi** («Differentiation and
Integration») en español y lo del **Capítulo 6** que pide el temario
(medidas abstractas, Carathéodory, Hahn–Kolmogorov, Lebesgue–Stieltjes), con
**26 visualizaciones interactivas**; el **temario con los 16 ejercicios** de
práctica, cada uno **desarrollado por partes**; los **11 problemas de
pruebas pasadas** (I2 y examen de 2020 y 2021) que caen en esta I3,
resueltos; una sección de **memoria** que agrupa los 27 ejercicios por
jugada, con formularios y una tarjeta de «gol» por ejercicio, y un **Anki**
de enunciados.

**En línea:** <https://integracion-i3.pages.dev> (Duna en `/duna/`); el código vive en un
repo privado, `m4rkvr/integracion-i3`. Cómo se publicó y cómo comprobarlo: `DESPLIEGUE.md`.

Réplica de `../integracion-i2/` (la del Cap. 2, en naranja) con otra piel
—póster retro-espacial en **morado**— y hermana de `../casino-medida/`: misma
arquitectura.

```
./start.command                   # sirve en localhost y abre el navegador (Duna: /duna/)
./pruebas/probar.command          # las siete suites, en JavaScriptCore
bash build.sh                     # deja en dist/ exactamente lo que se publica
open pruebas/galeria.html         # (servido por start.command) todas las figuras, para revisarlas
python3 imprimir/desarrollos.py   # el PDF de los desarrollos (no se publica)
python3 imprimir/memoria.py       # el PDF de la memoria: formulario y compactos (no se publica)
python3 imprimir/formulario.py    # el formulario: los resultados por número, y para anotar (no se publica)
```

Hay **dos versiones** del mismo contenido, con los mismos hashes (el enlace
«Duna ✦» / «Clásica» de cada barra lleva al mismo sitio en la otra):

- **la clásica** (`/`): póster morado, barra lateral y columna de lectura;
- **Duna** (`/duna/`): la misma materia como una travesía por el desierto,
  con arena animada, transiciones y sonido ambiente. Ver más abajo.

Hace falta servirla por HTTP: con `file://` los módulos ES fallan por CORS.

## Qué hay

| Pantalla | Hash | |
|---|---|---|
| Portada | `#/` | La tapa: cinco puertas |
| Materia | `#/materia` | Índice: 5 secciones, 16 partes, 39 resultados numerados (32 del Cap. 3 y 7 del Cap. 6) |
| Una parte | `#/materia/3-3` | El lector; `#/materia/3-3/teo-3.11` baja a un resultado |
| Una visualización | `#/materia/3-3/fig-tfc` | Baja a la figura (la cabecera de cada parte tiene chips) |
| Un resultado | `#/ref/teo-3.11`, `#/ref/c6-teo-1.5` | Redirige a su parte, esté donde esté |
| Ejercicios | `#/ejercicios` | Temario (I)–(IV), los 16 enunciados y sus desarrollos |
| Un ejercicio / tema | `#/ejercicios/7`, `#/ejercicios/III` | Baja a él |
| Pasadas | `#/pasadas` | Qué entra de cada prueba (en puntos) y sus problemas, resueltos |
| Una prueba / un problema | `#/pasadas/ex-2020`, `#/pasadas/ex-2020-p1d` | Baja a ella o a él |
| Memoria | `#/memoria` | Método, los 7 grupos, el mapa de relaciones, parentescos, hoja de fórmulas |
| Un grupo | `#/memoria/D`, `#/memoria/D/pp-i2-2020-p3` | Lo que hay que tener del grupo y el gol de cada ejercicio; el ancla baja a una tarjeta |
| Anki | `#/anki`, `#/anki/propuestos`, `#/anki/pasadas` | Un enunciado por tarjeta: ¿de dónde es? Se da vuelta y se responde |

Pasadas, Memoria y Anki existen solo en la clásica: en ellas el enlace
«Duna ✦» lleva a los campamentos de Duna.

Las cinco secciones: §1 Derivación de la integral (función maximal,
diferenciación de Lebesgue, puntos de densidad), §2 Núcleos buenos y
aproximaciones de la identidad, §3 Diferenciabilidad de funciones (variación
acotada, continuidad absoluta, saltos), §4 Curvas rectificables y
desigualdad isoperimétrica, y §5 Medidas abstractas y Lebesgue–Stieltjes
(del Cap. 6: espacios de medida y Carathéodory, medidas exteriores métricas
y de Borel, álgebras, premedidas y el teorema de extensión, medidas de Borel
en ℝ y la integral de Lebesgue–Stieltjes).

**La §4 no entra en la I3.** Sigue en la materia (es parte del capítulo),
pero el índice lo avisa («No entra en la I3»), ningún tema del temario la
pide y el formulario la deja fuera.

## Cómo está hecho

- **Sin build, sin dependencias, sin backend.** HTML + CSS + módulos ES.
  MathJax y las tres fuentes (Righteous, Space Grotesk, Space Mono, OFL)
  van dentro de `vendor/`: nada se pide a un CDN.
- **Nada se guarda.** Ni cuentas, ni `localStorage`, ni cookies. Lo único que
  sobrevive a una recarga es el hash. `probar_modulos.py` lo vigila.
- **El contenido son datos.** `content/materia/s1…s5.js` (la materia en
  bloques `p`, `def`, `thm`, `ejemplo`, `nota`, `tabla` y `fig`),
  `content/ejercicios.js`, `content/desarrollos.js`, `content/temario.js`,
  `content/pasadas.js`, `content/memoria.js`, `content/compactos.js` y
  `content/formulario.js`. Se escribe en markdown mínimo con `$…$`/`$$…$$`;
  `[[teo-3.11|texto]]` enlaza a un resultado, `[[ej:7|texto]]` a un
  ejercicio y `[[pp:ex-2020-p1d|texto]]` a un problema de una prueba pasada
  (este último solo en el contenido que pinta la clásica).
- `js/router.js` y `js/math.js` son **copias** de los de casino-medida (este
  es otro repo). `math.js` trae dos cambios, documentados en su cabecera.

### Lo que es del libro y lo que no

La materia no es una traducción literal del capítulo: es **lo importante,
ordenado para estudiar**. Todos los resultados numerados están con su
enunciado completo y su número del libro, casi todos con la demostración
(plegable). Lo que **no** es del libro —la idea en una frase, dónde se falla,
las notas de método, los resúmenes, **las visualizaciones**— va en azul con la
etiqueta **«Nota de estudio»**. Esa separación es un requisito, no un
adorno: nadie debería citar en una prueba algo nuestro creyendo que es de
Stein–Shakarchi. (Si una figura enseña algo que el libro no dice con esas
palabras, el pie lo dice.)

Los ejercicios que el temario solo cita («Stein, pp. 145/ ej. 1») están
traducidos enteros, con la indicación del libro, y conservan la cita.

### Lo del Cap. 6

La §5 sale del **Cap. 6** de Stein–Shakarchi (§1 y §3.3; Tao §1.7 para lo
que el temario llama Hahn–Kolmogorov). Sus resultados conservan **el número
del libro, con el capítulo**: el bloque lleva `cap: 6`, el id empieza por
`c6-` (`c6-teo-1.5`), la etiqueta dice «Teorema 1.5 del Cap. 6» y el chip
«Teo 1.5 (Cap. 6)». Así un «Teorema 1.5» del Cap. 3 y otro del Cap. 6 no se
confunden en ningún enlace, chip o PDF. La prueba de contenido coteja los 7
numerados del Cap. 6 (teoremas 1.1, 1.2, 1.5 y 3.5, proposiciones 1.3 y 1.6,
lema 1.4) como los 32 del Cap. 3.

## Las visualizaciones (`js/viz/`)

Cada figura es **un objeto declarativo** y un bloque en la materia:

```js
{ t: 'fig', fig: 'vitali', id: 'fig-vitali', corto: r`Bolas de Vitali`,
  titulo: r`Elegir bolas disjuntas, de mayor a menor`,
  uso: r`Pulsa **Reproducir**…`,          // una línea, encima de la figura (opcional)
  md:  r`Lo que hay que mirar…` }          // el pie: lo que enseña y dónde está en el libro
```

Una figura aparece justo después del resultado al que ilustra y se monta
(`montarFiguras`, desde las dos versiones) cuando está a una pantalla de
distancia. **Se reproduce sola una vez** al verla entera, salvo con movimiento
reducido o con *Calma* de Duna; se detiene si el lector toca un control, si
sale de pantalla o si cambia de vista. La cabecera de cada parte (en la
clásica) lleva un chip por visualización.

| Módulo | Figuras |
|---|---|
| `promedios.js`, `maximal.js` | promedios sobre intervalos que se encogen · la maximal y su tipo débil · aproximar f por una continua (prueba del Teo. 1.3) |
| `vitali.js`, `densidad.js` | bolas de Vitali (×3ᵈ) · agotar con intervalos (lema 3.9) · puntos de densidad · familias regulares |
| `nucleos.js` | núcleos K_δ (cotas y coronas) · la convolución como promedio ponderado · la función A(r) del lema 2.2 |
| `variacion.js` | variación de particiones · xᵃ sen(x⁻ᵇ) · P y N de Jordan · poligonales inscritas · T_F = ∫\|F′\| (Prop. 4.2) |
| `derivadas.js` | sol naciente · números de Dini · la integral y su derivada |
| `cantor.js` | construcción de Cantor–Lebesgue · continuidad absoluta (ε–δ) · función de salto · la curva (F, F) |
| `curvas.js`, `geom.js` | entorno de Minkowski y lema 4.6 · rectángulos de la Prop. 4.7 · la prueba isoperimétrica |
| `stieltjes.js` | la medida de Lebesgue–Stieltjes: μ de (a,b], [a,b], (a,b), [a,b) y {a} leída en F y en F(x⁻), con los átomos en los saltos (Teo. 3.5 del Cap. 6) |

**Cómo están hechas.** `viz/motor.js` es el pegamento (controles, reproducir,
arrastrar, tamaño); cada figura aporta `inicial()`, `controles` y un
`dibujar(estado, {w, h})` **puro** que devuelve una cadena SVG y las
«lecturas» (los números que se ven bajo la figura). Se dibuja en **píxeles**
(el SVG se ajusta al ancho real), así el texto no se encoge en el móvil.
Los modelos matemáticos (la maximal, el algoritmo de Vitali, las áreas de los
entornos por rasterización en `geom.js`, la medida de un intervalo en
`stieltjes.js`…) son funciones puras exportadas.

**Un color, un papel** (`css/figuras.css`): crema = el objeto que se estudia;
violeta = lo que se calcula con él; lavanda = lo que el lector mueve;
azul = conjuntos y medidas; rosa (`--alerta`) = lo que falla (un error, un
contraejemplo, una poligonal sin cota).

**Añadir una figura**: crear el módulo con su objeto, registrarlo en
`viz/figuras.js`, poner el bloque `fig` en `content/materia/` y correr las
pruebas (la de contenido falla si una figura registrada no se usa, y la de
figuras la ejercita en todos sus estados). `pruebas/galeria.html` las muestra
sueltas y con el estado que se quiera:

```
galeria.html?f=maximal&w=360                       # una, en una columna de 360 px
galeria.html?f=vitali&e=[{"paso":3},{"sem":4}]     # la misma en varios estados
```

## Los ejercicios

`content/temario.js` trae los cuatro temas **literales** del documento del
profesor («Temario y ejercicios de práctica para la I-3»): (I) Vitali, la
maximal y la diferenciación de Lebesgue (Cap. 3.1), (II) variación acotada,
continuidad absoluta y el TFC (Cap. 3.3), (III) espacios de medida,
Carathéodory y Hahn–Kolmogorov (Cap. 6.1; Tao 1.7) y (IV) la medida de
Lebesgue–Stieltjes (Cap. 6.3; Tao 1.7). `partes` es el puente hacia la
materia y es criterio nuestro: (I) incluye los núcleos de §2 por su
Ejercicio 1. `content/ejercicios.js` trae los 16 enunciados (6 + 6 + 3 + 1).

### Los desarrollos

`content/desarrollos.js` desarrolla los 16 ejercicios **por partes**. Si el
enunciado trae partes, (a), (b)…, son esas; si no, la división numerada es
nuestra y la página lo dice. Cada parte lleva:

- la **pregunta** de esa parte (qué hay que probar);
- **«Lo que se usa»**: el mini resumen de los teoremas y hechos que
  intervienen, en una o dos líneas cada uno, con chip a la materia cuando
  el resultado está en ella;
- el **desarrollo** paso a paso, y a veces una nota (otra vía, dónde se
  falla).

Cada ejercicio abre con la **estrategia** en una frase y algunos cierran con
«para llevarse». Nada de esto es del libro ni del profesor, así que va
entero en azul y con la advertencia a la vista. Lo pinta
`js/views/desarrollo.js` (compartido por las dos versiones, como
`bloques.js`) como un `<details>` **plegado** al pie de cada ficha: primero
se intenta, después se mira. En Duna, al abrirlo la tarjeta ocupa toda la
fila.

### Las pruebas pasadas

`content/pasadas.js` trae, de la I2 y del examen de los primeros semestres de
2020 y 2021 (las pautas están en `contenidos_tipo_prueba/`, fuera de git),
**solo los problemas cuyo contenido evalúa esta I3**: 11 de los 4 PDF. Lo
demás (12 problemas) va en `FUERA` con su motivo (Cap. 2 → I2; medidas
producto, continuidad absoluta de medidas y Radon–Nikodym, Cap. 6.3.1 y 6.4
→ no los pide este temario) y se lista al pie de cada prueba.
Los puntos cuadran: lo que entra más lo que no suma los 60 de cada pauta, y
la prueba de contenido lo exige.

Los **enunciados** son los de las pruebas; los **desarrollos** (`des`, con la
forma de `desarrollos.js`) son nuestros, no la pauta, y se pintan igual que
los del temario: plegados y en azul. A diferencia de la I2, aquí **ningún
problema pasado repite un ejercicio del temario** (no hay `gemelo`). En un
«cierto o falso» el veredicto **no** sale en la cabecera de la ficha —sería
la respuesta—: abre el desarrollo plegado («**Cierto.**», «**Falso.**»), y la
prueba de contenido comprueba que coincide con `veredicto`.

### La memoria

`content/memoria.js` junta los 27 ejercicios (16 del temario y 11 pasados)
en **7 grupos, uno por jugada**: A Densidad, B Promedios, C Tipo débil,
D Variación, E Cálculo, F Axiomas y G Aproximar. Cada ejercicio está en un
solo grupo; los parecidos entre grupos van en `PARENTESCOS` (13, todos
primos: misma jugada; sin gemelos no hay «mismo enunciado»). Cada grupo
trae, en este orden, lo que hay que memorizar: mantra, cómo reconocerlo en
un enunciado, una imagen, el esqueleto de la solución, el **formulario** (lo
que conviene tener anotado, con «cuándo» se usa cada fórmula), cómo se
encadenan esas fórmulas, trampas y parentesco. Después, cada ejercicio por
separado en una **tarjeta de gol** (`GOLES`): qué tener, la jugada, la línea
que lo resuelve y el «ojo».

La página de la memoria (`js/views/memoria.js`) suma el método de estudio,
el **mapa de relaciones** (ejercicio × herramienta, 17 herramientas: los
grupos se ven como bloques de puntos) y la hoja de fórmulas completa.
«**Tapar**» deja en cada tarjeta solo el título, para recitar antes de
mirar; es una clase en el DOM y no se guarda nada, así que la promesa del
sitio sigue en pie.

Las fórmulas de display del formulario y de los goles van partidas en líneas
(`\begin{gathered}…\end{gathered}`) y en el móvil se achican un poco: así
caben en 390 px sin deslizar.

Las tarjetas y los problemas se enlazan con todo lo demás: cada ficha de
Ejercicios lleva un pie «Repaso» hacia su tarjeta de gol, y cada parte de la
materia lista también los problemas pasados que la usan.

### El Anki

`js/views/anki.js` baraja los 27 enunciados como tarjetas: al frente, solo
el enunciado; al dorso, **de dónde es** —«Propuestos del profesor · P12»,
«I2 2020 · P3», «Examen 2021 · P1 (c)»—, con su título y los enlaces a su
desarrollo y a su gol. Tres mazos, con ruta propia: todos, los propuestos
del temario y los de pruebas pasadas.

Como en Anki: «La sabía» saca la tarjeta del mazo y «Otra vez» la devuelve
tres cartas más atrás; al final, cuántas salieron a la primera y un botón
para repasar solo las que costaron. Teclas: espacio da vuelta, ← otra vez,
→ la sabía. **Sin memoria**: la ronda vive en el módulo mientras la pestaña
está abierta (se puede ir a un desarrollo y volver sin perderla) y no se
guarda nada; al recargar, el mazo se baraja desde cero. La prueba de vistas
pinta las 27 tarjetas y exige que ningún frente delate la respuesta (ni
pruebas, ni años, ni «propuesto», ni «P3»).

### El desarrollo compacto

`content/compactos.js` trae, para cada uno de los 27 ejercicios, el
desarrollo **como se escribe en la prueba**: riguroso pero corto, cada paso
con su justificación y nada más (el más largo ronda los 990 caracteres de
fuente; la prueba de contenido corta en 1200). Lo pinta `js/views/compacto.js`
en una caja chica que imita la hoja: papel crema cuadriculado, tinta, el
filete azul de las notas de estudio y el «∎» al pie, que pone el CSS. Va
**plegada** en las fichas de Ejercicios y Pasadas (primero se intenta) y **a
la vista** al final de cada tarjeta de gol, donde «Tapar» también la
esconde. En un «cierto o falso» abre con el veredicto, como el desarrollo
largo.

## Los PDF

Los tres leen el mismo `content/` con el motor de las pruebas, lo pasan a
LaTeX y lo compilan con `tectonic` (`brew install tectonic`). Quedan en la
raíz, **fuera de git** (`*.pdf` en `.gitignore`) y **fuera del sitio**
(`build.sh` no los copia). Con `--tex` dejan también el `.tex` al lado (fuera
de git) para revisarlo. Si se corrige el contenido, se vuelven a generar.

- **`python3 imprimir/desarrollos.py`** → `I3_desarrollos.pdf` (tamaño carta,
  ~33 páginas: portada con índice, un tema por página nueva, los 16
  ejercicios con sus desarrollos).
- **`python3 imprimir/formulario.py`** → `I3_formulario.pdf` (~9 páginas),
  con los datos de `content/formulario.js`: los 31 resultados numerados que
  pide el temario (los 24 del Cap. 3 salvo §4 y los 7 del Cap. 6), en el
  orden del libro, y antes de cada grupo la definición que más se usa (la
  maximal, punto de densidad, conjunto de Lebesgue, núcleos, variación, AC,
  función de salto, medida exterior, Carathéodory, premedida): 42 entradas.
  Va **abreviado**, para ahorrar tinta al copiarlo: «med.», «c.t.p.»,
  «AC», «VA», y símbolos en vez de palabras (∃, ∀, ⇒, ⇔, ↗, $\mu_*$,
  $\mathcal A_\sigma$…), sin perder ninguna hipótesis. Dos partes: **el
  formulario**, en dos columnas y por sección, con la leyenda de
  abreviaturas arriba (`ABREVIATURAS`) y en cada entrada «Úsalo en» (los
  ejercicios que la usan, calculado de los datos), y **para anotar**: los
  mismos rótulos con renglones a 9 mm, para escribirlos de memoria. Los
  resultados sin nombre llevan en gris una `pista`: es ayuda de estudio,
  no del libro.
- **`python3 imprimir/memoria.py`** → `I3_memoria.pdf` (~18 páginas): el
  mismo formulario abreviado, con cada ejercicio de «Úsalo en» enlazado a su
  desarrollo, y los **27 desarrollos compactos** en orden (Ej 1…16 y después
  las pruebas pasadas), cada uno con su enunciado en una hoja cuadriculada
  con «∎». `CITAS` (`memoria.js`) alimenta «Úsalo en», y la prueba de
  contenido lo cruza con el texto de los compactos en las dos direcciones.

La prueba de contenido exige que el formulario traiga todos los numerados
del temario, una vez cada uno y en orden, y que la pista esté justo donde
falta el nombre. Y vigila la abreviatura: toda «palabra.» de un enunciado,
pista o rótulo está en la leyenda (por eso los enunciados no llevan punto
final), toda la leyenda se usa, y no queda escrita entera ninguna palabra
que tenga abreviatura o símbolo («medible», «entonces», «existe»…).

Un detalle del motor que los PDF sí notan: `osascript` lee el bundle como
Mac Roman, así que los acentos llegan rotos («Teor√≠a»). Las pruebas solo
comparan ASCII y no les afecta; el generador lo deshace al leer.

## Pruebas

`./pruebas/probar.command` corre siete suites (no hay `node` en este Mac: el
motor es JavaScriptCore vía `osascript`). Tres son de la clásica, una de las
figuras (sirve a las dos versiones) y tres de Duna, más abajo:

- **probar_modulos.py** — estática: nada guarda estado, todo import existe,
  no hay `${` en los textos ni `\` en una cadena entre comillas (fuera de
  `String.raw` JavaScript se come la barra), toda clase que pinta el JS tiene
  CSS **en las hojas que carga esa app**, todo lo enlazado desde cada
  `index.html` y cada CSS existe.
- **probar_contenido.py** — los 39 resultados numerados (32 del Cap. 3 y 7
  del Cap. 6; lista sacada del PDF) están; todo `[[id]]` y todo `usa`
  resuelve; toda figura del bloque `fig` existe y toda figura registrada se
  usa una vez; los 16 ejercicios están, una vez, en el tema que dice el
  temario, y **cada uno tiene su desarrollo completo** (estrategia, y en
  cada parte pregunta, «lo que se usa» con referencias que existen, y
  pasos); `$` y llaves cerradas; y **todo comando de TeX está en una lista
  revisada** — uno nuevo hace fallar la prueba hasta que alguien lo mire
  (así se cazan `\infy`). Y de pasadas y memoria: cada problema pasado con
  su desarrollo completo, el id que cuadra con su prueba y número, los
  **puntos de cada prueba suman la pauta**, el veredicto coincide con su
  desarrollo, cada ejercicio está en **un** grupo con su tarjeta de gol,
  toda herramienta del mapa existe y se usa, y los gemelos de los
  parentescos son exactamente los `gemelo` (aquí, ninguno). Cada ejercicio
  tiene su desarrollo compacto, corto de verdad y, si es un «cierto o
  falso», con el veredicto correcto; y el formulario, como arriba.
- **probar_figuras.py** — las 26 figuras, en cuatro capas: (1) en ~3 300
  dibujos (cada opción, cada extremo de cada deslizador, interruptores y
  combinaciones al azar, a 320/390/640/760 px) no revientan, no escriben
  `NaN`/`undefined`, el SVG cierra sus etiquetas y toda clase existe en
  `figuras.css`; (2) **las matemáticas contra el libro**: tipo débil de la
  maximal, factor 3ᵈ y disjunción de Vitali, masa 1 de los núcleos, que
  refinar no baja la variación, P − N = F(x) − F(a), `m(E_γ) ≤ (F(b) − F(a))/γ`
  exacto, |F − Fₙ| ≤ 2⁻ⁿ, huecos de los saltos disjuntos, contenido de
  Minkowski y lema 4.6 contra el círculo y el segmento, Ω⁺ = Ω⁻ ⊔ Γ^δ,
  Brunn–Minkowski, 4π·m(Ω) ≤ ℓ², y en Lebesgue–Stieltjes la medida de
  cada tipo de intervalo y de un punto (μ((a,b]) = F(b) − F(a),
  μ({a}) = F(a) − F(a⁻)…), la aditividad al partir un intervalo y los
  átomos de δ₀; (3) **el motor** contra un DOM de mentira que recuerda
  manejadores (mover un deslizador, una opción, un interruptor, reiniciar;
  una reproducción termina, llega al final y se detiene; el autoplay no se
  repite); (4) el montaje en la página. Saboteada a propósito (cambiar el
  orden de Vitali, un factor en un núcleo, un 0,9 en la reproducción…)
  falla en cada capa.
- **probar_vistas.py** — arranca `js/app.js` entero contra un DOM de mentira
  y recorre **todas** las rutas (238 pantallas, con el ancla de cada figura
  y de cada tarjeta): nada revienta, no aparece `undefined`/`NaN`, no hay
  titulares vacíos, **todo enlace interno lleva a algo que existe**, cada
  ejercicio y cada problema pasado pinta su desarrollo, cada grupo pinta una
  tarjeta por ejercicio y cada ficha del temario enlaza a la suya; hay una
  caja de desarrollo compacto por ficha y por tarjeta, y el Anki no delata
  la respuesta en el frente.

`pruebas/motor.py` ordena los módulos solo, siguiendo los imports desde
`js/app.js`: no hay una lista a mano que actualizar.

Publicar: ver `DESPLIEGUE.md`.

## La versión Duna (`/duna/`)

La misma materia y los mismos ejercicios —lee `content/` tal cual, y pinta
cada bloque con `js/views/bloques.js`, el mismo HTML que la clásica; las
figuras salen del mismo `js/viz/`— en un desierto vivo, **violeta**:

| Pantalla | Hash | |
|---|---|---|
| Portada | `#/` | El planeta de arena y «INTEGRAL» formándose con granos; **Entrar ♪** arranca el sonido |
| La travesía | `#/materia` | El mapa: 16 hitos sobre una ruta de caravana y los 4 campamentos (temas) junto a las etapas que piden sus ejercicios |
| Una etapa | `#/materia/3-3` | Riel con scroll-spy · bloques que emergen · demostraciones paso a paso · columna de contexto · enunciados flotantes |
| Los campamentos | `#/ejercicios[/II]` | Pestañas por tema; los chips de materia abren el teorema en un cajón lateral |

**El mundo** (`duna/js/escena/`): un `<canvas>` de fondo con cielo, lunas,
planeta (textura de bandas generada una vez, proyección precalculada), cuatro
franjas de dunas con sombra en la cara de avalancha y 1200 granos. Cada
pantalla pide un modo y la escena **interpola** hacia él: la cámara se mueve
sobre el mismo desierto. Reglas de `casino-medida/js/viz/lienzo.js`: primer
fotograma síncrono, vectores de longitud fija, nada de `performance.now()`.

**Un solo viento** (`duna/js/viento.js`): la arena que se ve y el viento que
se oye leen la misma `intensidad(t)`. La ráfaga que suena es la que se ve.

**Transiciones** (`duna/js/transiciones.js`): tormenta de polvo entre
secciones (con gusano al entrar), viaje entre etapas y metamorfosis
mapa→etapa con la API de View Transitions (sin ella, tormenta ligera),
fundido con movimiento reducido. Dos invariantes que prueban las suites:
la vista nueva se pinta **una sola vez** y al terminar **nada atrapa clics**.
Un vigía con `setTimeout` remata cualquier transición atascada.

**Sonido** (`duna/js/sonido/`), todo sintetizado: viento, dron grave en Re con
formantes, arena, golpeadores lejanos cada 1–2 min, gusano al entrar; la
interfaz toca en **Re frigio dominante**. Tres buses, reverb con impulso
sintético, limitador, límite de voces. Nada suena antes del primer gesto.
Niveles medidos con `OfflineAudioContext` (ver `duna/js/sonido/medir.js`).

**Las visualizaciones en Duna**: el riel de cada etapa lleva un nodo por
figura («Visualización · …») y la columna de contexto dice, mientras la lees,
que es una nota de estudio y qué hacer con ella.

**Calma** (botón del HUD) y `prefers-reduced-motion`: escena estática,
fundidos cortos, sin temblores, y las figuras no se reproducen solas.

**Depurar y fotografiar**: con `?depurar` en la URL se expone
`window.__duna` (`avanzar(ms)`, `tormenta(p, dir)`, `estado()`,
`medirSonido(seg)`). `pruebas/captura.swift` saca capturas reales con WebKit:

```
swiftc -O pruebas/captura.swift -o pruebas/captura
pruebas/captura "http://127.0.0.1:8791/duna/?depurar#/materia" mapa.png 1440 900 3 0 \
  "document.documentElement.classList.add('calma'); __duna.avanzar(2500); return 1;" anim
```

En una ventana fuera de pantalla WebKit no avanza transiciones ni animaciones
CSS (y frena requestAnimationFrame): por eso la clase `calma` para ver los
estados finales, y `__duna.avanzar` para mover la escena. Las figuras se
pueden fotografiar en el estado que se quiera con `pruebas/galeria.html`, o
dentro de la página con `(await import('/js/viz/figuras.js')).figurasActivas()`,
que devuelve los manejadores (`poner(id, valor)`, `estado`, `dibujar()`).

Para capturar (en cualquiera de las dos versiones), sirve con el servidor de
`./start.command`, que manda `no-store`. Con `python3 -m http.server` la
captura reutiliza módulos ES de su caché entre ejecuciones y pinta un
`content/` viejo aunque el archivo ya esté corregido. Para revisar el móvil
basta medir el ancho de la página; si sale mayor que el de la pantalla, algo
desborda (una sola fórmula ancha basta; con `\tag{…}` MathJax fija un
`min-width` que gana a `max-width`, y `min-width: 0` en los CSS lo arregla):

```
pruebas/captura "http://127.0.0.1:8791/#/materia/3-2" x.png 390 900 6 0 \
  "document.querySelectorAll('details').forEach(d => d.open = true);
   await new Promise(r => setTimeout(r, 1500));
   return document.documentElement.scrollWidth;"
```

Con todo desplegado (demostraciones, desarrollos, compactos), ninguna
pantalla de la clásica desborda a 390 ni a 360 px, ni las de Duna a 390.

**Pruebas de Duna**: `probar_duna_vistas.py` (arranca la app y recorre las
151 rutas con sus transiciones), `probar_duna_escena.py` (lo que se DIBUJA:
granos repartidos, planeta con bandas y sin costura, la tormenta tapa todo
solo en el pico, el mapa —hitos y campamentos sacados de los datos— sin
solapes ni etiquetas sobre la ruta a 390–1920 px) y `probar_duna_sonido.py`
(el grafo de audio con un AudioContext falso).

## Pendiente

- **Repaso espaciado de verdad.** La memoria ya tiene tarjetas de gol con
  «Tapar», y el Anki repite en la misma ronda las que costaron, los dos sin
  guardar nada. Lo que falta es que el repaso **recuerde** entre visitas qué
  tarjetas costaron, y eso choca con la promesa de que **nada se guarda**
  (`probar_modulos.py` falla con `localStorage`): o se relaja esa regla, o el
  repaso dura lo que dure la pestaña abierta.
- **Las pasadas en el PDF.** `imprimir/memoria.py` imprime el formulario y
  los compactos; los desarrollos largos de las pruebas pasadas todavía solo
  están en la web.
- **Cobertura de las figuras**: todo resultado numerado con una idea visual
  tiene su figura; los que no (p. ej. el teorema 1.4, que es el 1.3 en
  versión local, la continuidad de la longitud de arco, o Carathéodory y la
  extensión, que son álgebra de conjuntos) se apoyan en las vecinas.
