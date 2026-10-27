/* ============================================================
   content/desarrollos.js — los 16 ejercicios, desarrollados por partes

   NADA de esto es del libro ni del profesor: son desarrollos propuestos
   por esta página, y se pintan siempre con esa advertencia y en el azul
   de las notas de estudio. Los enunciados siguen en ejercicios.js.

   Cada desarrollo:
     · `idea`: la estrategia en una o dos frases;
     · `partes`: una por pregunta. `et` es la etiqueta: entre paréntesis
       —(a), (b)— si la parte es del enunciado; un número si el enunciado
       no trae partes y la división es nuestra. Cada parte lleva:
         `titulo`, `pregunta` (lo que hay que probar en esa parte),
         `herramientas` (el mini resumen de lo que se usa: `ref` a la
         materia —con su chip— o `nombre` si no está en la materia, y
         `md` con el recordatorio en una o dos líneas),
         `pasos` (el desarrollo) y, si hace falta, `nota`;
     · `cierre` (opcional): lo que conviene llevarse.

   Lo pintan las dos versiones (js/views/desarrollo.js) y el PDF para
   imprimir (imprimir/desarrollos.py): por eso aquí no hay enlaces
   [[pp:…]] a las pruebas pasadas, que solo existen en la clásica.
   ============================================================ */

const r = String.raw;

