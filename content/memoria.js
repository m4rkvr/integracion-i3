/* ============================================================
   content/memoria.js — la sección de memoria: grupos, fórmulas y goles

   Junta los 16 ejercicios del temario y los 11 de pruebas pasadas
   (content/pasadas.js) en SIETE GRUPOS, uno por jugada. Cada grupo trae lo
   que hay que memorizar: el mantra, cómo reconocerlo en un enunciado (el
   detector), una imagen, el esqueleto de la solución, el FORMULARIO (lo
   que conviene tener anotado), cómo se encadenan esas fórmulas y las
   trampas. Después, cada ejercicio por separado, en una tarjeta de
   «gol»: qué tener, la jugada y la línea que lo resuelve.

   Todo esto es nuestro, no del libro ni del profesor: se pinta en azul,
   como las notas de estudio.

   Un ejercicio se nombra con una referencia: 'ej:8' (temario) o
   'pp:ex-2020-p2' (prueba pasada). Cada uno está en UN grupo; los
   parecidos con otros grupos van en PARENTESCOS y en `parentesco`. En
   esta I3 no hay gemelos (ningún problema pasado repite un enunciado del
   temario): todos los parentescos son primos.

   Cada fórmula del formulario lleva `en`: los ejercicios cuyo desarrollo
   compacto la usa. CITAS, al final, da el enunciado corto de lo que citan
   esos compactos; alimenta el «Úsalo en» del PDF del formulario.
   ============================================================ */

const r = String.raw;

/* Las columnas del mapa de relaciones: qué herramienta usa cada ejercicio.
   `tema` es el del temario (I–IV) en el que vive o se usa la herramienta;
   van ordenadas por tema, porque el mapa las agrupa en bandas. Los nombres
   van sin TeX: salen también en el `title` de las celdas. */
export const HERRAMIENTAS = [
  { id: 'densidad',  tema: 'I',   corto: 'Dens.',   nombre: 'Puntos de densidad (Cor. 1.5)', ref: 'cor-1.5' },
  { id: 'lebesgue',  tema: 'I',   corto: 'Leb.',    nombre: 'Conjunto de Lebesgue y cambio de ventana', ref: 'cor-1.7' },
  { id: 'vitali',    tema: 'I',   corto: 'Vitali',  nombre: 'Cubrimiento de Vitali (Lema 1.2)', ref: 'lema-1.2' },
  { id: 'escala',    tema: 'I',   corto: 'Escala',  nombre: 'Dilatar, reflejar y trasladar' },
  { id: 'solnac',    tema: 'II',  corto: 'Sol',     nombre: 'Sol naciente (Lema 3.5)', ref: 'lema-3.5' },
  { id: 'variacion', tema: 'II',  corto: 'Var.',    nombre: 'Variación total: particiones y aditividad', ref: 'def-variaciones' },
  { id: 'saltos',    tema: 'II',  corto: 'Saltos',  nombre: 'Funciones de salto y Cantor–Lebesgue', ref: 'teo-3.14' },
  { id: 'ac',        tema: 'II',  corto: 'AC',      nombre: 'Continuidad absoluta: la definición', ref: 'def-ac' },
  { id: 'tfc',       tema: 'II',  corto: 'TFC',     nombre: 'Teorema fundamental del cálculo (Teo. 3.11)', ref: 'teo-3.11' },
  { id: 'tonelli',   tema: 'II',  corto: 'Tonelli', nombre: 'Fubini–Tonelli (Cap. 2)' },
  { id: 'sigma',     tema: 'III', corto: 'Axiom.',  nombre: 'Verificar σ-álgebra, medida o premedida', ref: 'c6-def-sigma-algebra' },
  { id: 'carath',    tema: 'III', corto: 'Carath.', nombre: 'Criterio de Carathéodory', ref: 'c6-def-caratheodory' },
  { id: 'exterior',  tema: 'III', corto: 'Cubrir',  nombre: 'Medida exterior por cubrimientos (Lema 1.4)', ref: 'c6-lema-1.4' },
  { id: 'hk',        tema: 'III', corto: 'H–K',     nombre: 'Extensión de Hahn–Kolmogorov y su unicidad', ref: 'c6-teo-1.5' },
  { id: 'regular',   tema: 'III', corto: 'Reg.',    nombre: 'Regularidad de las medidas de Borel', ref: 'c6-prop-1.3' },
  { id: 'continuidad', tema: 'IV', corto: 'Cont.',  nombre: 'Continuidad de la medida (por arriba y por abajo)' },
  { id: 'ls',        tema: 'IV',  corto: 'L–S',     nombre: 'Medida de Lebesgue–Stieltjes', ref: 'c6-teo-3.5' }
];

/* Cómo usar la sección: el método, en cinco pasos. */
export const METODO = [
  { titulo: 'Un grupo por sesión',
    md: r`Lee el mantra, el detector y el formulario del grupo. Después, en un papel en blanco, **escribe el formulario de memoria** y compáralo. Lo que no salió es lo que hay que estudiar.` },
  { titulo: 'Tapa y recita',
    md: r`En la página del grupo, pulsa **Tapar**: de cada tarjeta queda solo el título. Di en voz alta lo que hay que tener, la jugada y el gol; destápala y corrige. Una tarjeta que sale entera dos veces seguidas está aprendida.` },
  { titulo: 'Ancla cada ejercicio a un pariente',
    md: r`Nada se aprende suelto: cada ejercicio es primo de otro (ver el mapa y los parentescos). Recuerda «es el X, pero con Y»: la diferencia es lo único nuevo.` },
  { titulo: 'El gol primero',
    md: r`El gol es la línea que escribirías primero en la prueba. Si la recuerdas, la jugada sale hacia atrás: ¿qué necesito para poder escribir esa desigualdad?` },
  { titulo: 'Repaso espaciado',
    md: r`Día 0, el grupo completo. Día 1, solo tapar y recitar. Día 3, los formularios de memoria. La víspera, solo el **detector** y las **trampas** de cada grupo.` }
];

