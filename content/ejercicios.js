/* ============================================================
   content/ejercicios.js — los 16 ejercicios de práctica de la I3

   Solo los enunciados. Los desarrollos, por partes, viven aparte en
   desarrollos.js y se pintan plegados al pie de cada ficha: primero se
   intenta, después se mira.

   Los ejercicios que el temario solo CITA («Stein, pp. 145/ ej. 1») están
   traducidos enteros desde §5 (Exercises) del Cap. 3 y §7 (Exercises) del
   Cap. 6, con su indicación si la trae; `fuente` guarda la cita original
   para poder comprobarla. Los que el temario escribe completos van con
   `fuente: null`. Los títulos entre corchetes del temario («[Familia de
   buenos kernels]») se conservan como título.

   Dos erratas del libro, corregidas aquí y avisadas en la pista: en el
   Ej. 2 el libro escribe $\alpha(a_k - b_k)$ por $\alpha(b_k - a_k)$; en
   el Ej. 13, «$E_1\subset\mathcal M$» por «$E_1\in\overline{\mathcal M}$».

   `usa` enlaza a la materia: ids de resultados/definiciones/ejemplos
   (REFS) o de partes ('1-3'). Es criterio nuestro, no del temario: lo
   que conviene tener delante para atacar el ejercicio, no su solución.
   ============================================================ */

const r = String.raw;

