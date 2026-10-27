/* ============================================================
   content/compactos.js — cada ejercicio, como se escribe en la prueba

   El desarrollo ULTRA COMPACTO de los 27 ejercicios (los 16 del temario y
   los 11 de pruebas pasadas): lo que cabe en la hoja, riguroso pero corto.
   Cada paso lleva su justificación —qué teorema y por qué se cumplen sus
   hipótesis— y nada más; las explicaciones largas viven en
   desarrollos.js y pasadas.js, y la memoria en memoria.js.

   Se pinta en una caja chica que imita la hoja de la prueba
   (js/views/compacto.js): plegada en Ejercicios y Pasadas, a la vista en
   las tarjetas de gol. El «∎» lo pone el CSS. Como todo lo que no es del
   libro ni del profesor, es una nota de estudio.

   Las citas se escriben siempre igual («Teo. 3.11», «Cor. 1.5», «Lema 1.4
   (Cap. 6)»…): CITAS, en memoria.js, las busca en este texto. El Teorema
   1.1 del Cap. 6 se cita por su nombre, «Carathéodory», para no
   confundirlo con el Teo. 1.1 del Cap. 3.

   Clave: la referencia del ejercicio, como en memoria.js ('ej:8',
   'pp:ex-2020-p2'). En un «cierto o falso» abre con el veredicto.
   ============================================================ */

const r = String.raw;

