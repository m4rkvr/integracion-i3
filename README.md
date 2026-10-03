# I3 · Integración

Página de estudio para la **Interrogación 3** de Teoría de Integración
(MAT 2534): el **Capítulo 3 de Stein–Shakarchi** («Differentiation and
Integration») en español, con **25 visualizaciones interactivas** de sus
teoremas y ejemplos. Los ejercicios del profesor aún no existen: esa sección
está lista pero vacía (ver «Los ejercicios»).

**En línea:** <https://integracion-i3.pages.dev> (Duna en `/duna/`); el código vive en un
repo privado, `m4rkvr/integracion-i3`. Cómo se publicó y cómo comprobarlo: `DESPLIEGUE.md`.

Réplica de `../integracion-i2/` (la del Cap. 2, en naranja) con otra piel
—póster retro-espacial en **morado**— y hermana de `../casino-medida/`: misma
arquitectura, solo dos secciones.

```
./start.command                   # sirve en localhost y abre el navegador (Duna: /duna/)
./pruebas/probar.command          # las siete suites, en JavaScriptCore
bash build.sh                     # deja en dist/ exactamente lo que se publica
open pruebas/galeria.html         # (servido por start.command) todas las figuras, para revisarlas
python3 imprimir/desarrollos.py   # el PDF de los desarrollos (no se publica; hoy sin ejercicios)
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
| Portada | `#/` | La tapa: dos puertas |
| Materia | `#/materia` | Índice: 4 secciones, 12 partes, 32 resultados numerados |
| Una parte | `#/materia/3-3` | El lector; `#/materia/3-3/teo-3.11` baja a un resultado |
| Una visualización | `#/materia/3-3/fig-tfc` | Baja a la figura (la cabecera de cada parte tiene chips) |
| Un resultado | `#/ref/teo-3.11` | Redirige a su parte, esté donde esté |
| Ejercicios | `#/ejercicios` | Temario provisional (I)–(IV); vacío hasta que el profesor publique |

Las cuatro secciones: §1 Derivación de la integral (función maximal,
diferenciación de Lebesgue, puntos de densidad), §2 Núcleos buenos y
aproximaciones de la identidad, §3 Diferenciabilidad de funciones (variación
acotada, continuidad absoluta, saltos) y §4 Curvas rectificables y
desigualdad isoperimétrica.

## Cómo está hecho

- **Sin build, sin dependencias, sin backend.** HTML + CSS + módulos ES.
  MathJax y las tres fuentes (Righteous, Space Grotesk, Space Mono, OFL)
  van dentro de `vendor/`: nada se pide a un CDN.
- **Nada se guarda.** Ni cuentas, ni `localStorage`, ni cookies. Lo único que
  sobrevive a una recarga es el hash. `probar_modulos.py` lo vigila.
- **El contenido son datos.** `content/materia/s1…s4.js` (la materia en
  bloques `p`, `def`, `thm`, `ejemplo`, `nota`, `tabla` y `fig`),
  `content/ejercicios.js`, `content/desarrollos.js` y `content/temario.js`.
  Se escribe en markdown mínimo con `$…$`/`$$…$$`; `[[teo-3.11|texto]]`
  enlaza a un resultado y `[[ej:7|texto]]` a un ejercicio.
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

**Cómo están hechas.** `viz/motor.js` es el pegamento (controles, reproducir,
arrastrar, tamaño); cada figura aporta `inicial()`, `controles` y un
`dibujar(estado, {w, h})` **puro** que devuelve una cadena SVG y las
«lecturas» (los números que se ven bajo la figura). Se dibuja en **píxeles**
(el SVG se ajusta al ancho real), así el texto no se encoge en el móvil.
Los modelos matemáticos (la maximal, el algoritmo de Vitali, las áreas de los
entornos por rasterización en `geom.js`…) son funciones puras exportadas.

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

### Los ejercicios

El profesor aún no ha dado los de la I3. `content/temario.js` trae cuatro
temas **provisionales** (uno por sección del capítulo) y `ejercicios.js` /
`desarrollos.js` están vacíos, con la plantilla de un ejercicio y de un
desarrollo por partes en los comentarios. Las pantallas de ejercicios muestran
«Aún sin ejercicios». Cuando lleguen: reemplazar `TEMAS` por los temas
literales, rellenar los otros dos archivos y volver a correr las pruebas.

### El PDF de los desarrollos