export const GRUPOS = [

  /* ------------------------------------------------------------ A */
  { id: 'A', nombre: 'Densidad',
    titulo: r`Puntos de densidad: intervalos chicos casi llenos`,
    mantra: r`En casi todo punto de $E$, los intervalos chicos están casi llenos de $E$: $m(E\cap I)/m(I)\to1$. La densidad es un límite de **medidas**: no ve los conjuntos nulos.`,
    detector: [
      r`$m(E\cap I)$ comparado con $m(I)$, para «todo intervalo» o «algún intervalo».`,
      r`«Punto de densidad (de Lebesgue)» en el enunciado.`,
      r`Sucesiones $x_n\to0$ en $E$ con alguna simetría: $-x_n\in E$, $2x_n\in E$.`,
      r`Un «cierto o falso» sobre si un punto de densidad está en el conjunto.`
    ],
    imagen: r`Una **lupa** sobre un punto de $E$: al acercarse, la mancha de $E$ llena todo el campo salvo una fracción que tiende a $0$. Fuera de $E$, casi siempre, la lupa termina viendo todo vacío.`,
    esqueleto: [
      r`Si hace falta un punto: $m(E)>0$ y el Corolario 1.5 dan un punto de densidad $x_0\in E$.`,
      r`Escribir la densidad como $m(I_r\setminus E) = o(r)$, con $I_r = (x_0 - r,x_0 + r)$.`,
      r`Usar que $o(r)$ se conserva por reflexiones, dilataciones e intersecciones finitas.`,
      r`Concluir con un intervalo chico, o con $x_n$ elegidos en $I_{1/n}$.`
    ],
    formulas: [
      { nombre: 'Punto de densidad', ref: 'def-densidad', en: ['ej:3', 'ej:4', 'pp:ex-2020-p1d', 'pp:ex-2021-p1c'],
        tex: r`$$\begin{gathered}\frac{m(B\cap E)}{m(B)}\to1\quad(x\in B,\ m(B)\to0)\\ \iff m\big((x - r,x + r)\setminus E\big) = o(r)\end{gathered}$$`,
        cuando: r`Para pasar de la definición a una cuenta con medidas (en $\R$).` },
      { nombre: 'Lebesgue para conjuntos', ref: 'cor-1.5', en: ['ej:3', 'pp:ex-2020-p1d', 'pp:ex-2021-p1c'],
        tex: r`$$\begin{gathered}\text{c.t.p. } x\in E\ \text{es punto de densidad de } E\\ \text{c.t.p. } x\notin E\ \text{no lo es}\end{gathered}$$`,
        cuando: r`Para conseguir un punto de densidad: basta $m(E)>0$.` },
      { nombre: 'Escala y reflexión', en: ['ej:4'],
        tex: r`$$\begin{gathered}m(\lambda A) = |\lambda|\,m(A)\\ I_r\setminus\lambda^{-1}E = \lambda^{-1}\big(I_{|\lambda|r}\setminus E\big)\end{gathered}$$`,
        cuando: r`Para ver que $-E$ o $\frac12E$ también tienen densidad $1$ en $0$.` },
      { nombre: 'Intersecciones', en: ['ej:4'],
        tex: r`$$m\big(I_r\setminus(A\cap B)\big)\le m(I_r\setminus A) + m(I_r\setminus B)$$`,
        cuando: r`Para pedir dos condiciones a la vez ($x_n\in E$ y $-x_n\in E$).` },
      { nombre: 'Los nulos no cuentan', en: ['pp:ex-2021-p1c'],
        tex: r`$$m\big(B\cap(E\cup N)\big) = m(B\cap E)\qquad(m(N) = 0)$$`,
        cuando: r`En un «cierto o falso»: quitar o poner un punto no cambia la densidad.` }
    ],
    cadena: r`Corolario 1.5 (da el punto) → densidad como $o(r)$ (la cuenta) → escala e intersecciones (las condiciones extra) → un intervalo o una sucesión. En los «cierto o falso», recordar que la densidad no distingue $E$ de $E\cup N$ si $N$ es nulo.`,
    trampas: [
      r`Usar un punto de densidad sin saber que existe: primero, $m(E)>0$.`,
      r`Olvidar que el intervalo debe caber en $[0,1]$: tomar $x\in(0,1)$ y $r<\min(x,1 - x)$.`,
      r`Creer que todo punto de densidad está en $E$: solo **casi** todos.`
    ],
    parentesco: r`El [[ej:3|Ejercicio 3]] y el [[pp:ex-2020-p1d|Examen 2020, P1 (d)]] son la misma jugada: un punto de densidad da un intervalo casi lleno. El [[ej:4|Ejercicio 4]] la refina con simetrías, y el [[pp:ex-2021-p1c|Examen 2021, P1 (c)]] muestra su límite. Con el grupo B comparte la raíz: un punto de densidad de $E$ es un punto de Lebesgue de $\chi_E$.`,
    items: ['ej:3', 'pp:ex-2020-p1d', 'ej:4', 'pp:ex-2021-p1c'] },

  /* ------------------------------------------------------------ B */
  { id: 'B', nombre: 'Promedios',
    titulo: r`Promedios que convergen: conjunto de Lebesgue y núcleos`,
    mantra: r`En un punto de Lebesgue, **todo promedio razonable** de $f$ tiende a $f(x)$: sobre bolas, sobre conjuntos que ocupan una fracción fija de la bola, y con núcleos. La clave es el valor absoluto $|f - f(x)|$.`,
    detector: [
      r`«Punto de Lebesgue» o «conjunto de Lebesgue» en el enunciado.`,
      r`Un límite de $\frac1{m(E_r)}\int_{E_r}f$ o de $\frac1h\int_x^{x+h}f$.`,
      r`Núcleos $K_\delta(x) = \delta^{-d}\varphi(x/\delta)$ y convoluciones $f*K_\delta$.`,
      r`Una hipótesis «en media», como $\frac1h\int|f(x+h) - f(x)|\,dx\to0$.`
    ],
    imagen: r`Un **promedio móvil**: una ventana que se encoge sobre $x$. En un punto de Lebesgue la ventana termina viendo solo $f(x)$, tenga la forma que tenga (bola, media bola, campana).`,
    esqueleto: [
      r`Restar $f(x)$ dentro del promedio y pasar a $|f - f(x)|$.`,
      r`Comparar la ventana con una bola que la contiene: cuesta un factor $\frac1c$.`,
      r`Usar que el promedio de $|f - f(x)|$ sobre bolas tiende a $0$ (punto de Lebesgue).`,
      r`Si hay un parámetro (núcleos), partir cerca y lejos: cerca es chico, lejos casi no hay masa.`
    ],
    formulas: [
      { nombre: 'Conjunto de Lebesgue', ref: 'def-lebesgue-set', en: ['ej:5', 'ej:6', 'pp:i2-2021-p4'],
        tex: r`$$\frac1{m(B)}\int_B|f(y) - f(x)|\,dy\to0\quad(x\in B,\ m(B)\to0)$$`,
        cuando: r`La definición: lo que hay que verificar, o lo que se usa.` },
      { nombre: 'Casi todo punto es de Lebesgue', ref: 'cor-1.6', en: ['ej:6'],
        tex: r`$$f\in L^1_{\rm loc}\ \Rightarrow\ \text{c.t.p. } x\ \text{es punto de Lebesgue}$$`,
        cuando: r`Para elegir puntos buenos y concluir «c.t.p.».` },
      { nombre: 'Cambio de ventana', ref: 'cor-1.7', en: ['ej:6', 'pp:i2-2021-p4'],
        tex: r`$$\begin{gathered}E\subseteq B,\ m(E)\ge c\,m(B)\ \Rightarrow\\ \frac1{m(E)}\int_E|f - f(x)|\le\frac1c\cdot\frac1{m(B)}\int_B|f - f(x)|\end{gathered}$$`,
        cuando: r`Para pasar de bolas a otras ventanas: medias bolas, $[x,x+h]$, rectángulos acotados.` },
      { nombre: 'Restar el valor', en: ['ej:5', 'pp:i2-2021-p4'],
        tex: r`$$\Big|\frac1{m(E)}\int_Ef - f(x)\Big|\le\frac1{m(E)}\int_E|f - f(x)|$$`,
        cuando: r`Siempre: el promedio converge si el promedio del error converge.` },
      { nombre: 'Telescopio', en: ['ej:6'],
        tex: r`$$\int_c^d\big(f(x+h) - f(x)\big)\,dx = \int_d^{d+h}f - \int_c^{c+h}f$$`,
        cuando: r`Para convertir una diferencia en media en dos promedios en los extremos.` },
      { nombre: 'Dilatar un núcleo', en: ['ej:1'],
        tex: r`$$\begin{gathered}\int\delta^{-d}g(x/\delta)\,dx = \int g\\ \int_{|x|\ge\eta}|K_\delta| = \int_{|y|\ge\eta/\delta}|\varphi|\end{gathered}$$`,
        cuando: r`Para verificar las condiciones de núcleo bueno.` },
      { nombre: 'Error de una convolución', ref: 'teo-2.3', en: ['ej:1'],
        tex: r`$$\norm{f*K_\delta - f}_1\le\int\norm{f(\cdot - y) - f}_1\,|K_\delta(y)|\,dy$$`,
        cuando: r`Para la convergencia en $L^1$: partir en $|y|<\eta$ y $|y|\ge\eta$.` }
    ],
    cadena: r`Restar el valor → cambio de ventana (factor $\frac1c$) → punto de Lebesgue. Con núcleos: dilatar (las condiciones) → error de la convolución → continuidad de las traslaciones cerca y condición (iii) lejos.`,
    trampas: [
      r`Confundir «el promedio simétrico converge» con «punto de Lebesgue»: el [[ej:5|Ejercicio 5]] los separa.`,
      r`Olvidar el valor absoluto: sin él no se puede cambiar de ventana.`,
      r`En $f*K_\delta$, olvidar que $\int K_\delta = 1$ es lo que permite restar $f(x)$ dentro de la integral.`
    ],
    parentesco: r`La [[pp:i2-2021-p4|I2 2021, P4]] es el Corolario 1.7 con otra familia, y el [[ej:6|Ejercicio 6]] lo usa con $[x,x+h]$. El [[ej:5|Ejercicio 5]] es el contraejemplo que muestra por qué hace falta el valor absoluto. El [[ej:1|Ejercicio 1]] lleva la idea a los núcleos.`,
    items: ['pp:i2-2021-p4', 'ej:5', 'ej:6', 'ej:1'] },

  /* ------------------------------------------------------------ C */
  { id: 'C', nombre: 'Tipo débil',
    titulo: r`Medir dónde algo supera $\lambda$: sol naciente o Vitali`,
    mantra: r`Cada punto del conjunto tiene a su derecha un intervalo donde la función sube más que $\lambda$ por unidad de largo. Si es continua, el **sol naciente** da intervalos disjuntos exactos; si no, **Vitali** elige disjuntos pagando un factor $3$.`,
    detector: [
      r`Una función maximal (lateral o no) o un número de Dini $D^+F$.`,
      r`Pedir $m(\{\cdots>\lambda\})\le\frac C\lambda\times(\cdots)$: una desigualdad de tipo débil.`,
      r`La sugerencia «aplique el Lema 3.5», o una función $F(x) - \lambda x$.`
    ],
    imagen: r`El **sol que sale por la derecha**: en la gráfica de $F(x) - \lambda x$ los puntos en sombra forman intervalos, y en cada uno la cuerda de $F$ tiene pendiente exactamente $\lambda$.`,
    esqueleto: [
      r`Traducir «$>\lambda$» en «$G(x+h)>G(x)$ para algún $h>0$», con $G = F - \lambda x$ (o $\int_0^x|f| - \alpha x$).`,
      r`Si $G$ es continua, sol naciente: intervalos disjuntos con $G(a_k) = G(b_k)$. Si no, intervalos abiertos alrededor de cada punto y Vitali en un compacto.`,
      r`Sumar: el largo de los intervalos es $\le\frac1\lambda\times$ la subida total.`,
      r`Con compactos, pasar al conjunto por regularidad interior (y antes ver que es medible).`
    ],
    formulas: [
      { nombre: 'Sol naciente', ref: 'lema-3.5', en: ['ej:2'],
        tex: r`$$\begin{gathered}E = \{x : G(x+h)>G(x)\ \text{para algún } h>0\}\\ = \bigcup_k(a_k,b_k),\qquad G(a_k) = G(b_k)\end{gathered}$$`,
        cuando: r`Con $G$ **continua**, y solo en los intervalos acotados.` },
      { nombre: 'La traducción', en: ['ej:2', 'ej:10'],
        tex: r`$$\frac{F(x+h) - F(x)}h>\lambda\iff G(x+h)>G(x),\quad G = F - \lambda x$$`,
        cuando: r`Para pasar de promedios o cocientes a «$G$ sube».` },
      { nombre: r`Vitali en $\R$`, ref: 'lema-1.2', en: ['ej:10'],
        tex: r`$$m\Big(\bigcup_{\ell=1}^NI_\ell\Big)\le3\sum_jm(I_{i_j})\quad(I_{i_j}\ \text{disjuntos})$$`,
        cuando: r`Sin continuidad: finitos intervalos abiertos que cubren un compacto.` },
      { nombre: 'Subidas disjuntas', en: ['ej:10'],
        tex: r`$$\sum_i\big(F(\beta_i) - F(\alpha_i)\big)\le F(b) - F(a)\quad(F\nearrow,\ (\alpha_i,\beta_i)\ \text{disjuntos})$$`,
        cuando: r`Para sumar lo que sube una creciente en intervalos disjuntos.` }
    ],
    cadena: r`La traducción → sol naciente (si es continua) o Vitali (si no) → subidas disjuntas → $m\le\frac C\lambda\times$ subida, con $C = 1$ o $C = 3$.`,
    trampas: [
      r`Aplicar el sol naciente a una función discontinua.`,
      r`Olvidar que el Lema 3.5 solo da $G(a_k) = G(b_k)$ en los intervalos **acotados**: hay que descartar los infinitos.`,
      r`Con Vitali, usar intervalos que no contienen al punto: hay que abrirlos un poco hacia la izquierda.`
    ],
    parentesco: r`Es la prueba del Teorema 1.1 (la maximal) y del paso (i) del Teorema 3.4 (Dini). El [[ej:2|Ejercicio 2]] da la versión exacta en una dimensión; el [[ej:10|Ejercicio 10]], la versión sin continuidad. Con el grupo A comparte el lema de Vitali.`,
    items: ['ej:2', 'ej:10'] },

  /* ------------------------------------------------------------ D */
  { id: 'D', nombre: 'Variación',
    titulo: r`Variación acotada, saltos y Cantor`,
    mantra: r`La variación total es la subida **bruta**; $F(b) - F(a)$, la **neta**. Una creciente es una parte continua más saltos, y ni así $\int F' = F(b) - F(a)$: Cantor.`,
    detector: [
      r`$T_F$, $\norm F_{TV}$, «variación acotada».`,
      r`Una función definida como suma de saltos $\sum_{q_n\le x}\alpha_n$.`,
      r`«¿$\int_a^bF' = F(b) - F(a)$?» para crecientes o continuas.`,
      r`Límites de $F$ en $\pm\infty$.`
    ],
    imagen: r`Un **odómetro**: la variación total cuenta todo lo recorrido, subiendo o bajando; $F(b) - F(a)$, solo dónde terminaste. La de Cantor sube $1$ sin moverse casi nunca: todo su recorrido está en un conjunto nulo.`,
    esqueleto: [
      r`Escribir la variación de una partición conveniente (a veces de dos o tres puntos).`,
      r`Usar la monotonía y la aditividad de $T_F$ en el intervalo, o Jordan $F = P - N$.`,
      r`Para sumas de saltos: reconocer la función de salto y usar el Teorema 3.14.`,
      r`Para «$\int F'$»: el Corolario 3.7 da $\le$; la igualdad pide AC; Cantor es el contraejemplo.`
    ],
    formulas: [
      { nombre: 'Variación total', ref: 'def-variaciones', en: ['ej:7', 'pp:i2-2020-p3'],
        tex: r`$$T_F(a,b) = \sup_P\sum_k|F(t_k) - F(t_{k-1})|\ \ge\ |F(b) - F(a)|$$`,
        cuando: r`Cualquier partición da una cota inferior de $T_F$.` },
      { nombre: 'Aditiva y monótona', en: ['ej:7'],
        tex: r`$$\begin{gathered}T_F(a,c) = T_F(a,b) + T_F(b,c)\\ [c,d]\subseteq[a,b]\ \Rightarrow\ T_F(c,d)\le T_F(a,b)\end{gathered}$$`,
        cuando: r`Para controlar las oscilaciones de un trozo con la variación de un intervalo mayor.` },
      { nombre: 'Creciente: telescópica', ref: 'ej-bv-monotona', en: ['pp:i2-2020-p3'],
        tex: r`$$F\nearrow\ \Rightarrow\ \sum_k|F(t_k) - F(t_{k-1})| = F(b) - F(a)$$`,
        cuando: r`Para la ida de «$T_F = F(b) - F(a)$ si y solo si $F$ crece».` },
      { nombre: 'Jordan', ref: 'lema-3.2', en: ['ej:7'],
        tex: r`$$F(x) - F(a) = P_F - N_F,\qquad T_F = P_F + N_F$$`,
        cuando: r`Para reducir a crecientes, o ver que no hay bajadas ($N_F = 0$).` },
      { nombre: 'Función de salto', ref: 'teo-3.14', en: ['ej:8'],
        tex: r`$$J = \sum_n\alpha_nj_n,\ \ \sum_n\alpha_n<\infty\ \Rightarrow\ J' = 0\ \text{c.t.p.}$$`,
        cuando: r`Para sumas de saltos en un conjunto numerable de puntos.` },
      { nombre: 'Cantor–Lebesgue', ref: 'ej-cantor-lebesgue', en: ['pp:ex-2020-p1c'],
        tex: r`$$\begin{gathered}F\ \text{continua},\ \nearrow,\ F' = 0\ \text{c.t.p.}\\ \int_0^1F' = 0<1 = F(1) - F(0)\end{gathered}$$`,
        cuando: r`El contraejemplo a todo «$\int F' = F(b) - F(a)$» sin continuidad absoluta.` },
      { nombre: 'Crecientes continuas', ref: 'cor-3.7', en: ['pp:ex-2020-p1c'],
        tex: r`$$F\nearrow\ \text{continua}\ \Rightarrow\ F'\in L^1,\quad\int_a^bF'\le F(b) - F(a)$$`,
        cuando: r`Lo que sí es cierto en general.` }
    ],
    cadena: r`Variación de una partición (cotas) → aditividad y monotonía, o Jordan (estructura) → saltos (Teorema 3.14) y Cantor (Corolario 3.7 estricto).`,
    trampas: [
      r`Creer que $T_F(a,b) = |F(b) - F(a)|$ en general.`,
      r`Olvidar que la función de salto necesita $\sum\alpha_n<\infty$.`,
      r`Creer que «estrictamente creciente» o «continua y creciente» bastan para $\int F' = F(b) - F(a)$.`
    ],
    parentesco: r`La [[pp:i2-2020-p3|I2 2020, P3]] y el [[ej:7|Ejercicio 7]] se resuelven con particiones de pocos puntos. El [[ej:8|Ejercicio 8]] (estrictamente creciente, $J' = 0$) y el [[pp:ex-2020-p1c|Examen 2020, P1 (c)]] (Cantor) son los dos contraejemplos al teorema fundamental: uno discontinuo y otro continuo. El grupo E dice qué falta: continuidad absoluta.`,
    items: ['pp:i2-2020-p3', 'ej:7', 'ej:8', 'pp:ex-2020-p1c'] },

  /* ------------------------------------------------------------ E */
  { id: 'E', nombre: 'Cálculo',
    titulo: r`Funciones absolutamente continuas: el teorema fundamental del cálculo`,
    mantra: r`AC = integral indefinida: $F(y) - F(x) = \int_x^yF'$. Productos de AC, compuestas con Lipschitz y las propias Lipschitz son AC; y con ellas valen el cálculo de siempre y la propiedad (N).`,
    detector: [
      r`«Absolutamente continua» en las hipótesis o en la tesis.`,
      r`Integración por partes, productos $FG$ o $F\varphi$.`,
      r`«Lipschitz», derivadas acotadas, composiciones $G\circ F$.`,
      r`Imágenes $F(E)$ de conjuntos medibles o nulos.`
    ],
    imagen: r`Un **resorte de largo controlado**: si los trozos de $[a,b]$ que eliges miden poco en total, $F$ cambia poco en total sobre ellos. Por eso no puede saltar ni concentrar su subida en un nulo, como Cantor.`,
    esqueleto: [
      r`Probar AC con la definición: acotar $|H(x) - H(y)|$ por constantes por $|F(x) - F(y)|$ (y $|G(x) - G(y)|$).`,
      r`Usar el Teorema 3.11: $F'$ existe c.t.p., es integrable y la integra.`,
      r`Calcular c.t.p.: regla del producto donde las dos son derivables.`,
      r`Para conjuntos: cubrir nulos con abiertos chicos y sumar con la definición de AC.`
    ],
    formulas: [
      { nombre: 'Continuidad absoluta', ref: 'def-ac', en: ['ej:9', 'ej:11', 'ej:12', 'pp:ex-2021-p2'],
        tex: r`$$\sum_k(b_k - a_k)<\delta\ \Rightarrow\ \sum_k|F(b_k) - F(a_k)|<\varepsilon$$`,
        cuando: r`Con intervalos disjuntos: para probar que algo es AC o para usarlo en sumas.` },
      { nombre: 'TFC de Lebesgue', ref: 'teo-3.11', en: ['ej:9', 'ej:11', 'ej:12', 'pp:ex-2020-p2', 'pp:ex-2021-p2'],
        tex: r`$$F\ \text{AC}\ \Rightarrow\ F'\in L^1,\quad F(x) - F(a) = \int_a^xF'$$`,
        cuando: r`Para integrar derivadas; y al revés, $\int_a^xf$ es AC.` },
      { nombre: 'Producto', en: ['ej:9', 'pp:ex-2021-p2'],
        tex: r`$$|FG(x) - FG(y)|\le M\big(|F(x) - F(y)| + |G(x) - G(y)|\big)$$`,
        cuando: r`Con $|F|,|G|\le M$: el producto de dos AC es AC.` },
      { nombre: 'Integración por partes', en: ['ej:9', 'pp:ex-2021-p2'],
        tex: r`$$\int_a^bFG' = F(b)G(b) - F(a)G(a) - \int_a^bF'G$$`,
        cuando: r`Con $F,G$ AC; si $\varphi$ tiene soporte compacto en $(a,b)$, sin términos de borde.` },
      { nombre: 'Lipschitz', en: ['ej:12', 'pp:ex-2020-p2'],
        tex: r`$$|F(x) - F(y)|\le M|x - y|\iff F\ \text{AC y}\ |F'|\le M\ \text{c.t.p.}$$`,
        cuando: r`Lipschitz da AC con $\delta = \varepsilon/M$; y al revés, con el TFC.` },
      { nombre: 'Propiedad (N)', en: ['ej:11'],
        tex: r`$$\begin{gathered}m(E) = 0\ \Rightarrow\ m(F(E)) = 0\\ F\nearrow:\ m(F(E)) = \int_EF'\end{gathered}$$`,
        cuando: r`Imágenes de conjuntos por una AC.` },
      { nombre: 'Composición', en: ['ej:12'],
        tex: r`$$\sum_k|G(F(b_k)) - G(F(a_k))|\le L\sum_k|F(b_k) - F(a_k)|$$`,
        cuando: r`Con $G$ Lipschitz de constante $L$, $G\circ F$ es AC. Si $G$ es solo AC, puede fallar.` }
    ],
    cadena: r`Definición de AC (las sumas) → TFC (integrar) → regla del producto c.t.p. (calcular) → integración por partes. Para conjuntos: abiertos chicos y la definición → propiedad (N) → $F_\sigma$ y $G_\delta$.`,
    trampas: [
      r`Olvidar que la regla del producto vale solo c.t.p.: hay que decir dónde existen las derivadas.`,
      r`Integrar $F'G$ sin probar que es integrable ($|F'G|\le M|F'|$).`,
      r`Creer que la composición de dos AC es AC: hace falta que la de afuera sea Lipschitz.`
    ],
    parentesco: r`El [[ej:9|Ejercicio 9]] es el [[pp:ex-2021-p2|Examen 2021, P2]] con $\varphi$ nula en los bordes. El [[ej:12|Ejercicio 12]] (a) es lo que usa el [[pp:ex-2020-p2|Examen 2020, P2]] en cada recta. El [[ej:11|Ejercicio 11]] es la versión para conjuntos, y explica por qué Cantor (grupo D) no es AC.`,
    items: ['ej:9', 'pp:ex-2021-p2', 'ej:12', 'pp:ex-2020-p2', 'ej:11'] },

  /* ------------------------------------------------------------ F */
  { id: 'F', nombre: 'Axiomas',
    titulo: r`Verificar los axiomas: σ-álgebras, medidas y premedidas`,
    mantra: r`Se verifica **axioma por axioma**: ¿está $\emptyset$?, ¿complementos?, ¿uniones numerables? Para la medida: $\mu(\emptyset) = 0$ y aditividad sobre **disjuntos**. Casi siempre hay que separar casos según cuántos conjuntos son «grandes».`,
    detector: [
      r`«Demuestre que … es un espacio de medida», «una σ-álgebra», «una premedida».`,
      r`Definiciones por casos: contable o co-contable, $0$ o $\infty$.`,
      r`Completar un espacio; extensiones distintas de una premedida.`
    ],
    imagen: r`Una **lista de chequeo**: cada axioma es un control y un conjunto pasa si los cumple todos. Los casos de la definición («contable», «co-contable») son las filas.`,
    esqueleto: [
      r`σ-álgebra: $\emptyset$, complementos, uniones numerables (las intersecciones salen por De Morgan).`,
      r`Si la definición va por casos: ver que está bien definida (los casos no se pisan).`,
      r`Medida: $\mu(\emptyset) = 0$ y aditividad numerable para familias disjuntas, por casos.`,
      r`Premedida: lo mismo, pero solo cuando la unión está en el álgebra; la superaditividad sale gratis.`
    ],
    formulas: [
      { nombre: 'σ-álgebra', ref: 'c6-def-sigma-algebra', en: ['ej:13', 'pp:ex-2020-p4a'],
        tex: r`$$\begin{gathered}\emptyset\in\mathcal M,\qquad E\in\mathcal M\Rightarrow E^c\in\mathcal M\\ E_k\in\mathcal M\Rightarrow\bigcup_kE_k\in\mathcal M\end{gathered}$$`,
        cuando: r`Para cualquier colección candidata.` },
      { nombre: 'Medida', ref: 'c6-def-medida', en: ['ej:13', 'ej:15', 'pp:ex-2020-p4a'],
        tex: r`$$\mu(\emptyset) = 0,\qquad\mu\Big(\bigcup_kE_k\Big) = \sum_k\mu(E_k)\ \ (E_k\ \text{disjuntos})$$`,
        cuando: r`Siempre con conjuntos disjuntos.` },
      { nombre: 'Premedida', ref: 'c6-def-premedida', en: ['ej:15', 'pp:ex-2020-p3'],
        tex: r`$$\begin{gathered}\mu_0\Big(\bigcup_kE_k\Big) = \sum_k\mu_0(E_k)\\ \text{si } E_k\in\mathcal A\ \text{disjuntos y}\ \bigcup_kE_k\in\mathcal A\end{gathered}$$`,
        cuando: r`Solo se exige cuando la unión está en el álgebra.` },
      { nombre: 'Superaditividad gratis', en: ['pp:ex-2020-p3'],
        tex: r`$$\mu_0(G) = \mu_0(G_n) + \mu_0(G\setminus G_n)\ge\sum_{k\le n}\mu_0(E_k)$$`,
        cuando: r`En un álgebra con aditividad finita: solo falta la subaditividad numerable.` },
      { nombre: 'Completar', ref: 'c6-def-completo', en: ['ej:13'],
        tex: r`$$\begin{gathered}\overline{\mathcal M} = \{E\cup Z : E\in\mathcal M,\ Z\subseteq F,\ \mu(F) = 0\}\\ \overline\mu(E\cup Z) = \mu(E)\end{gathered}$$`,
        cuando: r`Para agregar los subconjuntos de los nulos.` },
      { nombre: 'A lo más uno grande', en: ['pp:ex-2020-p4a'],
        tex: r`$$E_i\cap E_j = \emptyset\ \Rightarrow\ E_i^c\cup E_j^c = X$$`,
        cuando: r`Dos complementos chicos no cubren $X$: en una familia disjunta cabe a lo más un conjunto «grande».` },
      { nombre: 'Generar los puntos', en: ['ej:15'],
        tex: r`$$\{q\} = \bigcap_n\big((q - \tfrac1n,q]\cap\Q\big)$$`,
        cuando: r`Para ver que una σ-álgebra generada contiene todos los subconjuntos numerables.` }
    ],
    cadena: r`Axiomas de σ-álgebra → buena definición → $\mu(\emptyset) = 0$ → aditividad por casos (cuántos grandes). Para premedidas: aditividad finita + subaditividad numerable = aditividad numerable.`,
    trampas: [
      r`Olvidar $\mu(\emptyset) = 0$, o deducirlo sin tener un conjunto de medida finita.`,
      r`No comprobar que una definición por casos es consistente.`,
      r`Creer que la extensión de una premedida es única sin σ-finitud ([[ej:15|Ejercicio 15]]).`
    ],
    parentesco: r`El [[pp:ex-2020-p4a|Examen 2020, P4 (a)]] y el [[ej:13|Ejercicio 13]] verifican axiomas por casos; el [[pp:ex-2020-p3|Examen 2020, P3]] y el [[ej:15|Ejercicio 15]] tratan premedidas. Este grupo prepara el G: ahí las medidas ya están construidas y se aproximan.`,
    items: ['pp:ex-2020-p4a', 'ej:13', 'pp:ex-2020-p3', 'ej:15'] },

  /* ------------------------------------------------------------ G */
  { id: 'G', nombre: 'Aproximar',
    titulo: r`Medidas construidas: aproximar por el álgebra y calcular con $\mu_F$`,
    mantra: r`Una medida de Hahn–Kolmogorov se **aproxima desde fuera** por uniones numerables de conjuntos del álgebra, y por uniones finitas si la medida es finita. En $\R$, todo se calcula con $\mu_F((a,b]) = F(b) - F(a)$ y la continuidad de la medida.`,
    detector: [
      r`«Extensión de Hahn–Kolmogorov», «medida exterior $\mu_*$», «$\mu(E\,\Delta\,F)<\epsilon$».`,
      r`«Medida de Borel finita en intervalos acotados», «Lebesgue–Stieltjes», «$F$ continua por la derecha».`,
      r`Medidas de puntos o de intervalos: $\mu_F(\{a\})$, $\mu_F([a,b])$.`,
      r`Regularidad: $\inf\{\mu(O) : O\supseteq E\ \text{abierto}\}$.`
    ],
    imagen: r`Un **sastre**: $\mu_*$ toma las medidas de $E$ con piezas del álgebra (intervalos $(a,b]$) y siempre sobra tela; con un número finito de piezas sobra poco si la tela total es finita.`,
    esqueleto: [
      r`Escribir $\mu(E) = \mu_*(E)$ como ínfimo sobre cubrimientos por el álgebra (para Lebesgue–Stieltjes, por intervalos $(a,b]$).`,
      r`Tomar un cubrimiento casi óptimo $G = \bigcup_jE_j$: $\mu(G\setminus E)<\frac\epsilon2$.`,
      r`Cortar en una unión finita $G_N$ con la continuidad por abajo: $\mu(G\setminus G_N)<\frac\epsilon2$.`,
      r`Para puntos e intervalos: uniones o intersecciones monótonas y continuidad de la medida.`
    ],
    formulas: [
      { nombre: 'Medida exterior inducida', ref: 'c6-lema-1.4', en: ['ej:14', 'pp:ex-2021-p3'],
        tex: r`$$\mu_*(E) = \inf\Big\{\sum_j\mu_0(E_j) : E\subseteq\bigcup_jE_j,\ E_j\in\mathcal A\Big\}$$`,
        cuando: r`Para aproximar $E$ desde fuera con conjuntos del álgebra.` },
      { nombre: 'Extensión y unicidad', ref: 'c6-teo-1.5', en: ['ej:14', 'ej:16'],
        tex: r`$$\begin{gathered}\mu_0\ \text{premedida}\ \Rightarrow\ \text{se extiende a}\ \sigma(\mathcal A)\\ \text{de forma única si}\ \mu_0\ \text{es}\ \sigma\text{-finita}\end{gathered}$$`,
        cuando: r`Para identificar una medida por sus valores en el álgebra.` },
      { nombre: 'Diferencia simétrica', en: ['ej:14', 'pp:ex-2021-p3'],
        tex: r`$$E\subseteq G,\ G_N\subseteq G\ \Rightarrow\ E\,\Delta\,G_N\subseteq(G\setminus G_N)\cup(G\setminus E)$$`,
        cuando: r`Para juntar las dos aproximaciones.` },
      { nombre: 'Carathéodory con error', ref: 'c6-def-caratheodory', en: ['ej:14'],
        tex: r`$$\mu_*(A\cap E) + \mu_*(A\setminus E)\le\mu_*(A) + 2\mu_*(E\,\Delta\,F)\quad(F\ \text{medible})$$`,
        cuando: r`Para probar que un conjunto aproximable por medibles es medible.` },
      { nombre: 'Lebesgue–Stieltjes', ref: 'c6-teo-3.5', en: ['ej:16', 'pp:ex-2021-p3'],
        tex: r`$$\mu_F((a,b]) = F(b) - F(a),\qquad F(x) = \mu((0,x])\ \ (x>0)$$`,
        cuando: r`Para pasar de una medida de Borel en $\R$ a una $F$ creciente, y al revés.` },
      { nombre: 'Puntos e intervalos', en: ['ej:16'],
        tex: r`$$\begin{gathered}\mu_F(\{a\}) = F(a) - F(a^-),\quad\mu_F([a,b]) = F(b) - F(a^-)\\ \mu_F((a,b)) = F(b^-) - F(a)\end{gathered}$$`,
        cuando: r`Con la continuidad de la medida.` },
      { nombre: 'Regularidad', ref: 'c6-prop-1.3', en: ['pp:ex-2021-p1d'],
        tex: r`$$\mu\ \text{finita en bolas}\ \Rightarrow\ \mu(E) = \inf\{\mu(O) : O\supseteq E\ \text{abierto}\}$$`,
        cuando: r`Solo con la hipótesis; la medida de contar no la cumple.` }
    ],
    cadena: r`Medida exterior inducida (cubrir) → cubrimiento casi óptimo → continuidad por abajo (cortar) → diferencia simétrica. En $\R$: Teorema 3.5 (de $\mu$ a $F$) → continuidad de la medida (puntos e intervalos) → unicidad (identificar $\mu_F$).`,
    trampas: [
      r`Usar la continuidad por arriba sin medida finita.`,
      r`Confundir $(c,d)$ con $(c,d]$: difieren en $\mu(\{d\})$, que puede ser positivo.`,
      r`Aplicar la regularidad a una medida que no es finita en las bolas.`
    ],
    parentesco: r`El [[pp:ex-2021-p3|Examen 2021, P3]] es el [[ej:14|Ejercicio 14]] (b) en $\R$ con intervalos. El [[ej:16|Ejercicio 16]] calcula con la misma $\mu_F$. El [[pp:ex-2021-p1d|Examen 2021, P1 (d)]] muestra por qué la regularidad pide finitud en las bolas.`,
    items: ['ej:14', 'pp:ex-2021-p3', 'ej:16', 'pp:ex-2021-p1d'] }
];

