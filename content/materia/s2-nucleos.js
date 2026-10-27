/* §2 — Núcleos buenos y aproximaciones de la identidad
   (Stein & Shakarchi, Real Analysis, Cap. 3, §2, pp. 108–114)
   Misma convención que s1: lo del libro en p/def/thm/ejemplo; lo propio
   en idea/trampa/nota, que se pinta como «Nota de estudio». */
const r = String.raw;

export default {
  id: 's2',
  num: '2',
  corto: 'Núcleos',
  titulo: 'Núcleos buenos y aproximaciones de la identidad',
  bajada: 'Convoluciones que recuperan $f$ en su conjunto de Lebesgue',
  temas: ['I'],
  dibujo: 'orbita',
  resumen: r`Una familia de núcleos $K_\delta$ con integral $1$ y cota $|K_\delta(x)|\le A\delta^{-d}$, $|K_\delta(x)|\le A\delta/|x|^{d+1}$ es una **aproximación de la identidad**: $f*K_\delta\to f$ en todo punto del conjunto de Lebesgue de $f$ y también en $L^1$. Son ejemplos el núcleo de Poisson, el del calor y el de Fejér.`,
  partes: [

  /* ================================================================ 2.1 */
  {
    id: '2-1',
    num: '2.1',
    corto: 'Definición',
    titulo: 'Aproximaciones de la identidad y ejemplos',
    resumen: r`De los núcleos buenos a las aproximaciones de la identidad; los cinco ejemplos.`,
    bloques: [

      { t: 'p', md:
        r`Se consideran promedios dados por **convoluciones**:
$$(f*K_\delta)(x) = \int_{\R^d}f(x-y)K_\delta(y)\,dy,$$
con $f$ integrable fija y $K_\delta$ una familia de funciones llamadas **núcleos**. Aparecen, por ejemplo, en la fórmula de inversión de Fourier del capítulo anterior.` },

      { t: 'def', id: 'def-nucleos-buenos', nombre: 'Núcleos buenos', md:
        r`Una familia $\{K_\delta\}_{\delta>0}$ de funciones integrables es de **núcleos buenos** si, para todo $\delta>0$:
- **(i)** $\displaystyle\int_{\R^d}K_\delta(x)\,dx = 1$;
- **(ii)** $\displaystyle\int_{\R^d}|K_\delta(x)|\,dx\le A$, con $A$ independiente de $\delta$;
- **(iii)** para todo $\eta>0$, $\displaystyle\int_{|x|\ge\eta}|K_\delta(x)|\,dx\to0$ cuando $\delta\to0$.` },

      { t: 'p', md:
        r`Con núcleos buenos, si $f$ es **acotada**, $(f*K_\delta)(x)\to f(x)$ en todo punto de continuidad de $f$. Para conseguir convergencia en **todo el conjunto de Lebesgue** hay que reforzar (ii) y (iii).` },

      { t: 'def', id: 'def-aprox-identidad', nombre: 'Aproximación de la identidad', md:
        r`Una familia $\{K_\delta\}_{\delta>0}$ de funciones integrables es una **aproximación de la identidad** si cumple (i) y, en lugar de (ii) y (iii),
- **(ii′)** $|K_\delta(x)|\le A\,\delta^{-d}$ para todo $\delta>0$;
- **(iii′)** $|K_\delta(x)|\le A\,\dfrac{\delta}{|x|^{d+1}}$ para todo $\delta>0$ y $x\in\R^d$.` },

      { t: 'p', md:
        r`Estas condiciones son **más fuertes** que las de núcleos buenos. Para ver (ii), se usa
$$\int_{|x|\ge\epsilon}\frac{dx}{|x|^{d+1}}\le\frac C\epsilon\quad\text{para algún } C>0 \text{ y todo } \epsilon>0,\tag{5}$$
y se parte la integral en $|x|<\delta$ y $|x|\ge\delta$:
$$\int_{\R^d}|K_\delta|\le A\int_{|x|<\delta}\frac{dx}{\delta^d} + A\delta\int_{|x|\ge\delta}\frac{dx}{|x|^{d+1}}\le A' + A''<\infty.$$
La condición (iii) sale de (5) otra vez:
$$\int_{|x|\ge\eta}|K_\delta|\le A\delta\int_{|x|\ge\eta}|x|^{-d-1}dx\le A'\delta/\eta\to0.$$` },

      { t: 'p', md:
        r`El nombre viene de que $f\mapsto f*K_\delta$ converge a la identidad $f\mapsto f$ cuando $\delta\to0$. Heurísticamente, $K_\delta\to D$, la «función» **delta de Dirac** (valor $\infty$ en $0$, $0$ en el resto, integral $1$), y $f*D = f$: $D$ hace de **identidad para la convolución**. Un ejemplo típico: $K_\delta$ soportado en $|x|<\delta$ con altura $1/2\delta$ (en $d=1$).` },

      { t: 'ejemplo', id: 'ej-nucleo-bola', titulo: 'Reescalado de una función fija', md:
        r`Sea $\varphi\ge0$ acotada, soportada en $|x|\le1$, con $\int_{\R^d}\varphi = 1$. Entonces $K_\delta(x) = \delta^{-d}\varphi(\delta^{-1}x)$ es una aproximación de la identidad. La verificación se deja al lector: (ii′) con $A = \sup\varphi$ y (iii′) porque $K_\delta = 0$ si $|x|>\delta$.` },

      { t: 'ejemplo', id: 'ej-poisson', titulo: 'Núcleo de Poisson del semiplano', md:
        r`$$P_y(x) = \frac1\pi\,\frac{y}{x^2 + y^2},\qquad x\in\R,$$
con parámetro $\delta = y>0$.` },

      { t: 'ejemplo', id: 'ej-calor', titulo: r`Núcleo del calor en $\R^d$`, md:
        r`$$H_t(x) = \frac1{(4\pi t)^{d/2}}\,e^{-|x|^2/4t},\qquad t>0,$$
con $\delta = t^{1/2}$.` },

      { t: 'ejemplo', id: 'ej-poisson-disco', titulo: 'Núcleo de Poisson del disco', md:
        r`$$\frac1{2\pi}P_r(x) = \begin{cases}\dfrac1{2\pi}\,\dfrac{1-r^2}{1-2r\cos x + r^2} & |x|\le\pi,\\[2mm] 0 & |x|>\pi,\end{cases}$$
con $0<r<1$ y $\delta = 1-r$.` },

      { t: 'ejemplo', id: 'ej-fejer', titulo: 'Núcleo de Fejér', md:
        r`$$\frac1{2\pi}F_N(x) = \begin{cases}\dfrac1{2\pi N}\,\dfrac{\sin^2(Nx/2)}{\sin^2(x/2)} & |x|\le\pi,\\[2mm] 0 & |x|>\pi,\end{cases}$$
con $\delta = 1/N$.` },

      { t: 'fig', fig: 'nucleos', id: 'fig-nucleos', corto: r`Núcleos`, titulo: r`Núcleos que se concentran al reducir δ`,
        uso: r`Baja $\delta$ con el deslizador (o **Reproducir**), cambia de núcleo y activa las cotas y las coronas.`,
        md:
        r`El área bajo $K_\delta$ es siempre $1$ y la altura crece como $1/\delta$: el núcleo se concentra en el origen. En rosa, la masa fuera de $|x|\ge\eta$, que tiende a $0$ (condición (iii)). Las **cotas** $A\min(\delta^{-1},\delta/x^2)$ (azul discontinuo) son las condiciones (ii′) y (iii′) con la mejor $A$; las **coronas** $2^k\delta<|x|\le2^{k+1}\delta$ son las que usa la demostración del teorema 2.1. Para Fejér, $\delta=1/N$.` },

      { t: 'nota', tono: 'metodo', titulo: 'Cómo comprobar que una familia es aproximación de la identidad', md:
        r`1. **Reescalar**: si $K_\delta(x) = \delta^{-d}\varphi(x/\delta)$, (i) es $\int\varphi = 1$ y (ii′) es $\varphi$ acotada.
2. **(iii′)** es lo que cuesta: hace falta que $\varphi(u)\lesssim|u|^{-d-1}$ al infinito (por eso Poisson y calor valen, y el núcleo $\delta^{-d}\chi_{|x|<\delta}$ vale trivialmente).
3. Dónde se usa cada hipótesis: (ii′) para la bola $|y|\le\delta$; (iii′) para las coronas $2^k\delta<|y|\le2^{k+1}\delta$ en la prueba del [[teo-2.1|teorema 2.1]].` }
    ]
  },

  /* ================================================================ 2.2 */
  {
    id: '2-2',
    num: '2.2',
    corto: 'Convergencia',
    titulo: r`Convergencia de $f*K_\delta$`,
    resumen: r`Convergencia puntual en el conjunto de Lebesgue y convergencia en $L^1$.`,
    bloques: [

      { t: 'thm', id: 'lema-2.2', kind: 'lema', num: '2.2',
        enunciado:
          r`Sea $f$ integrable en $\R^d$ y $x$ un punto del conjunto de Lebesgue de $f$. Sea
$$A(r) = \frac1{r^d}\int_{|y|\le r}|f(x-y) - f(x)|\,dy,\qquad r>0.$$
Entonces $A(r)$ es **continua** en $r>0$, $A(r)\to0$ cuando $r\to0$, y $A$ está **acotada**: $A(r)\le M$ para algún $M$ y todo $r>0$.`,
        demo: [
          r`**Continuidad:** viene de la continuidad absoluta de la integral (Prop. 1.12 del Cap. 2).`,
          r`**$A(r)\to0$:** porque $x$ está en el conjunto de Lebesgue de $f$ y $m(B_r) = v_dr^d$.`,
          r`**Acotada:** por lo anterior, $A$ es continua con límite $0$ en $0$, luego acotada en $(0,1]$. Para $r>1$,
$$A(r)\le\frac1{r^d}\int_{|y|\le r}|f(x-y)|\,dy + \frac1{r^d}\int_{|y|\le r}|f(x)|\,dy\le r^{-d}\norm f_{L^1} + v_d|f(x)|.$$`
        ],
        usa: ['def-lebesgue-set'] },

      { t: 'fig', fig: 'lema22', id: 'fig-lema22', corto: r`Función A(r)`, titulo: r`La función $A(r)$ en un punto de Lebesgue`,
        uso: r`Arrastra $x$ y reduce $r$ (o pulsa **Reproducir**).`,
        md:
        r`$A(r)=\frac1r\int_{|y|\le r}|f(x-y)-f(x)|\,dy$ es el promedio del error de $f$ alrededor de $x$. En un punto del conjunto de Lebesgue **tiende a $0$** cuando $r\to0$, es **continua** en $r$ y está **acotada**: para $r$ grande, $A(r)\le r^{-1}\norm f_1+2|f(x)|$ (la curva discontinua), y en $(0,1]$ la acota su máximo por continuidad. Con $x$ en un **salto** falla lo primero: $A(r)$ tiende al tamaño del salto y $x$ no está en el conjunto de Lebesgue. Es lo que permite, en el teorema 2.1, sumar sobre las coronas con $A(2^k\delta)\to0$.` },

      { t: 'thm', id: 'teo-2.1', kind: 'teorema', num: '2.1', nombre: 'Convergencia puntual',
        enunciado:
          r`Si $\{K_\delta\}_{\delta>0}$ es una aproximación de la identidad y $f$ es integrable en $\R^d$, entonces
$$(f*K_\delta)(x)\to f(x)\quad\text{cuando }\delta\to0$$
para todo $x$ del conjunto de Lebesgue de $f$. En particular, para casi todo $x$.`,
        idea:
          r`Como $\int K_\delta = 1$, el error es $\int[f(x-y) - f(x)]K_\delta(y)\,dy$. Se parte $\R^d$ en la bola $|y|\le\delta$ y las coronas diádicas $2^k\delta<|y|\le2^{k+1}\delta$; en cada una el núcleo se acota (por (ii′) o (iii′)) y lo que queda es un promedio de $|f(x-y) - f(x)|$, que es $A(r)$, pequeño en puntos de Lebesgue.`,
        demo: [
          r`Como $\int K_\delta = 1$,
$$(f*K_\delta)(x) - f(x) = \int[f(x-y) - f(x)]K_\delta(y)\,dy,$$
y por tanto
$$|(f*K_\delta)(x) - f(x)|\le\int|f(x-y) - f(x)|\,|K_\delta(y)|\,dy.$$
Basta ver que el lado derecho tiende a $0$.`,
          r`Se parte la integral en la bola y las coronas:
$$\int|f(x-y) - f(x)|\,|K_\delta(y)|\,dy = \int_{|y|\le\delta} + \sum_{k=0}^\infty\int_{2^k\delta<|y|\le2^{k+1}\delta}.$$`,
          r`**Bola central.** Por (ii′),
$$\int_{|y|\le\delta}|f(x-y) - f(x)|\,|K_\delta(y)|\,dy\le\frac c{\delta^d}\int_{|y|\le\delta}|f(x-y) - f(x)|\,dy\le c\,A(\delta).$$`,
          r`**Coronas.** Por (iii′), cada término es
$$\le\frac{c\,\delta}{(2^k\delta)^{d+1}}\int_{|y|\le2^{k+1}\delta}|f(x-y) - f(x)|\,dy\le c'\,2^{-k}A(2^{k+1}\delta).$$`,
          r`Sumando:
$$|(f*K_\delta)(x) - f(x)|\le c\,A(\delta) + c'\sum_{k\ge0}2^{-k}A(2^{k+1}\delta).$$`,
          r`Dado $\varepsilon>0$, se toma $N$ con $\sum_{k\ge N}2^{-k}<\varepsilon$. Haciendo $\delta$ pequeño, el [[lema-2.2|lema 2.2]] da $A(2^k\delta)<\varepsilon/N$ para $k = 0,\dots,N-1$; y para $k\ge N$ se usa $A\le M$. Resulta $|(f*K_\delta)(x) - f(x)|\le C\varepsilon$ para $\delta$ pequeño.`
        ],
        usa: ['def-aprox-identidad', 'lema-2.2', 'cor-1.6'] },

      { t: 'fig', fig: 'convolucion', id: 'fig-convolucion', corto: r`Convolución`, titulo: r`La convolución como promedio ponderado`,
        uso: r`Arrastra sobre la gráfica para mover $x$ y reduce $\delta$ (o pulsa **Reproducir**).`,
        md:
        r`El valor de $f*K_\delta$ en $x$ es un **promedio ponderado** de $f$ con pesos $K_\delta(x-y)$ (la campana lavanda). Al reducir $\delta$ la campana se estrecha y el promedio se acerca a $f(x)$ en los puntos de continuidad; en un **salto** se queda a medio camino (un solo punto, de medida cero). El error $\norm{f*K_\delta-f}_1$ (activa «Sombrear el error») también tiende a $0$: es el teorema 2.3.` },

      { t: 'thm', id: 'teo-2.3', kind: 'teorema', num: '2.3', nombre: 'Convergencia en $L^1$',
        enunciado:
          r`Si $f$ es integrable en $\R^d$ y $\{K_\delta\}_{\delta>0}$ es una aproximación de la identidad, entonces para todo $\delta>0$ la convolución $f*K_\delta$ es integrable y
$$\norm{f*K_\delta - f}_{L^1(\R^d)}\to0\quad\text{cuando }\delta\to0.$$`,
        idea:
          r`La demostración del libro es la del caso particular del núcleo gaussiano $K_\delta(x) = \delta^{-d/2}e^{-\pi|x|^2/\delta}$ del Cap. 2, §4$^*$ («no se repite»): continuidad de las traslaciones en $L^1$ más Fubini–Tonelli.`,
        usa: ['teo-2.1'] },

      { t: 'nota', tono: 'trampa', titulo: 'Dos convergencias distintas', md:
        r`El [[teo-2.1|teorema 2.1]] da convergencia **puntual** (en el conjunto de Lebesgue de $f$, que depende del representante); el [[teo-2.3|teorema 2.3]], convergencia **en norma** $L^1$. Ninguna implica la otra en general, aunque por Riesz–Fischer una subsucesión $f*K_{\delta_j}$ de la segunda converge c.t.p. a $f$.` }
    ]
  }

  ]
};