export const EJERCICIOS = [

  /* ------------------------------------------------------------ (I) */
  { n: 1, tema: 'I', titulo: 'Familia de núcleos buenos', fuente: 'Stein–Shakarchi, p. 145, ej. 1',
    md: r`Sea $\varphi$ una función integrable en $\R^d$ con $\int_{\R^d}\varphi(x)\,dx = 1$. Para $\delta>0$ sea
$$K_\delta(x) = \delta^{-d}\varphi(x/\delta).$$
- **(a)** Pruebe que $\{K_\delta\}_{\delta>0}$ es una familia de núcleos buenos.
- **(b)** Suponga además que $\varphi$ es acotada y está soportada en un conjunto acotado. Verifique que $\{K_\delta\}_{\delta>0}$ es una aproximación de la identidad.
- **(c)** Muestre que el Teorema 2.3 (convergencia en la norma $L^1$) vale también para núcleos buenos.`,
    usa: ['def-nucleos-buenos', 'def-aprox-identidad', 'ej-nucleo-bola', 'teo-2.3'] },

  { n: 2, tema: 'I', titulo: 'Función maximal lateral de Hardy–Littlewood', fuente: 'Stein–Shakarchi, p. 146, ej. 6',
    md: r`En dimensión uno hay una versión de la desigualdad básica (1) para la función maximal (Teorema 1.1) en forma de **identidad**. Para $f$ integrable en $\R$ se define la función maximal «lateral»
$$f_+^*(x) = \sup_{h>0}\frac1h\int_x^{x+h}|f(y)|\,dy.$$
Si $E_\alpha^+ = \{x\in\R : f_+^*(x)>\alpha\}$, entonces
$$m(E_\alpha^+) = \frac1\alpha\int_{E_\alpha^+}|f(y)|\,dy.$$`,
    pista: r`Aplique el Lema 3.5 a $F(x) = \int_0^x|f(y)|\,dy - \alpha x$. Entonces $E_\alpha^+$ es la unión de intervalos disjuntos $(a_k,b_k)$ con $\int_{a_k}^{b_k}|f(y)|\,dy = \alpha(b_k - a_k)$. (El libro escribe $\alpha(a_k - b_k)$, una errata.)`,
    usa: ['lema-3.5', 'def-maximal', 'teo-1.1'] },

  { n: 3, tema: 'I', titulo: 'Ningún conjunto ocupa una fracción fija de cada intervalo', fuente: null,
    md: r`Sean $0<\alpha\le\beta<1$. Pruebe que no existe ningún conjunto medible $E\subset[0,1]$ tal que
$$\alpha\,m(I)\le m(E\cap I)\le\beta\,m(I)\qquad\text{para todo intervalo } I\subset[0,1].$$
En particular, no existe $E$ medible con $m(E\cap I) = \frac12m(I)$ para todo intervalo $I\subset[0,1]$.`,
    usa: ['def-densidad', 'cor-1.5'] },

  { n: 4, tema: 'I', titulo: 'Sucesiones en un punto de densidad', fuente: 'Stein–Shakarchi, p. 145, ej. 3',
    md: r`Suponga que $0$ es un punto de densidad (de Lebesgue) del conjunto $E\subset\R$. Muestre que para cada una de las condiciones de abajo, por separado, existe una sucesión infinita de puntos $x_n\in E$, con $x_n\neq0$ y $x_n\to0$ cuando $n\to\infty$.
- **(a)** La sucesión cumple además $-x_n\in E$ para todo $n$.
- **(b)** Además, $2x_n$ pertenece a $E$ para todo $n$.

Generalice.`,
    usa: ['def-densidad', 'cor-1.5'] },

  { n: 5, tema: 'I', titulo: 'Conjunto de Lebesgue', fuente: null,
    md: r`Sea $f:\R\to\R$ dada por $f = \chi_{(0,\infty)} - \chi_{(-\infty,0)}$ (de modo que $f(0) = 0$). Verifique que
$$\lim_{r\to0}\frac1{2r}\int_{-r}^rf(y)\,dy = f(0),$$
pero que $0$ no pertenece al conjunto de Lebesgue de $f$.`,
    usa: ['def-lebesgue-set', 'cor-1.6', 'teo-1.3'] },

  { n: 6, tema: 'I', titulo: 'Diferencias pequeñas en media: constante c.t.p.', fuente: null,
    md: r`Sean $a,b\in\R$, $a<b$, y suponga que $f\in L^1_{\rm loc}(\R)$ satisface
$$\lim_{h\to0}\frac1h\int_{[a,b]}|f(x+h) - f(x)|\,dx = 0.$$
Pruebe que $f|_{[a,b]} = $ const c.t.p.`,
    pista: r`Tome $c,d\in[a,b]$ en el conjunto de Lebesgue de $f$ y observe que
$$\lim_{h\to0}\frac1h\int_{[c,d]}\big(f(x+h) - f(x)\big)\,dx = 0.$$`,
    usa: ['def-lebesgue-set', 'cor-1.6', 'cor-1.7'] },

  /* ------------------------------------------------------------ (II) */
  { n: 7, tema: 'II', titulo: r`Variación acotada en $\R$: límites en $\pm\infty$`, fuente: null,
    md: r`Decimos que $F:\R\to\R$ tiene variación acotada en $\R$ si
$$\norm{F}_{TV(\R)} := \sup_{N\to\infty}\norm{F}_{TV([-N,N])}<\infty.$$
Pruebe que si $F$ tiene variación acotada en $\R$, entonces $\lim_{x\to\infty}F(x)$ y $\lim_{x\to-\infty}F(x)$ existen.`,
    usa: ['def-variaciones', 'teo-3.3', 'def-bv'] },

  { n: 8, tema: 'II', titulo: 'Una función de salto estrictamente creciente', fuente: null,
    md: r`Sea $(q_n)_n$ una enumeración de $\Q\cap(0,1)$ y
$$J(x) = \sum_{n:\,q_n\le x}2^{-n}.$$
Pruebe que $J$ es estrictamente creciente en $[0,1]$, discontinua en cada racional de $(0,1)$, y que $J' = 0$ c.t.p.`,
    usa: ['def-salto', 'teo-3.14', 'lema-3.12'] },

  { n: 9, tema: 'II', titulo: 'Integración por partes con funciones test', fuente: null,
    md: r`Sea $F:[a,b]\to\R$ absolutamente continua y sea $\varphi:[a,b]\to\R$ una función continuamente derivable, soportada en un subconjunto compacto de $(a,b)$. Pruebe que
$$\int_{[a,b]}F'\varphi\,dx = -\int_{[a,b]}F\varphi'\,dx.$$`,
    usa: ['def-ac', 'teo-3.11'] },

  { n: 10, tema: 'II', titulo: 'Tipo débil para la derivada de Dini', fuente: null,
    md: r`Sea $F:[a,b]\to\R$ creciente (no necesariamente continua). Pruebe la desigualdad tipo débil para la derivada de Dini: para todo $\lambda>0$,
$$m\big(\{x\in(a,b) : D^+F(x)>\lambda\}\big)\le\frac{C\,\big(F(b) - F(a)\big)}\lambda$$
para alguna constante $C>0$.`,
    usa: ['lema-1.2', 'cor-3.6', 'teo-3.4'] },

  { n: 11, tema: 'II', titulo: 'La imagen de una absolutamente continua', fuente: null,
    md: r`Sea $F:[a,b]\to\R$ absolutamente continua.
- **(a)** Pruebe que si $m(E) = 0$, entonces $m(F(E)) = 0$.
- **(b)** Pruebe que $F$ lleva conjuntos medibles en conjuntos medibles.
- **(c)** Suponga además que $F$ es creciente. Pruebe que para todo $E\subset[a,b]$ medible,
$$m(F(E)) = \int_EF'(x)\,dx.$$`,
    pista: r`Pruebe la identidad primero para intervalos, luego para abiertos, luego para conjuntos $G_\delta$ y finalmente para conjuntos nulos.`,
    usa: ['def-ac', 'teo-3.11', 'teo-3.8'] },

  { n: 12, tema: 'II', titulo: 'Lipschitz y composición de absolutamente continuas', fuente: null,
    md: r`- **(a)** Pruebe que $F:[a,b]\to\R$ es Lipschitz con constante $M$ si y solo si $F$ es absolutamente continua y $|F'|\le M$ c.t.p.
- **(b)** Sea $F$ absolutamente continua en $[a,b]$ y $G:\R\to\R$ Lipschitz. Pruebe que $G\circ F$ es absolutamente continua. Muestre con un ejemplo que la composición $G\circ F$ de dos funciones absolutamente continuas no tiene por qué ser absolutamente continua.`,
    usa: ['def-ac', 'teo-3.11', 'ej-bv-lipschitz'] },

  /* ------------------------------------------------------------ (III) */
  { n: 13, tema: 'III', titulo: 'La compleción de un espacio de medida', fuente: 'Stein–Shakarchi, p. 312, ej. 2',
    md: r`Sea $(X,\mathcal M,\mu)$ un espacio de medida. Se puede definir la **compleción** de este espacio como sigue. Sea $\overline{\mathcal M}$ la colección de los conjuntos de la forma $E\cup Z$, con $E\in\mathcal M$ y $Z\subset F$, donde $F\in\mathcal M$ y $\mu(F) = 0$. Se define además $\overline\mu(E\cup Z) = \mu(E)$. Entonces:
- **(a)** $\overline{\mathcal M}$ es la menor σ-álgebra que contiene a $\mathcal M$ y a todos los subconjuntos de elementos de $\mathcal M$ de medida cero.
- **(b)** La función $\overline\mu$ es una medida en $\overline{\mathcal M}$, y esta medida es completa.`,
    pista: r`Para probar que $\overline{\mathcal M}$ es una σ-álgebra basta ver que si $E_1\in\overline{\mathcal M}$, entonces $E_1^c\in\overline{\mathcal M}$. Escriba $E_1 = E\cup Z$ con $Z\subset F$, $E$ y $F$ en $\mathcal M$. Entonces $E_1^c = (E\cup F)^c\cup(F - Z)$. (El libro escribe «$E_1\subset\mathcal M$», una errata.)`,
    usa: ['c6-def-medida', 'c6-def-completo', 'c6-def-sigma-algebra'] },

  { n: 14, tema: 'III', titulo: 'Aproximar por el álgebra', fuente: null,
    md: r`Sea $\mathcal A$ una álgebra de subconjuntos de $X$ y sea $\mu_0:\mathcal A\to[0,\infty]$ una premedida σ-finita ($X$ es una unión contable de conjuntos en $\mathcal A$ de medida finita). Sea $\mu:\mathcal M\to[0,\infty]$ la extensión de Hahn–Kolmogorov de $\mu_0$. Demuestre que
- **(a)** Si $E\in\mathcal M$, entonces existe $F\in\sigma(\mathcal A)$ tal que $E\subset F$ y $\mu(F\setminus E) = 0$.
- **(b)** Si $E\in\mathcal M$ tiene $\mu$-medida finita y $\epsilon>0$, entonces existe $F\in\mathcal A$ tal que $\mu(E\,\Delta\,F)<\epsilon$.
- **(c)** Al contrario, si para todo $\epsilon>0$ existe $F\in\mathcal A$ tal que $\mu_*(E\,\Delta\,F)<\epsilon$, muestre que $E\in\mathcal M$.`,
    usa: ['c6-lema-1.4', 'c6-teo-1.5', 'c6-prop-1.6'] },

  { n: 15, tema: 'III', titulo: 'Una premedida con infinitas extensiones', fuente: null,
    md: r`Sea $X = \Q$, $\mathcal A$ el álgebra formada por las uniones finitas de conjuntos de la forma $(a,b]\cap\Q$ con $-\infty\le a\le b\le\infty$, y $\mu_0(A) = \infty$ si $A\neq\emptyset$, $\mu_0(\emptyset) = 0$. Pruebe que $\sigma(\mathcal A) = \mathcal P(\Q)$ y que $\mu_0$ admite infinitas extensiones distintas a $\sigma(\mathcal A)$.`,
    usa: ['c6-def-premedida', 'c6-teo-1.5', 'c6-def-generada'] },

  /* ------------------------------------------------------------ (IV) */
  { n: 16, tema: 'IV', titulo: 'La medida de Lebesgue–Stieltjes en puntos e intervalos', fuente: null,
    md: r`Sea $F:\R\to\R$ creciente y continua por la derecha, y sea $\mu_F$ la medida de Lebesgue–Stieltjes asociada, determinada por $\mu_F((a,b]) = F(b) - F(a)$.
- **(a)** Pruebe que $\mu_F(\{a\}) = F(a) - F(a^-)$, $\mu_F([a,b]) = F(b) - F(a^-)$ y $\mu_F((a,b)) = F(b^-) - F(a)$.
- **(b)** Para $F(x) = x + \lfloor x\rfloor$, describa $\mu_F$ en términos de la medida de Lebesgue y medidas de Dirac.`,
    usa: ['c6-teo-3.5', 'c6-ej-ls-lebesgue', 'c6-ej-ls-saltos'] }
];

export function ejercicio(n) {
  return EJERCICIOS.find(e => e.n === Number(n)) || null;
}
