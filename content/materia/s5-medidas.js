/* §5 — Medidas abstractas y Lebesgue–Stieltjes
   (Stein & Shakarchi, Real Analysis, Cap. 6, §1, pp. 263–273, y §3.3,
   pp. 281–285; los temas (III) y (IV) del temario citan también Tao,
   *An introduction to measure theory*, §1.7)

   Misma convención que s1: lo del libro en p/def/thm/ejemplo; lo propio
   en idea/trampa/nota, que se pinta como «Nota de estudio».

   Los resultados numerados de este archivo son del CAPÍTULO 6 y su número
   choca con los del Cap. 3 (hay un «Teorema 1.1» en los dos). Por eso
   llevan `cap: 6` —las etiquetas dicen «Teorema 1.1 del Cap. 6»— y sus
   ids empiezan por `c6-`. */
const r = String.raw;

export default {
  id: 's5',
  num: '5',
  cap: 6,
  corto: 'Medidas',
  titulo: 'Medidas abstractas y Lebesgue–Stieltjes',
  bajada: r`Carathéodory, la extensión de Hahn–Kolmogorov y las medidas $dF$ en $\R$`,
  fuente: 'Stein–Shakarchi, Cap. 6, §1 y §3.3 · Tao, §1.7',
  temas: ['III', 'IV'],
  dibujo: 'escalera',
  resumen: r`Del Cap. 6: una **medida exterior** cualquiera da una σ-álgebra y una medida (Carathéodory); una **premedida** en un álgebra da una medida exterior y por eso se **extiende** a la σ-álgebra generada, de forma única si es σ-finita (Hahn–Kolmogorov). En $\R$, las medidas de Borel finitas en intervalos acotados son exactamente las de **Lebesgue–Stieltjes** $dF$, con $\mu((a,b]) = F(b) - F(a)$.`,
  partes: [

  /* ================================================================ 5.1 */
  {
    id: '5-1',
    num: '5.1',
    corto: 'Carathéodory',
    titulo: 'Espacios de medida y el criterio de Carathéodory',
    resumen: r`σ-álgebras, medidas, medidas exteriores y el teorema que convierte una medida exterior en una medida.`,
    bloques: [

      { t: 'p', md:
        r`El Cap. 6 hace en abstracto lo que el Cap. 1 hizo con la medida de Lebesgue: separar las propiedades que hacen funcionar la teoría y tomarlas como axiomas. Un **espacio de medida** es un conjunto $X$ con dos objetos: una familia de conjuntos «medibles» y una medida sobre ella.` },

      { t: 'def', id: 'c6-def-sigma-algebra', nombre: 'σ-álgebra', md:
        r`Una **σ-álgebra** $\mathcal M$ en un conjunto $X$ es una colección **no vacía** de subconjuntos de $X$ cerrada por **complementos** y por **uniones e intersecciones numerables**. En particular $\emptyset$ y $X$ están en $\mathcal M$.` },

      { t: 'def', id: 'c6-def-medida', nombre: 'Medida y espacio de medida', md:
        r`Una **medida** en $(X,\mathcal M)$ es una función $\mu:\mathcal M\to[0,\infty]$ **numerablemente aditiva**: si $E_1,E_2,\dots$ es una familia numerable de conjuntos **disjuntos** de $\mathcal M$,
$$\mu\Big(\bigcup_{n=1}^\infty E_n\Big) = \sum_{n=1}^\infty\mu(E_n).$$
La terna $(X,\mathcal M,\mu)$ es un **espacio de medida**. Es **σ-finito** si $X$ es unión numerable de conjuntos medibles de medida finita.` },

      { t: 'nota', tono: 'trampa', titulo: r`¿Y $\mu(\emptyset) = 0$?`, md:
        r`El libro solo pide la aditividad numerable. Tomando todos los $E_n = \emptyset$ sale $\mu(\emptyset) = \sum_n\mu(\emptyset)$, que obliga a $\mu(\emptyset)\in\{0,\infty\}$; y si algún conjunto tiene medida finita, $\mu(\emptyset) = 0$. En el curso (y en la pauta de las pruebas) **$\mu(\emptyset) = 0$ es parte de la definición**: al verificar que algo es una medida, se comprueban las dos cosas.` },

      { t: 'ejemplo', id: 'c6-ej-discreto', titulo: 'Medida discreta y medida de contar', md:
        r`$X = \{x_n\}_{n\ge1}$ numerable, $\mathcal M$ = todos los subconjuntos de $X$, y $\mu$ determinada por $\mu(\{x_n\}) = \mu_n$, con $\{\mu_n\}$ una sucesión dada en $[0,\infty]$: $\mu(E) = \sum_{x_n\in E}\mu_n$. Si $\mu_n = 1$ para todo $n$ es la **medida de contar**, que se denota $\#$. Integrar respecto de ella es sumar series (absolutamente) convergentes.` },

      { t: 'ejemplo', id: 'c6-ej-densidad', titulo: r`$\mu(E) = \int_Ef\,dx$`, md:
        r`$X = \R^d$, $\mathcal M$ = los conjuntos medibles Lebesgue, y $\mu(E) = \int_Ef\,dx$ con $f\ge0$ medible fija. Con $f = 1$ es la medida de Lebesgue. La aditividad numerable sale de las propiedades de la integral de funciones no negativas del Cap. 2 (Cor. 1.10).` },

      { t: 'nota', tono: 'metodo', titulo: 'Lo que vale en todo espacio de medida', md:
        r`Las mismas demostraciones del Cap. 1 (con $m$ cambiada por $\mu$) dan, para $E,F,E_k\in\mathcal M$:
- **monotonía**: $E\subset F\Rightarrow\mu(E)\le\mu(F)$, y si $\mu(E)<\infty$, $\mu(F\setminus E) = \mu(F) - \mu(E)$;
- **subaditividad numerable**: $\mu\big(\bigcup_kE_k\big)\le\sum_k\mu(E_k)$;
- **continuidad por abajo**: $E_k\nearrow E\Rightarrow\mu(E_k)\to\mu(E)$;
- **continuidad por arriba**: $E_k\searrow E$ y $\mu(E_1)<\infty\Rightarrow\mu(E_k)\to\mu(E)$.

La última **necesita** $\mu(E_1)<\infty$: con la medida de contar en $\N$, $E_k = \{k,k+1,\dots\}$ decrece a $\emptyset$ y todas tienen medida $\infty$.` },

      { t: 'p', md:
        r`Construir medidas útiles requiere, como con la de Lebesgue, una noción previa de medida **exterior**, definida en **todos** los subconjuntos.` },

      { t: 'def', id: 'c6-def-exterior', nombre: 'Medida exterior', md:
        r`Una **medida exterior** en $X$ es una función $\mu_*$ de la colección de **todos** los subconjuntos de $X$ en $[0,\infty]$ tal que:
- **(i)** $\mu_*(\emptyset) = 0$;
- **(ii)** si $E_1\subset E_2$, entonces $\mu_*(E_1)\le\mu_*(E_2)$;
- **(iii)** si $E_1,E_2,\dots$ es una familia numerable de conjuntos,
$$\mu_*\Big(\bigcup_{j=1}^\infty E_j\Big)\le\sum_{j=1}^\infty\mu_*(E_j).$$` },

      { t: 'p', md:
        r`La medida exterior de Lebesgue $m_*$ del Cap. 1 es el ejemplo modelo, y pertenece a una clase grande de medidas exteriores que se obtienen **cubriendo** con una familia de conjuntos especiales cuya medida se da por conocida: es la idea de premedida de la parte 5.3. Otro ejemplo es la medida de Hausdorff del Cap. 7.` },

      { t: 'def', id: 'c6-def-caratheodory', nombre: 'Conjunto medible (Carathéodory)', md:
        r`Sea $\mu_*$ una medida exterior en $X$. Un conjunto $E\subset X$ es **medible en el sentido de Carathéodory** (o simplemente **medible**) si
$$\mu_*(A) = \mu_*(E\cap A) + \mu_*(E^c\cap A)\qquad\text{para todo }A\subset X.\tag{1}$$
Es decir, $E$ **separa** cualquier conjunto $A$ en dos partes que se comportan bien respecto de $\mu_*$; por eso (1) se llama también **condición de separación**.` },

      { t: 'p', md:
        r`Dos observaciones inmediatas:
- **Basta una desigualdad.** Por la subaditividad (iii), $\mu_*(A)\le\mu_*(E\cap A) + \mu_*(E^c\cap A)$ vale siempre; para probar que $E$ es medible basta ver
$$\mu_*(A)\ge\mu_*(E\cap A) + \mu_*(E^c\cap A)\qquad\text{para todo }A\subset X.$$
- **Los conjuntos de medida exterior $0$ son medibles**: si $\mu_*(E) = 0$, entonces $\mu_*(E\cap A)\le\mu_*(E) = 0$ y $\mu_*(E^c\cap A)\le\mu_*(A)$.

En $\R^d$ con la medida exterior de Lebesgue, ser medible en el sentido (1) **equivale** a ser medible Lebesgue en el sentido del Cap. 1 (Ejercicio 3 del Cap. 6).` },

      { t: 'thm', id: 'c6-teo-1.1', kind: 'teorema', num: '1.1', cap: 6, nombre: 'Carathéodory',
        enunciado:
          r`Dada una medida exterior $\mu_*$ en un conjunto $X$, la colección $\mathcal M$ de los conjuntos medibles en el sentido de Carathéodory es una **σ-álgebra**, y $\mu_*$ restringida a $\mathcal M$ es una **medida**.`,
        idea:
          r`La condición (1) es simétrica en $E$ y $E^c$, así que los complementos son gratis. El trabajo está en las uniones: primero dos conjuntos (aplicando (1) a uno y después al otro), luego uniones finitas disjuntas, y al final se pasa al límite con la subaditividad. Tomando $A$ igual a la propia unión sale la aditividad numerable.`,
        demo: [
          r`**Complementos.** Es claro que $\emptyset$ y $X$ están en $\mathcal M$, y la simetría de (1) en $E$ y $E^c$ da $E^c\in\mathcal M$ si $E\in\mathcal M$.`,
          r`**Uniones de dos.** Si $E_1,E_2\in\mathcal M$ y $A\subset X$, usando (1) para $E_2$ y después para $E_1$:
$$\begin{aligned}\mu_*(A) &= \mu_*(E_2\cap A) + \mu_*(E_2^c\cap A)\\ &= \mu_*(E_1\cap E_2\cap A) + \mu_*(E_1^c\cap E_2\cap A) + \mu_*(E_1\cap E_2^c\cap A) + \mu_*(E_1^c\cap E_2^c\cap A)\\ &\ge\mu_*\big((E_1\cup E_2)\cap A\big) + \mu_*\big((E_1\cup E_2)^c\cap A\big),\end{aligned}$$
por la subaditividad, ya que $E_1\cup E_2$ es la unión de $E_1\cap E_2$, $E_1^c\cap E_2$ y $E_1\cap E_2^c$. Luego $E_1\cup E_2\in\mathcal M$.`,
          r`**Aditividad finita.** Si además $E_1\cap E_2 = \emptyset$, aplicando (1) a $E_1$ con $A = E_1\cup E_2$:
$$\mu_*(E_1\cup E_2) = \mu_*\big(E_1\cap(E_1\cup E_2)\big) + \mu_*\big(E_1^c\cap(E_1\cup E_2)\big) = \mu_*(E_1) + \mu_*(E_2).$$`,
          r`**Uniones numerables disjuntas.** Sean $E_1,E_2,\dots\in\mathcal M$ disjuntos, $G_n = \bigcup_{j\le n}E_j$ y $G = \bigcup_jE_j$. Cada $G_n\in\mathcal M$, y para todo $A\subset X$, aplicando (1) a $E_n$ con el conjunto $G_n\cap A$,
$$\mu_*(G_n\cap A) = \mu_*(E_n\cap A) + \mu_*(G_{n-1}\cap A) = \dots = \sum_{j=1}^n\mu_*(E_j\cap A).$$`,
          r`Como $G_n\in\mathcal M$ y $G^c\subset G_n^c$,
$$\mu_*(A) = \mu_*(G_n\cap A) + \mu_*(G_n^c\cap A)\ge\sum_{j=1}^n\mu_*(E_j\cap A) + \mu_*(G^c\cap A).$$
Haciendo $n\to\infty$ y usando la subaditividad,
$$\mu_*(A)\ge\sum_{j=1}^\infty\mu_*(E_j\cap A) + \mu_*(G^c\cap A)\ge\mu_*(G\cap A) + \mu_*(G^c\cap A)\ge\mu_*(A).$$`,
          r`Todas las desigualdades son igualdades: $G\in\mathcal M$. Con $A = G$ se obtiene $\mu_*(G) = \sum_j\mu_*(E_j)$, la aditividad numerable. Como toda unión numerable se escribe como unión numerable **disjunta** de conjuntos de $\mathcal M$ ($E_j\setminus\bigcup_{i<j}E_i$), $\mathcal M$ es una σ-álgebra.`
        ],
        usa: ['c6-def-exterior', 'c6-def-caratheodory'] },

      { t: 'def', id: 'c6-def-completo', nombre: 'Espacio de medida completo', md:
        r`$(X,\mathcal M,\mu)$ es **completo** si todo subconjunto de un conjunto de medida cero es medible: si $F\in\mathcal M$, $\mu(F) = 0$ y $E\subset F$, entonces $E\in\mathcal M$.

El espacio del [[c6-teo-1.1|teorema 1.1]] es siempre completo, porque los conjuntos de medida exterior $0$ son medibles.` },

      { t: 'nota', tono: 'idea', titulo: 'La compleción', md:
        r`No todo espacio de medida es completo (la medida de Lebesgue restringida a los borelianos no lo es), pero todo espacio se puede **completar** añadiendo los subconjuntos de los conjuntos nulos: $\overline{\mathcal M}$ son los $E\cup Z$ con $E\in\mathcal M$ y $Z\subset F\in\mathcal M$, $\mu(F) = 0$, y $\overline\mu(E\cup Z) = \mu(E)$. Es el [[ej:13|Ejercicio 13]] (Ejercicio 2 del Cap. 6).` },

      { t: 'nota', tono: 'metodo', titulo: 'Cómo verificar que algo es un espacio de medida', md:
        r`1. **σ-álgebra**: que $\emptyset$ (o $X$) esté; que sea cerrada por complementos; que sea cerrada por uniones numerables. Las intersecciones salen de las dos anteriores (De Morgan).
2. **Medida**: $\mu(\emptyset) = 0$ y aditividad numerable para familias **disjuntas**. Casi siempre conviene separar casos según cuántos conjuntos de la familia son «grandes».
3. **¿Está bien definida?** Si la definición de $\mu$ va por casos, hay que ver que los casos no se pisan (un conjunto no puede estar en dos a la vez con valores distintos).` }
    ]
  },

  /* ================================================================ 5.2 */
  {
    id: '5-2',
    num: '5.2',
    corto: 'Borel',
    titulo: 'Medidas exteriores métricas y medidas de Borel',
    resumen: r`Si la medida exterior suma sobre conjuntos separados, los borelianos son medibles; si además la medida es finita en bolas, es regular.`,
    bloques: [

      { t: 'p', md:
        r`Un **espacio métrico** es un conjunto $X$ con una función $d:X\times X\to[0,\infty)$ tal que $d(x,y) = 0\iff x = y$, $d(x,y) = d(y,x)$ y $d(x,z)\le d(x,y) + d(y,z)$. Las **bolas abiertas** son $B_r(x) = \{y\in X : d(x,y)<r\}$; un conjunto $O$ es **abierto** si para todo $x\in O$ hay $r>0$ con $B_r(x)\subset O$, y es **cerrado** si su complemento es abierto. Por ejemplo, $\R^d$ con $d(x,y) = |x - y|$.` },

      { t: 'def', id: 'c6-def-borel', nombre: 'σ-álgebra de Borel', md:
        r`La **σ-álgebra de Borel** $\mathcal B_X$ de un espacio métrico $X$ es la **menor σ-álgebra que contiene a los abiertos** de $X$: la intersección de todas las σ-álgebras que contienen a los abiertos (la intersección de σ-álgebras es una σ-álgebra). Sus elementos son los **conjuntos de Borel** (borelianos).` },

      { t: 'def', id: 'c6-def-exterior-metrica', nombre: 'Medida exterior métrica', md:
        r`La **distancia** entre dos conjuntos es $d(A,B) = \inf\{d(x,y) : x\in A,\ y\in B\}$. Una medida exterior $\mu_*$ en $X$ es **métrica** si
$$\mu_*(A\cup B) = \mu_*(A) + \mu_*(B)\qquad\text{siempre que } d(A,B)>0.$$
Esta propiedad fue clave en el caso de la medida exterior de Lebesgue.` },

      { t: 'thm', id: 'c6-teo-1.2', kind: 'teorema', num: '1.2', cap: 6,
        enunciado:
          r`Si $\mu_*$ es una medida exterior métrica en un espacio métrico $X$, los conjuntos de Borel de $X$ son medibles. Por tanto $\mu_*$ restringida a $\mathcal B_X$ es una medida.`,
        idea:
          r`Basta ver que los **cerrados** son medibles (generan $\mathcal B_X$ y los medibles forman una σ-álgebra). Para un cerrado $F$, los puntos de $A\setminus F$ a distancia $\ge1/n$ de $F$ están separados de $F\cap A$, así que ahí $\mu_*$ suma; lo delicado es pasar al límite en $n$, y para eso se usan las «coronas» $B_n$ alternadas, que también están separadas entre sí.`,
        demo: [
          r`Por la definición de $\mathcal B_X$ y el [[c6-teo-1.1|teorema 1.1]] basta ver que todo cerrado $F$ es medible. Sea $A\subset X$ con $\mu_*(A)<\infty$ (si es $\infty$ no hay nada que probar) y, para $n>0$,
$$A_n = \{x\in F^c\cap A : d(x,F)\ge1/n\}.$$
Entonces $A_n\subset A_{n+1}$ y, como $F$ es cerrado, $F^c\cap A = \bigcup_nA_n$. Además $d(F\cap A,A_n)\ge1/n$, y como $\mu_*$ es métrica,
$$\mu_*(A)\ge\mu_*\big((F\cap A)\cup A_n\big) = \mu_*(F\cap A) + \mu_*(A_n).\tag{2}$$`,
          r`**Afirmación:** $\lim_n\mu_*(A_n) = \mu_*(F^c\cap A)$. (3) Sea $B_n = A_{n+1}\cap A_n^c$. Se tiene $d(B_{n+1},A_n)\ge\frac1{n(n+1)}$: si $x\in B_{n+1}$ y $d(x,y)<\frac1{n(n+1)}$, la desigualdad triangular da $d(y,F)<1/n$, luego $y\notin A_n$.`,
          r`Por eso
$$\mu_*(A_{2k+1})\ge\mu_*(B_{2k}\cup A_{2k-1}) = \mu_*(B_{2k}) + \mu_*(A_{2k-1}),$$
y por inducción $\mu_*(A_{2k+1})\ge\sum_{j=1}^k\mu_*(B_{2j})$. Del mismo modo $\mu_*(A_{2k})\ge\sum_{j=1}^k\mu_*(B_{2j-1})$. Como $\mu_*(A)<\infty$, las series $\sum\mu_*(B_{2j})$ y $\sum\mu_*(B_{2j-1})$ convergen.`,
          r`Como $F^c\cap A = A_n\cup\bigcup_{j>n}B_j$,
$$\mu_*(A_n)\le\mu_*(F^c\cap A)\le\mu_*(A_n) + \sum_{j=n+1}^\infty\mu_*(B_j),$$
y la cola tiende a $0$: eso prueba (3). Haciendo $n\to\infty$ en (2), $\mu_*(A)\ge\mu_*(F\cap A) + \mu_*(F^c\cap A)$, así que $F$ es medible.`
        ],
        usa: ['c6-teo-1.1', 'c6-def-exterior-metrica', 'c6-def-borel'] },

      { t: 'def', id: 'c6-def-medida-borel', nombre: 'Medida de Borel', md:
        r`Si $X$ es un espacio métrico, una medida definida en los conjuntos de Borel de $X$ es una **medida de Borel**.` },

      { t: 'thm', id: 'c6-prop-1.3', kind: 'proposicion', num: '1.3', cap: 6, nombre: 'Regularidad',
        enunciado:
          r`Sea $\mu$ una medida de Borel **finita en todas las bolas** de radio finito de $X$. Entonces para todo conjunto de Borel $E$ y todo $\varepsilon>0$ existen un abierto $O$ y un cerrado $F$ con
$$F\subset E\subset O,\qquad\mu(O\setminus E)<\varepsilon,\qquad\mu(E\setminus F)<\varepsilon.$$`,
        idea:
          r`Se llama $\mathcal C$ a la colección de los $E$ que cumplen la conclusión y se ve que es una σ-álgebra que contiene a los abiertos: así contiene a todos los borelianos. Los complementos son gratis (cambian abierto por cerrado), las uniones salen con $\varepsilon/2^k$, y la única dificultad es que una unión numerable de cerrados no es cerrada: ahí entra la finitud en bolas.`,
        demo: [
          r`**Observación previa.** Si $F^* = \bigcup_kF_k$ con $F_k$ cerrados, para todo $\varepsilon>0$ hay un cerrado $F\subset F^*$ con $\mu(F^*\setminus F)<\varepsilon$. Se supone $F_k$ creciente. Se fija $x_0\in X$, $B_n = \{x : d(x,x_0)<n\}$ y $B_0 = \emptyset$. Para cada $n$, $F^*\cap(\overline B_n\setminus B_{n-1})$ es el límite creciente de los cerrados $F_k\cap(\overline B_n\setminus B_{n-1})$, y como $B_n$ tiene medida finita hay $N(n)$ con $\mu\big((F^*\setminus F_{N(n)})\cap(\overline B_n\setminus B_{n-1})\big)<\varepsilon/2^n$.`,
          r`Sea $F = \bigcup_n\big(F_{N(n)}\cap(\overline B_n\setminus B_{n-1})\big)$. Entonces $\mu(F^*\setminus F)<\sum_n\varepsilon/2^n = \varepsilon$. Además $F\cap\overline B_k$ es unión **finita** de cerrados, luego cerrado, para todo $k$; y un conjunto con todas esas intersecciones cerradas es cerrado. Así $F$ es cerrado.`,
          r`**La colección $\mathcal C$.** Si $E\in\mathcal C$, también $E^c\in\mathcal C$ (los complementos intercambian abiertos y cerrados). Si $E = \bigcup_kE_k$ con $E_k\in\mathcal C$, hay abiertos $O_k\supset E_k$ con $\mu(O_k\setminus E_k)<\varepsilon/2^k$, y $O = \bigcup_kO_k$ cumple $O\setminus E\subset\bigcup_k(O_k\setminus E_k)$, luego $\mu(O\setminus E)\le\varepsilon$.`,
          r`Hay también cerrados $F_k\subset E_k$ con $\mu(E_k\setminus F_k)<\varepsilon/2^k$; con $F^* = \bigcup_kF_k$ se tiene $\mu(E\setminus F^*)<\varepsilon$. $F^*$ no tiene por qué ser cerrado, pero la observación da un cerrado $F\subset F^*$ con $\mu(F^*\setminus F)<\varepsilon$, y entonces $\mu(E\setminus F)<2\varepsilon$. Luego $\bigcup_kE_k\in\mathcal C$.`,
          r`**Los abiertos están en $\mathcal C$.** Lo de contenerlo en un abierto es inmediato ($O\subset O$). Para el cerrado interior, $F_k = \{x\in\overline B_k : d(x,O^c)\ge1/k\}$ es cerrado y $O = \bigcup_kF_k$; la observación da el cerrado buscado. Así $\mathcal C$ es una σ-álgebra que contiene a los abiertos, y contiene a todos los borelianos.`
        ],
        usa: ['c6-def-medida-borel', 'c6-def-borel'] },

      { t: 'nota', tono: 'trampa', titulo: 'Sin «finita en bolas», la regularidad falla', md:
        r`La hipótesis se cumple en muchos casos (Lebesgue, Lebesgue–Stieltjes) pero no en todos. La **medida de contar** en $\R^d$, restringida a los borelianos, es una medida de Borel: con $E = \{0\}$ vale $\mu(E) = 1$, pero todo abierto $O\ni0$ tiene infinitos puntos, así que $\mu(O) = \infty$ y $\inf\{\mu(O) : O\supset E\text{ abierto}\} = \infty\neq1$. (Es un «cierto o falso» del examen de 2021.)` },

      { t: 'nota', tono: 'idea', titulo: 'Para qué sirve la regularidad', md:
        r`Dos medidas de Borel finitas en bolas que coinciden en los abiertos coinciden en todos los borelianos: por la [[c6-prop-1.3|proposición 1.3]], $\mu(E) = \inf\{\mu(O) : O\supset E\text{ abierto}\}$. Es lo que da la **unicidad** de la medida de Lebesgue–Stieltjes en la parte 5.4.` }
    ]
  },

  /* ================================================================ 5.3 */
  {
    id: '5-3',
    num: '5.3',
    corto: 'Extensión',
    titulo: 'Álgebras, premedidas y el teorema de extensión',
    resumen: r`Una premedida en un álgebra define una medida exterior que la extiende a la σ-álgebra generada (Hahn–Kolmogorov); si es σ-finita, de forma única.`,
    bloques: [

      { t: 'p', md:
        r`La definición de una medida exterior suele depender de una idea más primitiva de medida, dada en una clase más simple de conjuntos: es el papel de la **premedida**. Toda premedida se extiende a una medida.` },

      { t: 'def', id: 'c6-def-algebra', nombre: 'Álgebra de conjuntos', md:
        r`Un **álgebra** en $X$ es una colección **no vacía** de subconjuntos de $X$ cerrada por **complementos**, **uniones finitas** e **intersecciones finitas**. (A diferencia de una σ-álgebra, solo se piden operaciones **finitas**.)` },

      { t: 'def', id: 'c6-def-premedida', nombre: 'Premedida', md:
        r`Sea $\mathcal A$ un álgebra en $X$. Una **premedida** en $\mathcal A$ es una función $\mu_0:\mathcal A\to[0,\infty]$ tal que:
- **(i)** $\mu_0(\emptyset) = 0$;
- **(ii)** si $E_1,E_2,\dots$ es una familia numerable de conjuntos **disjuntos** de $\mathcal A$ **y** $\bigcup_kE_k\in\mathcal A$, entonces
$$\mu_0\Big(\bigcup_{k=1}^\infty E_k\Big) = \sum_{k=1}^\infty\mu_0(E_k).$$

En particular $\mu_0$ es finitamente aditiva en $\mathcal A$. Se dice que $\mu_0$ es **σ-finita** si $X$ es unión numerable de conjuntos de $\mathcal A$ de premedida finita.` },

      { t: 'thm', id: 'c6-lema-1.4', kind: 'lema', num: '1.4', cap: 6,
        enunciado:
          r`Si $\mu_0$ es una premedida en un álgebra $\mathcal A$, se define para todo $E\subset X$
$$\mu_*(E) = \inf\Big\{\sum_{j=1}^\infty\mu_0(E_j) : E\subset\bigcup_{j=1}^\infty E_j,\ E_j\in\mathcal A\ \text{para todo }j\Big\}.$$
Entonces $\mu_*$ es una medida exterior en $X$ que cumple:
- **(i)** $\mu_*(E) = \mu_0(E)$ para todo $E\in\mathcal A$;
- **(ii)** todo conjunto de $\mathcal A$ es medible en el sentido de Carathéodory (1).`,
        idea:
          r`Es la receta de la medida exterior de Lebesgue con cubos cambiados por conjuntos de $\mathcal A$. (i): «$\le$» porque $E$ se cubre a sí mismo; «$\ge$» haciendo disjunto el cubrimiento **dentro de $E$** y usando que la unión vuelve a ser $E\in\mathcal A$, así que (ii) de premedida se aplica. (ii): partir cada $E_j$ del cubrimiento en $E\cap E_j$ y $E^c\cap E_j$, que siguen en $\mathcal A$.`,
        demo: [
          r`Que $\mu_*$ es una medida exterior no presenta dificultad (para la subaditividad, se cubre cada $E_k$ con un error $\varepsilon/2^k$ y se juntan los cubrimientos).`,
          r`**(i)** Si $E\in\mathcal A$, $\mu_*(E)\le\mu_0(E)$ porque $E$ se cubre a sí mismo. Para la otra desigualdad, sea $E\subset\bigcup_jE_j$ con $E_j\in\mathcal A$, y
$$E_k' = E\cap\Big(E_k\setminus\bigcup_{j<k}E_j\Big).$$
Los $E_k'$ son conjuntos **disjuntos** de $\mathcal A$, $E_k'\subset E_k$ y $E = \bigcup_kE_k'\in\mathcal A$. Por (ii) de premedida (y la monotonía de $\mu_0$, que sale de la aditividad finita),
$$\mu_0(E) = \sum_k\mu_0(E_k')\le\sum_k\mu_0(E_k).$$
Tomando ínfimo sobre los cubrimientos, $\mu_0(E)\le\mu_*(E)$.`,
          r`**(ii)** Sean $A\subset X$, $E\in\mathcal A$ y $\varepsilon>0$. Hay $E_1,E_2,\dots\in\mathcal A$ con $A\subset\bigcup_jE_j$ y $\sum_j\mu_0(E_j)\le\mu_*(A) + \varepsilon$. Como $\mu_0$ es finitamente aditiva en $\mathcal A$ y $E\cap E_j$, $E^c\cap E_j$ cubren $E\cap A$ y $E^c\cap A$,
$$\sum_j\mu_0(E_j) = \sum_j\mu_0(E\cap E_j) + \sum_j\mu_0(E^c\cap E_j)\ge\mu_*(E\cap A) + \mu_*(E^c\cap A).$$
Así $\mu_*(A) + \varepsilon\ge\mu_*(E\cap A) + \mu_*(E^c\cap A)$ para todo $\varepsilon$: $E$ es medible.`
        ],
        usa: ['c6-def-premedida', 'c6-def-algebra', 'c6-def-caratheodory'] },

      { t: 'def', id: 'c6-def-generada', nombre: 'σ-álgebra generada', md:
        r`La **σ-álgebra generada** por un álgebra $\mathcal A$ —se escribe $\sigma(\mathcal A)$— es la menor σ-álgebra que contiene a $\mathcal A$: la intersección de todas las σ-álgebras que la contienen. Se denota $\mathcal A_\sigma$ la colección de las uniones numerables de conjuntos de $\mathcal A$, y $\mathcal A_{\sigma\delta}$ la de las intersecciones numerables de conjuntos de $\mathcal A_\sigma$; ambas están dentro de $\sigma(\mathcal A)$.` },

      { t: 'thm', id: 'c6-teo-1.5', kind: 'teorema', num: '1.5', cap: 6, nombre: 'Extensión de Hahn–Kolmogorov',
        enunciado:
          r`Sea $\mathcal A$ un álgebra de conjuntos en $X$, $\mu_0$ una premedida en $\mathcal A$ y $\mathcal M = \sigma(\mathcal A)$ la σ-álgebra generada por $\mathcal A$. Entonces existe una **medida** $\mu$ en $\mathcal M$ que **extiende** a $\mu_0$.

**Unicidad** (se ve en la demostración): si $\mu_0$ es σ-finita, $\mu$ es la **única** medida en $\mathcal M$ que extiende a $\mu_0$.`,
        idea:
          r`Existencia: premedida → medida exterior ([[c6-lema-1.4|lema 1.4]]) → medida en los Carathéodory-medibles ([[c6-teo-1.1|teorema 1.1]]), que contienen a $\mathcal A$ y por tanto a $\sigma(\mathcal A)$. Unicidad: otra extensión $\nu$ coincide con $\mu$ en los conjuntos de $\mathcal A_\sigma$ (por continuidad), y un conjunto de medida finita se aproxima desde fuera por ellos; σ-finita para trocear $X$.`,
        demo: [
          r`**Existencia.** La medida exterior $\mu_*$ inducida por $\mu_0$ ([[c6-lema-1.4|lema 1.4]]) define una medida en la σ-álgebra de los conjuntos medibles de Carathéodory ([[c6-teo-1.1|teorema 1.1]]). Por (ii) del lema esa σ-álgebra contiene a $\mathcal A$, luego a $\mathcal M = \sigma(\mathcal A)$, y por (i) la medida coincide con $\mu_0$ en $\mathcal A$. Su restricción $\mu$ a $\mathcal M$ es la extensión buscada. (En general $\mathcal M$ no es tan grande como la clase de **todos** los conjuntos medibles en el sentido (1).)`,
          r`**Unicidad, primer paso.** Sea $\nu$ otra medida en $\mathcal M$ que coincide con $\mu_0$ en $\mathcal A$, y $F\in\mathcal M$ con $\mu(F)<\infty$. Si $F\subset\bigcup_jE_j$ con $E_j\in\mathcal A$, entonces $\nu(F)\le\sum_j\nu(E_j) = \sum_j\mu_0(E_j)$; tomando ínfimo, $\nu(F)\le\mu(F)$.`,
          r`**Segundo paso.** Si $E = \bigcup_jE_j$ con $E_j\in\mathcal A$, como $\nu$ y $\mu$ coinciden en $\mathcal A$ (y $\bigcup_{j\le n}E_j\in\mathcal A$),
$$\nu(E) = \lim_{n\to\infty}\nu\Big(\bigcup_{j=1}^nE_j\Big) = \lim_{n\to\infty}\mu\Big(\bigcup_{j=1}^nE_j\Big) = \mu(E).$$
Eligiendo los $E_j$ con $\mu(E)\le\mu(F) + \varepsilon$, como $\mu(F)<\infty$ se tiene $\mu(E\setminus F)\le\varepsilon$, y
$$\mu(F)\le\mu(E) = \nu(E) = \nu(F) + \nu(E\setminus F)\le\nu(F) + \mu(E\setminus F)\le\nu(F) + \varepsilon,$$
usando el primer paso en $E\setminus F$. Así $\mu(F) = \nu(F)$.`,
          r`**Caso σ-finito.** Se escribe $X = \bigcup_jE_j$ con $E_j\in\mathcal A$ **disjuntos** y $\mu(E_j)<\infty$ (si $X = \bigcup_jX_j$ con $X_j\in\mathcal A$ de premedida finita, basta quitarle a cada $X_j$ los anteriores). Para todo $F\in\mathcal M$,
$$\mu(F) = \sum_j\mu(F\cap E_j) = \sum_j\nu(F\cap E_j) = \nu(F).$$`
        ],
        usa: ['c6-lema-1.4', 'c6-teo-1.1', 'c6-def-generada'] },

      { t: 'thm', id: 'c6-prop-1.6', kind: 'proposicion', num: '1.6', cap: 6,
        enunciado:
          r`(Para la premedida $\mu_0$ y su medida exterior $\mu_*$.) Para todo conjunto $E$ y todo $\varepsilon>0$ existen $E_1\in\mathcal A_\sigma$ y $E_2\in\mathcal A_{\sigma\delta}$ con $E\subset E_1$, $E\subset E_2$ y
$$\mu_*(E_1)\le\mu_*(E) + \varepsilon,\qquad\mu_*(E_2) = \mu_*(E).$$`,
        idea:
          r`El libro deja los detalles al lector; está implícito en la prueba del teorema 1.5. $E_1$ es la unión de un cubrimiento casi óptimo de la definición de $\mu_*$, y $E_2$ la intersección de los $E_1$ obtenidos con $\varepsilon = 1/n$ (si $\mu_*(E) = \infty$, basta $E_2 = X$).` },

      { t: 'nota', tono: 'idea', titulo: 'Hahn–Kolmogorov, en una línea', md:
        r`$$\mu_0\ \text{en}\ \mathcal A\ \xrightarrow{\ \text{Lema 1.4}\ }\ \mu_*\ \text{en todo}\ X\ \xrightarrow{\ \text{Teo 1.1}\ }\ \mu_*\big|_{\mathcal M_*}\ \xrightarrow{\ \text{restringir}\ }\ \mu\ \text{en}\ \sigma(\mathcal A)$$
donde $\mathcal M_*\supset\sigma(\mathcal A)$ son los conjuntos Carathéodory-medibles. Tao (§1.7) llama **teorema de Hahn–Kolmogorov** a este resultado —toda premedida en un álgebra se extiende a una medida— y su demostración es esta misma construcción, que da la medida en $\mathcal M_*$ (completa) y, restringiéndola, en $\sigma(\mathcal A)$; el temario usa ese nombre. Cuando un ejercicio dice «la extensión de Hahn–Kolmogorov», es $\mu = \mu_*$ en $\mathcal M_*$ (o en $\sigma(\mathcal A)$).` },

      { t: 'nota', tono: 'trampa', titulo: 'Sin σ-finitud no hay unicidad', md:
        r`La unicidad del [[c6-teo-1.5|teorema 1.5]] usa que $X$ se trocea en conjuntos de $\mathcal A$ de medida finita, y sin eso falla: en $X = \Q$, con el álgebra de las uniones finitas de $(a,b]\cap\Q$ y $\mu_0 = \infty$ en todo conjunto no vacío, $c\cdot\#$ extiende a $\mu_0$ para todo $c\in(0,\infty]$. Es el [[ej:15|Ejercicio 15]].` }
    ]
  },

  /* ================================================================ 5.4 */
  {
    id: '5-4',
    num: '5.4',
    corto: 'Stieltjes',
    titulo: r`Medidas de Borel en $\R$ y la integral de Lebesgue–Stieltjes`,
    resumen: r`Cada función creciente y continua por la derecha da una medida de Borel con $\mu((a,b]) = F(b) - F(a)$, y toda medida de Borel finita en intervalos acotados es de esa forma.`,
    bloques: [

      { t: 'p', md:
        r`La integral de Stieltjes generaliza la de Riemann $\int_a^bf(x)\,dx$ cambiando los incrementos $dx$ por los incrementos $dF(x)$ de una función creciente $F$. Desde el punto de vista de este capítulo la pregunta es: ¿qué medidas en $\R$ —en particular, en los borelianos— salen así?` },

      { t: 'p', md:
        r`Una función creciente $F$ tiene a lo sumo una cantidad numerable de discontinuidades (lema 3.12 del Cap. 3), y en cada una existen
$$F(x_0^-) = \lim_{x\to x_0^-}F(x),\qquad F(x_0^+) = \lim_{x\to x_0^+}F(x),$$
con $F(x_0^-)<F(x_0^+)$ y $F(x_0)$ en algún lugar entre ambos. Para tener una correspondencia **biunívoca** entre medidas y funciones crecientes hay que normalizarlas.` },

      { t: 'def', id: 'c6-def-normalizada', nombre: 'Función creciente normalizada', md:
        r`Una función creciente $F$ en $\R$ está **normalizada** si es **continua por la derecha** en todo punto: $F(x) = F(x^+)$. Toda creciente se normaliza cambiando su valor en cada discontinuidad $x_0$ por $F(x_0^+)$; sigue siendo creciente.` },

      { t: 'thm', id: 'c6-teo-3.5', kind: 'teorema', num: '3.5', cap: 6, nombre: 'Lebesgue–Stieltjes',
        enunciado:
          r`Sea $F$ creciente y normalizada en $\R$. Existe una **única** medida $\mu$ (también denotada $dF$ o $\mu_F$) en los borelianos $\mathcal B$ de $\R$ tal que
$$\mu((a,b]) = F(b) - F(a)\qquad\text{si } a<b.$$
Recíprocamente, si $\mu$ es una medida en $\mathcal B$ **finita en los intervalos acotados**, la función $F$ definida por
$$F(x) = \mu((0,x])\ \ (x>0),\qquad F(0) = 0,\qquad F(x) = -\mu((x,0])\ \ (x<0)$$
es creciente y normalizada.`,
        idea:
          r`Se define $\mu_*$ con cubrimientos por intervalos $(a_j,b_j]$ pagando $F(b_j) - F(a_j)$, como la medida exterior de Lebesgue. Dos cosas a ver: que $\mu_*((a,b]) = F(b) - F(a)$ (aquí entran la **continuidad por la derecha** y la compacidad) y que $\mu_*$ es **métrica** (cortando los intervalos en trozos cortos). La unicidad sale de que dos medidas así coinciden en los abiertos y son regulares.`,
        demo: [
          r`**La medida exterior.** Para todo $E\subset\R$ se define
$$\mu_*(E) = \inf\sum_{j=1}^\infty\big(F(b_j) - F(a_j)\big),$$
con el ínfimo sobre los cubrimientos $E\subset\bigcup_j(a_j,b_j]$. Es fácil ver que $\mu_*$ es una medida exterior en $\R$.`,
          r`**$\mu_*((a,b]) = F(b) - F(a)$.** «$\le$»: $(a,b]$ se cubre a sí mismo. «$\ge$»: sea $\bigcup_j(a_j,b_j]\supset(a,b]$; cubre $[a',b]$ para todo $a<a'<b$. Dado $\varepsilon>0$, por la **continuidad por la derecha** se eligen $b_j'>b_j$ con $F(b_j')\le F(b_j) + \varepsilon/2^j$. Los abiertos $(a_j,b_j')$ cubren el compacto $[a',b]$, luego finitos de ellos también, $j\le N$, y como $F$ crece,
$$F(b) - F(a')\le\sum_{j=1}^N\big(F(b_j') - F(a_j)\big)\le\sum_{j=1}^N\big(F(b_j) - F(a_j) + \varepsilon/2^j\big)\le\sum_j\big(F(b_j) - F(a_j)\big) + \varepsilon.$$
Haciendo $a'\to a$ (otra vez continuidad por la derecha) y tomando ínfimo, $F(b) - F(a)\le\mu_*((a,b]) + \varepsilon$ para todo $\varepsilon$.`,
          r`**$\mu_*$ es métrica.** Basta $\mu_*(E_1) + \mu_*(E_2)\le\mu_*(E_1\cup E_2)$ si $d(E_1,E_2)\ge\delta>0$. Sea $\bigcup_j(a_j,b_j]$ un cubrimiento de $E_1\cup E_2$ con $\sum_j(F(b_j) - F(a_j))\le\mu_*(E_1\cup E_2) + \varepsilon$. Subdividiendo, cada intervalo tiene longitud $<\delta$ (la suma no cambia: es telescópica), y entonces cada uno corta a lo sumo a uno de los dos conjuntos. Con $J_i$ los índices de los que cortan a $E_i$ ($J_1\cap J_2 = \emptyset$),
$$\mu_*(E_1) + \mu_*(E_2)\le\sum_{j\in J_1}\big(F(b_j) - F(a_j)\big) + \sum_{j\in J_2}\big(F(b_j) - F(a_j)\big)\le\mu_*(E_1\cup E_2) + \varepsilon.$$`,
          r`**Existencia.** Como $\mu_*$ es una medida exterior métrica, los borelianos son medibles ([[c6-teo-1.2|teorema 1.2]]; el libro cita aquí el teorema 1.5, pero lo que se usa es que $\mu_*$ es métrica), y $\mu = \mu_*$ en $\mathcal B$ es una medida con $\mu((a,b]) = \mu_*((a,b]) = F(b) - F(a)$.`,
          r`**Unicidad.** Sea $\nu$ otra medida de Borel con $\nu((a,b]) = F(b) - F(a)$. Todo intervalo abierto es unión disjunta $(a,b) = \bigcup_j(a_j,b_j]$ (con $b_j$ estrictamente creciente hacia $b$, $a_1 = a$ y $a_{j+1} = b_j$), así que $\nu$ y $\mu$ coinciden en los intervalos abiertos, y por tanto en los abiertos (uniones numerables disjuntas de intervalos abiertos). Ambas son finitas en los intervalos acotados, y la regularidad de la [[c6-prop-1.3|proposición 1.3]] da $\mu = \nu$ en $\mathcal B$.`,
          r`**Recíproco.** Si $\mu$ es de Borel y finita en intervalos acotados, la $F$ del enunciado es claramente creciente. Es continua por la derecha: si $x_0>0$, los conjuntos $E_n = (0,x_0 + 1/n]$ decrecen a $(0,x_0]$ y $\mu(E_1)<\infty$, así que $\mu(E_n)\to\mu((0,x_0])$, es decir, $F(x_0 + 1/n)\to F(x_0)$; como $F$ crece, es continua por la derecha en $x_0$. Para $x_0\le0$ es análogo.`
        ],
        usa: ['c6-def-normalizada', 'c6-teo-1.2', 'c6-prop-1.3'] },

      { t: 'p', md:
        r`**Observaciones del libro.**
- **(i)** Dos crecientes $F$ y $G$ dan la misma medida si y solo si $F - G$ es constante: $F(b) - F(a) = G(b) - G(a)$ para todo $a<b$ exactamente en ese caso.
- **(ii)** La medida construida en la demostración está definida en una σ-álgebra más grande que la de Borel y es **completa**; en las aplicaciones suele bastar su restricción a $\mathcal B$.
- **(iii)** Si $F$ es creciente y normalizada en $[a,b]$, se extiende a $\R$ con $F(x) = F(a)$ para $x<a$ y $F(x) = F(b)$ para $x>b$; para la medida resultante, $(-\infty,a]$ y $(b,\infty)$ tienen medida cero, y se escribe $\int_\R f(x)\,d\mu(x) = \int_a^bf(x)\,dF(x)$ para toda $f$ integrable respecto de $\mu$.
- **(iv)** La definición se extiende a $F$ de **variación acotada**: si $F = \sum_{j=1}^4\epsilon_jF_j$ con $F_j$ crecientes normalizadas y $\epsilon_j\in\{\pm1,\pm i\}$, se pone $\int_a^bf\,dF = \sum_j\epsilon_j\int_a^bf\,dF_j$.` },

      { t: 'fig', fig: 'stieltjes', id: 'fig-stieltjes', corto: r`Lebesgue–Stieltjes`, titulo: r`La medida $\mu_F$ de un intervalo`,
        uso: r`Mueve $a$ y $b$ (o arrástralos sobre la gráfica), cambia el tipo de intervalo y pon un extremo justo en un salto.`,
        md:
        r`$\mu_F$ de un intervalo es **lo que sube $F$** entre los dos valores que tocan sus extremos: la barra azul sobre el eje vertical. Con $(a,b]$ es $F(b) - F(a)$; si el intervalo **incluye** a $a$, se parte de $F(a^-)$ (debajo del salto); si **excluye** a $b$, se llega solo a $F(b^-)$. Solo importa cuando el extremo cae **en un salto**: ahí el deslizador se pega, para comparar $(a,b]$ con $[a,b]$. A la derecha, la misma medida partida en la **parte continua** (el área azul bajo la densidad de la parte continua de $F$) y los **átomos** (un salto de altura $\alpha$ en $x_0$ es una masa $\alpha\,\delta_{x_0}$). Con $F = x + \lfloor x\rfloor$ se ve $\mu_F = m + \sum_n\delta_n$, el [[ej:16|Ejercicio 16]]; con Heaviside, la delta de Dirac.` },

      { t: 'ejemplo', id: 'c6-ej-ls-lebesgue', titulo: r`$F(x) = x$: la medida de Lebesgue`, md:
        r`Si $F(x) = x$, entonces $\mu((a,b]) = b - a$ y, por la unicidad, $dF$ es la medida de Lebesgue $m$ en los borelianos de $\R$.` },

      { t: 'ejemplo', id: 'c6-ej-ls-ac', titulo: 'Si $F$ es absolutamente continua', md:
        r`Si $F$ es absolutamente continua en $[a,b]$, entonces
$$\int_a^bf(x)\,dF(x) = \int_a^bf(x)\,F'(x)\,dx$$
para toda $f$ medible Borel e integrable respecto de $\mu = dF$: la medida de Lebesgue–Stieltjes es $F'\,dx$. (Observación (v)(a) del libro; ver el Ejercicio 11 del Cap. 6.)` },

      { t: 'ejemplo', id: 'c6-ej-ls-saltos', titulo: 'Si $F$ es una función de salto', md:
        r`Si $F$ es una función de salto pura (como en §3.4 del Cap. 3), con saltos $\alpha_n$ en los puntos $x_n$, entonces para $f$ continua y nula fuera de un intervalo finito
$$\int_a^bf(x)\,dF(x) = \sum_{n=1}^\infty f(x_n)\,\alpha_n.$$
En particular $\mu(\{x_n\}) = \alpha_n$, y $\mu(E) = 0$ si $E$ no contiene a ningún $x_n$: la medida es $\sum_n\alpha_n\delta_{x_n}$. (Observación (v)(b).)` },

      { t: 'ejemplo', id: 'c6-ej-ls-heaviside', titulo: 'La función de Heaviside y la delta de Dirac', md:
        r`Con $F = H$, la función de Heaviside ($H(x) = 1$ si $x\ge0$, $H(x) = 0$ si $x<0$; es normalizada),
$$\int_{-\infty}^\infty f(x)\,dH(x) = f(0):$$
es la **delta de Dirac** $\delta_0$ de §2 del Cap. 3, ahora como una medida de verdad: $\delta_0(E) = 1$ si $0\in E$ y $0$ si no. (Observación (v)(c).)` },

      { t: 'nota', tono: 'metodo', titulo: r`Cómo se calcula con $\mu_F$`, md:
        r`Todo sale de $\mu_F((a,b]) = F(b) - F(a)$ y de la **continuidad de la medida** (por arriba con medida finita, por abajo siempre):
- $\{a\} = \bigcap_n(a - \frac1n,a]$ y $(a,b) = \bigcup_n(a,b - \frac1n]$: así aparecen los límites laterales.
- Así se obtiene la medida de cada tipo de intervalo (tabla siguiente; se prueba en el [[ej:16|Ejercicio 16]]).
- Si $F = G + J$ con $G$ continua y $J$ de salto, $\mu_F = \mu_G + \sum_n\alpha_n\delta_{x_n}$: la parte continua no carga puntos y cada salto es una masa puntual.` },

      { t: 'tabla', estudio: true, titulo: r`La medida de los intervalos, con $F$ creciente y continua por la derecha (Tao, §1.7)`,
        cols: ['Conjunto', r`$\mu_F$`],
        filas: [
          [r`$(a,b]$`, r`$F(b) - F(a)$`],
          [r`$\{a\}$`, r`$F(a) - F(a^-)$`],
          [r`$[a,b]$`, r`$F(b) - F(a^-)$`],
          [r`$(a,b)$`, r`$F(b^-) - F(a)$`],
          [r`$[a,b)$`, r`$F(b^-) - F(a^-)$`]
        ] },

      { t: 'tabla', estudio: true, titulo: 'Resumen de la sección 5',
        cols: ['Resultado', 'Qué dice', 'De qué depende'],
        filas: [
          ['[[c6-teo-1.1|Teo 1.1]]', r`Los Carathéodory-medibles forman una σ-álgebra y $\mu_*$ es medida en ella`, r`La condición de separación (1) + subaditividad`],
          ['[[c6-teo-1.2|Teo 1.2]]', r`Si $\mu_*$ es métrica, los borelianos son medibles`, r`Cerrados: $A_n$ y las coronas $B_n$`],
          ['[[c6-prop-1.3|Prop 1.3]]', r`Medida de Borel finita en bolas $\Rightarrow$ regular`, r`$\mathcal C$ es σ-álgebra con los abiertos`],
          ['[[c6-lema-1.4|Lema 1.4]]', r`Premedida $\to$ medida exterior que la extiende, con $\mathcal A$ medible`, r`Cubrimientos por conjuntos de $\mathcal A$`],
          ['[[c6-teo-1.5|Teo 1.5]]', r`Toda premedida se extiende a $\sigma(\mathcal A)$; única si es σ-finita`, r`Lema 1.4 + Teo 1.1`],
          ['[[c6-prop-1.6|Prop 1.6]]', r`Se aproxima desde fuera con $\mathcal A_\sigma$ y $\mathcal A_{\sigma\delta}$`, r`La definición de $\mu_*$`],
          ['[[c6-teo-3.5|Teo 3.5]]', r`$F$ creciente normalizada $\leftrightarrow$ medida de Borel finita en acotados`, r`Teo 1.2 + Prop 1.3`]
        ] }
    ]
  }

  ]
};
