/* ============================================================
   content/formulario.js — el formulario: los resultados por número
   (1.1, 1.2…), para tener a mano y para copiar a mano

   Los resultados numerados que pide el temario de la I3, en el orden del
   libro: los del Cap. 3 de Stein–Shakarchi salvo los de §4 (curvas
   rectificables, que no entran), y los del Cap. 6 (§1 y §3.3). Entre
   ellos, las definiciones que más se usan en los ejercicios —la maximal,
   punto de densidad, conjunto de Lebesgue, núcleos, variación, AC,
   función de salto, medida exterior, criterio de Carathéodory y
   premedida—, cada una antes de sus resultados. El enunciado largo, con
   su demostración, está en la materia (content/materia/).

   Escrito ABREVIADO, para ahorrar tinta al copiarlo: «med.», «acot.»,
   «c.t.p.», «AC», «VA», y símbolos en vez de palabras (∃, ∀, ⇒, ⇔, ↗,
   $\in L^1$…). Completo en sus hipótesis, eso sí. Cada abreviatura está
   en ABREVIATURAS, que el PDF imprime como leyenda; la prueba de contenido
   exige que toda «palabra.» de un enunciado esté en la leyenda (por eso
   los enunciados no llevan punto final), que no quede ninguna palabra que
   tenga abreviatura, y que toda la leyenda se use.

   Por entrada:
     ref     el bloque de la materia (de ahí el número y, si no hay otro,
             el nombre)
     nombre  el nombre abreviado, cuando el de la materia es largo
     pista   solo en los resultados sin nombre, y solo para la versión
             «para anotar» —«Lema 3.12» a secas no dice qué escribir—. Es
             una ayuda de estudio, no del libro.

   Lo usa imprimir/formulario.py: el formulario en dos columnas y una
   versión «para anotar», con los rótulos y renglones en blanco.
   ============================================================ */

const r = String.raw;

/* «Teo. 1.4», «Prop. 1.3», «Def.»: la clase de cada entrada, abreviada. */
export const ESPECIES = {
  teorema: 'Teo.', proposicion: 'Prop.', lema: 'Lema', corolario: 'Cor.', def: 'Def.'
};

/* La leyenda. `abr`: lo que se escribe (varias, separadas por coma);
   las de símbolos llevan en `busca` el TeX que las delata. */
export const ABREVIATURAS = [
  { abr: 'med.', dice: r`medible(s)` },
  { abr: 'acot.', dice: r`acotada(s); en acot.: en los intervalos acotados` },
  { abr: 'c.t.p.', dice: r`en casi todo punto` },
  { abr: 'cont., discont.', dice: r`continua, continuidad; discontinua, discontinuidad(es)` },
  { abr: 'disj.', dice: r`disjuntos (dos a dos)` },
  { abr: 'num.', dice: r`numerable(s)` },
  { abr: 'cte.', dice: r`constante` },
  { abr: 'fn., conj.', dice: r`función; conjunto` },
  { abr: 'pto., ptos.', dice: r`punto, puntos` },
  { abr: 'aprox.', dice: r`aproximación` },
  { abr: 'Teo., Prop., Cor., Def.', dice: r`teorema, proposición, corolario, definición` },
  { abr: 'AC, VA, TFC', dice: r`absolutamente continua; de variación acotada; teorema fundamental del cálculo` },
  { abr: r`$\nearrow$`, busca: [r`\nearrow`], dice: r`creciente` },
  { abr: r`$L^1_{\rm loc}$`, busca: [r`L^1_{\rm loc}`], dice: r`localmente integrables` },
  { abr: r`$\mu_*$`, busca: [r`\mu_*`], dice: r`medida exterior` },
  { abr: r`$\mathcal B$, $\sigma(\mathcal A)$`, busca: [r`\mathcal B`, r`\sigma(\mathcal A)`],
    dice: r`los borelianos; la σ-álgebra generada por $\mathcal A$` },
  { abr: r`$\mathcal A_\sigma$, $\mathcal A_{\sigma\delta}$`, busca: [r`\mathcal A_\sigma`],
    dice: r`uniones numerables de conjuntos de $\mathcal A$; intersecciones numerables de conjuntos de $\mathcal A_\sigma$` },
  { abr: r`$\exists!$`, busca: [r`\exists!`], dice: r`existe un único` },
  { abr: r`$\therefore$`, busca: [r`\therefore`], dice: r`en particular` }
];