`python3 imprimir/desarrollos.py` lee el mismo `content/` con el motor de
las pruebas, lo pasa a LaTeX y lo compila con `tectonic`
(`brew install tectonic`). Deja `I3_desarrollos.pdf` en la raíz, **fuera de
git** (`*.pdf` en `.gitignore`) y **fuera del sitio** (`build.sh` no lo
copia). Mientras no haya ejercicios avisa y sale sin generar nada. Un detalle del motor que el PDF sí nota: `osascript` lee el bundle como
Mac Roman, así que los acentos llegan rotos («Teor√≠a»); el generador lo
deshace al leer.

## Pruebas

`./pruebas/probar.command` corre siete suites (no hay `node` en este Mac: el
motor es JavaScriptCore vía `osascript`). Tres son de la clásica, una de las
figuras (sirve a las dos versiones) y tres de Duna, más abajo:

- **probar_modulos.py** — estática: nada guarda estado, todo import existe,
  no hay `${` en los textos ni `\` en una cadena entre comillas (fuera de
  `String.raw` JavaScript se come la barra), toda clase que pinta el JS tiene
  CSS **en las hojas que carga esa app**, todo lo enlazado desde cada
  `index.html` y cada CSS existe.
- **probar_contenido.py** — los 32 resultados numerados del capítulo están
  (lista sacada del PDF); todo `[[id]]` y todo `usa` resuelve; toda figura
  del bloque `fig` existe y toda figura registrada se usa una vez; los
  ejercicios que haya están en un tema y tienen su desarrollo completo; `$` y
  llaves cerradas; y **todo comando de TeX está en una lista revisada** — uno
  nuevo hace fallar la prueba hasta que alguien lo mire (así se cazan `\infy`).
- **probar_figuras.py** — las 25 figuras, en cuatro capas: (1) en ~2 600
  dibujos (cada opción, cada extremo de cada deslizador, interruptores y
  combinaciones al azar, a 320/390/640/760 px) no revientan, no escriben
  `NaN`/`undefined`, el SVG cierra sus etiquetas y toda clase existe en
  `figuras.css`; (2) **las matemáticas contra el libro**: tipo débil de la
  maximal, factor 3ᵈ y disjunción de Vitali, masa 1 de los núcleos, que
  refinar no baja la variación, P − N = F(x) − F(a), `m(E_γ) ≤ (F(b) − F(a))/γ`
  exacto, |F − Fₙ| ≤ 2⁻ⁿ, huecos de los saltos disjuntos, contenido de
  Minkowski y lema 4.6 contra el círculo y el segmento, Ω⁺ = Ω⁻ ⊔ Γ^δ,
  Brunn–Minkowski y 4π·m(Ω) ≤ ℓ²; (3) **el motor** contra un DOM de mentira
  que recuerda manejadores (mover un deslizador, una opción, un interruptor,
  reiniciar; una reproducción termina, llega al final y se detiene; el
  autoplay no se repite); (4) el montaje en la página. Saboteada a propósito
  (cambiar el orden de Vitali, un factor en un núcleo, un 0,9 en la
  reproducción…) falla en cada capa.
- **probar_vistas.py** — arranca `js/app.js` entero contra un DOM de mentira
  y recorre **todas** las rutas (102 pantallas, con el ancla de cada figura):
  nada revienta, no aparece `undefined`/`NaN`, no hay titulares vacíos y
  **todo enlace interno lleva a algo que existe**.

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
| La travesía | `#/materia` | El mapa: 12 hitos sobre una ruta de caravana y los 4 campamentos (temas) junto a las etapas que piden sus ejercicios |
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
  "await new Promise(r => setTimeout(r, 1500)); return document.documentElement.scrollWidth;"
```

**Pruebas de Duna**: `probar_duna_vistas.py` (arranca la app y recorre las
102 rutas con sus transiciones), `probar_duna_escena.py` (lo que se DIBUJA:
granos repartidos, planeta con bandas y sin costura, la tormenta tapa todo
solo en el pico, el mapa sin solapes ni etiquetas sobre la ruta a 390–1920
px) y `probar_duna_sonido.py` (el grafo de audio con un AudioContext falso).

## Pendiente

- **Ejercicios de la I3.** Ver «Los ejercicios»: faltan los del profesor.
- **Repaso tipo Anki.** Una sección para memorizar tarjetas con los pasos de
  las demostraciones y los teoremas importantes. Choca con la promesa de que
  **nada se guarda** (`probar_modulos.py` falla con `localStorage`): o se
  relaja esa regla, o el repaso dura lo que dure la pestaña abierta.
- **Cobertura de las figuras**: todo resultado numerado con una idea visual
  tiene su figura; los que no (p. ej. el teorema 1.4, que es el 1.3 en
  versión local, o la continuidad de la longitud de arco) se apoyan en las
  vecinas.