/* El gol de cada ejercicio: qué tener, la jugada, la línea que lo
   resuelve y el «ojo». `h`: las herramientas del mapa que usa. */
export const GOLES = {

  /* ------------------------------------------------------------ A · Densidad */
  'ej:3': {
    tener: [
      r`Corolario 1.5: casi todo punto de $E$ es punto de densidad.`,
      r`Con $I = [0,1]$: $m(E)\ge\alpha>0$.`
    ],
    jugada: [
      r`Elegir $x\in E\cap(0,1)$ que sea punto de densidad.`,
      r`$I_r = (x - r,x + r)\subset[0,1]$ cumple $m(E\cap I_r)/m(I_r)\to1$.`,
      r`Como $\beta<1$, para $r$ chico se rompe la cota superior.`
    ],
    gol: r`$$\frac{m(E\cap I_r)}{m(I_r)}\to1>\beta$$`,
    ojo: r`Solo se usan $\alpha>0$ (con $I = [0,1]$) y $\beta<1$; el intervalo tiene que caber en $[0,1]$.`,
    h: ['densidad'] },

  'pp:ex-2020-p1d': {
    tener: [
      r`Corolario 1.5.`,
      r`La definición de punto de densidad con intervalos.`
    ],
    jugada: [
      r`$m(E)>0$: hay $x_0\in E$ punto de densidad.`,
      r`Tomar $I = (x_0 - r,x_0 + r)$ con $r$ chico.`
    ],
    gol: r`$$m(E\cap I)>(1 - \epsilon)\,m(I)$$`,
    ojo: r`**Cierto.** Todo está en que existe al menos un punto de densidad.`,
    h: ['densidad'] },

  'ej:4': {
    tener: [
      r`En un punto de densidad, $m(I_r\setminus E) = o(r)$.`,
      r`$m(\lambda A) = |\lambda|\,m(A)$.`,
      r`$I_r\setminus(A\cap B) = (I_r\setminus A)\cup(I_r\setminus B)$.`
    ],
    jugada: [
      r`$-E$ y $\frac12E$ también tienen complemento $o(r)$ en $I_r$.`,
      r`Intersecar con $E$: complemento $o(r)$, así que medida positiva en $I_r$.`,
      r`Elegir $x_n\neq0$ en esa intersección, dentro de $I_{1/n}$.`
    ],
    gol: r`$$m\big(I_r\setminus(E\cap\lambda^{-1}E)\big) = o(r)$$`,
    ojo: r`Un conjunto de medida positiva tiene infinitos puntos: por eso se puede pedir $x_n\neq0$.`,
    h: ['densidad', 'escala'] },

  'pp:ex-2021-p1c': {
    tener: [
      r`Un punto es nulo.`,
      r`La definición de punto de densidad.`
    ],
    jugada: [
      r`$O = \R^d\setminus\{0\}$ y $x = 0$.`,
      r`$m(B\cap O) = m(B)$ para toda bola.`
    ],
    gol: r`$$\frac{m(B\cap O)}{m(B)} = 1\quad\text{y}\quad0\notin O$$`,
    ojo: r`**Falso.** La densidad no ve los nulos: solo **casi** todo punto de densidad está en el conjunto.`,
    h: ['densidad'] },

  /* ------------------------------------------------------------ B · Promedios */
  'pp:i2-2021-p4': {
    tener: [
      r`La definición de punto de Lebesgue.`,
      r`$E_r\subseteq B_r$ y $m(E_r)\ge c\,m(B_r)$.`
    ],
    jugada: [
      r`Restar $f(0)$ y pasar al valor absoluto.`,
      r`Agrandar $E_r$ a $B_r$ pagando $\frac1c$.`
    ],
    gol: r`$$\frac1{m(E_r)}\int_{E_r}|f - f(0)|\le\frac1{c\,m(B_r)}\int_{B_r}|f - f(0)|\to0$$`,
    ojo: r`Sin el valor absoluto no funciona: lo muestra el Ejercicio 5.`,
    h: ['lebesgue'] },

  'ej:5': {
    tener: [
      r`La definición de conjunto de Lebesgue.`,
      r`$|f| = 1$ fuera de $0$.`
    ],
    jugada: [
      r`El promedio simétrico: $\int_{-r}^rf = 0$.`,
      r`El promedio de $|f - f(0)| = |f|$ sobre cualquier bola vale $1$.`
    ],
    gol: r`$$\frac1{m(B)}\int_B|f - f(0)| = 1\not\to0$$`,
    ojo: r`Ningún valor en $0$ lo arregla: $\frac{|1 - c| + |1 + c|}2\ge1$.`,
    h: ['lebesgue'] },

  'ej:6': {
    tener: [
      r`Corolario 1.6: casi todo punto es de Lebesgue.`,
      r`Invariancia por traslaciones.`,
      r`La ventana $[d,d+h]\subset(d - h,d + h)$.`
    ],
    jugada: [
      r`Telescopio: $\int_c^d(f(x+h) - f(x)) = \int_d^{d+h}f - \int_c^{c+h}f$.`,
      r`Dividido por $h$, tiende a $0$ por la hipótesis.`,
      r`Los dos promedios tienden a $f(d)$ y a $f(c)$.`
    ],
    gol: r`$$f(d) - f(c) = \lim_{h\to0^+}\frac1h\int_c^d\big(f(x+h) - f(x)\big)\,dx = 0$$`,
    ojo: r`Solo se usa $h\to0^+$; y $f$ tiene que ser $L^1_{\rm loc}$ en $\R$ porque $[d,d+h]$ se sale de $[a,b]$.`,
    h: ['lebesgue', 'escala'] },

  'ej:1': {
    tener: [
      r`$\int\delta^{-d}g(x/\delta)\,dx = \int g$.`,
      r`Continuidad de las traslaciones en $L^1$ (Prop. 2.5 del Cap. 2).`,
      r`Tonelli.`
    ],
    jugada: [
      r`(a) Dilatar: masa $1$, $\int|K_\delta| = \int|\varphi|$, colas $\int_{|y|\ge\eta/\delta}|\varphi|\to0$.`,
      r`(b) $|K_\delta|\le M\delta^{-d}$, y $K_\delta = 0$ fuera de $|x|\le R\delta$.`,
      r`(c) Error $\le\int\Phi\,|K_\delta|$; partir en $|y|<\eta$ y $|y|\ge\eta$.`
    ],
    gol: r`$$\norm{f*K_\delta - f}_1\le\varepsilon A + 2\norm f_1\int_{|y|\ge\eta}|K_\delta|$$`,
    ojo: r`En (c) solo se pueden usar las condiciones de núcleo bueno, no las de aproximación de la identidad.`,
    h: ['escala', 'tonelli'] },

  /* ------------------------------------------------------------ C · Tipo débil */
  'ej:2': {
    tener: [
      r`Lema 3.5, el sol naciente.`,
      r`$F(x) = \int_0^x|f| - \alpha x$, continua.`
    ],
    jugada: [
      r`Traducir: $f_+^*(x)>\alpha$ si y solo si $F$ sube a la derecha de $x$.`,
      r`Sol naciente: $E_\alpha^+ = \bigcup(a_k,b_k)$ con $F(a_k) = F(b_k)$.`,
      r`Descartar los intervalos infinitos ($F\to\mp\infty$ en $\pm\infty$) y sumar.`
    ],
    gol: r`$$\int_{a_k}^{b_k}|f| = \alpha(b_k - a_k)\ \Rightarrow\ m(E_\alpha^+) = \frac1\alpha\int_{E_\alpha^+}|f|$$`,
    ojo: r`El lema solo da la igualdad en los intervalos **acotados**: hay que ver que no hay otros.`,
    h: ['solnac'] },

  'ej:10': {
    tener: [
      r`Lema 1.2 con $d = 1$.`,
      r`Las subidas de una creciente en intervalos disjuntos suman $\le F(b) - F(a)$.`,
      r`Regularidad interior de la medida de Lebesgue.`
    ],
    jugada: [
      r`Para $x$ con $D^+F(x)>\lambda$: $I_x = (x - \eta,x + h)$ con $F(x+h) - F(x - \eta)>\lambda\,m(I_x)$.`,
      r`Compacto $K$, subcubrimiento finito y Vitali: disjuntos que cubren un tercio.`,
      r`Sumar las subidas.`
    ],
    gol: r`$$m(K)\le3\sum_im(J_i)<\frac3\lambda\big(F(b) - F(a)\big)$$`,
    ojo: r`Sin continuidad no hay sol naciente; abrir el intervalo hacia la izquierda usa que $F$ crece.`,
    h: ['vitali', 'solnac'] },

  /* ------------------------------------------------------------ D · Variación */
  'pp:i2-2020-p3': {
    tener: [
      r`La variación de una partición.`,
      r`Sumas telescópicas.`
    ],
    jugada: [
      r`Si $F$ crece: toda partición da $F(b) - F(a)$.`,
      r`Si $T_F = F(b) - F(a)$: partición $\{a,x,y,b\}$ y restar.`
    ],
    gol: r`$$|F(y) - F(x)|\le F(y) - F(x)$$`,
    ojo: r`Se puede restar $F(b) - F(a)$ porque es finito: es igual a $T_F$.`,
    h: ['variacion'] },

  'ej:7': {
    tener: [
      r`$|F(y) - F(x)|\le T_F(x,y)$.`,
      r`$T_F$ es aditiva y monótona en el intervalo.`,
      r`El criterio de Cauchy.`
    ],
    jugada: [
      r`$V(x) = T_F(0,x)$ crece y está acotada: converge.`,
      r`$|F(y) - F(x)|\le V(y) - V(x)$ si $0<x<y$.`,
      r`Cauchy en $+\infty$; igual en $-\infty$.`
    ],
    gol: r`$$|F(y) - F(x)|\le V(\infty) - V(x)\to0$$`,
    ojo: r`Hace falta la aditividad $T_F(0,y) = T_F(0,x) + T_F(x,y)$, no solo la monotonía.`,
    h: ['variacion'] },

  'ej:8': {
    tener: [
      r`La densidad de $\Q$.`,
      r`La función de salto y el Teorema 3.14.`
    ],
    jugada: [
      r`$J(y) - J(x)\ge2^{-m}$ si $q_m\in(x,y)$: estrictamente creciente.`,
      r`$J(q_m) - J(x)\ge2^{-m}$ si $x<q_m$: hay salto en $q_m$.`,
      r`$J = \sum_n2^{-n}\chi_{[q_n,\infty)}$ es una función de salto: $J' = 0$ c.t.p.`
    ],
    gol: r`$$J = \sum_n2^{-n}j_n,\quad\sum_n2^{-n} = 1<\infty\ \Rightarrow\ J' = 0\ \text{c.t.p.}$$`,
    ojo: r`Estrictamente creciente y con $J' = 0$ c.t.p.: $\int_0^1J' = 0<1$.`,
    h: ['saltos'] },

  'pp:ex-2020-p1c': {
    tener: [
      r`La función de Cantor–Lebesgue.`,
      r`Corolario 3.7: en general solo $\int F'\le F(b) - F(a)$.`
    ],
    jugada: [
      r`Cantor: continua, creciente, constante fuera de $C$.`,
      r`$m(C) = 0$, así que $F' = 0$ c.t.p.`
    ],
    gol: r`$$\int_0^1F' = 0\neq1 = F(1) - F(0)$$`,
    ojo: r`**Falso.** Que $F'\in L^1$ sí es cierto; lo que falla es la igualdad.`,
    h: ['saltos'] },

  /* ------------------------------------------------------------ E · Cálculo */
  'ej:9': {
    tener: [
      r`El producto de dos AC es AC.`,
      r`El teorema fundamental del cálculo (Teorema 3.11).`,
      r`$\varphi(a) = \varphi(b) = 0$.`
    ],
    jugada: [
      r`$F\varphi$ es AC.`,
      r`$(F\varphi)' = F'\varphi + F\varphi'$ c.t.p., las dos integrables.`,
      r`TFC: $\int_a^b(F\varphi)' = 0$.`
    ],
    gol: r`$$\int_a^b\big(F'\varphi + F\varphi'\big) = F(b)\varphi(b) - F(a)\varphi(a) = 0$$`,
    ojo: r`Hay que justificar que $F'\varphi$ es integrable: $|F'\varphi|\le M|F'|$.`,
    h: ['ac', 'tfc'] },

  'pp:ex-2021-p2': {
    tener: [
      r`Sumar y restar $F(y)G(x)$, con $|F|,|G|\le M$.`,
      r`El TFC y la regla del producto c.t.p.`
    ],
    jugada: [
      r`(a) AC del producto, con el $\delta$ para $\epsilon/2M$.`,
      r`(b) TFC para $FG$; $(FG)' = F'G + FG'$ c.t.p.; integrabilidad por la cota $M$.`
    ],
    gol: r`$$F(b)G(b) - F(a)G(a) = \int_a^bF'G + \int_a^bFG'$$`,
    ojo: r`La regla del producto se usa solo donde $F$ y $G$ son derivables, que es c.t.p.`,
    h: ['ac', 'tfc'] },

  'ej:12': {
    tener: [
      r`La definición de AC.`,
      r`El TFC.`,
      r`AC implica variación acotada.`
    ],
    jugada: [
      r`(a) Lipschitz da AC con $\delta = \varepsilon/M$ y $|F'|\le M$; al revés, integrar la cota.`,
      r`(b) Una $G$ Lipschitz multiplica las sumas por $L$.`,
      r`Contraejemplo: $\sqrt{x^2\cos^2(\pi/x)} = x|\cos(\pi/x)|$.`
    ],
    gol: r`$$T_{G\circ F}(0,1)\ge\sum_n\Big(\frac1n + \frac1{n+1}\Big) = \infty$$`,
    ojo: r`$F = x^2\cos^2(\pi/x)$ es Lipschitz y $G = \sqrt y$ es AC, pero $G$ no es Lipschitz cerca de $0$.`,
    h: ['ac', 'tfc'] },

  'pp:ex-2020-p2': {
    tener: [
      r`Lipschitz en una variable, luego AC, luego derivable c.t.p.`,
      r`Tonelli para conjuntos medibles.`
    ],
    jugada: [
      r`Los cortes $t\mapsto F(x',t)$ son Lipschitz.`,
      r`Cada corte de $E_d$ es nulo.`,
      r`Integrar los cortes.`
    ],
    gol: r`$$m(E_d) = \int_{\R^{d-1}}m\big((E_d)_{x'}\big)\,dx' = 0$$`,
    ojo: r`La medibilidad de $E_i$ es hipótesis: Tonelli la necesita.`,
    h: ['ac', 'tfc', 'tonelli'] },

  'ej:11': {
    tener: [
      r`La definición de AC.`,
      r`El TFC.`,
      r`Medibles: $F_\sigma$ más un nulo; $G_\delta$ menos un nulo.`
    ],
    jugada: [
      r`(a) El nulo en un abierto chico; imágenes de los intervalos; sumar con la AC.`,
      r`(b) Imágenes de compactos más (a).`,
      r`(c) Intervalos, abiertos, $G_\delta$, nulos, medibles.`
    ],
    gol: r`$$m(F([c,d])) = F(d) - F(c) = \int_c^dF'$$`,
    ojo: r`En un $G_\delta$, $\bigcap F(O_n)$ y $F(G)$ difieren en un conjunto numerable: los valores donde $F$ es constante en un intervalo.`,
    h: ['ac', 'tfc'] },

  /* ------------------------------------------------------------ F · Axiomas */
  'pp:ex-2020-p4a': {
    tener: [
      r`Los axiomas de σ-álgebra y de medida.`,
      r`$\R$ no es contable.`
    ],
    jugada: [
      r`Complementos por simetría; uniones: si hay un co-contable, la unión lo es.`,
      r`Bien definida: ningún conjunto es contable y co-contable.`,
      r`Aditividad: a lo más un co-contable.`
    ],
    gol: r`$$E_i\cap E_j = \emptyset\ \Rightarrow\ \R = E_i^c\cup E_j^c$$`,
    ojo: r`Comprobar que $\mu$ está bien definida antes de la aditividad.`,
    h: ['sigma'] },

  'ej:13': {
    tener: [
      r`Los axiomas de σ-álgebra y de medida.`,
      r`$E_1^c = (E\cup F)^c\cup(F\setminus Z)$ si $E\cap F = \emptyset$.`
    ],
    jugada: [
      r`Uniones: juntar las partes nulas.`,
      r`Complementos: la fórmula, después de hacer $E\cap F = \emptyset$.`,
      r`$\overline\mu$ bien definida, aditiva y completa.`
    ],
    gol: r`$$E\cup Z = E'\cup Z'\ \Rightarrow\ \mu(E) = \mu(E')$$`,
    ojo: r`La fórmula de la indicación necesita $E\cap F = \emptyset$.`,
    h: ['sigma'] },

  'pp:ex-2020-p3': {
    tener: [
      r`La definición de premedida.`,
      r`En un álgebra, $G\setminus G_n\in\mathcal A$.`
    ],
    jugada: [
      r`$\mu_0(\emptyset) = 0$, restando $\mu_0(E)<\infty$.`,
      r`$\mu_0(G)\ge\mu_0(G_n)$ por aditividad finita; $n\to\infty$.`
    ],
    gol: r`$$\mu_0(G) = \mu_0(G_n) + \mu_0(G\setminus G_n)\ge\sum_{k\le n}\mu_0(E_k)$$`,
    ojo: r`Sin (i) no se puede restar: $\mu_0\equiv\infty$ cumple (ii) y (iii).`,
    h: ['sigma'] },

  'ej:15': {
    tener: [
      r`Premedida y σ-finitud.`,
      r`La medida de contar.`,
      r`$(a,b]\cap\Q$ es infinito si $a<b$.`
    ],
    jugada: [
      r`$\{q\} = \bigcap_n(q - \frac1n,q]\cap\Q$: $\sigma(\mathcal A) = \mathcal P(\Q)$.`,
      r`$\mu_c = c\cdot\#$ vale $\infty$ en todo $A\in\mathcal A$ no vacío.`,
      r`$\mu_c(\{0\}) = c$: son distintas.`
    ],
    gol: r`$$\mu_c(A) = c\cdot\#A = \infty = \mu_0(A)\qquad(A\neq\emptyset)$$`,
    ojo: r`$\mu_0$ no es σ-finita: la unicidad del teorema de extensión no se aplica.`,
    h: ['sigma', 'hk'] },

  /* ------------------------------------------------------------ G · Aproximar */
  'ej:14': {
    tener: [
      r`Lema 1.4 (Cap. 6): $\mu_*$ por cubrimientos.`,
      r`Continuidad por abajo.`,
      r`El criterio de Carathéodory.`
    ],
    jugada: [
      r`(a) Intersecar cubrimientos casi óptimos; la σ-finitud trocea $X$.`,
      r`(b) Cubrimiento casi óptimo y cortar en $G_N\in\mathcal A$.`,
      r`(c) Carathéodory con error $2\mu_*(E\,\Delta\,F)$.`
    ],
    gol: r`$$\mu(E\,\Delta\,G_N)\le\mu(G\setminus G_N) + \mu(G\setminus E)<\epsilon$$`,
    ojo: r`(b) necesita $\mu(E)<\infty$ para poder restar medidas.`,
    h: ['exterior', 'carath', 'hk', 'continuidad'] },

  'pp:ex-2021-p3': {
    tener: [
      r`Teorema 3.5 (Cap. 6): $\mu = \mu_F$.`,
      r`$\mu(E) = \inf\sum_j\mu((a_j,b_j])$.`,
      r`Continuidad por abajo.`
    ],
    jugada: [
      r`Cubrimiento casi óptimo por intervalos $(a_j,b_j]$, cortado a un $I\supseteq E$ acotado.`,
      r`Cortar en finitos.`,
      r`Reescribir como unión disjunta.`
    ],
    gol: r`$$\mu(E\,\Delta\,K_N)\le\mu(K\setminus K_N) + \mu(K\setminus E)<\epsilon$$`,
    ojo: r`Hay que cortar con un intervalo acotado $I\supseteq E$ para tener medida finita.`,
    h: ['ls', 'exterior', 'continuidad'] },

  'ej:16': {
    tener: [
      r`$\mu_F((a,b]) = F(b) - F(a)$.`,
      r`La continuidad de la medida.`,
      r`La unicidad del Teorema 3.5.`
    ],
    jugada: [
      r`(a) $(a - \frac1n,a]\searrow\{a\}$; sumar y restar puntos.`,
      r`(b) $\mu_F((a,b]) = m((a,b]) + \#(\Z\cap(a,b])$, y unicidad.`
    ],
    gol: r`$$\mu_F = m + \sum_{n\in\Z}\delta_n$$`,
    ojo: r`La continuidad por arriba necesita medida finita: $(a - 1,a]$ la tiene.`,
    h: ['ls', 'continuidad'] },

  'pp:ex-2021-p1d': {
    tener: [
      r`La medida de contar.`,
      r`La Proposición 1.3 del Cap. 6 pide finitud en las bolas.`
    ],
    jugada: [
      r`$\mu = \#$ en los borelianos y $E = \{0\}$.`,
      r`Todo abierto que contiene a $0$ es infinito.`
    ],
    gol: r`$$\inf\{\#O : O\ni0\ \text{abierto}\} = \infty\neq1 = \#\{0\}$$`,
    ojo: r`**Falso.** Con $\mu$ finita en las bolas sería cierto.`,
    h: ['regular'] }
};