export const FORMULARIO = [

  /* ------------------------------------------------------------ §1 Derivación de la integral */
  { ref: 'def-maximal', nombre: r`maximal $f^*$`,
    md: r`$f\in L^1(\R^d)$: $f^*(x) = \sup_{B\ni x}\frac1{m(B)}\int_B|f|$ (sup sobre bolas $B\ni x$)` },
  { ref: 'teo-1.1', nombre: r`tipo débil de $f^*$`,
    md: r`$f\in L^1(\R^d)$ $\Rightarrow$ (i) $f^*$ med.; (ii) $f^*<\infty$ c.t.p.; (iii) $\forall\alpha>0$: $m(\{f^*>\alpha\})\le\frac{3^d}\alpha\norm f_1$` },
  { ref: 'lema-1.2', nombre: 'Vitali',
    md: r`$B_1,\dots,B_N$ bolas $\Rightarrow\exists$ subcolección disj. $B_{i_1},\dots,B_{i_k}$: $m\big(\bigcup_\ell B_\ell\big)\le3^d\sum_jm(B_{i_j})$` },
  { ref: 'teo-1.3', nombre: 'Lebesgue',
    md: r`$f\in L^1(\R^d)$ $\Rightarrow$ $\frac1{m(B)}\int_Bf\to f(x)$ c.t.p. $x$ ($x\in B$, $m(B)\to0$)` },
  { ref: 'teo-1.4', pista: r`Lebesgue en $L^1_{\rm loc}$`,
    md: r`Teo. 1.3 vale $\forall f\in L^1_{\rm loc}(\R^d)$` },
  { ref: 'def-densidad', nombre: r`pto. de densidad`,
    md: r`$x$ pto. de densidad de $E$ med. $\iff\frac{m(B\cap E)}{m(B)}\to1$ ($x\in B$, $m(B)\to0$)` },
  { ref: 'cor-1.5', pista: r`ptos. de densidad c.t.p.`,
    md: r`$E$ med. $\Rightarrow$ c.t.p. $x\in E$ es pto. de densidad de $E$, y c.t.p. $x\notin E$ no lo es` },
  { ref: 'def-lebesgue-set', nombre: r`conj. de Lebesgue`,
    md: r`$f\in L^1_{\rm loc}$: $x$ en el conj. de Lebesgue $\iff|f(x)|<\infty$ y $\frac1{m(B)}\int_B|f - f(x)|\to0$ ($x\in B$, $m(B)\to0$)` },
  { ref: 'cor-1.6', pista: r`ptos. de Lebesgue c.t.p.`,
    md: r`$f\in L^1_{\rm loc}(\R^d)$ $\Rightarrow$ c.t.p. $x$ está en el conj. de Lebesgue de $f$` },
  { ref: 'cor-1.7', pista: r`familias regulares`,
    md: r`$f\in L^1_{\rm loc}$, $\{U_\alpha\}$ se contrae regularmente a $x$ ($\exists c>0$ y bolas $B\ni x$: $U_\alpha\subset B$, $m(U_\alpha)\ge c\,m(B)$), $x$ en el conj. de Lebesgue $\Rightarrow$ $\frac1{m(U_\alpha)}\int_{U_\alpha}f\to f(x)$` },

  /* ------------------------------------------------------------ §2 Núcleos */
  { ref: 'def-nucleos-buenos', nombre: 'núcleos buenos',
    md: r`$\{K_\delta\}$: (i) $\int K_\delta = 1$; (ii) $\int|K_\delta|\le A$; (iii) $\forall\eta>0$: $\int_{|x|\ge\eta}|K_\delta|\to0$ ($\delta\to0$)` },
  { ref: 'def-aprox-identidad', nombre: r`aprox. de la identidad`,
    md: r`(i) $\int K_\delta = 1$; (ii′) $|K_\delta(x)|\le A\delta^{-d}$; (iii′) $|K_\delta(x)|\le A\delta|x|^{-d-1}$` },
  { ref: 'teo-2.1', nombre: r`$f*K_\delta$ puntual`,
    md: r`$\{K_\delta\}$ aprox. de la identidad, $f\in L^1$ $\Rightarrow$ $(f*K_\delta)(x)\to f(x)$ $\forall x$ del conj. de Lebesgue ($\therefore$ c.t.p.)` },
  { ref: 'lema-2.2', pista: r`$A(r)$ en un pto. de Lebesgue`,
    md: r`$f\in L^1$, $x$ en el conj. de Lebesgue, $A(r) = r^{-d}\int_{|y|\le r}|f(x - y) - f(x)|\,dy$ $\Rightarrow$ $A$ cont. en $r>0$, $A(r)\to0$ ($r\to0$), $A\le M$` },
  { ref: 'teo-2.3', nombre: r`$f*K_\delta$ en $L^1$`,
    md: r`$f\in L^1$, $\{K_\delta\}$ aprox. de la identidad $\Rightarrow$ $f*K_\delta\in L^1$ y $\norm{f*K_\delta - f}_1\to0$` },

  /* ------------------------------------------------------------ §3 Diferenciabilidad */
  { ref: 'def-variaciones', nombre: r`$T_F$, $P_F$, $N_F$`,
    md: r`$T_F(a,x) = \sup\sum_j|F(t_j) - F(t_{j-1})|$ sobre particiones de $[a,x]$; $P_F$, $N_F$: lo mismo con solo los saltos $\ge0$, o solo los $\le0$ (cambiados de signo)` },
  { ref: 'teo-3.1', pista: r`rectificable $\iff$ VA`,
    md: r`$(x(t),y(t))$, $a\le t\le b$, rectificable $\iff$ $x$, $y$ VA` },
  { ref: 'lema-3.2', pista: r`$F - F(a) = P - N$, $T = P + N$`,
    md: r`$F$ real VA en $[a,b]$ $\Rightarrow$ $\forall x$: $F(x) - F(a) = P_F(a,x) - N_F(a,x)$ y $T_F(a,x) = P_F(a,x) + N_F(a,x)$` },
  { ref: 'teo-3.3', nombre: 'Jordan',
    md: r`$F$ real VA en $[a,b]$ $\iff$ $F = F_1 - F_2$ con $F_1$, $F_2$ $\nearrow$ y acot.` },
  { ref: 'teo-3.4', nombre: r`VA $\Rightarrow\exists F'$ c.t.p.`,
    md: r`$F$ VA en $[a,b]$ $\Rightarrow$ $\exists F'$ c.t.p.` },
  { ref: 'lema-3.5', nombre: 'sol naciente',
    md: r`$G$ cont. en $\R$, $E = \{x : \exists h>0,\ G(x+h)>G(x)\}\neq\emptyset$ $\Rightarrow$ $E$ abierto, $E = \bigcup_k(a_k,b_k)$ disj., y $G(a_k) = G(b_k)$ si $(a_k,b_k)$ es acot.` },
  { ref: 'cor-3.6', pista: r`sol naciente en $[a,b]$`,
    md: r`$G$ cont. en $[a,b]$, $E\subset(a,b)$: igual, salvo $G(a_k)\le G(b_k)$ si $a_k = a$` },
  { ref: 'cor-3.7', pista: r`$\int F'\le F(b) - F(a)$`,
    md: r`$F$ $\nearrow$ y cont. $\Rightarrow$ $\exists F'$ c.t.p., med., $\ge0$, y $\int_a^bF'\le F(b) - F(a)$; $F$ acot. en $\R$ $\Rightarrow$ $F'\in L^1(\R)$` },
  { ref: 'def-ac', nombre: 'AC',
    md: r`$F$ AC en $[a,b]$ $\iff\forall\varepsilon>0\ \exists\delta>0$: $\sum_k(b_k - a_k)<\delta$ $\Rightarrow\sum_k|F(b_k) - F(a_k)|<\varepsilon$ ($(a_k,b_k)$ disj.)` },
  { ref: 'teo-3.8', pista: r`AC con $F' = 0$ es cte.`,
    md: r`$F$ AC $\Rightarrow$ $\exists F'$ c.t.p.; si $F' = 0$ c.t.p. $\Rightarrow$ $F$ cte.` },
  { ref: 'lema-3.9', pista: r`Vitali: agotar $E$`,
    md: r`$m(E)<\infty$, $\mathcal V$ recubrimiento de Vitali de $E$ $\Rightarrow\forall\delta>0\ \exists B_1,\dots,B_N\in\mathcal V$ disj.: $\sum_im(B_i)\ge m(E) - \delta$` },
  { ref: 'cor-3.10', pista: r`$m(E\setminus\bigcup B_i)<2\delta$`,
    md: r`Además se pueden elegir con $m\big(E\setminus\bigcup_iB_i\big)<2\delta$` },
  { ref: 'teo-3.11', nombre: 'TFC',
    md: r`$F$ AC en $[a,b]$ $\Rightarrow$ $\exists F'$ c.t.p., $F'\in L^1$, y $F(x) - F(a) = \int_a^xF'$ $\forall x$; $f\in L^1$ $\Rightarrow$ $F(x) = \int_a^xf$ es AC y $F' = f$ c.t.p.` },
  { ref: 'lema-3.12', pista: r`saltos num.`,
    md: r`$F$ $\nearrow$ y acot. en $[a,b]$ $\Rightarrow$ a lo sumo num. discontinuidades` },
  { ref: 'def-salto', nombre: r`fn. de salto`,
    md: r`$J_F = \sum_n\alpha_nj_n$: $\alpha_n = F(x_n^+) - F(x_n^-)$ los saltos, $j_n = 0$ si $x<x_n$, $\theta_n$ en $x_n$, $1$ si $x>x_n$` },
  { ref: 'lema-3.13', pista: r`$F - J$ cont. y $\nearrow$`,
    md: r`$F$ $\nearrow$ y acot.: (i) $J$ discont. justo en los $x_n$, con los mismos saltos; (ii) $F - J$ $\nearrow$ y cont.` },
  { ref: 'teo-3.14', pista: r`$J' = 0$ c.t.p.`,
    md: r`$J$ fn. de salto $\Rightarrow$ $\exists J'$ y $J' = 0$ c.t.p.` },

  /* ------------------------------------------------------------ §5 Cap. 6 */
  { ref: 'c6-def-exterior', nombre: r`$\mu_*$`,
    md: r`$\mu_*:\mathcal P(X)\to[0,\infty]$, $\mu_*(\emptyset) = 0$; $E_1\subset E_2\Rightarrow\mu_*(E_1)\le\mu_*(E_2)$; $\mu_*\big(\bigcup_jE_j\big)\le\sum_j\mu_*(E_j)$` },
  { ref: 'c6-def-caratheodory', nombre: r`criterio de Carathéodory`,
    md: r`$E$ med. $\iff\forall A\subset X$: $\mu_*(A) = \mu_*(A\cap E) + \mu_*(A\cap E^c)$ (basta $\ge$); $\mu_*(E) = 0\Rightarrow E$ med.` },
  { ref: 'c6-teo-1.1',
    md: r`$\mu_*$ en $X$ $\Rightarrow$ los med. de Carathéodory forman una σ-álgebra $\mathcal M$ y $\mu_*|_{\mathcal M}$ es medida (completa)` },
  { ref: 'c6-teo-1.2', pista: r`$\mu_*$ métrica $\Rightarrow$ borelianos med.`,
    md: r`$\mu_*$ métrica ($d(A,B)>0\Rightarrow\mu_*(A\cup B) = \mu_*(A) + \mu_*(B)$) $\Rightarrow$ los borelianos son med. y $\mu_*|_{\mathcal B}$ es medida` },
  { ref: 'c6-prop-1.3', nombre: 'regularidad',
    md: r`$\mu$ de Borel, finita en bolas $\Rightarrow\forall E\in\mathcal B$, $\varepsilon>0$ $\exists O$ abierto, $F$ cerrado, $F\subset E\subset O$: $\mu(O\setminus E)<\varepsilon$, $\mu(E\setminus F)<\varepsilon$` },
  { ref: 'c6-def-premedida', nombre: 'premedida',
    md: r`$\mathcal A$ álgebra, $\mu_0:\mathcal A\to[0,\infty]$, $\mu_0(\emptyset) = 0$; $E_k\in\mathcal A$ disj. y $\bigcup_kE_k\in\mathcal A$ $\Rightarrow\mu_0\big(\bigcup_kE_k\big) = \sum_k\mu_0(E_k)$` },
  { ref: 'c6-lema-1.4', pista: r`premedida $\to\mu_*$`,
    md: r`$\mu_*(E) = \inf\{\sum_j\mu_0(E_j) : E\subset\bigcup_jE_j,\ E_j\in\mathcal A\}$ es $\mu_*$; $\mu_* = \mu_0$ en $\mathcal A$; los de $\mathcal A$ son med. de Carathéodory` },
  { ref: 'c6-teo-1.5', nombre: 'Hahn–Kolmogorov',
    md: r`$\mu_0$ premedida en $\mathcal A$ $\Rightarrow\exists\mu$ medida en $\sigma(\mathcal A)$ que extiende a $\mu_0$; única si $\mu_0$ es σ-finita` },
  { ref: 'c6-prop-1.6', pista: r`aprox. con $\mathcal A_\sigma$ y $\mathcal A_{\sigma\delta}$`,
    md: r`$\forall E$, $\varepsilon>0$ $\exists E_1\in\mathcal A_\sigma$, $E_2\in\mathcal A_{\sigma\delta}$ con $E\subset E_1$, $E\subset E_2$: $\mu_*(E_1)\le\mu_*(E) + \varepsilon$ y $\mu_*(E_2) = \mu_*(E)$` },
  { ref: 'c6-teo-3.5', nombre: 'Lebesgue–Stieltjes',
    md: r`$F$ $\nearrow$ y cont. por la derecha $\Rightarrow\exists!\,\mu_F$ en $\mathcal B$ con $\mu_F((a,b]) = F(b) - F(a)$; $\mu$ de Borel finita en acot. $\Rightarrow$ $F(x) = \mu((0,x])$ ($x>0$), $F(0) = 0$, $F(x) = -\mu((x,0])$ ($x<0$) es $\nearrow$ y cont. por la derecha` }
];