export const COMPACTOS = {

  /* ============================================================ temario */

  'ej:1': r`**(a)** Por la invariancia por dilataciones, $\int\delta^{-d}g(x/\delta)\,dx = \int g$: (i) $\int K_\delta = \int\varphi = 1$; (ii) $\int|K_\delta| = \int|\varphi| =: A$; (iii) $\int_{|x|\ge\eta}|K_\delta| = \int_{|y|\ge\eta/\delta}|\varphi|\to0$ si $\delta\to0$, por convergencia dominada (dominante $|\varphi|$).

**(b)** Si $|\varphi|\le M$ y $\varphi = 0$ en $|y|>R$: $|K_\delta|\le M\delta^{-d}$; $K_\delta(x) = 0$ si $|x|>R\delta$, y si $|x|\le R\delta$, $|K_\delta(x)|\le M\delta^{-d}\le MR^{d+1}\delta|x|^{-d-1}$. Sirve $A = \max(M,MR^{d+1})$.

**(c)** Por Tonelli, $\norm{f*K_\delta}_1\le A\norm f_1$ y, como $\int K_\delta = 1$,
$$\norm{f*K_\delta - f}_1\le\int\Phi(y)\,|K_\delta(y)|\,dy,$$
con $\Phi(y) = \norm{f(\cdot - y) - f}_1\le2\norm f_1$, $\Phi(y)\to0$ si $y\to0$ (Prop. 2.5 del Cap. 2). Si $\Phi<\varepsilon$ en $|y|<\eta$, la cota es $\le\varepsilon A + 2\norm f_1\int_{|y|\ge\eta}|K_\delta|\to\varepsilon A$.`,

  'ej:2': r`Sea $F(x) = \int_0^x|f| - \alpha x$, continua (continuidad absoluta de la integral). Para $h>0$, $F(x+h)>F(x)\iff\frac1h\int_x^{x+h}|f|>\alpha$: $E_\alpha^+$ es el conjunto del Lema 3.5 para $F$, así que (si no es vacío) $E_\alpha^+ = \bigcup_k(a_k,b_k)$, disjuntos, con $F(a_k) = F(b_k)$ en los acotados.

Todos son acotados: $F\to-\infty$ en $+\infty$ y $F\to+\infty$ en $-\infty$. Un punto donde $F$ alcanza su máximo en $[t,\infty)$ no está en $E_\alpha^+$, y los hay a la derecha de todo $t$ y a la izquierda de todo $s$ (con $t<s$, $F(t)>\max_{[s,\infty)}F$).

Luego $\int_{a_k}^{b_k}|f| = \alpha(b_k - a_k)$ y, sumando,
$$m(E_\alpha^+) = \sum_k(b_k - a_k) = \frac1\alpha\int_{E_\alpha^+}|f|.$$`,

  'ej:3': r`Supongamos que existe. Con $I = [0,1]$: $m(E)\ge\alpha>0$. Por el Cor. 1.5 casi todo punto de $E$ es punto de densidad; como $m(E\cap(0,1))>0$, hay uno, $x\in(0,1)$. Para $0<r<\min(x,1 - x)$, $I_r = (x - r,x + r)\subset[0,1]$ y
$$\frac{m(E\cap I_r)}{m(I_r)}\to1>\beta,$$
así que $m(E\cap I_r)>\beta\,m(I_r)$ para $r$ chico: contradicción. Con $\alpha = \beta = \frac12$ sale el caso particular.`,

  'ej:4': r`Sea $I_r = (-r,r)$. Que $0$ sea punto de densidad da $m(I_r\setminus E) = o(r)$. Si $\lambda\neq0$, $I_r\setminus\lambda^{-1}E = \lambda^{-1}(I_{|\lambda|r}\setminus E)$, así que $m(I_r\setminus\lambda^{-1}E)$, que es $|\lambda|^{-1}o(|\lambda|r)$, es $o(r)$. Y la propiedad pasa a intersecciones: $I_r\setminus(A\cap B) = (I_r\setminus A)\cup(I_r\setminus B)$.

**(a)** $A = E\cap(-E)$ y **(b)** $A = E\cap\frac12E$ cumplen $m(I_r\cap A)\ge2r - o(r)>0$ para $r$ chico: hay $x_n\in A\cap I_{1/n}$, $x_n\neq0$. Así $x_n\in E$, $x_n\to0$ y $-x_n\in E$ (resp. $2x_n\in E$).

**Generalización:** si $\lambda_1,\dots,\lambda_k\neq0$, hay $x_n\neq0$, $x_n\to0$, con $\lambda_jx_n\in E$ para todo $j$ y todo $n$.`,

  'ej:5': r`$\int_{-r}^rf = m((0,r)) - m((-r,0)) = 0$, así que $\frac1{2r}\int_{-r}^rf = 0 = f(0)$ para todo $r$.

Pero $|f(y) - f(0)| = |f(y)| = 1$ si $y\neq0$, y para toda bola $B\ni0$,
$$\frac1{m(B)}\int_B|f(y) - f(0)|\,dy = 1\not\to0:$$
$0$ no está en el conjunto de Lebesgue de $f$. (Ni con otro valor $c$ en $0$: $\frac1{2r}\int_{-r}^r|f - c| = \frac{|1 - c| + |1 + c|}2\ge1$.)`,

  'ej:6': r`Sean $c<d$ en $[a,b]$, puntos de Lebesgue de $f$. Para $h>0$, por invariancia por traslaciones,
$$\int_c^d\big(f(x+h) - f(x)\big)dx = \int_d^{d+h}f - \int_c^{c+h}f,$$
y dividido por $h$ tiene módulo $\le\frac1h\int_{[a,b]}|f(x+h) - f(x)|\,dx\to0$. Como $[d,d+h]\subset(d - h,d + h) =: B$,
$$\Big|\frac1h\int_d^{d+h}f - f(d)\Big|\le\frac2{m(B)}\int_B|f - f(d)|\to0,$$
e igual en $c$: $f(d) = f(c)$. Por el Cor. 1.6 casi todo punto de $[a,b]$ es de Lebesgue: $f$ es constante c.t.p. en $[a,b]$.`,

  'ej:7': r`Si $x<y$, $|F(y) - F(x)|\le T_F(x,y)$; y $T_F$ crece con el intervalo y es aditiva, $T_F(a,c) = T_F(a,b) + T_F(b,c)$ si $a<b<c$ (juntar y partir particiones).

$V(x) = T_F(0,x)$ es creciente en $(0,\infty)$ y $V(x)\le T_F(-N,N)\le\norm F_{TV(\R)}$ si $N\ge x$: tiene límite $V(\infty)<\infty$. Para $0<x<y$,
$$|F(y) - F(x)|\le T_F(x,y) = V(y) - V(x)\le V(\infty) - V(x)\to0.$$
Por el criterio de Cauchy existe $\lim_{x\to\infty}F(x)$. Igual en $-\infty$, con $W(x) = T_F(x,0)$ para $x<0$.`,

  'ej:8': r`$0\le J\le\sum_n2^{-n} = 1$. Si $0\le x<y\le1$, $(x,y)\cap(0,1)$ contiene algún $q_m$ y $J(y) - J(x) = \sum_{x<q_n\le y}2^{-n}\ge2^{-m}>0$: estrictamente creciente. Si $x<q_m$, $J(q_m) - J(x)\ge2^{-m}$, luego $J(q_m^-)\le J(q_m) - 2^{-m}$: discontinua en $q_m$.

Con $j_n = \chi_{[q_n,\infty)}$ ($\theta_n = 1$), $J = \sum_n2^{-n}j_n$ es la función de salto con saltos $\alpha_n = 2^{-n}$ en $x_n = q_n$, y $\sum_n\alpha_n = 1<\infty$. Por el Teo. 3.14, $J' = 0$ c.t.p.`,

  'ej:9': r`Sea $M$ con $|F|,|\varphi|\le M$ en $[a,b]$. $\varphi$ es Lipschitz (valor medio), luego AC, y
$$|F\varphi(x) - F\varphi(y)|\le M\big(|F(x) - F(y)| + |\varphi(x) - \varphi(y)|\big):$$
$F\varphi$ es AC (con el menor $\delta$ para $\varepsilon/2M$). Por el Teo. 3.11, $F'\in L^1$, y por la regla del producto $(F\varphi)' = F'\varphi + F\varphi'$ c.t.p.; $|F'\varphi|\le M|F'|$ y $F\varphi'$ es continua: las dos son integrables. Por el Teo. 3.11 para $F\varphi$ y $\varphi(a) = \varphi(b) = 0$,
$$\int_a^b\big(F'\varphi + F\varphi'\big) = F(b)\varphi(b) - F(a)\varphi(a) = 0.$$`,

  'ej:10': r`$D^+F$ es medible (basta $h$ racional en el supremo, porque $F$ crece). Sea $K\subset E_\lambda = \{D^+F>\lambda\}$ compacto. Para $x\in K$ hay $h>0$ y $\eta>0$ con $F(x+h) - F(x)>\lambda(h + \eta)$; como $F$ crece, $I_x = (x - \eta,x + h)$ cumple $F(x+h) - F(x - \eta)>\lambda\,m(I_x)$. Finitos $I_x$ cubren $K$, y por el Lema 1.2 ($d = 1$) hay disjuntos $J_i = (\alpha_i,\beta_i)$ entre ellos con
$$m(K)\le3\sum_im(J_i)<\frac3\lambda\sum_i\big(F(\beta_i) - F(\alpha_i)\big)\le\frac{3\,(F(b) - F(a))}\lambda,$$
porque las subidas de una creciente en intervalos disjuntos suman $\le F(b) - F(a)$. Tomando supremo en $K$: $C = 3$.`,

  'ej:11': r`**(a)** Dado $\varepsilon$, sea $\delta$ el de la AC. Hay $O = \bigcup_k(a_k,b_k)\supset E\cap(a,b)$, disjuntos, con $m(O)<\delta$. $F([a_k,b_k])$ es el intervalo entre $F(c_k)$ y $F(d_k)$ (mín. y máx.), y los $(c_k,d_k)$ son disjuntos de largo total $<\delta$: $m_*(F(E))\le\sum_k|F(d_k) - F(c_k)|\le\varepsilon$.

**(b)** $E = H\cup N$, $H = \bigcup_jC_j$ con $C_j$ compactos, $m(N) = 0$: $F(H) = \bigcup_jF(C_j)$ es $F_\sigma$, y $F(N)$ es nulo por (a).

**(c)** Intervalos: $m(F([c,d])) = F(d) - F(c) = \int_c^dF'$ (Teo. 3.11). Abiertos: las imágenes de intervalos disjuntos solo se tocan en extremos. $G = \bigcap_nO_n$ decreciente: $\bigcap_nF(O_n)\setminus F(G)$ es numerable, y $m(F(G)) = \lim m(F(O_n)) = \int_GF'$ (TCD). Con un $G_\delta$, $G\supset E$, $m(G\setminus E) = 0$, y (a): $m(F(E)) = m(F(G)) = \int_EF'$.`,

  'ej:12': r`**(a)** ($\Rightarrow$) $\sum|F(b_k) - F(a_k)|\le M\sum(b_k - a_k)$: AC con $\delta = \varepsilon/M$; donde existe, $|F'(x)| = \lim\frac{|F(x+h) - F(x)|}{|h|}\le M$. ($\Leftarrow$) Por el Teo. 3.11, $|F(y) - F(x)| = \big|\int_x^yF'\big|\le M|y - x|$.

**(b)** Si $G$ es $L$-Lipschitz, las sumas de $G\circ F$ son a lo más $L$ veces las de $F$: $G\circ F$ es AC. Ejemplo en $[0,1]$: $F(x) = x^2\cos^2(\pi/x)$, $F(0) = 0$, con $|F'|\le2 + \pi$ (Lipschitz, luego AC), y $G(y) = \sqrt y = \int_0^y\frac{dt}{2\sqrt t}$ (AC por el Teo. 3.11). Pero $G(F(x)) = x|\cos(\pi/x)|$ vale $\frac1n$ en $\frac1n$ y $0$ en $\frac2{2n+1}$:
$$T_{G\circ F}(0,1)\ge\sum_{n\ge1}\Big(\frac1n + \frac1{n+1}\Big) = \infty:$$
no es de variación acotada, luego no es AC.`,

  'ej:13': r`**(a)** $\mathcal M\subset\overline{\mathcal M}$ ($E = E\cup\emptyset$), y los subconjuntos $Z$ de nulos están ($Z = \emptyset\cup Z$). Uniones: $\bigcup_j(E_j\cup Z_j) = \big(\bigcup_jE_j\big)\cup\big(\bigcup_jZ_j\big)$, con $\bigcup_jZ_j\subset\bigcup_jF_j$ nulo. Complementos: si $E_1 = E\cup Z$, $Z\subset F$ nulo, se toma $E\cap F = \emptyset$ (cambiando $F$ por $F\setminus E$ y $Z$ por $Z\setminus E$), y $E_1^c = (E\cup F)^c\cup(F\setminus Z)\in\overline{\mathcal M}$. Toda σ-álgebra con $\mathcal M$ y esos $Z$ contiene los $E\cup Z$: es la menor.

**(b)** Bien definida: si $E\cup Z = E'\cup Z'$, $E\subset E'\cup F'$ y $\mu(E)\le\mu(E')$; y al revés. Si los $E_j\cup Z_j$ son disjuntos, también los $E_j$, y $\overline\mu\big(\bigcup_j(E_j\cup Z_j)\big) = \mu\big(\bigcup_jE_j\big) = \sum_j\mu(E_j)$. Completa: si $A\subset E\cup Z$ con $\mu(E) = 0$, $A\subset E\cup F$, nulo, y $A = \emptyset\cup A\in\overline{\mathcal M}$.`,

  'ej:14': r`$\mu_*$ es la medida exterior del Lema 1.4 (Cap. 6) y $\mathcal M$, los Carathéodory-medibles; $\mathcal A\subset\mathcal M$.

**(a)** Si $\mu(E)<\infty$: para cada $n$, $E\subset F_n = \bigcup_jE^n_j$, $E^n_j\in\mathcal A$, con $\mu(F_n)\le\sum_j\mu_0(E^n_j)<\mu(E) + \frac1n$. $F = \bigcap_nF_n\in\sigma(\mathcal A)$, $E\subset F$ y $\mu(F) = \mu(E)<\infty$: $\mu(F\setminus E) = 0$. En general, se aplica a $E\cap X_k$ ($X = \bigcup_kX_k$, $\mu_0(X_k)<\infty$) y se une.

**(b)** $E\subset G = \bigcup_jE_j$ con $\sum_j\mu_0(E_j)<\mu(E) + \frac\epsilon2$: $\mu(G\setminus E)<\frac\epsilon2$; $G_N = \bigcup_{j\le N}E_j\in\mathcal A$ con $\mu(G\setminus G_N)<\frac\epsilon2$; $\mu(E\,\Delta\,G_N)\le\mu(G\setminus G_N) + \mu(G\setminus E)<\epsilon$.

**(c)** $F\in\mathcal A$ es medible, y como $A\cap E\subset(A\cap F)\cup(E\,\Delta\,F)$ y $A\setminus E\subset(A\setminus F)\cup(E\,\Delta\,F)$: $\mu_*(A\cap E) + \mu_*(A\setminus E)\le\mu_*(A) + 2\epsilon$. Luego $E\in\mathcal M$.`,

  'ej:15': r`$\mu_0$ es premedida: si $A = \bigcup_kA_k$ disjunta en $\mathcal A$, o todo es vacío ($0 = 0$) o algún $A_k\neq\emptyset$ ($\infty = \infty$).

$\sigma(\mathcal A) = \mathcal P(\Q)$: $\{q\} = \bigcap_n\big((q - \frac1n,q]\cap\Q\big)\in\sigma(\mathcal A)$, y todo $S\subset\Q$ es unión numerable de puntos.

Para $c\in(0,\infty]$, $\mu_c = c\cdot\#$ es una medida en $\mathcal P(\Q)$. Todo $A\in\mathcal A$ no vacío contiene un $(a,b]\cap\Q$ con $a<b$, que es infinito: $\mu_c(A) = \infty = \mu_0(A)$. Así cada $\mu_c$ extiende a $\mu_0$, y son distintas: $\mu_c(\{0\}) = c$.

No contradice la unicidad del Teo. 1.5 (Cap. 6): $\mu_0$ no es σ-finita (solo $\emptyset$ tiene premedida finita).`,

  'ej:16': r`**(a)** $(a - \frac1n,a]\searrow\{a\}$ y $\mu_F((a - 1,a])<\infty$; por continuidad de la medida,
$$\mu_F(\{a\}) = \lim_n\big(F(a) - F(a - \tfrac1n)\big) = F(a) - F(a^-).$$
$[a,b] = \{a\}\cup(a,b]$ da $F(b) - F(a^-)$, y $(a,b) = (a,b]\setminus\{b\}$ da $F(b^-) - F(a)$.

**(b)** $F$ es creciente y continua por la derecha, y
$$\begin{gathered}\mu_F((a,b]) = (b - a) + (\lfloor b\rfloor - \lfloor a\rfloor)\\ = m((a,b]) + \#(\Z\cap(a,b]).\end{gathered}$$
La medida de Borel $\nu = m + \sum_{n\in\Z}\delta_n$ es finita en los acotados y coincide con $\mu_F$ en los $(a,b]$; por la unicidad del Teo. 3.5 (Cap. 6),
$$\mu_F = m + \sum_{n\in\Z}\delta_n.$$`,

  /* ============================================================ pruebas pasadas */

  'pp:i2-2020-p3': r`Si $F$ crece, la suma de toda partición es telescópica: $\sum_k|F(t_k) - F(t_{k-1})| = F(b) - F(a)$, y $T_F(a,b) = F(b) - F(a)$.

Si $T_F(a,b) = F(b) - F(a)$ y $a\le x<y\le b$, con la partición $\{a,x,y,b\}$:
$$\begin{gathered}T_F(a,b)\ge(F(x) - F(a)) + |F(y) - F(x)| + (F(b) - F(y))\\ = F(b) - F(a) - (F(y) - F(x)) + |F(y) - F(x)|.\end{gathered}$$
Restando $F(b) - F(a) = T_F(a,b)<\infty$: $|F(y) - F(x)|\le F(y) - F(x)$, o sea, $F(x)\le F(y)$.`,

  'pp:i2-2021-p4': r`Como $m(E_r)\ge c\,m(B_r)>0$ y $E_r\subseteq B_r(0)$,
$$\begin{gathered}\Big|\frac1{m(E_r)}\int_{E_r}f - f(0)\Big|\le\frac1{m(E_r)}\int_{E_r}|f - f(0)|\\ \le\frac1c\cdot\frac1{m(B_r)}\int_{B_r(0)}|f(x) - f(0)|\,dx\to0,\end{gathered}$$
porque $0$ es punto de Lebesgue de $f$ y las bolas $B_r(0)\ni0$ tienen $m(B_r)\to0$ cuando $r\to0^+$.`,

  'pp:ex-2020-p1c': r`**Falso.** La función de Cantor–Lebesgue $F:[0,1]\to[0,1]$ es continua y creciente, y es constante en cada intervalo del complemento del conjunto de Cantor $C$, con $m(C) = 0$: $F' = 0$ c.t.p. Así $F'\in L^1$, pero
$$\int_0^1F'(t)\,dt = 0\neq1 = F(1) - F(0).$$
(En un $[a,b]$ cualquiera, se usa $F\big(\frac{x - a}{b - a}\big)$.)`,

  'pp:ex-2020-p1d': r`**Cierto.** Como $m(E)>0$, por el Cor. 1.5 hay un $x_0\in E$ que es punto de densidad de $E$: $\frac{m(E\cap I)}{m(I)}\to1$ para intervalos $I\ni x_0$ con $m(I)\to0$. Dado $\epsilon>0$, para $r$ chico, $I = (x_0 - r,x_0 + r)$ cumple $m(E\cap I)>(1 - \epsilon)\,m(I)$.`,

  'pp:ex-2020-p2': r`Basta $i = d$. Para $x'\in\R^{d-1}$, $t\mapsto F(x',t)$ es Lipschitz: $|F(x',t) - F(x',s)|\le M|t - s|$. Luego es AC en cada $[-N,N]$ ($\delta = \varepsilon/M$) y, por el Teo. 3.11, derivable c.t.p. en $\R$. Como $\frac d{dt}F(x',t) = \partial_{x_d}F(x',t)$, cada corte $(E_d)_{x'}$ es nulo. Como $E_d$ es medible, por Tonelli (Cor. 3.3 del Cap. 2),
$$m(E_d) = \int_{\R^{d-1}}m\big((E_d)_{x'}\big)\,dx' = 0.$$
Igual para los otros $i$.`,

  'pp:ex-2020-p3': r`Por (i) hay $E\in\mathcal A$ con $\mu_0(E)<\infty$, y por (ii), $\mu_0(E) = \mu_0(E\cup\emptyset) = \mu_0(E) + \mu_0(\emptyset)$; restando, $\mu_0(\emptyset) = 0$.

Si $E_k\in\mathcal A$ son disjuntos y $G = \bigcup_kE_k\in\mathcal A$, sea $G_n = \bigcup_{k\le n}E_k$. Como $G\setminus G_n = G\cap G_n^c\in\mathcal A$, por (ii)
$$\mu_0(G) = \mu_0(G_n) + \mu_0(G\setminus G_n)\ge\sum_{k=1}^n\mu_0(E_k),$$
y con $n\to\infty$, $\mu_0(G)\ge\sum_k\mu_0(E_k)$. Con (iii) vale la igualdad: $\mu_0$ es una premedida.`,

  'pp:ex-2020-p4a': r`**σ-álgebra.** $\emptyset$ es contable. La definición es simétrica en $E$ y $E^c$: cerrada por complementos. Si todos los $E_k$ son contables, $\bigcup_kE_k$ también; si algún $E_j^c$ es contable, $\big(\bigcup_kE_k\big)^c\subseteq E_j^c$ también.

**Medida.** Ningún $E$ es contable y co-contable a la vez ($\R$ sería contable): $\mu$ está bien definida, y $\mu(\emptyset) = 0$. Si los $E_k$ son disjuntos, a lo más uno es co-contable: si $E_i$ y $E_j$ lo fueran, $\R = (E_i\cap E_j)^c = E_i^c\cup E_j^c$ sería contable. Si ninguno lo es, $\mu\big(\bigcup_kE_k\big) = 0 = \sum_k\mu(E_k)$; si lo es $E_j$, $\big(\bigcup_kE_k\big)^c\subseteq E_j^c$ y $\mu\big(\bigcup_kE_k\big) = 1 = \sum_k\mu(E_k)$.`,

  'pp:ex-2021-p1c': r`**Falso.** Sea $O = \R^d\setminus\{0\}$, abierto, y $x = 0\notin O$. Para toda bola $B\ni0$, $m(B\cap O) = m(B\setminus\{0\}) = m(B)$, así que
$$\lim_{\substack{m(B)\to0\\ 0\in B}}\frac{m(B\cap O)}{m(B)} = 1:$$
$0$ es punto de densidad de $O$ y no está en $O$.`,

  'pp:ex-2021-p1d': r`**Falso.** Sea $\mu = \#$, la medida de contar restringida a los borelianos de $\R^d$: es una medida de Borel. Con $E = \{0\}$, $\mu(E) = 1$, pero todo abierto $O\ni0$ contiene una bola, que es infinita, y $\mu(O) = \infty$:
$$\inf\{\mu(O) : O\supseteq E\ \text{abierto}\} = \infty\neq1.$$
(Falla porque $\mu$ no es finita en las bolas: Prop. 1.3 (Cap. 6).)`,

  'pp:ex-2021-p2': r`**(a)** Sea $M$ con $|F|,|G|\le M$ (continuas en un compacto). Sumando y restando $F(y)G(x)$,
$$|FG(x) - FG(y)|\le M\big(|F(x) - F(y)| + |G(x) - G(y)|\big).$$
Con el menor de los $\delta$ de $F$ y de $G$ para $\epsilon/2M$: $\sum_k|FG(b_k) - FG(a_k)|<\epsilon$.

**(b)** Por (a) y el Teo. 3.11, $\int_a^b(FG)' = F(b)G(b) - F(a)G(a)$. Donde $F$ y $G$ son derivables (c.t.p.), por la regla del producto $(FG)' = F'G + FG'$; y $|F'G| + |FG'|\le M(|F'| + |G'|)\in L^1$. Por linealidad,
$$\int_a^bFG' = F(b)G(b) - F(a)G(a) - \int_a^bF'G.$$`,

  'pp:ex-2021-p3': r`Por el Teo. 3.5 (Cap. 6), $\mu = \mu_F$ con $F(x) = \mu((0,x])$ si $x>0$, $F(0) = 0$, $F(x) = -\mu((x,0])$ si $x<0$; y para borelianos
$$\mu(E) = \inf\Big\{\sum_j\mu((a_j,b_j]) : E\subseteq\bigcup_j(a_j,b_j]\Big\}.$$
Sea $E\subseteq I = (a,b]$. Hay un cubrimiento con $\sum_j\mu((a_j,b_j])<\mu(E) + \frac\epsilon2$; con $J_j = (a_j,b_j]\cap I$ y $K = \bigcup_jJ_j$, $\mu(K\setminus E)<\frac\epsilon2$. Como $K_N = \bigcup_{j\le N}J_j\nearrow K$ y $\mu(K)<\infty$, $\mu(K\setminus K_N)<\frac\epsilon2$ para $N$ grande, y
$$\mu(E\,\Delta\,K_N)\le\mu(K\setminus K_N) + \mu(K\setminus E)<\epsilon.$$
$K_N$ se reescribe como unión finita disjunta de intervalos $(a_k,b_k]$.`
};

export function compacto(ref) {
  return COMPACTOS[ref] || null;
}