export const DESARROLLOS = [

  /* ------------------------------------------------------------ 1 */
  { n: 1,
    idea: r`Todo sale de **cambiar de escala**: $x = \delta y$ convierte cada integral de $K_\delta$ en una de $\varphi$ (la invariancia por dilataciones del Cap. 2). En (b), la cota de $\varphi$ da (ii′) y el soporte acotado hace que $K_\delta$ viva en $|x|\le R\delta$, donde $\delta^{-d}$ y $\delta/|x|^{d+1}$ se comparan. En (c), el error es un promedio, pesado por $|K_\delta|$, de $\norm{f(\cdot - y) - f}_1$: pequeño cerca de $y = 0$ (continuidad de las traslaciones) y acotado lejos, donde $K_\delta$ casi no tiene masa.`,
    partes: [
      { et: '(a)', titulo: 'Las tres condiciones de núcleo bueno',
        pregunta: r`Probar que para todo $\delta>0$: (i) $\int K_\delta = 1$; (ii) $\int|K_\delta|\le A$ con $A$ independiente de $\delta$; (iii) para todo $\eta>0$, $\int_{|x|\ge\eta}|K_\delta|\to0$ cuando $\delta\to0$.`,
        herramientas: [
          { ref: 'def-nucleos-buenos', md: r`(i) masa $1$; (ii) $\int|K_\delta|\le A$ uniforme en $\delta$; (iii) la masa en $|x|\ge\eta$ tiende a $0$.` },
          { nombre: 'Invariancia por dilataciones (Cap. 2)', md: r`$\delta^d\int g(\delta x)\,dx = \int g(x)\,dx$ para $g$ integrable (o $g\ge0$ medible) y $\delta>0$. Con $\delta^{-1}$ en lugar de $\delta$: $\int\delta^{-d}g(x/\delta)\,dx = \int g$.` },
          { nombre: 'Convergencia dominada (Cap. 2)', md: r`Si $g_n\to g$ c.t.p. y $|g_n|\le G\in L^1$, entonces $\int g_n\to\int g$. Para un parámetro continuo, a lo largo de cualquier sucesión.` }
        ],
        pasos: [
          r`**(i)** Por la invariancia por dilataciones con $g = \varphi$:
$$\int_{\R^d}K_\delta(x)\,dx = \int_{\R^d}\delta^{-d}\varphi(x/\delta)\,dx = \int_{\R^d}\varphi(y)\,dy = 1.$$`,
          r`**(ii)** Lo mismo con $g = |\varphi|$: $\int|K_\delta| = \int|\varphi| =: A$, finito porque $\varphi$ es integrable, y que no depende de $\delta$.`,
          r`**(iii)** Sea $\eta>0$. La función $g(y) = |\varphi(y)|\,\chi_{\{|y|\ge\eta/\delta\}}$ cumple $\delta^{-d}g(x/\delta) = |K_\delta(x)|\,\chi_{\{|x|\ge\eta\}}$, así que
$$\int_{|x|\ge\eta}|K_\delta(x)|\,dx = \int_{|y|\ge\eta/\delta}|\varphi(y)|\,dy.$$`,
          r`Cuando $\delta\to0$, $\eta/\delta\to\infty$: para cada $y$, $|\varphi(y)|\chi_{\{|y|\ge\eta/\delta\}}\to0$, y todas están dominadas por $|\varphi|\in L^1$. Por convergencia dominada (por sucesiones $\delta_n\to0$), la integral tiende a $0$.`
        ],
        nota: r`Que la cola de una integrable es pequeña es también la Proposición 1.12 (i) del Cap. 2: se puede citar en vez de convergencia dominada.` },

      { et: '(b)', titulo: r`Aproximación de la identidad si $\varphi$ es acotada y de soporte acotado`,
        pregunta: r`Si $|\varphi|\le M$ y $\varphi = 0$ fuera de $\{|y|\le R\}$, encontrar $A$ con (ii′) $|K_\delta(x)|\le A\delta^{-d}$ y (iii′) $|K_\delta(x)|\le A\delta/|x|^{d+1}$ para todo $\delta>0$ y todo $x$.`,
        herramientas: [
          { ref: 'def-aprox-identidad', md: r`(i) $\int K_\delta = 1$; (ii′) $|K_\delta(x)|\le A\delta^{-d}$; (iii′) $|K_\delta(x)|\le A\delta/|x|^{d+1}$; con una misma $A$ para todo $\delta$.` },
          { ref: 'ej-nucleo-bola', md: r`El ejemplo del libro con $\varphi\ge0$ soportada en $|x|\le1$, cuya verificación deja al lector.` }
        ],
        pasos: [
          r`(i) ya está probada en (a).`,
          r`**(ii′)** $|K_\delta(x)| = \delta^{-d}|\varphi(x/\delta)|\le M\delta^{-d}$.`,
          r`**(iii′)** Si $|x|>R\delta$, entonces $|x/\delta|>R$ y $K_\delta(x) = 0$: la cota vale sin más. Si $0<|x|\le R\delta$, entonces $\delta^{-(d+1)}\le R^{d+1}|x|^{-(d+1)}$, y
$$|K_\delta(x)|\le M\delta^{-d} = M\,\delta\cdot\delta^{-(d+1)}\le MR^{d+1}\,\frac\delta{|x|^{d+1}}.$$
(En $x = 0$ el lado derecho es $+\infty$.)`,
          r`Con $A = \max(M,\,MR^{d+1})$ valen (ii′) y (iii′) a la vez: $\{K_\delta\}_{\delta>0}$ es una aproximación de la identidad.`
        ],
        nota: r`Sin soporte acotado (iii′) puede fallar aunque $\varphi$ sea acotada: con $d = 1$ y $\varphi(y) = c\,(1+|y|)^{-3/2}$, en $x = \delta t$ se tiene $|K_\delta(x)|\,|x|^2/\delta = c\,t^2(1+t)^{-3/2}\to\infty$. Lo que pide (iii′) es $|\varphi(y)|\lesssim|y|^{-d-1}$ en el infinito.` },

      { et: '(c)', titulo: r`El Teorema 2.3 para núcleos buenos`,
        pregunta: r`Si $f\in L^1(\R^d)$ y $\{K_\delta\}$ es una familia de núcleos buenos, probar que $f*K_\delta\in L^1$ y que $\norm{f*K_\delta - f}_{L^1}\to0$ cuando $\delta\to0$.`,
        herramientas: [
          { ref: 'teo-2.3', md: r`Lo mismo para aproximaciones de la identidad. Aquí solo se pueden usar (i), (ii) y (iii).` },
          { nombre: 'Continuidad de las traslaciones (Cap. 2, Prop. 2.5)', md: r`Si $f\in L^1(\R^d)$, $\norm{f(\cdot - y) - f}_{L^1}\to0$ cuando $y\to0$.` },
          { nombre: 'Fubini–Tonelli (Cap. 2)', md: r`Una $G\ge0$ medible en $\R^d\times\R^d$ se integra en cualquier orden; $(x,y)\mapsto f(x - y)$ es medible (Prop. 3.9 del Cap. 2).` }
        ],
        pasos: [
          r`**La convolución es integrable.** $(x,y)\mapsto f(x - y)K_\delta(y)$ es medible y, por Tonelli e invariancia por traslaciones,
$$\iint|f(x - y)|\,|K_\delta(y)|\,dy\,dx = \int|K_\delta(y)|\Big(\int|f(x - y)|\,dx\Big)dy = \norm f_1\norm{K_\delta}_1\le A\norm f_1.$$
Por Fubini, $(f*K_\delta)(x) = \int f(x - y)K_\delta(y)\,dy$ está definida para c.t.p. $x$ y $\norm{f*K_\delta}_1\le A\norm f_1$.`,
          r`**El error como un promedio.** Como $\int K_\delta = 1$, para c.t.p. $x$,
$$(f*K_\delta)(x) - f(x) = \int[f(x - y) - f(x)]\,K_\delta(y)\,dy.$$
Con Tonelli,
$$\norm{f*K_\delta - f}_1\le\iint|f(x - y) - f(x)|\,|K_\delta(y)|\,dy\,dx = \int\Phi(y)\,|K_\delta(y)|\,dy,$$
con $\Phi(y) = \norm{f(\cdot - y) - f}_1$, medible (Tonelli) y $\le2\norm f_1$.`,
          r`**Cerca y lejos de $0$.** Dado $\varepsilon>0$, por la continuidad de las traslaciones hay $\eta>0$ con $\Phi(y)<\varepsilon$ si $|y|<\eta$. Partiendo la integral,
$$\int\Phi\,|K_\delta|\le\varepsilon\int_{|y|<\eta}|K_\delta| + 2\norm f_1\int_{|y|\ge\eta}|K_\delta|\le\varepsilon A + 2\norm f_1\int_{|y|\ge\eta}|K_\delta|.$$`,
          r`Por (iii), el último término tiende a $0$ cuando $\delta\to0$. Así $\limsup_{\delta\to0}\norm{f*K_\delta - f}_1\le\varepsilon A$ para todo $\varepsilon>0$: el límite es $0$.`
        ],
        nota: r`Es la demostración del Cap. 2 para el núcleo gaussiano, y por eso el libro no la repite en el Teorema 2.3. La convergencia **puntual** del Teorema 2.1, en cambio, sí necesita (ii′) y (iii′).` }
    ],
    cierre: r`(a) y (c) dicen que reescalar **cualquier** $\varphi\in L^1$ con integral $1$ ya da $f*K_\delta\to f$ en $L^1$. (b) pide más a $\varphi$ para tener además convergencia en cada punto del conjunto de Lebesgue (Teorema 2.1).` },

  /* ------------------------------------------------------------ 2 */
  { n: 2,
    idea: r`$E_\alpha^+$ es el **conjunto en sombra** del lema del sol naciente para $F(x) = \int_0^x|f| - \alpha x$: «el promedio a la derecha supera $\alpha$» es lo mismo que «$F$ sube a la derecha». En cada intervalo en sombra $F$ toma el mismo valor en los extremos, es decir, el promedio de $|f|$ es **exactamente** $\alpha$; sumando sale la identidad.`,
    partes: [
      { et: '1', titulo: r`$E_\alpha^+$ es el conjunto del sol naciente`,
        pregunta: r`Con $F(x) = \int_0^x|f(y)|\,dy - \alpha x$ (donde $\int_0^x = -\int_x^0$ si $x<0$), ver que $F$ es continua y que $E_\alpha^+$ es el conjunto de los $x$ con $F(x+h)>F(x)$ para algún $h>0$.`,
        herramientas: [
          { ref: 'lema-3.5', md: r`Si $G$ es continua en $\R$ y el conjunto $E$ de los $x$ con $G(x+h)>G(x)$ para algún $h>0$ no es vacío, $E$ es abierto, unión disjunta de intervalos $(a_k,b_k)$, y $G(a_k) = G(b_k)$ en cada intervalo **finito**.` },
          { nombre: 'Continuidad de la integral indefinida (Cap. 2)', md: r`Si $f\in L^1(\R)$, $x\mapsto\int_0^x|f|$ es continua: es la continuidad absoluta de la integral.` }
        ],
        pasos: [
          r`$F$ es continua: $\big|\int_0^{x'}|f| - \int_0^x|f|\big| = \int_{[x,x']}|f|\to0$ cuando $x'\to x$ (continuidad absoluta de la integral), y $\alpha x$ es continua.`,
          r`Para $h>0$, $F(x+h) - F(x)$ es igual a $\int_x^{x+h}|f(y)|\,dy - \alpha h$. Por tanto
$$F(x+h)>F(x)\iff\frac1h\int_x^{x+h}|f(y)|\,dy>\alpha.$$`,
          r`Y $f_+^*(x)>\alpha$ si y solo si **algún** $h>0$ cumple $\frac1h\int_x^{x+h}|f|>\alpha$: un supremo supera a $\alpha$ si y solo si algún elemento lo hace. Luego $E_\alpha^+$ es exactamente el conjunto $E$ del lema 3.5 para $G = F$.`
        ] },

      { et: '2', titulo: 'Los intervalos son acotados',
        pregunta: r`Si $E_\alpha^+\neq\emptyset$, ver que ninguna de sus componentes $(a_k,b_k)$ es infinita, para poder usar $F(a_k) = F(b_k)$ en todas.`,
        herramientas: [
          { nombre: 'Valores extremos', md: r`Una función continua en $[t,\infty)$ que tiende a $-\infty$ en $+\infty$ alcanza su máximo.` }
        ],
        pasos: [
          r`Como $0\le\int_0^x|f|\le\norm f_1$ si $x\ge0$, $F(x)\to-\infty$ cuando $x\to+\infty$; como $\int_0^x|f|\ge-\norm f_1$ si $x\le0$, $F(x)\ge-\norm f_1 - \alpha x\to+\infty$ cuando $x\to-\infty$.`,
          r`**Hay puntos fuera de $E_\alpha^+$ tan a la derecha como se quiera.** Dado $t$, $F$ alcanza su máximo en $[t,\infty)$ en algún $x_t\ge t$. Entonces $F(y)\le F(x_t)$ para todo $y>x_t$: $x_t\notin E_\alpha^+$. Ninguna componente es de la forma $(a,\infty)$.`,
          r`**Y tan a la izquierda como se quiera.** Dado $s$, sea $M_s = \max_{[s,\infty)}F$. Como $F\to+\infty$ en $-\infty$, hay $t<s$ con $F(t)>M_s$, y el punto $x_t$ de antes cumple $F(x_t)\ge F(t)>M_s$, así que $x_t<s$, y $x_t\notin E_\alpha^+$. Ninguna componente es de la forma $(-\infty,b)$, ni es todo $\R$.`
        ] },

      { et: '3', titulo: 'Sumar sobre los intervalos',
        pregunta: r`Concluir que $m(E_\alpha^+) = \frac1\alpha\int_{E_\alpha^+}|f|$.`,
        herramientas: [
          { nombre: 'Aditividad numerable', md: r`De la medida: $m\big(\bigcup_k(a_k,b_k)\big) = \sum_k(b_k - a_k)$ si son disjuntos. De la integral de $|f|\ge0$ sobre conjuntos disjuntos (Cor. 1.10 del Cap. 2).` }
        ],
        pasos: [
          r`Si $E_\alpha^+ = \emptyset$ los dos lados valen $0$. Si no, por el lema 3.5 y la parte 2, $E_\alpha^+ = \bigcup_k(a_k,b_k)$ con intervalos disjuntos y acotados en los que $F(a_k) = F(b_k)$, es decir,
$$\int_{a_k}^{b_k}|f(y)|\,dy = \alpha\,(b_k - a_k).$$`,
          r`Sumando en $k$:
$$m(E_\alpha^+) = \sum_k(b_k - a_k) = \frac1\alpha\sum_k\int_{a_k}^{b_k}|f| = \frac1\alpha\int_{E_\alpha^+}|f(y)|\,dy.$$`
        ] }
    ],
    cierre: r`En particular $m(E_\alpha^+)\le\norm f_1/\alpha$: con promedios **laterales** en una dimensión, el tipo débil vale con constante $1$, y es una igualdad si se integra solo sobre el propio conjunto. Para la maximal con bolas que contienen a $x$, el Teorema 1.1 da la constante $3^d = 3$.` },

  /* ------------------------------------------------------------ 3 */
  { n: 3,
    idea: r`Un conjunto de medida positiva tiene **puntos de densidad**: alrededor de ellos los intervalos chicos están casi llenos de $E$. Eso choca con la cota $m(E\cap I)\le\beta\,m(I)$, con $\beta<1$. La cota inferior se usa una sola vez, con $I = [0,1]$, para saber que $m(E)>0$.`,
    partes: [
      { et: '1', titulo: r`$E$ tendría medida positiva`,
        pregunta: r`Suponiendo que tal $E$ existe, ver que $m(E)>0$.`,
        herramientas: [
          { nombre: r`La hipótesis con $I = [0,1]$`, md: r`$[0,1]$ es un intervalo contenido en $[0,1]$: la desigualdad vale para él.` }
        ],
        pasos: [
          r`Con $I = [0,1]$: $m(E) = m(E\cap[0,1])$, que es $\ge\alpha\,m([0,1]) = \alpha>0$.`
        ] },

      { et: '2', titulo: r`Un punto de densidad dentro de $(0,1)$`,
        pregunta: r`Encontrar $x\in E\cap(0,1)$ que sea punto de densidad de $E$.`,
        herramientas: [
          { ref: 'cor-1.5', md: r`Casi todo punto de un medible $E$ es punto de densidad de $E$.` },
          { ref: 'def-densidad', md: r`$x$ es de densidad si $m(B\cap E)/m(B)\to1$ cuando $m(B)\to0$ con $x\in B$; en $\R$ las bolas son los intervalos abiertos.` }
        ],
        pasos: [
          r`$E\cap(0,1)$ tiene medida $m(E)>0$ (los puntos $0$ y $1$ no pesan). Por el corolario 1.5, salvo un conjunto nulo, sus puntos son de densidad de $E$. Como tiene medida positiva, no es nulo: hay al menos un $x\in E\cap(0,1)$ que es punto de densidad.`
        ] },

      { et: '3', titulo: 'La contradicción',
        pregunta: r`Contradecir la cota superior, y deducir el caso $\frac12$.`,
        herramientas: [
          { ref: 'def-densidad', md: r`En un punto de densidad, $\frac{m(E\cap I)}{m(I)}\to1$ para intervalos $I\ni x$ con $m(I)\to0$.` }
        ],
        pasos: [
          r`Para $0<r<\min(x,1 - x)$, $I_r = (x - r,x + r)\subset[0,1]$ es un intervalo que contiene a $x$, con $m(I_r) = 2r\to0$. Como $x$ es de densidad, $m(E\cap I_r)/m(I_r)\to1$.`,
          r`Como $\beta<1$, para $r$ chico se tiene $m(E\cap I_r)>\beta\,m(I_r)$, en contra de la hipótesis para $I = I_r$. Luego tal $E$ no existe.`,
          r`**El caso $\frac12$.** Si $m(E\cap I) = \frac12m(I)$ para todo $I$, valen las dos desigualdades con $\alpha = \beta = \frac12$, y eso es imposible.`
        ],
        nota: r`Lo mismo sale con el complemento: $[0,1]\setminus E$ cumple $m(I\setminus E)\ge(1 - \beta)\,m(I)$, y en un punto de densidad de $E$ la proporción de $I\setminus E$ tiende a $0$.` }
    ],
    cierre: r`La medida de Lebesgue no admite conjuntos «uniformemente mezclados» a todas las escalas. Comparar con el Ejercicio 7 del Cap. 3: si $m(E\cap I)\ge\alpha\,m(I)$ para todo intervalo $I\subset[0,1]$, entonces $m(E) = 1$.` },

  /* ------------------------------------------------------------ 4 */
  { n: 4,
    idea: r`En un punto de densidad, el complemento de $E$ ocupa una fracción $o(r)$ de $(-r,r)$. Reflejar o dilatar $E$ conserva esa propiedad —la medida cambia por un factor fijo—, y la intersección de dos conjuntos con complemento $o(r)$ también lo tiene. Así $E\cap(-E)$ y $E\cap\frac12E$ tienen medida positiva en todo intervalo chico alrededor de $0$, y de ahí salen los $x_n$.`,
    partes: [
      { et: '1', titulo: r`La densidad como $m((-r,r)\setminus E) = o(r)$`,
        pregunta: r`Con $I_r = (-r,r)$, ver que $m(I_r\setminus E)/r\to0$; que la propiedad pasa a intersecciones; y cómo da los $x_n$.`,
        herramientas: [
          { ref: 'def-densidad', md: r`$0$ es de densidad de $E$ si $m(B\cap E)/m(B)\to1$ para bolas $B\ni0$ con $m(B)\to0$.` },
          { nombre: 'Complemento de una intersección', md: r`$I_r\setminus(A\cap B) = (I_r\setminus A)\cup(I_r\setminus B)$.` }
        ],
        pasos: [
          r`Los $I_r$ son bolas que contienen a $0$, con $m(I_r) = 2r\to0$. Como $0$ es de densidad, $\frac{m(I_r\cap E)}{2r}\to1$, es decir, $\frac{m(I_r\setminus E)}r\to0$.`,
          r`Si $A$ y $B$ son medibles con $m(I_r\setminus A) = o(r)$ y $m(I_r\setminus B) = o(r)$, entonces
$$m\big(I_r\setminus(A\cap B)\big)\le m(I_r\setminus A) + m(I_r\setminus B) = o(r).$$`,
          r`**Cómo salen los $x_n$.** Si $m(I_r\setminus A) = o(r)$, entonces $m(I_r\cap A)\ge2r - o(r)>0$ para $r$ chico. Un conjunto de medida positiva tiene infinitos puntos, así que para cada $n$ grande hay $x_n\in A\cap I_{1/n}$ con $x_n\neq0$; y $|x_n|<1/n\to0$.`
        ] },

      { et: '2', titulo: r`(a): con $-x_n\in E$`,
        pregunta: r`Construir $x_n\in E$, $x_n\neq0$, $x_n\to0$, con $-x_n\in E$ para todo $n$.`,
        herramientas: [
          { nombre: 'Invariancia por reflexión (Cap. 1)', md: r`$m(-A) = m(A)$ para $A$ medible, con $-A = \{-x : x\in A\}$.` }
        ],
        pasos: [
          r`Sea $-E = \{-x : x\in E\}$. Como $I_r$ es simétrico, $I_r\setminus(-E) = -(I_r\setminus E)$, y por la invariancia por reflexión $m(I_r\setminus(-E)) = m(I_r\setminus E) = o(r)$.`,
          r`Por la parte 1, $m\big(I_r\setminus(E\cap(-E))\big) = o(r)$, y hay $x_n\in E\cap(-E)\cap I_{1/n}$ con $x_n\neq0$. Entonces $x_n\in E$, $-x_n\in E$ y $x_n\to0$.`
        ] },

      { et: '3', titulo: r`(b): con $2x_n\in E$`,
        pregunta: r`Construir $x_n\in E$, $x_n\neq0$, $x_n\to0$, con $2x_n\in E$ para todo $n$.`,
        herramientas: [
          { nombre: 'Dilataciones (Cap. 1)', md: r`$m(\lambda A) = |\lambda|\,m(A)$ en $\R$, para $\lambda\neq0$ y $A$ medible.` }
        ],
        pasos: [
          r`Sea $\frac12E = \{x : 2x\in E\}$. Un punto $x$ está en $I_r\setminus\frac12E$ si y solo si $2x\in I_{2r}\setminus E$; así $I_r\setminus\frac12E = \frac12(I_{2r}\setminus E)$ y
$$m\big(I_r\setminus\tfrac12E\big) = \tfrac12\,m(I_{2r}\setminus E) = \tfrac12\,o(2r) = o(r).$$`,
          r`Por la parte 1 hay $x_n\in E\cap\frac12E\cap I_{1/n}$ con $x_n\neq0$: $x_n\in E$, $2x_n\in E$ y $x_n\to0$.`
        ] },

      { et: '4', titulo: 'Generalizar',
        pregunta: r`¿Qué es lo general detrás de (a) y (b)?`,
        herramientas: [
          { nombre: 'Dilataciones (Cap. 1)', md: r`$m(\lambda A) = |\lambda|\,m(A)$ para $\lambda\neq0$.` }
        ],
        pasos: [
          r`Para $\lambda\neq0$, el conjunto $\lambda^{-1}E = \{x : \lambda x\in E\}$ cumple $I_r\setminus\lambda^{-1}E = \lambda^{-1}(I_{|\lambda|r}\setminus E)$, así que $m(I_r\setminus\lambda^{-1}E)$, que es $|\lambda|^{-1}o(|\lambda|r)$, es $o(r)$.`,
          r`**Generalización.** Si $0$ es punto de densidad de $E\subset\R$ y $\lambda_1,\dots,\lambda_k$ son reales no nulos, existen $x_n\neq0$, $x_n\to0$, con $\lambda_jx_n\in E$ para todo $j$ y todo $n$: por la parte 1, $\bigcap_j\lambda_j^{-1}E$ tiene complemento $o(r)$ en $I_r$. (a) es el caso $\{1,-1\}$ y (b) el caso $\{1,2\}$.`,
          r`Más aún: $0$ es punto de densidad de $\bigcap_j\lambda_j^{-1}E$, así que casi todos los puntos cercanos a $0$ sirven, no solo una sucesión.`
        ] }
    ],
    cierre: r`La idea para llevarse: **«punto de densidad» es una propiedad estable** por reflexiones, dilataciones e intersecciones finitas, porque solo dice que el complemento es $o(r)$ en $(-r,r)$.` },

  /* ------------------------------------------------------------ 5 */
  { n: 5,
    idea: r`Los dos lados de $0$ se cancelan en el promedio **simétrico**, pero el conjunto de Lebesgue mira $|f - f(0)|$, que vale $1$ en casi todo punto: ahí no hay cancelación posible.`,
    partes: [
      { et: '1', titulo: r`El promedio simétrico vale $0$`,
        pregunta: r`Ver que $\frac1{2r}\int_{-r}^rf\to f(0) = 0$.`,
        herramientas: [
          { nombre: 'Integral de una escalonada', md: r`La integral de $\chi_{(0,\infty)} - \chi_{(-\infty,0)}$ en $[-r,r]$ es $m((0,r)) - m((-r,0))$.` }
        ],
        pasos: [
          r`Para $r>0$: $\int_{-r}^rf = m((0,r)) - m((-r,0))$, que es $r - r = 0$. Así $\frac1{2r}\int_{-r}^rf = 0 = f(0)$ para todo $r$, y el límite es $f(0)$.`
        ] },

      { et: '2', titulo: r`$0$ no está en el conjunto de Lebesgue`,
        pregunta: r`Ver que $\frac1{m(B)}\int_B|f(y) - f(0)|\,dy$ no tiende a $0$ cuando $m(B)\to0$, $0\in B$.`,
        herramientas: [
          { ref: 'def-lebesgue-set', md: r`$x$ está en el conjunto de Lebesgue si $f(x)$ es finito y $\frac1{m(B)}\int_B|f(y) - f(x)|\,dy\to0$ cuando $m(B)\to0$, $x\in B$.` }
        ],
        pasos: [
          r`Para toda bola (intervalo abierto) $B\ni0$: $|f(y) - f(0)| = |f(y)| = 1$ si $y\neq0$, así que
$$\frac1{m(B)}\int_B|f(y) - f(0)|\,dy = 1.$$`,
          r`El promedio vale $1$ para todas las bolas y no tiende a $0$: $0$ no está en el conjunto de Lebesgue de $f$.`
        ],
        nota: r`Tampoco cambiando el valor en $0$: para cualquier $c$, $\frac1{2r}\int_{-r}^r|f - c| = \frac{|1 - c| + |1 + c|}2\ge1$. Ningún representante de $f$ pone a $0$ en su conjunto de Lebesgue.` },

      { et: '3', titulo: 'Lo que enseña',
        pregunta: r`Comparar con el teorema de diferenciación de Lebesgue.`,
        herramientas: [
          { ref: 'teo-1.3', md: r`El límite de los promedios es sobre **todas** las bolas que contienen a $x$, no solo las centradas en $x$.` },
          { ref: 'cor-1.6', md: r`Casi todo punto está en el conjunto de Lebesgue; los demás forman un conjunto nulo.` }
        ],
        pasos: [
          r`Con bolas **no** centradas el promedio de $f$ tampoco converge en $0$: sobre $(0,r)$ vale $1$ y sobre $(-r,0)$ vale $-1$. En $0$ falla incluso el límite (4) del teorema 1.3; solo converge el promedio simétrico.`,
          r`No contradice nada: $\{0\}$ es nulo, y fuera de él $f$ es continua, así que todo $x\neq0$ está en el conjunto de Lebesgue.`
        ] }
    ],
    cierre: r`«Promedio simétrico $\to f(x)$» es mucho más débil que «$x$ está en el conjunto de Lebesgue»: el primero permite cancelaciones entre los dos lados; el segundo controla $|f - f(x)|$.` },

  /* ------------------------------------------------------------ 6 */
  { n: 6,
    idea: r`La sugerencia: la integral de $f(x+h) - f(x)$ sobre $[c,d]$ **telescopa** —por invariancia por traslaciones queda $\int_d^{d+h}f - \int_c^{c+h}f$—, y dividida por $h$ es la resta de dos promedios que, en puntos de Lebesgue, tienden a $f(d)$ y $f(c)$. La hipótesis dice que esa resta tiende a $0$: $f(c) = f(d)$ para todos los puntos de Lebesgue, que son casi todos.`,
    partes: [
      { et: '1', titulo: 'La resta telescópica',
        pregunta: r`Para $a\le c<d\le b$ y $h>0$, ver que $\frac1h\int_c^d\big(f(x+h) - f(x)\big)dx$ es igual a $\frac1h\int_d^{d+h}f - \frac1h\int_c^{c+h}f$, y que tiende a $0$ cuando $h\to0^+$.`,
        herramientas: [
          { nombre: 'Invariancia por traslaciones (Cap. 2)', md: r`$\int_c^dg(x+h)\,dx = \int_{c+h}^{d+h}g(y)\,dy$.` },
          { nombre: r`$L^1_{\rm loc}$`, md: r`$f$ es integrable en cada intervalo acotado: todas las integrales que aparecen son finitas, también las que salen de $[a,b]$.` }
        ],
        pasos: [
          r`Por invariancia por traslaciones, $\int_c^df(x+h)\,dx = \int_{c+h}^{d+h}f$. Con integrales orientadas, $\int_{c+h}^{d+h} = \int_c^{d+h} - \int_c^{c+h}$ e $\int_c^d = \int_c^{d+h} - \int_d^{d+h}$, así que
$$\int_c^d\big(f(x+h) - f(x)\big)\,dx = \int_d^{d+h}f - \int_c^{c+h}f.$$`,
          r`Como $[c,d]\subset[a,b]$,
$$\Big|\frac1h\int_c^d\big(f(x+h) - f(x)\big)dx\Big|\le\frac1h\int_{[a,b]}|f(x+h) - f(x)|\,dx\to0\qquad(h\to0^+).$$`
        ] },

      { et: '2', titulo: 'Los dos promedios, en puntos de Lebesgue',
        pregunta: r`Si $c$ y $d$ están en el conjunto de Lebesgue de $f$, ver que $\frac1h\int_d^{d+h}f\to f(d)$ y $\frac1h\int_c^{c+h}f\to f(c)$ cuando $h\to0^+$.`,
        herramientas: [
          { ref: 'def-lebesgue-set', md: r`En un punto de Lebesgue, $\frac1{m(B)}\int_B|f - f(x)|\to0$ para bolas $B\ni x$ con $m(B)\to0$.` },
          { ref: 'cor-1.7', md: r`Vale para cualquier familia que se contrae regularmente: aquí, $[x,x+h]$ dentro de $(x - h,x + h)$, con razón de medidas $\frac12$.` }
        ],
        pasos: [
          r`$[d,d+h]\subset B = (d - h,d + h)$, con $m(B) = 2h$. Entonces
$$\Big|\frac1h\int_d^{d+h}f - f(d)\Big|\le\frac1h\int_d^{d+h}|f - f(d)|\le\frac2{m(B)}\int_B|f(y) - f(d)|\,dy\to0,$$
porque $d$ está en el conjunto de Lebesgue. Igual en $c$.`
        ] },

      { et: '3', titulo: 'Constante c.t.p.',
        pregunta: r`Concluir que $f$ es constante c.t.p. en $[a,b]$.`,
        herramientas: [
          { ref: 'cor-1.6', md: r`Si $f\in L^1_{\rm loc}$, casi todo punto está en su conjunto de Lebesgue.` }
        ],
        pasos: [
          r`Sea $L$ el conjunto de Lebesgue de $f$. Por las partes 1 y 2, haciendo $h\to0^+$: $f(d) - f(c) = 0$ para todo par $c<d$ de $L\cap[a,b]$. Así $f$ toma un mismo valor en todo $L\cap[a,b]$.`,
          r`Por el corolario 1.6, $m([a,b]\setminus L) = 0$; en particular $L\cap[a,b]\neq\emptyset$, y para cualquier $c_0\in L\cap[a,b]$ se tiene $f = f(c_0)$ c.t.p. en $[a,b]$.`
        ],
        nota: r`Solo se usó $h\to0^+$, y solo que $\frac1h\int_c^d(f(x+h) - f(x))\,dx\to0$ para los $[c,d]\subset[a,b]$: la hipótesis con el valor absoluto dentro es más de lo necesario.` }
    ],
    cierre: r`Una función cuyos cocientes incrementales $\frac{f(x+h) - f(x)}h$ tienden a $0$ en $L^1([a,b])$ tiene «derivada nula en media», y eso fuerza a que sea constante: el teorema de diferenciación de Lebesgue convierte la información en media en información punto a punto.` },

  /* ------------------------------------------------------------ 7 */
  { n: 7,
    idea: r`La variación de $F$ en $[0,x]$ crece con $x$ y está acotada por $\norm F_{TV(\R)}$, así que converge; y $|F(y) - F(x)|$ se acota por la variación en $[x,y]$, que es la diferencia de dos valores de esa función convergente. Es el criterio de Cauchy.`,
    partes: [
      { et: '1', titulo: 'Tres propiedades de la variación total',
        pregunta: r`Ver: (i) si $[c,d]\subset[a',b']$, $T_F(c,d)\le T_F(a',b')$; (ii) $T_F(a,c) = T_F(a,b) + T_F(b,c)$ si $a<b<c$; (iii) $|F(y) - F(x)|\le T_F(x,y)$.`,
        herramientas: [
          { ref: 'def-variaciones', md: r`$T_F(a,b) = \sup\sum_j|F(t_j) - F(t_{j-1})|$ sobre las particiones de $[a,b]$.` },
          { ref: 'def-bv', md: r`Refinar una partición no disminuye la suma (desigualdad triangular).` }
        ],
        pasos: [
          r`**(iii)** Es la suma de la partición trivial $\{x,y\}$.`,
          r`**(i)** Toda partición de $[c,d]$, completada con $a'$ y $b'$, es una partición de $[a',b']$ cuya suma es mayor o igual.`,
          r`**(ii)** «$\le$»: a una partición de $[a,c]$ se le añade $b$ (la suma no baja) y se parte en una de $[a,b]$ y otra de $[b,c]$; su suma es $\le T_F(a,b) + T_F(b,c)$. «$\ge$»: una partición de $[a,b]$ y una de $[b,c]$ juntas forman una de $[a,c]$ cuya suma es la suma de las dos; tomando supremos en cada una, $T_F(a,c)\ge T_F(a,b) + T_F(b,c)$.`
        ] },

      { et: '2', titulo: r`El límite en $+\infty$`,
        pregunta: r`Probar que $\lim_{x\to\infty}F(x)$ existe.`,
        herramientas: [
          { nombre: 'Criterio de Cauchy', md: r`$\lim_{x\to\infty}F(x)$ existe en $\R$ si y solo si para todo $\varepsilon>0$ hay $X$ con $|F(y) - F(x)|<\varepsilon$ siempre que $X<x<y$.` },
          { nombre: 'Monótonas acotadas', md: r`Una función creciente y acotada en $(0,\infty)$ tiene límite finito en $+\infty$.` }
        ],
        pasos: [
          r`Sea $V(x) = T_F(0,x)$ para $x>0$. Por (i), $V$ es creciente y $V(x)\le T_F(-N,N)\le\norm F_{TV(\R)}$ si $N\ge x$. Luego $V$ tiene un límite finito $V(\infty)$ cuando $x\to\infty$.`,
          r`Para $0<x<y$, por (iii) y (ii):
$$|F(y) - F(x)|\le T_F(x,y) = V(y) - V(x)\le V(\infty) - V(x).$$`,
          r`Dado $\varepsilon>0$ hay $X$ con $V(\infty) - V(x)<\varepsilon$ si $x>X$; entonces $|F(y) - F(x)|<\varepsilon$ para $X<x<y$. Por el criterio de Cauchy, $\lim_{x\to\infty}F(x)$ existe.`
        ] },

      { et: '3', titulo: r`El límite en $-\infty$`,
        pregunta: r`Probar que $\lim_{x\to-\infty}F(x)$ existe.`,
        herramientas: [
          { nombre: 'Criterio de Cauchy', md: r`El mismo, hacia $-\infty$.` }
        ],
        pasos: [
          r`Igual con $W(x) = T_F(x,0)$ para $x<0$: crece cuando $x$ decrece, está acotada por $\norm F_{TV(\R)}$ y tiene límite $W(-\infty)$; y para $x<y<0$,
$$|F(y) - F(x)|\le T_F(x,y) = W(x) - W(y)\le W(-\infty) - W(y).$$
Por Cauchy existe $\lim_{x\to-\infty}F(x)$.`
        ],
        nota: r`Otra vía, con el Teorema 3.3: $F(x) = F(0) + P_F(0,x) - N_F(0,x)$ para $x>0$ (lema 3.2), con $P_F(0,\cdot)$ y $N_F(0,\cdot)$ crecientes y acotadas por $\norm F_{TV(\R)}$; las dos tienen límite en $+\infty$, y $F$ también.` }
    ],
    cierre: r`Variación acotada en $\R$ obliga a $F$ a estabilizarse: lo que queda de variación «a la derecha de $x$», $V(\infty) - V(x)$, controla todas las oscilaciones posteriores.` },

  /* ------------------------------------------------------------ 8 */
  { n: 8,
    idea: r`$J$ suma $2^{-n}$ por cada racional $q_n\le x$. Entre dos puntos hay racionales: siempre crece. Cada $q_m$ aporta un salto de altura $2^{-m}$. Y $J$ es una **función de salto** del §3.4 (los saltos suman $1<\infty$), cuya derivada es $0$ c.t.p. por el Teorema 3.14.`,
    partes: [
      { et: '1', titulo: 'Bien definida y estrictamente creciente',
        pregunta: r`Ver que la serie converge y que $J(x)<J(y)$ si $0\le x<y\le1$.`,
        herramientas: [
          { nombre: r`Densidad de $\Q$`, md: r`Todo intervalo abierto no vacío contiene racionales.` }
        ],
        pasos: [
          r`Para cada $x$, $0\le J(x)\le\sum_{n\ge1}2^{-n} = 1$: la serie tiene términos positivos y converge. $J(0) = 0$ (ningún $q_n\le0$) y $J(1) = 1$.`,
          r`Si $0\le x<y\le1$, $J(y) - J(x) = \sum_{n:\,x<q_n\le y}2^{-n}$. El intervalo $(x,y)\cap(0,1)$ es abierto y no vacío, así que contiene algún $q_m$, y $J(y) - J(x)\ge2^{-m}>0$.`
        ] },

      { et: '2', titulo: 'Discontinua en cada racional',
        pregunta: r`Ver que $J$ es discontinua en cada $q_m$.`,
        herramientas: [
          { nombre: 'Límites laterales de una creciente', md: r`Existen $J(x^-)$ y $J(x^+)$, con $J(x^-)\le J(x)\le J(x^+)$; $J$ es continua en $x$ si y solo si coinciden.` }
        ],
        pasos: [
          r`Para todo $x<q_m$, el término $n = m$ está en la suma de $J(q_m) - J(x) = \sum_{x<q_n\le q_m}2^{-n}$, así que $J(q_m) - J(x)\ge2^{-m}$. Por tanto $J(q_m^-)\le J(q_m) - 2^{-m}<J(q_m)$: $J$ es discontinua en $q_m$.`,
          r`De hecho el salto es exactamente $2^{-m}$, y $J$ es continua por la derecha en todo punto y continua en los irracionales: $J(x+h) - J(x)$, que es $\sum_{x<q_n\le x+h}2^{-n}$, tiende a $0$ cuando $h\to0^+$, porque para cada $N$ los finitos $q_1,\dots,q_N$ quedan fuera de $(x,x+h]$ si $h$ es chico, y la cola $\sum_{n>N}2^{-n} = 2^{-N}$ es tan chica como se quiera. Lo mismo por la izquierda si $x\notin\Q$.`
        ] },

      { et: '3', titulo: r`$J' = 0$ c.t.p.`,
        pregunta: r`Probar que $J'$ existe y vale $0$ en casi todo punto.`,
        herramientas: [
          { ref: 'def-salto', md: r`$J_F = \sum_n\alpha_nj_n$, con $j_n = 0$ antes de $x_n$, $\theta_n$ en $x_n$ y $1$ después; los saltos cumplen $\sum\alpha_n<\infty$.` },
          { ref: 'teo-3.14', md: r`La función de salto de una creciente acotada tiene derivada $0$ c.t.p.` }
        ],
        pasos: [
          r`Con $j_n(x) = 1$ si $x\ge q_n$ y $0$ si $x<q_n$ (o sea, $\theta_n = 1$), se tiene exactamente $J = \sum_n2^{-n}j_n$: la función de salto con saltos $\alpha_n = 2^{-n}$ en los puntos $x_n = q_n$, y $\sum_n\alpha_n = 1<\infty$.`,
          r`$J$ es creciente y acotada en $[0,1]$, sus discontinuidades son los $q_n$ con saltos $2^{-n}$ (parte 2), y coincide con su propia función de salto. Por el teorema 3.14, $J'(x)$ existe y vale $0$ para casi todo $x$.`
        ],
        nota: r`En particular $\int_0^1J' = 0<1 = J(1) - J(0)$: ser estrictamente creciente no basta para el teorema fundamental del cálculo. La función de Cantor–Lebesgue es continua y no estrictamente creciente; esta es estrictamente creciente y no continua.` }
    ],
    cierre: r`Una función estrictamente creciente puede tener derivada nula en casi todo punto: toda la subida está concentrada en los saltos, que ocupan un conjunto numerable.` },

  /* ------------------------------------------------------------ 9 */
  { n: 9,
    idea: r`Es integración por partes: $F\varphi$ es absolutamente continua (producto de dos AC), su derivada es $F'\varphi + F\varphi'$ c.t.p., y el teorema fundamental del cálculo la integra a $F(b)\varphi(b) - F(a)\varphi(a) = 0$, porque $\varphi$ se anula cerca de los extremos.`,
    partes: [
      { et: '1', titulo: r`$F\varphi$ es absolutamente continua`,
        pregunta: r`Probar que el producto $F\varphi$ es absolutamente continuo en $[a,b]$.`,
        herramientas: [
          { ref: 'def-ac', md: r`$\forall\varepsilon\ \exists\delta$: $\sum(b_k - a_k)<\delta$ con intervalos disjuntos $\Rightarrow\sum|F(b_k) - F(a_k)|<\varepsilon$.` },
          { nombre: 'Valor medio', md: r`Si $\varphi\in C^1([a,b])$, $|\varphi(x) - \varphi(y)|\le\norm{\varphi'}_\infty|x - y|$: Lipschitz, luego absolutamente continua.` }
        ],
        pasos: [
          r`$F$ y $\varphi$ son continuas en el compacto $[a,b]$: hay $M>0$ con $|F|\le M$ y $|\varphi|\le M$. Y $\varphi$ es Lipschitz, luego absolutamente continua.`,
          r`Para $x,y\in[a,b]$,
$$|F\varphi(x) - F\varphi(y)|\le|F(x) - F(y)|\,|\varphi(x)| + |F(y)|\,|\varphi(x) - \varphi(y)|\le M\big(|F(x) - F(y)| + |\varphi(x) - \varphi(y)|\big).$$`,
          r`Dado $\varepsilon>0$, sea $\delta>0$ el menor de los que da la continuidad absoluta de $F$ y de $\varphi$ para $\varepsilon/2M$. Si $\sum_k(b_k - a_k)<\delta$, sumando la desigualdad anterior, $\sum_k|F\varphi(b_k) - F\varphi(a_k)|<\varepsilon$.`
        ] },

      { et: '2', titulo: 'Su derivada, e integrabilidad',
        pregunta: r`Ver que $(F\varphi)' = F'\varphi + F\varphi'$ c.t.p. y que $F'\varphi$ y $F\varphi'$ son integrables.`,
        herramientas: [
          { ref: 'teo-3.11', md: r`Si $F$ es AC, $F'$ existe c.t.p. y es integrable.` },
          { nombre: 'Regla del producto', md: r`Si $F$ y $\varphi$ son derivables en $x$, $(F\varphi)'(x) = F'(x)\varphi(x) + F(x)\varphi'(x)$.` }
        ],
        pasos: [
          r`Por el teorema 3.11, $F'$ existe c.t.p. y es integrable; $\varphi$ es derivable en todo punto. Por la regla del producto, $(F\varphi)' = F'\varphi + F\varphi'$ en casi todo punto.`,
          r`$|F'\varphi|\le M|F'|$, integrable; $F\varphi'$ es continua en $[a,b]$, luego acotada e integrable. (Ambas son medibles: $F'$ es límite c.t.p. de cocientes incrementales, que son continuos.)`
        ] },

      { et: '3', titulo: 'Teorema fundamental y conclusión',
        pregunta: r`Concluir que $\int_a^bF'\varphi = -\int_a^bF\varphi'$.`,
        herramientas: [
          { ref: 'teo-3.11', md: r`Si $G$ es AC en $[a,b]$, $\int_a^bG' = G(b) - G(a)$.` },
          { nombre: r`Soporte compacto en $(a,b)$`, md: r`$\varphi = 0$ fuera de un compacto $K\subset(a,b)$; en particular $\varphi(a) = \varphi(b) = 0$.` }
        ],
        pasos: [
          r`Por el teorema 3.11 aplicado a $G = F\varphi$ y la parte 2,
$$\int_a^b\big(F'\varphi + F\varphi'\big)\,dx = F(b)\varphi(b) - F(a)\varphi(a) = 0.$$`,
          r`Como las dos funciones son integrables, por linealidad $\int_a^bF'\varphi\,dx = -\int_a^bF\varphi'\,dx$.`
        ] }
    ],
    cierre: r`Es la fórmula que define la **derivada débil**: para $F$ absolutamente continua, la derivada débil es la derivada c.t.p. $F'$. Si $\varphi$ no se anula en los extremos aparecen los términos de borde $F(b)\varphi(b) - F(a)\varphi(a)$ (Examen 2021, P2).` },

  /* ------------------------------------------------------------ 10 */
  { n: 10,
    idea: r`Cada $x$ con $D^+F(x)>\lambda$ tiene a su derecha un intervalo donde $F$ sube más que $\lambda$ por unidad de largo; agrandándolo un poco hacia la izquierda sigue valiendo (porque $F$ crece) y queda un intervalo **abierto** que contiene a $x$. El lema de cubrimiento de Vitali (con $d = 1$) elige unos disjuntos que cubren un tercio, y en intervalos disjuntos las subidas de una creciente suman a lo más $F(b) - F(a)$. Sale $C = 3$.`,
    partes: [
      { et: '1', titulo: 'El conjunto es medible',
        pregunta: r`Ver que $E_\lambda = \{x\in(a,b) : D^+F(x)>\lambda\}$ es medible (para poder aproximarlo por compactos).`,
        herramientas: [
          { nombre: 'Las monótonas son medibles', md: r`Si $F$ es creciente, $\{F>c\}$ es un intervalo: $F$ es medible Borel, y también $x\mapsto F(x+h)$.` },
          { nombre: 'Supremos numerables', md: r`El supremo y el límite de una sucesión de funciones medibles son medibles.` }
        ],
        pasos: [
          r`Se extiende $F$ con $F(t) = F(b)$ para $t>b$ (no cambia $D^+F$ en $(a,b)$). Para cada $h>0$, $x\mapsto\frac{F(x+h) - F(x)}h$ es medible.`,
          r`En
$$D^+F(x) = \lim_n\sup_{0<h<1/n}\frac{F(x+h) - F(x)}h$$
basta tomar $h$ **racional**: si $0<h<h'<\frac1n$, como $F$ crece,
$$\frac{F(x+h') - F(x)}{h'}\ge\frac h{h'}\cdot\frac{F(x+h) - F(x)}h,$$
y $\frac h{h'}\to1$ cuando $h'\downarrow h$. Así $D^+F$ es límite de supremos numerables de funciones medibles: es medible, y $E_\lambda$ también.`
        ] },

      { et: '2', titulo: 'Un intervalo abierto por cada punto',
        pregunta: r`Para cada $x\in E_\lambda$, encontrar un intervalo abierto $I_x\ni x$, contenido en $(a,b)$, en cuyos extremos $F$ sube más que $\lambda\,m(I_x)$.`,
        herramientas: [
          { nombre: 'Números de Dini', md: r`$D^+F(x) = \limsup_{h\to0^+}\frac{F(x+h) - F(x)}h$: si es $>\lambda$, hay $h>0$ **arbitrariamente pequeños** con cociente $>\lambda$.` }
        ],
        pasos: [
          r`Como $D^+F(x)>\lambda$, hay $h>0$ con $x + h<b$ y $F(x+h) - F(x)>\lambda h$. Como la desigualdad es estricta, hay $0<\eta<x - a$ con $F(x+h) - F(x)>\lambda(h + \eta)$.`,
          r`Sea $I_x = (x - \eta,x + h)\subset(a,b)$. Como $F$ crece, $F(x - \eta)\le F(x)$, y
$$F(x+h) - F(x - \eta)\ge F(x+h) - F(x)>\lambda(h + \eta) = \lambda\,m(I_x).$$`
        ] },

      { et: '3', titulo: 'Vitali en una dimensión',
        pregunta: r`Si $K\subset E_\lambda$ es compacto, probar que $m(K)\le\frac{3\,(F(b) - F(a))}\lambda$.`,
        herramientas: [
          { ref: 'lema-1.2', md: r`De finitas bolas (en $\R$, intervalos abiertos) se eligen unas disjuntas con $m\big(\bigcup_\ell B_\ell\big)\le3^d\sum_jm(B_{i_j})$.` },
          { nombre: 'Subidas en intervalos disjuntos', md: r`Si $F$ crece y $(\alpha_1,\beta_1),\dots,(\alpha_k,\beta_k)\subset(a,b)$ son disjuntos, $\sum_i\big(F(\beta_i) - F(\alpha_i)\big)\le F(b) - F(a)$.` }
        ],
        pasos: [
          r`Los $I_x$, $x\in K$, cubren $K$; hay un subcubrimiento finito, y el lema 1.2 con $d = 1$ da intervalos disjuntos $J_i = (\alpha_i,\beta_i)$, $i = 1,\dots,k$, entre ellos, con
$$m(K)\le m\Big(\bigcup_\ell I_{x_\ell}\Big)\le3\sum_{i=1}^km(J_i)<\frac3\lambda\sum_{i=1}^k\big(F(\beta_i) - F(\alpha_i)\big).$$`,
          r`Ordenando los $J_i$ de izquierda a derecha, $a\le\alpha_1<\beta_1\le\alpha_2<\dots<\beta_k\le b$, y como $F$ crece, los huecos aportan $F(\alpha_{i+1}) - F(\beta_i)\ge0$:
$$\sum_i\big(F(\beta_i) - F(\alpha_i)\big)\le F(\beta_k) - F(\alpha_1)\le F(b) - F(a).$$`,
          r`Luego $m(K)\le\frac{3\,(F(b) - F(a))}\lambda$ para todo compacto $K\subset E_\lambda$.`
        ] },

      { et: '4', titulo: r`Conclusión: $C = 3$`,
        pregunta: r`Pasar de los compactos a $E_\lambda$.`,
        herramientas: [
          { nombre: 'Regularidad interior (Cap. 1)', md: r`Si $E$ es medible, $m(E) = \sup\{m(K) : K\subset E\text{ compacto}\}$.` }
        ],
        pasos: [
          r`Como $E_\lambda$ es medible (parte 1),
$$m(E_\lambda) = \sup_Km(K)\le\frac{3\,(F(b) - F(a))}\lambda:$$
vale la desigualdad con $C = 3$.`
        ],
        nota: r`Si $F$ es **continua**, el sol naciente da $C = 1$: $E_\lambda$ está dentro del conjunto en sombra de $G(x) = F(x) - \lambda x$, y el corolario 3.6 da
$$m(E_\lambda)\le\sum_k(b_k - a_k)\le\frac1\lambda\sum_k\big(F(b_k) - F(a_k)\big)\le\frac{F(b) - F(a)}\lambda.$$
Es el paso (i) de la prueba del Teorema 3.4. Sin continuidad el sol naciente no se puede usar; Vitali no la necesita.` }
    ],
    cierre: r`Es la desigualdad de tipo débil de las funciones crecientes, y la constante $3$ es la misma $3^d$ del lema de Vitali, en $d = 1$. Con ella, $D^+F<\infty$ c.t.p. para toda creciente, sea continua o no.` },

  /* ------------------------------------------------------------ 11 */
  { n: 11,
    idea: r`(a) Un nulo cabe en un abierto de medida $<\delta$, unión de intervalos disjuntos; la imagen de cada uno es un intervalo de largo $|F(d_k) - F(c_k)|$, y la continuidad absoluta suma esos largos a menos de $\varepsilon$. (b) Medible = $F_\sigma$ más nulo: la imagen de un compacto es compacta, y la de un nulo es nula por (a). (c) Se sube por la escalera de la sugerencia —intervalos, abiertos, $G_\delta$, nulos— con el teorema fundamental del cálculo y el hecho de que una creciente lleva intervalos disjuntos en intervalos que solo se tocan en los extremos.`,
    partes: [
      { et: '(a)', titulo: 'Lleva nulos en nulos',
        pregunta: r`Si $E\subset[a,b]$ y $m(E) = 0$, probar que $m(F(E)) = 0$.`,
        herramientas: [
          { ref: 'def-ac', md: r`$\forall\varepsilon\ \exists\delta$: intervalos disjuntos con $\sum(b_k - a_k)<\delta$ $\Rightarrow$ $\sum|F(b_k) - F(a_k)|<\varepsilon$.` },
          { nombre: 'Nulos y abiertos (Cap. 1)', md: r`Si $m(E) = 0$, para todo $\delta>0$ hay un abierto $O\supset E$ con $m(O)<\delta$; y todo abierto de $\R$ es unión numerable de intervalos abiertos disjuntos.` },
          { nombre: 'Imagen de un intervalo', md: r`Si $F$ es continua, $F([\alpha,\beta])$ es el intervalo compacto entre su mínimo y su máximo (Weierstrass y valor intermedio).` }
        ],
        pasos: [
          r`Sea $\varepsilon>0$ y $\delta$ el de la continuidad absoluta para $\varepsilon$. Como $m(E\cap(a,b)) = 0$, hay un abierto $O$ con $E\cap(a,b)\subset O\subset(a,b)$ y $m(O)<\delta$; $O = \bigcup_k(a_k,b_k)$ con intervalos disjuntos.`,
          r`En $[a_k,b_k]$, $F$ alcanza su mínimo y su máximo en puntos $c_k,d_k$, y $F([a_k,b_k])$ es el intervalo entre $F(c_k)$ y $F(d_k)$: $m(F([a_k,b_k])) = |F(d_k) - F(c_k)|$.`,
          r`Los intervalos abiertos de extremos $c_k$ y $d_k$ están dentro de los $(a_k,b_k)$: son disjuntos y de largo total $\le m(O)<\delta$. Por la continuidad absoluta, $\sum_{k\le N}|F(d_k) - F(c_k)|<\varepsilon$ para todo $N$, así que $\sum_km(F([a_k,b_k]))\le\varepsilon$.`,
          r`Como $F(E)$ está contenido en $\bigcup_kF([a_k,b_k])\cup\{F(a),F(b)\}$, se tiene $m_*(F(E))\le\varepsilon$. Siendo $\varepsilon$ arbitrario, $m_*(F(E)) = 0$: $F(E)$ es medible y nulo.`
        ] },

      { et: '(b)', titulo: 'Lleva medibles en medibles',
        pregunta: r`Si $E\subset[a,b]$ es medible, probar que $F(E)$ es medible.`,
        herramientas: [
          { nombre: r`Medible = $F_\sigma$ + nulo (Cap. 1)`, md: r`Si $E$ es medible, hay un $F_\sigma$, $H = \bigcup_jC_j\subset E$ con $C_j$ cerrados, tal que $m(E\setminus H) = 0$.` },
          { nombre: 'Imagen continua de un compacto', md: r`Es compacta, luego cerrada y medible.` }
        ],
        pasos: [
          r`Sea $H = \bigcup_jC_j\subset E$ un $F_\sigma$ con $m(E\setminus H) = 0$. Cada $C_j\subset[a,b]$ es cerrado y acotado: compacto.`,
          r`$F(C_j)$ es compacto, luego medible, y $F(H) = \bigcup_jF(C_j)$ es medible. Por (a), $F(E\setminus H)$ es nulo, luego medible.`,
          r`Así $F(E) = F(H)\cup F(E\setminus H)$ es medible.`
        ] },

      { et: '(c)', titulo: r`$m(F(E)) = \int_EF'$ si $F$ es creciente`,
        pregunta: r`Con $F$ creciente y absolutamente continua, probar la identidad para todo $E\subset[a,b]$ medible, por etapas: intervalos, abiertos, $G_\delta$, nulos.`,
        herramientas: [
          { ref: 'teo-3.11', md: r`Si $F$ es AC, $F'\in L^1$ y $F(d) - F(c) = \int_c^dF'$; si además crece, $F'\ge0$ c.t.p.` },
          { nombre: 'Continuidad de la medida y TCD', md: r`$A_n\searrow A$ con $m(A_1)<\infty\Rightarrow m(A_n)\to m(A)$; si $E_n\searrow E$, $\int_{E_n}F'\to\int_EF'$ (dominada por $F'\in L^1$).` },
          { nombre: r`Medible = $G_\delta$ − nulo (Cap. 1)`, md: r`Si $E$ es medible, hay un $G_\delta$, $G\supset E$, con $m(G\setminus E) = 0$.` }
        ],
        pasos: [
          r`**Intervalos.** Si $[c,d]\subset[a,b]$, como $F$ es continua y creciente, $F([c,d]) = [F(c),F(d)]$, y por el teorema 3.11, $m(F([c,d])) = F(d) - F(c)$, que es $\int_c^dF'$. Si el intervalo es abierto o semiabierto, su imagen difiere de $[F(c),F(d)]$ a lo más en los extremos: la misma medida.`,
          r`**Abiertos** (relativos a $[a,b]$): $O = \bigcup_kI_k$, intervalos disjuntos de extremos $c_k<d_k$. Como $F$ crece, si $I_k$ está a la izquierda de $I_l$ entonces $F(d_k)\le F(c_l)$: las imágenes $F(I_k)\subset[F(c_k),F(d_k)]$ se cortan a lo más en un punto. Por tanto
$$m(F(O)) = \sum_km(F(I_k)) = \sum_k\int_{I_k}F' = \int_OF'.$$`,
          r`**$G_\delta$.** Sea $G = \bigcap_nO_n$ con $O_n$ abiertos relativos, que se pueden tomar decrecientes ($O_1\cap\dots\cap O_n$ sigue siendo abierto). Siempre $F(G)\subset\bigcap_nF(O_n)$. Si $y\in\bigcap_nF(O_n)\setminus F(G)$, el conjunto $F^{-1}(y)$ es un intervalo cerrado $[s,t]$ que corta a todos los $O_n$ pero no a $G$; si fuera $s = t$, ese punto estaría en todos los $O_n$, o sea en $G$. Luego $s<t$: $F$ vale $y$ en un intervalo no degenerado. Esos intervalos son disjuntos y cada uno contiene un racional: hay a lo sumo numerables tales $y$.`,
          r`Entonces $m(F(G)) = m\big(\bigcap_nF(O_n)\big)$, que es $\lim_nm(F(O_n))$ (son decrecientes y $m(F(O_1))\le F(b) - F(a)<\infty$), y por la etapa anterior y convergencia dominada, $\lim_n\int_{O_n}F' = \int_GF'$.`,
          r`**Nulos.** Si $m(Z) = 0$, por (a) $m(F(Z)) = 0 = \int_ZF'$.`,
          r`**Medibles.** Sea $G\supset E$ un $G_\delta$ con $m(G\setminus E) = 0$ (cortado con $[a,b]$, que también es un $G_\delta$). Entonces $F(E)\subset F(G)$ y $F(G)\subset F(E)\cup F(G\setminus E)$, donde el último es nulo por (a). Así
$$m(F(E)) = m(F(G)) = \int_GF' = \int_EF' + \int_{G\setminus E}F' = \int_EF'.$$`
        ],
        nota: r`Sin monotonía la identidad falla: $F(x) = x^2$ en $[-1,1]$ y $E = [-1,1]$ dan $m(F(E)) = 1$ pero $\int_EF' = 0$. Lo que sí sigue valiendo es $m(F(E))\le\int_E|F'|$.` }
    ],
    cierre: r`La propiedad (a) —llevar nulos en nulos— se llama **propiedad (N) de Lusin**. La función de Cantor–Lebesgue no la tiene: lleva el conjunto de Cantor, nulo, sobre $[0,1]$. Es otra manera de ver que no es absolutamente continua.` },

  /* ------------------------------------------------------------ 12 */
  { n: 12,
    idea: r`(a) Lipschitz $\Rightarrow$ AC con $\delta = \varepsilon/M$, y el cociente incremental acotado por $M$ acota la derivada; al revés, el teorema fundamental del cálculo integra la cota. (b) Una Lipschitz multiplica las sumas de la definición de AC por una constante. Para el contraejemplo hace falta una $G$ que **no** sea Lipschitz —$\sqrt y$, con pendiente infinita en $0$— compuesta con una $F$ que vuelva a $0$ infinitas veces oscilando: $x^2\cos^2(\pi/x)$.`,
    partes: [
      { et: '(a)', titulo: r`Lipschitz $\iff$ AC con $|F'|\le M$`,
        pregunta: r`Probar que $F$ es Lipschitz con constante $M$ si y solo si $F$ es absolutamente continua y $|F'|\le M$ c.t.p.`,
        herramientas: [
          { ref: 'def-ac', md: r`$\forall\varepsilon\ \exists\delta$: intervalos disjuntos con $\sum(b_k - a_k)<\delta$ $\Rightarrow$ $\sum|F(b_k) - F(a_k)|<\varepsilon$.` },
          { ref: 'teo-3.11', md: r`Si $F$ es AC, $F'$ existe c.t.p., es integrable y $F(y) - F(x) = \int_x^yF'$.` }
        ],
        pasos: [
          r`**($\Rightarrow$)** Si $|F(x) - F(y)|\le M|x - y|$ con $M>0$ (si $M = 0$, $F$ es constante): dado $\varepsilon>0$, con $\delta = \varepsilon/M$, si $\sum_k(b_k - a_k)<\delta$ entonces
$$\sum_k|F(b_k) - F(a_k)|\le M\sum_k(b_k - a_k)<\varepsilon:$$
$F$ es absolutamente continua.`,
          r`Por el teorema 3.11, $F'(x)$ existe para c.t.p. $x$, y en esos puntos
$$|F'(x)| = \lim_{h\to0}\frac{|F(x+h) - F(x)|}{|h|}\le M.$$`,
          r`**($\Leftarrow$)** Si $F$ es AC y $|F'|\le M$ c.t.p., por el teorema 3.11, para $x<y$ en $[a,b]$,
$$|F(y) - F(x)| = \Big|\int_x^yF'(t)\,dt\Big|\le\int_x^y|F'(t)|\,dt\le M(y - x).$$`
        ],
        nota: r`La continuidad absoluta en ($\Leftarrow$) no sobra: la función de Cantor–Lebesgue tiene $|F'| = 0\le M$ c.t.p. y no es Lipschitz.` },

      { et: '(b)', titulo: r`$G\circ F$ es AC si $G$ es Lipschitz; un contraejemplo si no`,
        pregunta: r`Probar que $G\circ F$ es AC si $G$ es Lipschitz, y dar dos AC cuya composición no lo sea.`,
        herramientas: [
          { ref: 'def-ac', md: r`La definición, aplicada a $F$ con $\varepsilon/L$.` },
          { nombre: 'AC implica variación acotada', md: r`Toda AC en $[a,b]$ es de variación acotada: si una función no es de variación acotada, no es AC.` },
          { ref: 'teo-3.11', md: r`Recíproco: si $g\in L^1([a,b])$, $x\mapsto\int_a^xg$ es AC.` }
        ],
        pasos: [
          r`**$G\circ F$ es AC.** Sea $L>0$ la constante de Lipschitz de $G$ y $\varepsilon>0$, y $\delta$ el de la continuidad absoluta de $F$ para $\varepsilon/L$. Si $\sum_k(b_k - a_k)<\delta$,
$$\sum_k|G(F(b_k)) - G(F(a_k))|\le L\sum_k|F(b_k) - F(a_k)|<\varepsilon.$$`,
          r`**El ejemplo.** En $[0,1]$ sean $F(x) = x^2\cos^2(\pi/x)$, $F(0) = 0$, y $G(y) = \sqrt y$. $F$ es derivable en todo punto: $F'(0) = \lim_{h\to0}h\cos^2(\pi/h) = 0$ y, si $x>0$,
$$F'(x) = 2x\cos^2(\pi/x) + \pi\sin(2\pi/x),$$
así que $|F'|\le2 + \pi$; por el valor medio $F$ es Lipschitz y, por (a), absolutamente continua. Además $0\le F\le1$.`,
          r`$G$ es absolutamente continua en $[0,1]$: $G(y) = \int_0^y\frac{dt}{2\sqrt t}$, con $\int_0^1\frac{dt}{2\sqrt t} = 1<\infty$, y la integral indefinida de una integrable es AC (teorema 3.11).`,
          r`Pero $G(F(x)) = x\,|\cos(\pi/x)|$ no es de variación acotada: en $x = \frac1n$ vale $\frac1n$, y en $y_n = \frac2{2n+1}$, que está entre $\frac1{n+1}$ y $\frac1n$, vale $0$. Con la partición formada por estos puntos,
$$T_{G\circ F}(0,1)\ge\sum_{n=1}^{N-1}\Big(\frac1n + \frac1{n+1}\Big)\to\infty.$$
Luego $G\circ F$ no es de variación acotada, y por tanto no es absolutamente continua.`
        ],
        nota: r`Lo que se rompe: $G$ no es Lipschitz cerca de $0$ ($G'(y) = \frac1{2\sqrt y}\to\infty$) y $F$ vuelve a $0$ infinitas veces; la composición agranda oscilaciones chicas de $F$ hasta hacerlas de tamaño $\frac1n$.` }
    ],
    cierre: r`(a) es la caracterización útil de las Lipschitz en una variable: **AC con derivada acotada**. De ahí sale, por ejemplo, que una Lipschitz es derivable c.t.p., que es lo que se usa recta por recta en el Examen 2020, P2.` },

  /* ------------------------------------------------------------ 13 */
  { n: 13,
    idea: r`(a) $\overline{\mathcal M}$ está dentro de toda σ-álgebra que contenga a $\mathcal M$ y a los subconjuntos de nulos, y ella misma es una σ-álgebra: las uniones juntan las partes nulas, y los complementos salen con la fórmula de la indicación. (b) $\overline\mu$ está bien definida porque dos escrituras $E\cup Z = E'\cup Z'$ difieren en un nulo; la aditividad numerable pasa de $\mu$ a $\overline\mu$, y la completitud es que un subconjunto de un nulo es de la forma $\emptyset\cup Z$.`,
    partes: [
      { et: '(a)', titulo: r`$\overline{\mathcal M}$ es la menor σ-álgebra que contiene a $\mathcal M$ y a los subconjuntos de nulos`,
        pregunta: r`Con $\mathcal N$ la colección de los $Z\subset F$ con $F\in\mathcal M$ y $\mu(F) = 0$, probar que $\overline{\mathcal M}$ es una σ-álgebra y que $\overline{\mathcal M} = \sigma(\mathcal M\cup\mathcal N)$.`,
        herramientas: [
          { ref: 'c6-def-sigma-algebra', md: r`No vacía, cerrada por complementos y por uniones (e intersecciones) numerables.` },
          { nombre: 'Subaditividad numerable', md: r`$\mu\big(\bigcup_jF_j\big)\le\sum_j\mu(F_j)$: una unión numerable de nulos es nula.` }
        ],
        pasos: [
          r`**Contiene a $\mathcal M$ y a $\mathcal N$.** Si $E\in\mathcal M$, $E = E\cup\emptyset$, con $\emptyset\subset\emptyset\in\mathcal M$ nulo. Si $Z\in\mathcal N$, $Z = \emptyset\cup Z$. En particular, $\overline{\mathcal M}$ no es vacía.`,
          r`**Uniones numerables.** Si $E_j\cup Z_j\in\overline{\mathcal M}$ con $Z_j\subset F_j$, $\mu(F_j) = 0$, entonces $\bigcup_j(E_j\cup Z_j)$ es $\big(\bigcup_jE_j\big)\cup\big(\bigcup_jZ_j\big)$, con $\bigcup_jE_j\in\mathcal M$ y $\bigcup_jZ_j\subset\bigcup_jF_j\in\mathcal M$, de medida $\le\sum_j\mu(F_j) = 0$.`,
          r`**Complementos.** Sea $E_1 = E\cup Z$ con $Z\subset F$, $E,F\in\mathcal M$, $\mu(F) = 0$. Se puede suponer $E\cap F = \emptyset$: cambiando $F$ por $F\setminus E$ y $Z$ por $Z\setminus E$, $E_1$ no cambia. Entonces
$$E_1^c = (E\cup F)^c\cup(F\setminus Z):$$
un punto fuera de $E\cup Z$, o está fuera de $E\cup F$, o está en $F\setminus Z$; y los puntos de $F\setminus Z$ no están ni en $E$ (porque $E\cap F = \emptyset$) ni en $Z$. Como $(E\cup F)^c\in\mathcal M$ y $F\setminus Z\subset F$, $E_1^c\in\overline{\mathcal M}$. Las intersecciones numerables salen por De Morgan.`,
          r`**Es la menor.** Toda σ-álgebra $\Sigma$ que contenga a $\mathcal M$ y a $\mathcal N$ contiene las uniones $E\cup Z$: $\overline{\mathcal M}\subset\Sigma$. Como $\overline{\mathcal M}$ es una σ-álgebra que contiene a ambas, $\overline{\mathcal M} = \sigma(\mathcal M\cup\mathcal N)$.`
        ],
        nota: r`Sin suponer $E\cap F = \emptyset$ la fórmula de la indicación puede fallar: si $x\in E\cap F$ y $x\notin Z$, entonces $x\in F\setminus Z$ pero $x\in E_1$. La versión que vale siempre es $E_1^c = (E\cup F)^c\cup\big(F\setminus(E\cup Z)\big)$.` },

      { et: '(b)', titulo: r`$\overline\mu$ es una medida completa`,
        pregunta: r`Probar que $\overline\mu$ está bien definida, que es una medida en $\overline{\mathcal M}$ que extiende a $\mu$, y que es completa.`,
        herramientas: [
          { ref: 'c6-def-medida', md: r`$\mu(\emptyset) = 0$ y aditividad numerable para familias disjuntas.` },
          { ref: 'c6-def-completo', md: r`Todo subconjunto de un conjunto de medida cero es medible.` }
        ],
        pasos: [
          r`**Bien definida.** Si $E\cup Z = E'\cup Z'$ con $Z\subset F$ y $Z'\subset F'$ nulos, entonces $E\subset E'\cup Z'\subset E'\cup F'$ y $\mu(E)\le\mu(E') + \mu(F') = \mu(E')$. Por simetría $\mu(E) = \mu(E')$: el valor $\overline\mu(E\cup Z) = \mu(E)$ no depende de la escritura.`,
          r`**Medida.** $\overline\mu(\emptyset) = \mu(\emptyset) = 0$. Si los $E_j\cup Z_j$ son disjuntos, también lo son los $E_j$, y $\bigcup_j(E_j\cup Z_j) = \big(\bigcup_jE_j\big)\cup Z$ con $Z = \bigcup_jZ_j$ dentro de un nulo. Así
$$\overline\mu\Big(\bigcup_j(E_j\cup Z_j)\Big) = \mu\Big(\bigcup_jE_j\Big) = \sum_j\mu(E_j) = \sum_j\overline\mu(E_j\cup Z_j).$$
Y $\overline\mu = \mu$ en $\mathcal M$: extiende a $\mu$.`,
          r`**Completa.** Si $A\subset B\in\overline{\mathcal M}$ con $\overline\mu(B) = 0$: $B = E\cup Z$ con $\mu(E) = 0$ y $Z\subset F$, $\mu(F) = 0$. Entonces $A\subset E\cup F\in\mathcal M$, que es nulo, y $A = \emptyset\cup A\in\overline{\mathcal M}$.`
        ] }
    ],
    cierre: r`La compleción agrega exactamente lo que falta para que «subconjunto de un nulo» implique «medible». La medida de Lebesgue es la compleción de su restricción a los borelianos, y la extensión de Hahn–Kolmogorov a los conjuntos Carathéodory-medibles ya es completa.` },

  /* ------------------------------------------------------------ 14 */
  { n: 14,
    idea: r`(a) y (b): la definición de $\mu_*$ da cubrimientos casi óptimos por conjuntos de $\mathcal A$; su unión aproxima $E$ desde fuera. Para (a) se intersecan numerables de esas uniones (y la σ-finitud trocea $X$); para (b) se corta la unión en una finita (continuidad de la medida). (c): como $F\in\mathcal A$ es medible, la condición de Carathéodory para $E$ difiere de la de $F$ en a lo más $2\mu_*(E\,\Delta\,F)$.`,
    partes: [
      { et: '(a)', titulo: r`Un $F\in\sigma(\mathcal A)$ que contiene a $E$ con diferencia nula`,
        pregunta: r`Si $E\in\mathcal M$, encontrar $F\in\sigma(\mathcal A)$ con $E\subset F$ y $\mu(F\setminus E) = 0$.`,
        herramientas: [
          { ref: 'c6-lema-1.4', md: r`$\mu_*(E)$ es el ínfimo de $\sum_j\mu_0(E_j)$ sobre los cubrimientos $E\subset\bigcup_jE_j$ con $E_j\in\mathcal A$; $\mu_* = \mu_0$ en $\mathcal A$, y $\mathcal A$ es medible.` },
          { ref: 'c6-prop-1.6', md: r`Hay $E_2\in\mathcal A_{\sigma\delta}$ con $E\subset E_2$ y $\mu_*(E_2) = \mu_*(E)$.` },
          { nombre: 'σ-finitud', md: r`$X = \bigcup_kX_k$ con $X_k\in\mathcal A$ y $\mu_0(X_k)<\infty$.` }
        ],
        pasos: [
          r`**Notación.** $\mu_*$ es la medida exterior del lema 1.4, $\mathcal M$ la σ-álgebra de los conjuntos Carathéodory-medibles y $\mu = \mu_*$ en $\mathcal M$ (teorema 1.5). Los conjuntos de $\mathcal A$, y por tanto los de $\sigma(\mathcal A)$, están en $\mathcal M$.`,
          r`**Caso $\mu(E)<\infty$.** Para cada $n$ hay $E^n_j\in\mathcal A$ con $E\subset\bigcup_jE^n_j$ y $\sum_j\mu_0(E^n_j)<\mu(E) + \frac1n$. Sea $F_n = \bigcup_jE^n_j\in\sigma(\mathcal A)$; por subaditividad, $\mu(F_n)\le\sum_j\mu_0(E^n_j)<\mu(E) + \frac1n$.`,
          r`Sea $F = \bigcap_nF_n\in\sigma(\mathcal A)$. Entonces $E\subset F$ y $\mu(E)\le\mu(F)\le\mu(E) + \frac1n$ para todo $n$: $\mu(F) = \mu(E)$, y como es finito, $\mu(F\setminus E) = \mu(F) - \mu(E) = 0$. (Es la proposición 1.6.)`,
          r`**Caso general.** Sea $X = \bigcup_kX_k$ con $X_k\in\mathcal A$ y $\mu_0(X_k)<\infty$. Cada $E\cap X_k\in\mathcal M$ tiene medida finita; por el caso anterior hay $F_k\in\sigma(\mathcal A)$ con $E\cap X_k\subset F_k$ y $\mu\big(F_k\setminus(E\cap X_k)\big) = 0$. Con $F = \bigcup_kF_k\in\sigma(\mathcal A)$: $E\subset F$ y $F\setminus E\subset\bigcup_k\big(F_k\setminus(E\cap X_k)\big)$, de medida $0$.`
        ],
        nota: r`La σ-finitud solo se usa en el caso general, para trocear $X$ en pedazos donde el argumento de medida finita funciona.` },

      { et: '(b)', titulo: r`Un $F\in\mathcal A$ con $\mu(E\,\Delta\,F)<\epsilon$`,
        pregunta: r`Si $E\in\mathcal M$ con $\mu(E)<\infty$ y $\epsilon>0$, encontrar $F\in\mathcal A$ con $\mu(E\,\Delta\,F)<\epsilon$.`,
        herramientas: [
          { ref: 'c6-lema-1.4', md: r`La definición de $\mu_*$ con cubrimientos por conjuntos de $\mathcal A$.` },
          { nombre: 'Continuidad por abajo', md: r`$G_N\nearrow G\Rightarrow\mu(G_N)\to\mu(G)$; si $\mu(G)<\infty$, $\mu(G\setminus G_N)\to0$.` },
          { nombre: 'Diferencia simétrica', md: r`$E\,\Delta\,F = (E\setminus F)\cup(F\setminus E)$.` }
        ],
        pasos: [
          r`Hay $E_j\in\mathcal A$ con $E\subset G = \bigcup_jE_j$ y $\sum_j\mu_0(E_j)<\mu(E) + \frac\epsilon2$. Entonces $\mu(G)\le\sum_j\mu_0(E_j)<\infty$ y $\mu(G\setminus E) = \mu(G) - \mu(E)<\frac\epsilon2$.`,
          r`Sea $G_N = \bigcup_{j\le N}E_j\in\mathcal A$. Como $G_N\nearrow G$ y $\mu(G)<\infty$, hay $N$ con $\mu(G\setminus G_N)<\frac\epsilon2$.`,
          r`Con $F = G_N\in\mathcal A$: como $E\subset G$, se tiene $E\setminus F\subset G\setminus G_N$ y $F\setminus E\subset G\setminus E$. Luego
$$\mu(E\,\Delta\,F)\le\mu(G\setminus G_N) + \mu(G\setminus E)<\epsilon.$$`
        ],
        nota: r`Aquí no hace falta la σ-finitud: basta $\mu(E)<\infty$. Es la misma jugada del Examen 2021, P3, en $\R$ y con intervalos $(a,b]$.` },

      { et: '(c)', titulo: r`Si $E$ se aproxima por $\mathcal A$, es medible`,
        pregunta: r`Si para todo $\epsilon>0$ hay $F\in\mathcal A$ con $\mu_*(E\,\Delta\,F)<\epsilon$, probar que $E\in\mathcal M$.`,
        herramientas: [
          { ref: 'c6-def-caratheodory', md: r`Basta probar $\mu_*(A)\ge\mu_*(A\cap E) + \mu_*(A\setminus E)$ para todo $A\subset X$.` },
          { ref: 'c6-lema-1.4', md: r`(ii): los conjuntos de $\mathcal A$ son medibles.` },
          { nombre: r`Subaditividad de $\mu_*$`, md: r`$A\subset B\cup C\Rightarrow\mu_*(A)\le\mu_*(B) + \mu_*(C)$.` }
        ],
        pasos: [
          r`Sea $A\subset X$, $\epsilon>0$ y $F\in\mathcal A$ con $\mu_*(E\,\Delta\,F)<\epsilon$. Por el lema 1.4, $F$ es medible:
$$\mu_*(A) = \mu_*(A\cap F) + \mu_*(A\setminus F).$$`,
          r`Como $A\cap E\subset(A\cap F)\cup(E\setminus F)$ y $A\setminus E\subset(A\setminus F)\cup(F\setminus E)$, y las dos diferencias están en $E\,\Delta\,F$,
$$\mu_*(A\cap E)\le\mu_*(A\cap F) + \epsilon,\qquad\mu_*(A\setminus E)\le\mu_*(A\setminus F) + \epsilon.$$`,
          r`Sumando:
$$\mu_*(A\cap E) + \mu_*(A\setminus E)\le\mu_*(A) + 2\epsilon.$$
Como $\epsilon$ es arbitrario, $E$ cumple la desigualdad de Carathéodory: $E\in\mathcal M$.`
        ],
        nota: r`Otra vía: con $\mu_*(E\,\Delta\,F_n)<2^{-n}$, el conjunto $H = \bigcap_N\bigcup_{n\ge N}F_n\in\sigma(\mathcal A)$ cumple $\mu_*(E\,\Delta\,H)\le\sum_{n\ge N}2^{-n}$ para todo $N$, o sea $\mu_*(E\,\Delta\,H) = 0$; los nulos son medibles, y $E = H\,\Delta\,(E\,\Delta\,H)\in\mathcal M$.` }
    ],
    cierre: r`Juntas, (b) y (c) dicen: **un conjunto de medida finita es medible si y solo si se aproxima por conjuntos del álgebra en diferencia simétrica**. Es la versión abstracta de «medible Lebesgue = casi una unión finita de cubos».` },

  /* ------------------------------------------------------------ 15 */
  { n: 15,
    idea: r`Los conjuntos de $\mathcal A$ son demasiado gruesos para $\mu_0$ —todos los no vacíos valen $\infty$— pero generan mucho: cada punto $\{q\}$ es intersección numerable de $(q - \frac1n,q]\cap\Q$, y todo subconjunto de $\Q$ es unión numerable de puntos. Como cada conjunto no vacío de $\mathcal A$ es **infinito**, cualquier múltiplo $c\cdot\#$ de la medida de contar vale $\infty$ en él: todas esas medidas extienden a $\mu_0$.`,
    partes: [
      { et: '1', titulo: r`$\mu_0$ es una premedida`,
        pregunta: r`Comprobar que $\mathcal A$ es un álgebra y $\mu_0$ una premedida (para que tenga sentido hablar de sus extensiones).`,
        herramientas: [
          { ref: 'c6-def-algebra', md: r`Cerrada por complementos, uniones e intersecciones finitas.` },
          { ref: 'c6-def-premedida', md: r`$\mu_0(\emptyset) = 0$, y aditividad numerable cuando la unión disjunta está en $\mathcal A$.` }
        ],
        pasos: [
          r`$\mathcal A$ es un álgebra: el complemento de $(a,b]\cap\Q$ es $\big((-\infty,a]\cup(b,\infty)\big)\cap\Q$, y la intersección de dos conjuntos $(a,b]\cap\Q$ es otro de la misma forma; con De Morgan, las uniones finitas de ellos son cerradas por complementos e intersecciones finitas.`,
          r`$\mu_0(\emptyset) = 0$. Si $A = \bigcup_kA_k$ con $A,A_k\in\mathcal A$ y los $A_k$ disjuntos: si $A = \emptyset$, todos los $A_k$ son vacíos y $0 = 0$; si $A\neq\emptyset$, algún $A_k\neq\emptyset$ y los dos lados valen $\infty$.`
        ] },

      { et: '2', titulo: r`$\sigma(\mathcal A) = \mathcal P(\Q)$`,
        pregunta: r`Probar que todo subconjunto de $\Q$ está en $\sigma(\mathcal A)$.`,
        herramientas: [
          { ref: 'c6-def-generada', md: r`$\sigma(\mathcal A)$ es la menor σ-álgebra que contiene a $\mathcal A$: cerrada por intersecciones y uniones numerables.` },
          { nombre: r`$\Q$ es numerable`, md: r`Todo subconjunto de $\Q$ es numerable.` }
        ],
        pasos: [
          r`Para $q\in\Q$, $\{q\} = \bigcap_{n\ge1}\big((q - \frac1n,q]\cap\Q\big)$, intersección numerable de conjuntos de $\mathcal A$: $\{q\}\in\sigma(\mathcal A)$.`,
          r`Si $S\subset\Q$, $S = \bigcup_{q\in S}\{q\}$ es una unión numerable de conjuntos de $\sigma(\mathcal A)$: $S\in\sigma(\mathcal A)$. Así $\mathcal P(\Q)\subset\sigma(\mathcal A)\subset\mathcal P(\Q)$.`
        ] },

      { et: '3', titulo: 'Infinitas extensiones',
        pregunta: r`Construir infinitas medidas distintas en $\mathcal P(\Q)$ que coinciden con $\mu_0$ en $\mathcal A$.`,
        herramientas: [
          { ref: 'c6-ej-discreto', md: r`La medida de contar $\#$ en un conjunto numerable es una medida en todos sus subconjuntos.` },
          { nombre: r`Densidad de $\Q$`, md: r`Si $a<b$, $(a,b]\cap\Q$ es infinito.` }
        ],
        pasos: [
          r`Para $c\in(0,\infty]$ sea $\mu_c(S) = c\cdot\#S$ en $\mathcal P(\Q)$, con $c\cdot0 = 0$ y $c\cdot\infty = \infty$; para $c = \infty$ es $\mu_\infty(S) = \infty$ si $S\neq\emptyset$. Cada $\mu_c$ es una medida: $c$ veces la medida de contar (y en $\mu_\infty$ los dos lados de la aditividad valen $\infty$ en cuanto algún conjunto no es vacío).`,
          r`**Extienden a $\mu_0$.** Un $A\in\mathcal A$ no vacío contiene algún $(a,b]\cap\Q$ con $a<b$, que es infinito; así $\#A = \infty$ y $\mu_c(A) = \infty = \mu_0(A)$. Y $\mu_c(\emptyset) = 0$.`,
          r`**Son distintas:** $\mu_c(\{0\}) = c$. Hay una extensión por cada $c\in(0,\infty]$: infinitas.`
        ] },

      { et: '4', titulo: 'Por qué no contradice la unicidad',
        pregunta: r`Explicar qué hipótesis del teorema de extensión falla.`,
        herramientas: [
          { ref: 'c6-teo-1.5', md: r`La extensión es única si $\mu_0$ es σ-finita: $X = \bigcup_jE_j$ con $E_j\in\mathcal A$ y $\mu_0(E_j)<\infty$.` }
        ],
        pasos: [
          r`El único conjunto de $\mathcal A$ de premedida finita es $\emptyset$, y $\Q$ no es unión de vacíos: $\mu_0$ **no** es σ-finita, y la unicidad del teorema 1.5 no se aplica.`,
          r`La extensión que construye Hahn–Kolmogorov es $\mu_\infty$: todo cubrimiento de un $S\neq\emptyset$ por conjuntos de $\mathcal A$ usa alguno no vacío, así que $\mu_*(S) = \infty$.`
        ] }
    ],
    cierre: r`La σ-finitud no es un tecnicismo: aquí $\mathcal A$ solo ve conjuntos de medida $\infty$, y la medida de los puntos, $c$, queda libre.` },

  /* ------------------------------------------------------------ 16 */
  { n: 16,
    idea: r`Todo sale de $\mu_F((a,b]) = F(b) - F(a)$ y de la continuidad de la medida: un punto es la intersección decreciente de los $(a - \frac1n,a]$, y así aparece el límite por la izquierda. En (b), $F = x + \lfloor x\rfloor$ suma la identidad (que da Lebesgue) y una escalera con saltos $1$ en los enteros (que da las $\delta_n$); la unicidad del Teorema 3.5 identifica la medida.`,
    partes: [
      { et: '(a)', titulo: 'Puntos e intervalos',
        pregunta: r`Probar que $\mu_F(\{a\}) = F(a) - F(a^-)$, $\mu_F([a,b]) = F(b) - F(a^-)$ y $\mu_F((a,b)) = F(b^-) - F(a)$.`,
        herramientas: [
          { ref: 'c6-teo-3.5', md: r`$\mu_F$ es una medida de Borel con $\mu_F((a,b]) = F(b) - F(a)$; en particular, finita en los intervalos acotados.` },
          { nombre: 'Continuidad de la medida', md: r`Por arriba: $A_n\searrow A$ y $\mu(A_1)<\infty\Rightarrow\mu(A_n)\to\mu(A)$. Por abajo: $A_n\nearrow A\Rightarrow\mu(A_n)\to\mu(A)$.` },
          { nombre: 'Límites laterales', md: r`Si $F$ crece, $F(a^-) = \lim_{x\to a^-}F(x)$ existe y es el límite por cualquier sucesión $x_n\nearrow a$.` }
        ],
        pasos: [
          r`**$\{a\}$.** Los conjuntos $(a - \frac1n,a]$ decrecen a $\{a\}$, y $\mu_F((a - 1,a])$ es finito. Por continuidad por arriba,
$$\mu_F(\{a\}) = \lim_n\big(F(a) - F(a - \tfrac1n)\big) = F(a) - F(a^-).$$`,
          r`**$[a,b]$** (con $a\le b$). Es la unión disjunta de $\{a\}$ y $(a,b]$ (vacío si $a = b$):
$$\mu_F([a,b]) = F(a) - F(a^-) + F(b) - F(a) = F(b) - F(a^-).$$`,
          r`**$(a,b)$** (con $a<b$). $(a,b] = (a,b)\cup\{b\}$, disjuntos, y todo es finito:
$$\mu_F((a,b)) = \mu_F((a,b]) - \mu_F(\{b\}) = F(b) - F(a) - \big(F(b) - F(b^-)\big) = F(b^-) - F(a).$$`
        ],
        nota: r`Del mismo modo, $\mu_F([a,b)) = F(b^-) - F(a^-)$. Si $F$ es continua, los cuatro intervalos miden lo mismo y los puntos no pesan; cada salto de $F$ es una masa puntual.` },

      { et: '(b)', titulo: r`$F(x) = x + \lfloor x\rfloor$: Lebesgue más deltas en los enteros`,
        pregunta: r`Escribir $\mu_F$ con la medida de Lebesgue y medidas de Dirac.`,
        herramientas: [
          { ref: 'c6-teo-3.5', md: r`Unicidad: una medida de Borel con $\mu((a,b]) = F(b) - F(a)$ para todo $a<b$ es $\mu_F$.` },
          { ref: 'c6-ej-ls-lebesgue', md: r`$F(x) = x$ da la medida de Lebesgue.` },
          { ref: 'c6-ej-ls-heaviside', md: r`Un salto de altura $1$ en $x_0$ da la delta de Dirac $\delta_{x_0}$.` },
          { nombre: 'Contar enteros', md: r`Para $a<b$, $\lfloor b\rfloor - \lfloor a\rfloor = \#\big(\Z\cap(a,b]\big)$.` }
        ],
        pasos: [
          r`$F$ es creciente (suma de dos crecientes) y continua por la derecha ($x$ lo es, y $\lfloor x\rfloor$ es constante en cada $[n,n+1)$): $\mu_F$ está definida.`,
          r`Para $a<b$:
$$\begin{gathered}\mu_F((a,b]) = (b - a) + (\lfloor b\rfloor - \lfloor a\rfloor)\\ = m((a,b]) + \#\big(\Z\cap(a,b]\big).\end{gathered}$$`,
          r`Sea $\nu = m + \sum_{n\in\Z}\delta_n$ en los borelianos, es decir, $\nu(E) = m(E) + \#(E\cap\Z)$. Es una medida de Borel (suma de dos medidas), finita en los intervalos acotados, y $\nu((a,b]) = F(b) - F(a)$ para todo $a<b$.`,
          r`Por la unicidad del teorema 3.5,
$$\mu_F = m + \sum_{n\in\Z}\delta_n.$$
Comprobación con (a): si $n\in\Z$, $\mu_F(\{n\}) = F(n) - F(n^-)$, que es $2n - (2n - 1) = 1$; y $\mu_F(\{x\}) = 0$ si $x\notin\Z$.`
        ] }
    ],
    cierre: r`Regla práctica: la parte continua de $F$ da una medida sin átomos (aquí Lebesgue, porque $x' = 1$) y cada salto de altura $\alpha$ en $x_0$ da $\alpha\,\delta_{x_0}$.` }
];

export function desarrollo(n) {
  return DESARROLLOS.find(d => d.n === Number(n)) || null;
}
