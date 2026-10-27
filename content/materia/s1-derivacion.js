/* §1 — Derivación de la integral
   (Stein & Shakarchi, Real Analysis, Cap. 3, §1, pp. 98–108)

   Convención de este archivo y de todos los de content/materia/:
     · lo que viene del libro va en bloques `p`, `def`, `thm` (enunciado y
       demo), `ejemplo`, `quote`;
     · lo que NO es del libro —la idea en una frase, dónde se falla, las
       notas de método— va en `idea`, `trampa` y bloques `nota`, y se pinta
       en azul con la etiqueta «Nota de estudio». No se mezclan.          */
const r = String.raw;

export default {
  id: 's1',
  num: '1',
  corto: 'Derivación',
  titulo: 'Derivación de la integral',
  bajada: 'La función maximal y el teorema de diferenciación de Lebesgue',
  temas: ['I'],
  dibujo: 'embudo',
  resumen: r`Si $f$ es integrable, ¿convergen los promedios de $f$ sobre bolas pequeñas a $f(x)$? Sí, casi en todo punto. La clave cuantitativa es la **desigualdad de tipo débil** de la función maximal de Hardy–Littlewood, que sale de un argumento de cubrimiento de Vitali.`,
  partes: [

  /* ================================================================ 1.1 */
  {
    id: '1-1',
    num: '1.1',
    corto: 'Maximal',
    titulo: 'La función maximal de Hardy–Littlewood',
    resumen: r`El problema de los promedios, la función $f^*$, el lema de cubrimiento y la desigualdad de tipo débil.`,
    bloques: [

      { t: 'p', md:
        r`Los dos problemas del capítulo son recíprocos. El **primero**: si $f$ es integrable en $[a,b]$ y $F(x) = \int_a^xf(y)\,dy$, ¿es $F$ derivable (al menos c.t.p.) con $F' = f$? El **segundo**: ¿qué condiciones sobre $F$ garantizan que $F'$ exista c.t.p., sea integrable y $F(b) - F(a) = \int_a^bF'(x)\,dx$? Este §1 resuelve el primero.` },

      { t: 'p', md:
        r`El cociente de $F$ es un promedio: para $h>0$ y $I = (x,x+h)$,
$$\frac{F(x+h) - F(x)}{h} = \frac1h\int_x^{x+h}f(y)\,dy = \frac1{|I|}\int_If(y)\,dy.$$
Por eso se plantea el problema en $\R^d$, con bolas $B$ en lugar de intervalos y $m(B)$ en lugar de $|I|$.` },

      { t: 'def', id: 'def-promedios', nombre: 'El problema de los promedios', md:
        r`Sea $f$ integrable en $\R^d$. ¿Es cierto que
$$\lim_{\substack{m(B)\to0\\ x\in B}}\frac1{m(B)}\int_Bf(y)\,dy = f(x)\qquad\text{para casi todo } x?$$
El límite se toma cuando el volumen de las bolas abiertas $B$ que contienen a $x$ tiende a $0$. Si $B$ tiene radio $r$, $m(B) = v_dr^d$, con $v_d$ la medida de la bola unidad.` },

      { t: 'p', md:
        r`Si $f$ es **continua en $x$** el límite vale $f(x)$: dado $\varepsilon>0$ hay $\delta>0$ con $|f(x) - f(y)|<\varepsilon$ si $|x-y|<\delta$, y para toda bola $B\ni x$ de radio $<\delta/2$,
$$\Big|f(x) - \frac1{m(B)}\int_Bf(y)\,dy\Big|\le\frac1{m(B)}\int_B|f(x) - f(y)|\,dy<\varepsilon.$$
Para $f$ solo integrable hace falta una estimación **cuantitativa** sobre los promedios de $|f|$.` },

      { t: 'fig', fig: 'promedios', id: 'fig-promedios', corto: r`Promedios`, titulo: r`Promedios sobre intervalos que se encogen`,
        uso: r`Arrastra sobre la gráfica para mover $x$, o pulsa **Reproducir** para encoger $I$.`,
        md:
        r`El rectángulo violeta tiene **la misma área** que la que hay bajo $f$ en $I$: su altura es el promedio. Con $f$ continua el promedio se pega a $f(x)$ al encoger $I$. En un **salto** (usa «x → punto delicado» con «Con saltos») se queda en el punto medio de los dos lados, pero eso pasa solo en un punto. Con «Un punto alterado» se ve que los promedios **no notan** un valor cambiado en un punto, mientras que el promedio de $|f-f(x)|$ no tiende a $0$ ahí: ese punto no está en el conjunto de Lebesgue de este representante.` },

      { t: 'def', id: 'def-maximal', nombre: 'Función maximal', md:
        r`Si $f$ es integrable en $\R^d$, su **función maximal** es
$$f^*(x) = \sup_{x\in B}\frac1{m(B)}\int_B|f(y)|\,dy,\qquad x\in\R^d,$$
donde el supremo es sobre todas las bolas que contienen a $x$. Es decir: en el problema de los promedios se cambia el límite por un supremo y $f$ por $|f|$.` },

      { t: 'thm', id: 'lema-1.2', kind: 'lema', num: '1.2', nombre: 'Cubrimiento de Vitali (versión elemental)',
        enunciado:
          r`Sea $\mathcal B = \{B_1,\dots,B_N\}$ una colección finita de bolas abiertas en $\R^d$. Existe una subcolección **disjunta** $B_{i_1},\dots,B_{i_k}$ con
$$m\Big(\bigcup_{\ell=1}^NB_\ell\Big)\le3^d\sum_{j=1}^km(B_{i_j}).$$`,
        idea:
          r`Se eligen bolas «golosas» de mayor radio; cada bola descartada choca con una elegida de radio mayor o igual, así que cabe en la bola elegida inflada por 3. La constante $3^d$ es solo el costo de esa inflación.`,
        demo: [
          r`**Observación.** Si $B$ y $B'$ son bolas que se intersectan y el radio de $B'$ es $\le$ el de $B$, entonces $B'\subset\tilde B$, la bola concéntrica con $B$ y de **triple radio**.`,
          r`Se toma $B_{i_1}$ de **radio máximo** en $\mathcal B$ y se elimina de $\mathcal B$ junto con toda bola que la corte. Todas las eliminadas caben en $\tilde B_{i_1}$.`,
          r`Con la colección restante $\mathcal B'$ se repite: $B_{i_2}$ de radio máximo, se elimina ella y las que la cortan. Tras a lo sumo $N$ pasos queda una colección disjunta $B_{i_1},\dots,B_{i_k}$.`,
          r`Toda $B\in\mathcal B$ corta alguna $B_{i_j}$ y tiene radio $\le$ el de $B_{i_j}$ (si no, se habría elegido antes), luego $B\subset\tilde B_{i_j}$. Por tanto
$$m\Big(\bigcup_\ell B_\ell\Big)\le m\Big(\bigcup_j\tilde B_{i_j}\Big)\le\sum_jm(\tilde B_{i_j}) = 3^d\sum_jm(B_{i_j}),$$
pues dilatar un conjunto por $\delta>0$ multiplica su medida de Lebesgue por $\delta^d$.`
        ] },

      { t: 'fig', fig: 'vitali', id: 'fig-vitali', corto: r`Bolas de Vitali`, titulo: r`Elegir bolas disjuntas, de mayor a menor`,
        uso: r`Pulsa **Reproducir**, o avanza paso a paso: se elige siempre la bola más grande entre las que quedan.`,
        md:
        r`Cada paso elige la bola de mayor radio entre las que quedan (violeta) y elimina las que la cortan (azul). Todas las eliminadas caben en la bola concéntrica de **triple radio** $\tilde B$ (discontinua): una bola eliminada corta a la elegida y tiene radio menor o igual, así que queda dentro de $\tilde B$. Al final las bolas $\tilde B_{i_j}$ cubren toda la colección y por eso $m\big(\bigcup B_\ell\big)\le3^d\sum_jm(B_{i_j})$ (aquí $d=2$: factor $9$). «Otra colección» genera bolas distintas.` },

      { t: 'thm', id: 'teo-1.1', kind: 'teorema', num: '1.1', nombre: 'Propiedades de la función maximal',
        enunciado:
          r`Sea $f$ integrable en $\R^d$. Entonces:
- **(i)** $f^*$ es medible.
- **(ii)** $f^*(x)<\infty$ para casi todo $x$.
- **(iii)** Para todo $\alpha>0$,
$$m\big(\{x\in\R^d : f^*(x)>\alpha\}\big)\le\frac A\alpha\,\norm{f}_{L^1(\R^d)},\qquad A = 3^d.\tag{1}$$`,
        idea:
          r`(iii) dice que $f^*$ no es mucho mayor que $|f|$, pero **no** que sea integrable (en general no lo es). Es una desigualdad de **tipo débil**: más débil que la de normas, porque Chebyshev ya da $m(\{|g|>\alpha\})\le\norm{g}_1/\alpha$ para cualquier integrable $g$. Lo que importa es que $A$ **no dependa de $\alpha$ ni de $f$**.`,
        demo: [
          r`**(i)** $E_\alpha = \{f^*>\alpha\}$ es **abierto**: si $x\in E_\alpha$ hay una bola $B\ni x$ con $\frac1{m(B)}\int_B|f|>\alpha$, y todo $x'$ cercano a $x$ también está en $B$, luego en $E_\alpha$.`,
          r`**(iii)** Para cada $x\in E_\alpha$ hay una bola $B_x\ni x$ con $\frac1{m(B_x)}\int_{B_x}|f|>\alpha$, es decir,
$$m(B_x)<\frac1\alpha\int_{B_x}|f(y)|\,dy.\tag{2}$$`,
          r`Se fija un compacto $K\subset E_\alpha$. Como $K\subset\bigcup_xB_x$, se extrae un subcubrimiento finito $K\subset\bigcup_{\ell=1}^NB_\ell$, y el [[lema-1.2|lema de cubrimiento]] da bolas disjuntas $B_{i_1},\dots,B_{i_k}$ con $m\big(\bigcup_\ell B_\ell\big)\le3^d\sum_jm(B_{i_j})$.`,
          r`Usando (2) y la disjunción,
$$m(K)\le3^d\sum_{j=1}^km(B_{i_j})\le\frac{3^d}\alpha\sum_{j=1}^k\int_{B_{i_j}}|f| = \frac{3^d}\alpha\int_{\bigcup_jB_{i_j}}|f|\le\frac{3^d}\alpha\int_{\R^d}|f|.$$
Como vale para todo compacto $K\subset E_\alpha$ (y la medida de un abierto es el supremo de la de sus compactos), se obtiene (1).`,
          r`**(ii)** $\{f^* = \infty\}\subset\{f^*>\alpha\}$ para todo $\alpha$; haciendo $\alpha\to\infty$ en (1) resulta $m(\{f^* = \infty\}) = 0$.`
        ],
        usa: ['lema-1.2', 'def-maximal'] },

      { t: 'fig', fig: 'maximal', id: 'fig-maximal', corto: r`Maximal`, titulo: r`La función maximal y su conjunto de nivel`,
        uso: r`Mueve el nivel $\alpha$ (con el deslizador o arrastrando sobre la gráfica) y mira el conjunto $\{f^*>\alpha\}$.`,
        md:
        r`En azul, el conjunto $\{f^*>\alpha\}$; en blanco, $\{|f|>\alpha\}$ (siempre más pequeño: $f^*\ge|f|$). Con $f=\chi_{[0,1]}$ se ve que $f^*(x)=1/|x|$ lejos del intervalo: $f^*$ **no es integrable** aunque $f$ lo sea, y lo que sí vale es el tipo débil $m(\{f^*>\alpha\})\le\frac3\alpha\norm{f}_1$ (aquí $d=1$, $A=3$). La cota se cumple siempre y con holgura. «No acotada» usa $f(x)=x^{-1/2}$ en $(0,1]$.` },

      { t: 'nota', tono: 'metodo', titulo: 'Qué hay que saber hacer aquí', md:
        r`1. **Reproducir la cadena de (iii)**: elegir $B_x$ con promedio $>\alpha$ → compacto → subcubrimiento finito → Vitali → sumar usando (2). Es el esqueleto de todas las estimaciones de tipo débil.
2. **Por qué un compacto**: Vitali (lema 1.2) es para colecciones **finitas**; el compacto es lo que permite pasar de infinitas bolas $B_x$ a finitas.
3. **Dónde no hay medida**: $E_\alpha$ es abierto, así que medible sin más; (ii) sale de (iii) sin esfuerzo adicional.` }
    ]
  },

  /* ================================================================ 1.2 */
  {
    id: '1-2',
    num: '1.2',
    corto: 'Lebesgue',
    titulo: 'El teorema de diferenciación de Lebesgue',
    resumen: r`Los promedios sobre bolas convergen a $f(x)$ c.t.p.; versión local y $L^1_{\rm loc}$.`,
    bloques: [

      { t: 'thm', id: 'teo-1.3', kind: 'teorema', num: '1.3', nombre: 'Diferenciación de Lebesgue',
        enunciado:
          r`Si $f$ es integrable en $\R^d$, entonces
$$\lim_{\substack{m(B)\to0\\ x\in B}}\frac1{m(B)}\int_Bf(y)\,dy = f(x)\qquad\text{para casi todo } x.\tag{4}$$`,
        idea:
          r`Es el argumento de densidad de siempre: para $g$ continua de soporte compacto el límite es trivial; el error $f - g$ se controla con la maximal (tipo débil) y con Chebyshev, y $\norm{f-g}_1$ puede hacerse tan pequeño como se quiera.`,
        demo: [
          r`Basta ver que para cada $\alpha>0$ el conjunto
$$E_\alpha = \Big\{x : \limsup_{\substack{m(B)\to0\\ x\in B}}\Big|\frac1{m(B)}\int_Bf(y)\,dy - f(x)\Big|>2\alpha\Big\}$$
tiene medida cero: entonces $E = \bigcup_nE_{1/n}$ tiene medida cero y el límite (4) vale fuera de $E$.`,
          r`Se fija $\alpha$. Por el Teorema 2.4 del Cap. 2, para todo $\varepsilon>0$ hay $g$ continua de soporte compacto con $\norm{f-g}_{L^1}<\varepsilon$. Por continuidad de $g$, $\frac1{m(B)}\int_Bg\to g(x)$ para **todo** $x$.`,
          r`Escribiendo la diferencia como
$$\frac1{m(B)}\int_B(f-g)\,dy + \Big[\frac1{m(B)}\int_Bg\,dy - g(x)\Big] + \big(g(x) - f(x)\big),$$
se obtiene
$$\limsup_{\substack{m(B)\to0\\ x\in B}}\Big|\frac1{m(B)}\int_Bf - f(x)\Big|\le(f-g)^*(x) + |g(x) - f(x)|.$$`,
          r`Si $F_\alpha = \{(f-g)^*>\alpha\}$ y $G_\alpha = \{|f-g|>\alpha\}$, entonces $E_\alpha\subset F_\alpha\cup G_\alpha$ (si $u_1 + u_2>2\alpha$, algún $u_i>\alpha$).`,
          r`Por Chebyshev, $m(G_\alpha)\le\frac1\alpha\norm{f-g}_1$; por el tipo débil de [[teo-1.1|la maximal]], $m(F_\alpha)\le\frac A\alpha\norm{f-g}_1$. Luego
$$m(E_\alpha)\le\frac A\alpha\varepsilon + \frac1\alpha\varepsilon.$$
Como $\varepsilon$ es arbitrario, $m(E_\alpha) = 0$.`
        ],
        usa: ['teo-1.1'] },

      { t: 'fig', fig: 'aproximacion', id: 'fig-aproximacion', corto: r`Aproximar por continuas`, titulo: r`Aproximar $f$ por una continua y controlar el resto con la maximal`,
        uso: r`Baja el suavizado $w$ (o pulsa **Reproducir**): $g$ se acerca a $f$ en $L^1$.`,
        md:
        r`En la demostración del teorema 1.3 se aproxima $f$ por una continua $g$ con $\norm{f-g}_{L^1}<\epsilon$ y se escribe $f=g+h$. Sobre $g$ el límite es trivial; queda $h$, que puede ser **grande en algunos puntos** (cerca de los saltos de $f$, abajo en azul) aunque su integral sea pequeña. Dos desigualdades lo controlan en **medida**: Chebyshev, $m(\{|h|>\alpha\})\le\epsilon/\alpha$, y el tipo débil de la maximal, $m(\{h^*>\alpha\})\le3\epsilon/\alpha$ (aquí $d=1$). Los puntos donde el promedio de $f$ no converge a $f(x)$ quedan dentro de la unión de esos dos conjuntos, de medida $\le4\epsilon/\alpha$: tiende a $0$ con $\epsilon$, y el conjunto excepcional tiene medida cero. En la figura, $g$ es el promedio móvil de $f$ de semianchura $w$.` },

      { t: 'p', md:
        r`Aplicando el teorema a $|f|$ se obtiene de paso que $f^*(x)\ge|f(x)|$ para casi todo $x$.` },

      { t: 'p', md:
        r`El teorema es **local**: el límite depende solo de lo que $f$ hace cerca de $x$. Basta pedir integrabilidad sobre cada bola. Una función medible $f$ es **localmente integrable** si $f\chi_B$ es integrable para toda bola $B$; el espacio de ellas se denota $L^1_{\rm loc}(\R^d)$. Por ejemplo, $e^{|x|}$ y $|x|^{-1/2}$ son localmente integrables pero no integrables en $\R^d$.` },

      { t: 'thm', id: 'teo-1.4', kind: 'teorema', num: '1.4',
        enunciado:
          r`Si $f\in L^1_{\rm loc}(\R^d)$, entonces
$$\lim_{\substack{m(B)\to0\\ x\in B}}\frac1{m(B)}\int_Bf(y)\,dy = f(x)\qquad\text{para casi todo } x.$$`,
        idea:
          r`Se aplica el [[teo-1.3|teorema 1.3]] a $f\chi_{B_R}$ con $B_R$ una bola grande, que sí es integrable, y se toma la unión numerable de las bolas $B_n$, $n\in\mathbb N$.`,
        usa: ['teo-1.3'] },

      { t: 'nota', tono: 'trampa', titulo: 'Para el caso $d = 1$ y el problema original', md:
        r`Si $F(x) = \int_a^xf$, entonces $\frac{F(x+h) - F(x)}{h}$ es el promedio de $f$ sobre un intervalo con extremo en $x$ (no necesariamente centrado en $x$). Los intervalos son bolas de $\R$, así que el [[teo-1.3|teorema 1.3]] da $F'(x) = f(x)$ c.t.p. La cuestión de **qué otras familias** de conjuntos valen (cubos sí, rectángulos de cualquier forma no) se trata en la parte siguiente.` }
    ]
  },

  /* ================================================================ 1.3 */
  {
    id: '1-3',
    num: '1.3',
    corto: 'Densidad',
    titulo: 'Densidad, conjunto de Lebesgue y familias regulares',
    resumen: r`Puntos de densidad, conjunto de Lebesgue y qué familias de conjuntos pueden sustituir a las bolas.`,
    bloques: [

      { t: 'def', id: 'def-densidad', nombre: 'Punto de densidad de Lebesgue', md:
        r`Si $E$ es medible, $x\in\R^d$ es un **punto de densidad** de $E$ si
$$\lim_{\substack{m(B)\to0\\ x\in B}}\frac{m(B\cap E)}{m(B)} = 1.$$
Informalmente: las bolas pequeñas alrededor de $x$ están casi enteramente cubiertas por $E$. Más precisamente, para $\alpha<1$ cercano a $1$ y toda bola $B\ni x$ de radio suficientemente pequeño, $m(B\cap E)\ge\alpha\,m(B)$.` },

      { t: 'thm', id: 'cor-1.5', kind: 'corolario', num: '1.5',
        enunciado:
          r`Sea $E\subset\R^d$ medible. Entonces:
- **(i)** casi todo $x\in E$ es un punto de densidad de $E$;
- **(ii)** casi todo $x\notin E$ **no** es un punto de densidad de $E$.`,
        idea:
          r`Es el [[teo-1.4|teorema 1.4]] aplicado a $f = \chi_E$: el promedio de $\chi_E$ sobre $B$ es justo $m(B\cap E)/m(B)$, y el límite es $\chi_E(x)$, que vale $1$ en $E$ y $0$ fuera.`,
        usa: ['teo-1.4', 'def-densidad'] },

      { t: 'fig', fig: 'densidad', id: 'fig-densidad', corto: r`Densidad`, titulo: r`Puntos de densidad de un conjunto`,
        uso: r`Arrastra el punto sobre la figura, usa los botones o pulsa **Reproducir** para encoger la bola.`,
        md:
        r`El recuadro de la derecha es una **ampliación** de lo que ve la bola. En un punto interior de $E$ la proporción $m(B\cap E)/m(B)$ tiende a $1$ y en uno exterior a $0$. En la **frontera** el límite es otro: $1/2$ en un borde liso, $1/4$ en una esquina convexa de $90^\circ$, $3/4$ en una esquina entrante (en general, el ángulo dividido por $2\pi$). Esos son los puntos que el corolario 1.5 deja fuera, y forman un conjunto de medida cero.` },

      { t: 'def', id: 'def-lebesgue-set', nombre: 'Conjunto de Lebesgue', md:
        r`Si $f$ es localmente integrable en $\R^d$, su **conjunto de Lebesgue** consiste en los puntos $x\in\R^d$ donde $f(x)$ es finito y
$$\lim_{\substack{m(B)\to0\\ x\in B}}\frac1{m(B)}\int_B|f(y) - f(x)|\,dy = 0.$$`},

      { t: 'p', md:
        r`Dos observaciones inmediatas: **(a)** $x$ pertenece al conjunto de Lebesgue de $f$ si $f$ es continua en $x$; **(b)** si $x$ está en el conjunto de Lebesgue, entonces $\frac1{m(B)}\int_Bf\to f(x)$ (porque $\big|\frac1{m(B)}\int_B(f - f(x))\big|\le\frac1{m(B)}\int_B|f - f(x)|$).` },

      { t: 'thm', id: 'cor-1.6', kind: 'corolario', num: '1.6',
        enunciado:
          r`Si $f$ es localmente integrable en $\R^d$, casi todo punto pertenece al conjunto de Lebesgue de $f$.`,
        idea:
          r`El truco: $|f(y) - f(x)|$ **no** se puede tratar directamente porque $x$ varía, así que se compara con $|f(y) - r|$ para $r$ racional. Cada $r$ da un conjunto excepcional de medida cero; son numerables.`,
        demo: [
          r`Para cada racional $r$, el [[teo-1.4|teorema 1.4]] aplicado a $|f(y) - r|$ da un conjunto $E_r$ de medida cero tal que
$$\lim_{\substack{m(B)\to0\\ x\in B}}\frac1{m(B)}\int_B|f(y) - r|\,dy = |f(x) - r|\quad\text{si }x\notin E_r.$$`,
          r`Sea $E = \bigcup_{r\in\mathbb Q}E_r$, con $m(E) = 0$. Sea $x\notin E$ con $f(x)$ finito, y $\varepsilon>0$. Hay un racional $r$ con $|f(x) - r|<\varepsilon$.`,
          r`Como
$$\frac1{m(B)}\int_B|f(y) - f(x)|\,dy\le\frac1{m(B)}\int_B|f(y) - r|\,dy + |f(x) - r|,$$
tomando $\limsup$ resulta
$$\limsup_{\substack{m(B)\to0\\ x\in B}}\frac1{m(B)}\int_B|f(y) - f(x)|\,dy\le2\varepsilon.$$
Como $\varepsilon$ es arbitrario, $x$ está en el conjunto de Lebesgue.`
        ],
        usa: ['teo-1.4', 'def-lebesgue-set'] },

      { t: 'p', md:
        r`**Observación.** Los elementos de $L^1(\R^d)$ son clases de equivalencia (funciones iguales c.t.p.). El conjunto de puntos donde los promedios (4) convergen **no depende** del representante, pero el **conjunto de Lebesgue sí**: depende del representante concreto de $f$.` },

      { t: 'def', id: 'def-regular', nombre: 'Colección que se contrae regularmente', md:
        r`Una colección de conjuntos $\{U_\alpha\}$ **se contrae regularmente a $x$** (o tiene **excentricidad acotada** en $x$) si existe $c>0$ tal que para cada $U_\alpha$ hay una bola $B$ con
$$x\in B,\qquad U_\alpha\subset B,\qquad m(U_\alpha)\ge c\,m(B).$$
Es decir, $U_\alpha$ está contenido en una bola y su medida es comparable con la de ella.` },

      { t: 'p', md:
        r`Por ejemplo, los cubos abiertos que contienen a $x$ se contraen regularmente a $x$. En $\R^d$ con $d\ge2$, en cambio, la familia de **todos** los rectángulos abiertos que contienen a $x$ **no** lo hace: basta pensar en rectángulos muy delgados. Para esa familia, la existencia del límite c.t.p. y la desigualdad de tipo débil **fallan** (Problema 8 del capítulo).` },

      { t: 'fig', fig: 'regular', id: 'fig-regular', corto: r`Rectángulos`, titulo: r`Rectángulos y cubos: ¿se contraen regularmente?`,
        uso: r`Estira el rectángulo con $\rho$ y compara $m(U)/m(B)$ con la constante $c$.`,
        md:
        r`Un rectángulo $U$ inscrito en su bola $B$ cumple $m(U)/m(B)=\frac{4\rho}{\pi(1+\rho^2)}$, con $\rho$ el cociente largo/ancho. Para los **cubos** ($\rho=1$) vale siempre $2/\pi$: se contraen regularmente. Para **todos los rectángulos** esa razón baja a $0$ cuando $\rho\to\infty$, así que ninguna $c>0$ sirve para todos y la familia no se contrae regularmente (con ella fallan el límite y la desigualdad de tipo débil: Problema 8 del capítulo).` },

      { t: 'thm', id: 'cor-1.7', kind: 'corolario', num: '1.7',
        enunciado:
          r`Sea $f$ localmente integrable en $\R^d$. Si $\{U_\alpha\}$ se contrae regularmente a $x$, entonces
$$\lim_{\substack{m(U_\alpha)\to0\\ x\in U_\alpha}}\frac1{m(U_\alpha)}\int_{U_\alpha}f(y)\,dy = f(x)$$
para todo punto $x$ del conjunto de Lebesgue de $f$.`,
        idea:
          r`Se acota el promedio de $|f - f(x)|$ sobre $U_\alpha$ por $1/c$ veces el promedio sobre la bola envolvente $B$, y ese sí tiende a $0$ en puntos de Lebesgue.`,
        demo: [
          r`Si $x\in B$, $U_\alpha\subset B$ y $m(U_\alpha)\ge c\,m(B)$, entonces
$$\frac1{m(U_\alpha)}\int_{U_\alpha}|f(y) - f(x)|\,dy\le\frac1{c\,m(B)}\int_B|f(y) - f(x)|\,dy.$$`,
          r`Si $x$ está en el conjunto de Lebesgue y $m(U_\alpha)\to0$, también $m(B)\to0$ (pues $m(B)\le m(U_\alpha)/c$), y el lado derecho tiende a $0$. Por la observación (b) de arriba, los promedios de $f$ sobre $U_\alpha$ convergen a $f(x)$.`
        ],
        usa: ['def-regular', 'def-lebesgue-set', 'cor-1.6'] },

      { t: 'tabla', estudio: true, titulo: 'Resumen de la sección 1',
        cols: ['Resultado', 'Qué dice', 'De qué depende'],
        filas: [
          ['[[teo-1.1|Teo 1.1]]', r`$m(\{f^*>\alpha\})\le\frac{3^d}\alpha\norm f_1$`, r`Lema de Vitali 1.2 + compactos`],
          ['[[teo-1.3|Teo 1.3]]', r`Promedios sobre bolas $\to f(x)$ c.t.p.`, r`Tipo débil + densidad de $C_c$ + Chebyshev`],
          ['[[cor-1.5|Cor 1.5]]', r`Casi todo punto de $E$ es de densidad; casi ninguno de $E^c$`, r`Teo 1.4 con $f = \chi_E$`],
          ['[[cor-1.6|Cor 1.6]]', r`Casi todo punto está en el conjunto de Lebesgue`, r`Teo 1.4 con $|f - r|$, $r\in\mathbb Q$`],
          ['[[cor-1.7|Cor 1.7]]', r`Vale para familias que se contraen regularmente`, r`Comparar $U_\alpha$ con la bola envolvente`]
        ] }
    ]
  }

  ]
};