/* Los parecidos entre ejercicios. En esta I3 no hay gemelos (el mismo
   enunciado en el temario y en una prueba): solo primos, la misma jugada. */
export const PARENTESCOS = [
  { tipo: 'primos', items: ['ej:3', 'pp:ex-2020-p1d'],
    md: r`Un punto de densidad da intervalos casi llenos de $E$: en el Ejercicio 3 eso rompe una cota superior; en el examen, es la respuesta.` },
  { tipo: 'primos', items: ['ej:4', 'pp:ex-2021-p1c'],
    md: r`La densidad es un límite de medidas: se conserva por simetrías y no ve los conjuntos nulos.` },
  { tipo: 'primos', items: ['pp:i2-2021-p4', 'ej:6', 'ej:5'],
    md: r`Cambiar de ventana en un punto de Lebesgue (media bola, $[x,x+h]$), y el contraejemplo cuando el punto no es de Lebesgue.` },
  { tipo: 'primos', items: ['ej:2', 'ej:10'],
    md: r`Tipo débil con intervalos donde la función sube más que $\lambda$: sol naciente si es continua, Vitali si no.` },
  { tipo: 'primos', items: ['pp:i2-2020-p3', 'ej:7'],
    md: r`Particiones de pocos puntos para acotar la variación.` },
  { tipo: 'primos', items: ['ej:8', 'pp:ex-2020-p1c', 'ej:11'],
    md: r`Los contraejemplos al teorema fundamental: saltos (discontinua) y Cantor (continua, sin la propiedad (N)).` },
  { tipo: 'primos', items: ['ej:9', 'pp:ex-2021-p2'],
    md: r`Integración por partes: con $\varphi$ de soporte compacto no quedan términos de borde.` },
  { tipo: 'primos', items: ['ej:12', 'pp:ex-2020-p2'],
    md: r`Lipschitz, luego AC con $\delta = \varepsilon/M$, luego derivable c.t.p.; en el examen, en cada recta.` },
  { tipo: 'primos', items: ['pp:ex-2020-p4a', 'ej:13'],
    md: r`Verificar σ-álgebra y medida separando casos.` },
  { tipo: 'primos', items: ['pp:ex-2020-p3', 'ej:15'],
    md: r`Premedidas: qué hay que comprobar, y qué pasa sin σ-finitud.` },
  { tipo: 'primos', items: ['ej:14', 'pp:ex-2021-p3'],
    md: r`Aproximar por el álgebra: un cubrimiento casi óptimo y cortarlo en una unión finita.` },
  { tipo: 'primos', items: ['ej:16', 'pp:ex-2021-p1d'],
    md: r`Medidas de Borel en $\R$: si son finitas en los acotados, todo sale de $F$; si no, falla hasta la regularidad.` },
  { tipo: 'primos', items: ['ej:1', 'pp:i2-2021-p4'],
    md: r`Promedios que convergen: con núcleos o con ventanas que ocupan una fracción de la bola.` }
];

/* Lo que citan los desarrollos compactos (content/compactos.js), con un
   enunciado corto: así el PDF de la memoria se lee sin la materia al lado.
   `ref` es el resultado de la materia (su etiqueta sale de ella); si no
   está en la materia va `nombre`. `en` son los compactos que lo citan y
   `busca`, el texto que delata la cita: la prueba de contenido exige que
   cada compacto de `en` lo contenga y que ninguno más lo contenga. */
export const CITAS = [
  { ref: 'lema-1.2', busca: ['Lema 1.2'], en: ['ej:10'],
    md: r`De finitas bolas se eligen unas disjuntas $B_{i_1},\dots,B_{i_k}$ con $m\big(\bigcup_\ell B_\ell\big)\le3^d\sum_jm(B_{i_j})$.` },
  { ref: 'cor-1.5', busca: ['Cor. 1.5'], en: ['ej:3', 'pp:ex-2020-p1d'],
    md: r`Casi todo punto de un medible $E$ es punto de densidad de $E$, y casi todo punto fuera de $E$ no lo es.` },
  { ref: 'cor-1.6', busca: ['Cor. 1.6'], en: ['ej:6'],
    md: r`Si $f\in L^1_{\rm loc}$, casi todo punto está en el conjunto de Lebesgue de $f$.` },
  { ref: 'lema-3.5', busca: ['Lema 3.5'], en: ['ej:2'],
    md: r`Si $G$ es continua, $\{x : G(x+h)>G(x)\text{ para algún }h>0\}$ es abierto, unión de intervalos disjuntos $(a_k,b_k)$ con $G(a_k) = G(b_k)$ en los acotados.` },
  { ref: 'teo-3.11', busca: ['Teo. 3.11'], en: ['ej:9', 'ej:11', 'ej:12', 'pp:ex-2020-p2', 'pp:ex-2021-p2'],
    md: r`Si $F$ es AC en $[a,b]$, $F'$ existe c.t.p., es integrable y $F(x) - F(a) = \int_a^xF'$; y si $f\in L^1$, $\int_a^xf$ es AC.` },
  { ref: 'teo-3.14', busca: ['Teo. 3.14'], en: ['ej:8'],
    md: r`Una función de salto $J = \sum_n\alpha_nj_n$, con $\sum\alpha_n<\infty$, tiene $J' = 0$ c.t.p.` },
  { ref: 'def-salto', busca: ['función de salto'], en: ['ej:8'],
    md: r`$J = \sum_n\alpha_nj_n$, con $j_n = 0$ antes de $x_n$, $\theta_n\in[0,1]$ en $x_n$ y $1$ después.` },
  { ref: 'ej-cantor-lebesgue', busca: ['Cantor–Lebesgue'], en: ['pp:ex-2020-p1c'],
    md: r`Continua, creciente, de $0$ a $1$ en $[0,1]$, constante en cada intervalo del complemento del conjunto de Cantor: $F' = 0$ c.t.p.` },
  { ref: 'c6-def-caratheodory', busca: ['Carathéodory'], en: ['ej:14'],
    md: r`$E$ es medible si $\mu_*(A) = \mu_*(A\cap E) + \mu_*(A\cap E^c)$ para todo $A$; basta «$\ge$».` },
  { ref: 'c6-lema-1.4', busca: ['Lema 1.4'], en: ['ej:14'],
    md: r`Una premedida $\mu_0$ en $\mathcal A$ define $\mu_*(E) = \inf\sum_j\mu_0(E_j)$ ($E\subseteq\bigcup_jE_j$, $E_j\in\mathcal A$): una medida exterior que vale $\mu_0$ en $\mathcal A$, con $\mathcal A$ medible.` },
  { ref: 'c6-teo-1.5', busca: ['Teo. 1.5'], en: ['ej:15'],
    md: r`Toda premedida se extiende a una medida en $\sigma(\mathcal A)$; si es σ-finita, la extensión es única.` },
  { ref: 'c6-prop-1.3', busca: ['Prop. 1.3'], en: ['pp:ex-2021-p1d'],
    md: r`Una medida de Borel finita en las bolas es regular: $\mu(E) = \inf\{\mu(O) : O\supseteq E\text{ abierto}\}$.` },
  { ref: 'c6-teo-3.5', busca: ['Teo. 3.5'], en: ['ej:16', 'pp:ex-2021-p3'],
    md: r`Las crecientes normalizadas y las medidas de Borel finitas en los acotados se corresponden por $\mu((a,b]) = F(b) - F(a)$; la medida es única.` },
  { ref: 'c6-ej-discreto', busca: ['medida de contar'], en: ['pp:ex-2021-p1d'],
    md: r`$\#E$ es el número de puntos de $E$ ($\infty$ si es infinito): una medida en todos los subconjuntos.` },
  /* De otros capítulos, o del cálculo. */
  { nombre: 'Continuidad de las traslaciones (Cap. 2, Prop. 2.5)', busca: ['Prop. 2.5'], en: ['ej:1'],
    md: r`Si $f\in L^1(\R^d)$, $\norm{f(\cdot - h) - f}_{L^1}\to0$ cuando $h\to0$.` },
  { nombre: 'Tonelli (Cap. 2)', busca: ['Tonelli'], en: ['ej:1', 'pp:ex-2020-p2'],
    md: r`Una $F\ge0$ medible en un producto se integra en cualquier orden; si $E$ es medible, $m(E) = \int m(E_{x'})\,dx'$ (Cor. 3.3).` },
  { nombre: 'Invariancia por traslaciones y dilataciones (Cap. 2)', busca: ['invariancia por'], en: ['ej:1', 'ej:6'],
    md: r`$\int f(x - h)\,dx = \int f$, y $\delta^d\int f(\delta x)\,dx = \int f$ si $\delta>0$.` },
  { nombre: 'Convergencia dominada (Cap. 2)', busca: ['convergencia dominada', 'TCD'], en: ['ej:1', 'ej:11'],
    md: r`Si $f_n\to f$ c.t.p. y $|f_n|\le g\in L^1$, entonces $\int|f_n - f|\to0$.` },
  { nombre: 'Continuidad absoluta de la integral (Cap. 2)', busca: ['continuidad absoluta de la integral'], en: ['ej:2'],
    md: r`Si $f\in L^1$, $\int_E|f|\to0$ cuando $m(E)\to0$: la integral indefinida es continua.` },
  { nombre: 'Continuidad de la medida', busca: ['continuidad de la medida'], en: ['ej:16'],
    md: r`$E_n\nearrow E\Rightarrow\mu(E_n)\to\mu(E)$; $E_n\searrow E$ y $\mu(E_1)<\infty\Rightarrow\mu(E_n)\to\mu(E)$.` },
  { nombre: r`Medibles: $F_\sigma$ y $G_\delta$ (Cap. 1)`, busca: [r`G_\delta`], en: ['ej:11'],
    md: r`Si $E$ es medible, hay un $F_\sigma$ dentro y un $G_\delta$ fuera que difieren de $E$ en conjuntos nulos.` },
  { nombre: 'Criterio de Cauchy', busca: ['criterio de Cauchy'], en: ['ej:7'],
    md: r`$\lim_{x\to\infty}F(x)$ existe si $|F(y) - F(x)|\to0$ cuando $x,y\to\infty$.` },
  { nombre: 'Valor medio', busca: ['valor medio'], en: ['ej:9'],
    md: r`Si $\varphi$ es derivable con $|\varphi'|\le M$, $|\varphi(x) - \varphi(y)|\le M|x - y|$.` },
  { nombre: 'Regla del producto', busca: ['regla del producto'], en: ['ej:9', 'pp:ex-2021-p2'],
    md: r`Si $F$ y $G$ son derivables en $x$, $(FG)'(x) = F'(x)G(x) + F(x)G'(x)$.` }
];

export function grupo(id) {
  return GRUPOS.find(g => g.id === id) || null;
}

/** El grupo al que pertenece un ejercicio ('ej:8', 'pp:…'), o null. */
export function grupoDe(ref) {
  return GRUPOS.find(g => g.items.indexOf(ref) !== -1) || null;
}

export function herramienta(id) {
  return HERRAMIENTAS.find(h => h.id === id) || null;
}
