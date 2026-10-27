/* §3 — Diferenciabilidad de funciones
   (Stein & Shakarchi, Real Analysis, Cap. 3, §3, pp. 114–134)
   Misma convención que s1: lo del libro en p/def/thm/ejemplo; lo propio
   en idea/trampa/nota, que se pinta como «Nota de estudio». */
const r = String.raw;

export default {
  id: 's3',
  num: '3',
  corto: 'Diferenciabilidad',
  titulo: 'Diferenciabilidad de funciones',
  bajada: 'Variación acotada, continuidad absoluta y funciones de salto',
  temas: ['II'],
  dibujo: 'rejilla',
  resumen: r`Segundo problema del capítulo: ¿cuándo vale $F(b) - F(a) = \int_a^bF'$? Toda función de **variación acotada** es derivable c.t.p. (lema del sol naciente y números de Dini), pero la función de Cantor–Lebesgue muestra que no basta. La condición exacta es la **continuidad absoluta**: son justo las integrales indefinidas de funciones integrables.`,
  partes: [

  /* ================================================================ 3.1 */
  {
    id: '3-1',
    num: '3.1',
    corto: 'Variación acotada',
    titulo: 'Funciones de variación acotada',
    resumen: r`Curvas rectificables, variación total, positiva y negativa, y la descomposición en dos monótonas.`,
    bloques: [

      { t: 'p', md:
        r`Hay dos obstáculos para la identidad $F(b) - F(a) = \int_a^bF'(x)\,dx$. Primero, existen funciones continuas **no derivables en ningún punto** (el lado derecho podría no tener sentido). Segundo, aunque $F'(x)$ exista **en todo punto**, $F'$ no tiene por qué ser integrable (Ejercicio 12 del capítulo). Se estudia entonces una clase más amplia que las integrales indefinidas, las funciones de variación acotada, ligadas a la **rectificabilidad de curvas**.` },

      { t: 'def', id: 'def-rectificable', nombre: 'Curva rectificable y longitud', md:
        r`Una curva parametrizada $z(t) = (x(t),y(t))$, $a\le t\le b$, con $x,y$ continuas, es **rectificable** si existe $M<\infty$ tal que para toda partición $a = t_0<t_1<\dots<t_N = b$,
$$\sum_{j=1}^N|z(t_j) - z(t_{j-1})|\le M.\tag{7}$$
Su **longitud** $L(\gamma)$ es el supremo de esas sumas sobre todas las particiones (o el ínfimo de las $M$ que cumplen (7)): se aproxima la curva por poligonales cada vez más finas.` },

      { t: 'fig', fig: 'poligonales', id: 'fig-poligonales', corto: r`Poligonales`, titulo: r`Poligonales inscritas y longitud de una curva`,
        uso: r`Aumenta el número de vértices: la longitud de la poligonal nunca baja.`,
        md:
        r`La longitud de una curva es el **supremo** de las longitudes de las poligonales inscritas. En la espiral y en la curva en ocho las longitudes suben y se estabilizan: son rectificables ($L<\infty$). La curva $(t,\,t\sin(1/t))$ no lo es: con vértices en los extremos la longitud crece como $\frac2\pi\ln N$ y no hay cota $M$. Por el teorema 3.1, eso pasa justo porque $y(t)=t\sin(1/t)$ no es de variación acotada.` },

      { t: 'def', id: 'def-bv', nombre: 'Variación acotada', md:
        r`Sea $F$ compleja definida en $[a,b]$. La **variación de $F$ en una partición** $a = t_0<\dots<t_N = b$ es $\sum_{j=1}^N|F(t_j) - F(t_{j-1})|$. $F$ es de **variación acotada** si existe $M<\infty$ con
$$\sum_{j=1}^N|F(t_j) - F(t_{j-1})|\le M\quad\text{para toda partición}.$$
No se supone que $F$ sea continua. Refinar una partición **no disminuye** la variación.` },

      { t: 'fig', fig: 'variacion', id: 'fig-variacion', corto: r`Variación`, titulo: r`La variación de una partición`,
        uso: r`Sube $k$: cada paso duplica el número de trozos de la partición.`,
        md:
        r`La variación de una partición es $\sum_j|F(t_j)-F(t_{j-1})|$ (en violeta las subidas, en azul las bajadas). Las particiones están anidadas, así que **refinar nunca baja la variación**, y la variación total $T_F$ es el supremo (línea discontinua). Para una función **monótona** la variación vale siempre $F(b)-F(a)$: elige «Monótona» y compruébalo. Con un salto la variación sigue siendo finita.` },

      { t: 'thm', id: 'teo-3.1', kind: 'teorema', num: '3.1',
        enunciado:
          r`Una curva $(x(t),y(t))$, $a\le t\le b$, es rectificable si y solo si $x(t)$ e $y(t)$ son de variación acotada.`,
        idea:
          r`Con $F = x + iy$: $|a+ib|\le|a|+|b|\le2|a+ib|$ para $a,b$ reales, y eso compara la variación de $z$ con la de $x$ y la de $y$.`,
        demo: [
          r`Si $F(t) = x(t) + iy(t)$, entonces
$$F(t_j) - F(t_{j-1}) = (x(t_j) - x(t_{j-1})) + i(y(t_j) - y(t_{j-1})).$$`,
          r`Para $a,b$ reales, $|a+ib|\le|a|+|b|\le2|a+ib|$. Aplicado a cada sumando y sumando en $j$, la variación de $F$ está acotada si y solo si lo están las de $x$ e $y$.`
        ],
        usa: ['def-rectificable', 'def-bv'] },

      { t: 'p', md:
        r`Una función **creciente** ($F(t_1)\le F(t_2)$ si $t_1\le t_2$) es **estrictamente creciente** si la desigualdad es estricta. Intuitivamente, una función de variación acotada no puede oscilar demasiado ni con amplitudes demasiado grandes.` },

      { t: 'ejemplo', id: 'ej-bv-monotona', titulo: 'Monótonas acotadas', md:
        r`Si $F$ es real, monótona y acotada, es de variación acotada: si es creciente y $|F|\le M$,
$$\sum_{j=1}^N|F(t_j) - F(t_{j-1})| = \sum_{j=1}^N\big(F(t_j) - F(t_{j-1})\big) = F(b) - F(a)\le2M.$$` },

      { t: 'ejemplo', id: 'ej-bv-lipschitz', titulo: 'Derivada acotada', md:
        r`Si $F$ es derivable en todo punto y $|F'|\le M$, el teorema del valor medio da $|F(x) - F(y)|\le M|x-y|$, luego $\sum_j|F(t_j) - F(t_{j-1})|\le M(b-a)$.` },

      { t: 'ejemplo', id: 'ej-bv-oscilante', titulo: r`$x^a\sin(x^{-b})$`, md:
        r`Sea $F(x) = x^a\sin(x^{-b})$ para $0<x\le1$ y $F(0) = 0$. Entonces $F$ es de variación acotada en $[0,1]$ **si y solo si $a>b$** (Ejercicio 11). El libro grafica los tres casos $a>b$, $a = b$, $a<b$.` },

      { t: 'fig', fig: 'bvOscilante', id: 'fig-bvOscilante', corto: r`x^a sen(x^−b)`, titulo: r`$x^a\sin(x^{-b})$: ¿variación acotada?`,
        uso: r`Prueba los tres casos del libro, o mueve $a$ y $b$, y mira si la variación parcial se estabiliza.`,
        md:
        r`$F(x)=x^a\sin(x^{-b})$ oscila infinitas veces cerca de $0$, con amplitud $x^a$. Con la partición por **extremos** de $\sin(x^{-b})$ la variación parcial es del orden de $\sum_kk^{-a/b}$: converge si y solo si $a>b$ (Ejercicio 11 del capítulo). Con $a=2,\ b=1$ se estabiliza; con $a=1/2$ o con $a=b=1$ crece sin cota y $F$ no es de variación acotada. La línea $S_\infty$ es una estimación del límite.` },

      { t: 'def', id: 'def-variaciones', nombre: 'Variación total, positiva y negativa', md:
        r`La **variación total** de $F$ en $[a,x]$ es
$$T_F(a,x) = \sup\sum_{j=1}^N|F(t_j) - F(t_{j-1})|,$$
sobre todas las particiones de $[a,x]$ (vale para $F$ compleja). Para $F$ **real**:
$$P_F(a,x) = \sup\sum_{(+)}\big[F(t_j) - F(t_{j-1})\big],\qquad N_F(a,x) = \sup\sum_{(-)}-\big[F(t_j) - F(t_{j-1})\big],$$
donde $\sum_{(+)}$ recorre los $j$ con $F(t_j)\ge F(t_{j-1})$ y $\sum_{(-)}$ los $j$ con $F(t_j)\le F(t_{j-1})$. Son la **variación positiva** y la **negativa**.` },

      { t: 'thm', id: 'lema-3.2', kind: 'lema', num: '3.2',
        enunciado:
          r`Si $F$ es real y de variación acotada en $[a,b]$, entonces para todo $a\le x\le b$:
$$F(x) - F(a) = P_F(a,x) - N_F(a,x)\qquad\text{y}\qquad T_F(a,x) = P_F(a,x) + N_F(a,x).$$`,
        idea:
          r`Para cualquier partición, la variación se reparte exactamente en la parte de subidas y la de bajadas; la diferencia de ambas es $F(x) - F(a)$ y la suma es la variación. Los supremos se alcanzan «a la vez» tomando refinamientos comunes.`,
        demo: [
          r`Dado $\varepsilon>0$ hay una partición de $[a,x]$ con $\big|P_F - \sum_{(+)}\big|<\varepsilon$ y $\big|N_F - \sum_{(-)}\big|<\varepsilon$. (Se toman particiones para $P_F$ y para $N_F$ por separado y luego un **refinamiento común**, que solo mejora ambas sumas.)`,
          r`Como
$$F(x) - F(a) = \sum_{(+)}[F(t_j) - F(t_{j-1})] - \sum_{(-)}\big(-[F(t_j) - F(t_{j-1})]\big),$$
se obtiene $|F(x) - F(a) - [P_F - N_F]|<2\varepsilon$: primera identidad.`,
          r`Para toda partición, $\sum|F(t_j) - F(t_{j-1})| = \sum_{(+)} + \sum_{(-)}$, de donde $T_F\le P_F + N_F$. Con refinamientos comunes se ve también $P_F + N_F\le T_F$.`
        ],
        usa: ['def-variaciones'] },

      { t: 'thm', id: 'teo-3.3', kind: 'teorema', num: '3.3', nombre: 'Descomposición de Jordan',
        enunciado:
          r`Una función real $F$ en $[a,b]$ es de variación acotada si y solo si es **diferencia de dos funciones crecientes y acotadas**.`,
        idea:
          r`Se toma $F_1 = P_F + F(a)$ y $F_2 = N_F$: ambas crecen (más intervalo, más variación) y el [[lema-3.2|lema 3.2]] da $F = F_1 - F_2$. Una compleja de variación acotada es combinación lineal compleja de **cuatro** crecientes.`,
        demo: [
          r`Si $F = F_1 - F_2$ con $F_j$ acotadas y crecientes, $F$ es de variación acotada (suma de dos monótonas acotadas, ejemplo de arriba).`,
          r`Recíprocamente, si $F$ es de variación acotada, sean $F_1(x) = P_F(a,x) + F(a)$ y $F_2(x) = N_F(a,x)$. Ambas son crecientes y acotadas, y por el [[lema-3.2|lema 3.2]], $F = F_1 - F_2$.`
        ],
        usa: ['lema-3.2'] },

      { t: 'fig', fig: 'jordan', id: 'fig-jordan', corto: r`P y N`, titulo: r`Variación positiva y negativa`,
        uso: r`Arrastra $x$: $P$ acumula solo las subidas y $N$ solo las bajadas.`,
        md:
        r`$P_F(a,x)$ y $N_F(a,x)$ son crecientes, y valen $F(x)-F(a)=P_F-N_F$ y $T_F=P_F+N_F$ (lema 3.2). Por eso $F=F_1-F_2$ con $F_1=P_F+F(a)$ y $F_2=N_F$, dos funciones crecientes y acotadas: es el teorema 3.3.` },

      { t: 'p', md:
        r`**La longitud como función.** Sea $z(t) = x(t) + iy(t)$ una curva rectificable y $L(A,B)$ la longitud del arco con $A\le t\le B$; es $L(A,B) = T_z(A,B)$ y satisface
$$L(A,C) + L(C,B) = L(A,B)\quad\text{si }A\le C\le B.\tag{8}$$
Además $L(A,B)$ es **continua** en $B$ (y en $A$). Por ser creciente, para la continuidad por la izquierda basta ver que dado $\varepsilon$ existe $B_1<B$ con $L(A,B_1)\ge L(A,B) - \varepsilon$: se toma una partición cuya poligonal tiene longitud $\ge L(A,B) - \varepsilon/2$, se usa la continuidad de $z$ para hallar $B_1$ con $|z(B) - z(B_1)|<\varepsilon/2$ y se refina. La continuidad por la derecha es análoga. Resumen: **si una función de variación acotada es continua, también lo es su variación total.**` }
    ]
  },

  /* ================================================================ 3.2 */
  {
    id: '3-2',
    num: '3.2',
    corto: 'Derivabilidad',
    titulo: 'Las funciones de variación acotada son derivables c.t.p.',
    resumen: r`El lema del sol naciente (Riesz), los números de Dini y la función de Cantor–Lebesgue.`,
    bloques: [

      { t: 'thm', id: 'lema-3.5', kind: 'lema', num: '3.5', nombre: 'Lema de Riesz (sol naciente)',
        enunciado:
          r`Sea $G$ real y **continua** en $\R$. Sea $E$ el conjunto de $x$ tales que $G(x+h)>G(x)$ para algún $h = h_x>0$. Si $E$ no es vacío, entonces es **abierto**, así que es unión numerable disjunta de intervalos abiertos $E = \bigcup(a_k,b_k)$, y para todo intervalo **finito** $(a_k,b_k)$,
$$G(b_k) - G(a_k) = 0.$$`,
        idea:
          r`Imagina el sol saliendo por la derecha, con rayos paralelos al eje $x$: los puntos $(x,G(x))$ con $x\in E$ son los que quedan **en la sombra**. En los extremos de cada tramo en sombra la función toma el mismo valor.`,
        demo: [
          r`Como $G$ es continua, $E$ es abierto (si no es vacío) y se descompone en intervalos abiertos disjuntos (Teorema 1.3 del Cap. 1).`,
          r`Sea $(a_k,b_k)$ finito. Como $a_k\notin E$, no puede ser $G(b_k)>G(a_k)$. Supongamos $G(b_k)<G(a_k)$ y lleguemos a un absurdo.`,
          r`Por continuidad existe $c\in(a_k,b_k)$ con $G(c) = \frac{G(a_k) + G(b_k)}2$, y se elige $c$ **lo más a la derecha posible**.`,
          r`Como $c\in E$, existe $d>c$ con $G(d)>G(c)$. Como $b_k\notin E$, $G(x)\le G(b_k)$ para todo $x\ge b_k$, así que $d<b_k$.`,
          r`Como $G(d)>G(c)>G(b_k)$, por continuidad hay $c'$ con $d<c'<b_k$ y $G(c') = G(c)$, lo que contradice que $c$ fuera el punto más a la derecha. Luego $G(a_k) = G(b_k)$.`
        ] },

      { t: 'thm', id: 'cor-3.6', kind: 'corolario', num: '3.6',
        enunciado:
          r`Sea $G$ real y continua en $[a,b]$, y $E$ el conjunto de $x\in(a,b)$ con $G(x+h)>G(x)$ para algún $h>0$. Entonces $E$ es vacío o abierto; en este último caso es unión numerable de intervalos disjuntos $(a_k,b_k)$ con $G(a_k) = G(b_k)$, salvo posiblemente cuando $a_k = a$, donde solo hay $G(a_k)\le G(b_k)$.`,
        idea:
          r`Pequeña modificación de la demostración del [[lema-3.5|lema de Riesz]]. Es la versión que se aplica en la práctica a $G(x) = F(x) - \gamma x$.`,
        usa: ['lema-3.5'] },

      { t: 'fig', fig: 'solNaciente', id: 'fig-solNaciente', corto: r`Sol naciente`, titulo: r`El lema del sol naciente`,
        uso: r`Mueve la pendiente $\gamma$ y observa los intervalos en sombra.`,
        md:
        r`Los rayos de pendiente $\gamma$ llegan **desde la derecha**; los puntos de la gráfica que quedan en sombra (violeta) forman intervalos $(a_k,b_k)$ y en cada uno la cuerda tiene pendiente exactamente $\gamma$: $F(b_k)-F(a_k)=\gamma(b_k-a_k)$ (lema 3.5 con $G(x)=F(x)-\gamma x$; solo el primer intervalo, si empieza en $a$, puede tener pendiente mayor). Sumando,
$$m(E_\gamma)\le\sum_k(b_k-a_k)\le\frac1\gamma\sum_k\big[F(b_k)-F(a_k)\big]\le\frac{F(b)-F(a)}\gamma,$$
que es el paso (i) de la prueba del teorema 3.4. Con la función de Cantor–Lebesgue también se cumple.` },

      { t: 'p', md:
        r`**Los números de Dini.** Para $F$ y $x$ fijos sea $\Delta_h(F)(x) = \dfrac{F(x+h) - F(x)}h$. Los cuatro **números de Dini** son
$$D^+(F)(x) = \limsup_{h\to0^+}\Delta_h,\quad D_+(F)(x) = \liminf_{h\to0^+}\Delta_h,\quad D^-(F)(x) = \limsup_{h\to0^-}\Delta_h,\quad D_-(F)(x) = \liminf_{h\to0^-}\Delta_h.$$
Siempre $D_+\le D^+$ y $D_-\le D^-$. Para probar el teorema basta ver que
- **(i)** $D^+(F)(x)<\infty$ para c.t.p. $x$;
- **(ii)** $D^+(F)(x)\le D_-(F)(x)$ para c.t.p. $x$.

En efecto, aplicando (ii) a $-F(-x)$ se obtiene $D^-(F)\le D_+(F)$ c.t.p., y entonces $D^+\le D_-\le D^-\le D_+\le D^+<\infty$ c.t.p.: los cuatro son finitos e iguales, luego $F'(x)$ existe.` },

      { t: 'fig', fig: 'dini', id: 'fig-dini', corto: r`Dini`, titulo: r`Cuando el cociente no converge: los números de Dini`,
        uso: r`Pulsa **Reproducir** para acercarte al origen.`,
        md:
        r`$F(x)=x\,(2+\sin\ln|x|)$ es continua y **creciente**, pero el cociente $\frac{F(h)-F(0)}h=2+\sin\ln h$ oscila entre $1$ y $3$ cuando $h\to0$: los números de Dini valen $D^+=3$ y $D_+=1$, y $F'(0)$ **no existe**. Al ampliar, la gráfica se mantiene entre las rectas $y=x$ e $y=3x$, que toca una y otra vez (y se repite idéntica cada vez que se amplía $e^{2\pi}$ veces): no hay tangente. No contradice el teorema 3.4: un punto es un conjunto de medida cero.` },

      { t: 'thm', id: 'teo-3.4', kind: 'teorema', num: '3.4', nombre: 'Derivabilidad de las de variación acotada',
        enunciado:
          r`Si $F$ es de variación acotada en $[a,b]$, entonces $F$ es derivable en casi todo punto.`,
        idea:
          r`Por el [[teo-3.3|teorema 3.3]] basta $F$ creciente. El libro lo prueba primero con $F$ **continua** (lo que falta, el caso con saltos, es la §3.4). El plan: (i) finitud de $D^+$ con el [[cor-3.6|sol naciente]] aplicado a $F - \gamma x$; (ii) $D^+\le D_-$ aplicándolo **dos veces**, a $-F(-x) + rx$ y luego a $F(x) - Rx$, y contando medidas.`,
        demo: [
          r`**Reducción.** Se supone $F$ creciente, acotada y continua en $[a,b]$. Basta (i) $D^+(F)<\infty$ c.t.p. y (ii) $D^+(F)\le D_-(F)$ c.t.p., por el argumento de los números de Dini de arriba.`,
          r`**(i) Finitud.** Para $\gamma>0$ sea $E_\gamma = \{x : D^+(F)(x)>\gamma\}$, medible (Ejercicio 14). Se aplica el [[cor-3.6|corolario 3.6]] a $G(x) = F(x) - \gamma x$: $E_\gamma\subset\bigcup_k(a_k,b_k)$ con $F(b_k) - F(a_k)\ge\gamma(b_k - a_k)$.`,
          r`Entonces
$$m(E_\gamma)\le\sum_k(b_k - a_k)\le\frac1\gamma\sum_k\big[F(b_k) - F(a_k)\big]\le\frac1\gamma\big(F(b) - F(a)\big).$$
Así $m(E_\gamma)\to0$ cuando $\gamma\to\infty$, y como $\{D^+F = \infty\}\subset E_\gamma$ para todo $\gamma$, $D^+F<\infty$ c.t.p.`,
          r`**(ii)** Se fijan reales $R>r$ y se define
$$E = \{x\in[a,b] : D^+(F)(x)>R\ \text{y}\ D_-(F)(x)<r\}.$$
Basta $m(E) = 0$ (después $R,r$ recorren los racionales).`,
          r`Si fuese $m(E)>0$, como $R/r>1$ hay un abierto $O$ con $E\subset O\subset(a,b)$ y $m(O)<m(E)\cdot R/r$. Se escribe $O = \bigcup I_n$ (intervalos abiertos disjuntos).`,
          r`**Primer paso, en cada $I_n$.** Se aplica el corolario 3.6 a $G(x) = -F(-x) + rx$ en $-I_n$; reflejando de nuevo se obtiene un abierto $\bigcup_k(a_k,b_k)\subset I_n$, intervalos disjuntos con $F(b_k) - F(a_k)\le r(b_k - a_k)$.`,
          r`**Segundo paso, en cada $(a_k,b_k)$.** Se aplica el corolario 3.6 a $G(x) = F(x) - Rx$: se obtiene $O_n = \bigcup_{k,j}(a_{k,j},b_{k,j})$, intervalos disjuntos con $(a_{k,j},b_{k,j})\subset(a_k,b_k)$ y $F(b_{k,j}) - F(a_{k,j})\ge R(b_{k,j} - a_{k,j})$.`,
          r`**Contar.** Como $F$ es creciente,
$$m(O_n) = \sum_{k,j}(b_{k,j} - a_{k,j})\le\frac1R\sum_{k,j}\big[F(b_{k,j}) - F(a_{k,j})\big]\le\frac1R\sum_k\big[F(b_k) - F(a_k)\big]\le\frac rR\sum_k(b_k - a_k)\le\frac rRm(I_n).$$`,
          r`Como $O_n\supset E\cap I_n$ (en $x\in E$ valen $D^+F>R$ y $D_-F<r$), sumando en $n$:
$$m(E) = \sum_nm(E\cap I_n)\le\sum_nm(O_n)\le\frac rR\sum_nm(I_n) = \frac rRm(O)<m(E).$$
La desigualdad estricta es una contradicción: $m(E) = 0$ y el teorema queda probado para $F$ continua.`
        ],
        usa: ['teo-3.3', 'lema-3.5', 'cor-3.6'] },

      { t: 'thm', id: 'cor-3.7', kind: 'corolario', num: '3.7',
        enunciado:
          r`Si $F$ es creciente y continua, entonces $F'$ existe c.t.p., es medible, no negativa y
$$\int_a^bF'(x)\,dx\le F(b) - F(a).$$
En particular, si $F$ es acotada en $\R$, $F'$ es integrable en $\R$.`,
        idea:
          r`$F'$ es límite c.t.p. de los cocientes $G_n(x) = n\,[F(x+1/n) - F(x)]$ (medibles y $\ge0$); Fatou da $\int F'\le\liminf\int G_n$, y esa última integral se calcula por traslación y vale $F(b) - F(a)$ en el límite.`,
        demo: [
          r`Sea $G_n(x) = \dfrac{F(x+1/n) - F(x)}{1/n}$. Por el [[teo-3.4|teorema 3.4]], $G_n\to F'$ c.t.p., así que $F'$ es medible y $\ge0$. Se extiende $F$ continuamente a $\R$.`,
          r`Por el lema de Fatou, $\int_a^bF'\le\liminf_n\int_a^bG_n$.`,
          r`Además
$$\int_a^bG_n = n\int_{b}^{b+1/n}F(x)\,dx - n\int_a^{a+1/n}F(x)\,dx,$$
(se cambió la variable en la primera integral y se cancelaron los trozos comunes). Como $F$ es continua, esos dos términos tienden a $F(b)$ y $F(a)$.`
        ],
        usa: ['teo-3.4'] },

      { t: 'ejemplo', id: 'ej-cantor-lebesgue', titulo: 'La función de Cantor–Lebesgue', md:
        r`Sea $C = \bigcap_kC_k$ el conjunto de Cantor triádico ($C_k$ unión disjunta de $2^k$ intervalos cerrados). $F_1$ es continua y creciente con $F_1(0) = 0$, $F_1 = 1/2$ en $[1/3,2/3]$, $F_1(1) = 1$ y lineal en $C_1$; $F_2$ vale $0,\ 1/4,\ 1/2,\ 3/4,\ 1$ respectivamente en $0$, $[1/9,2/9]$, $[1/3,2/3]$, $[7/9,8/9]$ y $1$, y es lineal en $C_2$; y así sucesivamente.

Como $|F_{n+1} - F_n|\le2^{-n-1}$, $F_n\to F$ **uniformemente**: $F$ es continua, creciente, $F(0) = 0$, $F(1) = 1$ y **constante en cada intervalo del complemento de $C$**. Como $m(C) = 0$, $F'(x) = 0$ **c.t.p.** Por tanto $F$ es de variación acotada pero
$$\int_0^1F'(x)\,dx = 0\neq1 = F(1) - F(0).$$`},

      { t: 'fig', fig: 'cantor', id: 'fig-cantor', corto: r`Cantor`, titulo: r`Construcción de la función de Cantor–Lebesgue`,
        uso: r`Sube la etapa $n$: la función crece solo sobre $C_n$.`,
        md:
        r`$F_n$ es lineal, con pendiente $(3/2)^n$, sobre los $2^n$ intervalos de $C_n$ (que miden $(2/3)^n$ en total) y constante en los huecos. Converge **uniformemente** a la función de Cantor–Lebesgue $F$, continua y creciente, con $F'=0$ en el complemento de $C$ (de medida $1$) y, sin embargo, $F(1)-F(0)=1$: aquí $\int_0^1F'=0<1$ (corolario 3.7).` },

      { t: 'nota', tono: 'trampa', titulo: 'Qué dice y qué no dice el teorema 3.4', md:
        r`Variación acotada **sí** da derivada c.t.p., pero **no** da la fórmula $F(b) - F(a) = \int F'$: la desigualdad del [[cor-3.7|corolario 3.7]] puede ser estricta (Cantor–Lebesgue). Lo que falta es exactamente la continuidad absoluta de la sección siguiente.` }
    ]
  },

  /* ================================================================ 3.3 */
  {
    id: '3-3',
    num: '3.3',
    corto: 'Abs. continuas',
    titulo: 'Funciones absolutamente continuas',
    resumen: r`Definición, recubrimientos de Vitali y el teorema fundamental del cálculo para Lebesgue.`,
    bloques: [

      { t: 'def', id: 'def-ac', nombre: 'Función absolutamente continua', md:
        r`$F$ definida en $[a,b]$ es **absolutamente continua** si para todo $\varepsilon>0$ existe $\delta>0$ tal que
$$\sum_{k=1}^N|F(b_k) - F(a_k)|<\varepsilon\quad\text{siempre que}\quad\sum_{k=1}^N(b_k - a_k)<\delta,$$
con los intervalos $(a_k,b_k)$, $k = 1,\dots,N$, **disjuntos**.` },

      { t: 'p', md:
        r`Observaciones del libro:
- Las absolutamente continuas son continuas, de hecho **uniformemente** continuas.
- Si $F$ es absolutamente continua en un intervalo acotado, es de variación acotada y su variación total es continua (incluso absolutamente continua). Por la descomposición de §3.1, **las dos funciones monótonas** de $F = F_1 - F_2$ son continuas.
- Si $F(x) = \int_a^xf(y)\,dy$ con $f$ integrable, entonces $F$ es absolutamente continua (por la continuidad absoluta de la integral, Prop. 1.12 (ii) del Cap. 2). **Por eso es una condición necesaria** si se quiere $\int_a^bF' = F(b) - F(a)$.` },

      { t: 'fig', fig: 'ac', id: 'fig-ac', corto: r`Cont. absoluta`, titulo: r`Continuidad absoluta como un juego ε–δ`,
        uso: r`Mueve $\delta$ y compara las tres funciones.`,
        md:
        r`Para $F$ creciente, $\omega(\delta)$ es el máximo de $\sum|F(b_k)-F(a_k)|$ sobre intervalos disjuntos de longitud total $\delta$ (el peor caso va en azul, a la izquierda). $F$ es **absolutamente continua** si y solo si $\omega(\delta)\to0$ cuando $\delta\to0$: se cumple para $x^2$ y para $\sqrt x$ (que no es lipschitziana), pero la función de Cantor–Lebesgue tiene $\omega\equiv1$: cubriendo $C_n$ con intervalos de longitud total $(2/3)^n$ no se pierde nada de variación. Es continua y de variación acotada, pero no absolutamente continua.` },

      { t: 'thm', id: 'teo-3.8', kind: 'teorema', num: '3.8',
        enunciado:
          r`Si $F$ es absolutamente continua en $[a,b]$, entonces $F'(x)$ existe c.t.p. Además, si $F'(x) = 0$ para casi todo $x$, entonces $F$ es **constante**.`,
        idea:
          r`La existencia sale de [[teo-3.4|3.4]] (una AC es diferencia de dos crecientes continuas). Lo difícil es «derivada nula c.t.p. ⇒ constante», que pide una versión más fuerte del lema de cubrimiento de Vitali: poder **agotar** un conjunto de medida finita con bolas disjuntas, salvo una medida $\delta$ arbitrariamente pequeña.`,
        usa: ['teo-3.4', 'lema-3.9', 'cor-3.10'] },

      { t: 'def', id: 'def-vitali', nombre: 'Recubrimiento de Vitali', md:
        r`Una colección $\mathcal B$ de bolas es un **recubrimiento de Vitali** de $E$ si para todo $x\in E$ y todo $\eta>0$ hay $B\in\mathcal B$ con $x\in B$ y $m(B)<\eta$: cada punto está cubierto por bolas de medida arbitrariamente pequeña.` },

      { t: 'thm', id: 'lema-3.9', kind: 'lema', num: '3.9',
        enunciado:
          r`Sea $E$ de medida finita y $\mathcal B$ un recubrimiento de Vitali de $E$. Para todo $\delta>0$ hay finitas bolas disjuntas $B_1,\dots,B_N\in\mathcal B$ con
$$\sum_{i=1}^Nm(B_i)\ge m(E) - \delta.$$`,
        idea:
          r`Se aplica el [[lema-1.2|lema 1.2]] **iterativamente**: cada ronda cubre una fracción $\gamma = 3^{-d}$ de lo que queda, así que tras $\approx m(E)/(\gamma\delta)$ rondas se ha agotado el conjunto salvo $\delta$.`,
        demo: [
          r`Basta $\delta<m(E)$. Sea $\gamma = 3^{-d}$. Hay un compacto $E'\subset E$ con $m(E')\ge\delta$. Por compacidad, se cubre $E'$ con finitas bolas de $\mathcal B$ y el [[lema-1.2|lema 1.2]] da disjuntas $B_1,\dots,B_{N_1}$ con $\sum_{i\le N_1}m(B_i)\ge\gamma m(E')\ge\gamma\delta$.`,
          r`Si $\sum_{i\le N_1}m(B_i)\ge m(E) - \delta$, se termina. Si no, sea $E_2 = E\setminus\bigcup_{i\le N_1}B_i$: $m(E_2)>\delta$, y las bolas de $\mathcal B$ disjuntas de $\bigcup B_i$ siguen siendo un recubrimiento de Vitali de $E_2$. Se elige un compacto $E_2'\subset E_2$ con $m(E_2')\ge\delta$ y se repite: bolas $B_i$, $N_1<i\le N_2$, con suma $\ge\gamma\delta$. Ahora $\sum_{i\le N_2}m(B_i)\ge2\gamma\delta$.`,
          r`Si se llegara a la etapa $k$ sin parar, la suma sería $\ge k\gamma\delta$. Como la suma no puede superar $m(E)$, el proceso termina en la etapa $k\ge(m(E) - \delta)/\gamma\delta$, con $\sum m(B_i)\ge m(E) - \delta$.`
        ],
        usa: ['lema-1.2', 'def-vitali'] },

      { t: 'thm', id: 'cor-3.10', kind: 'corolario', num: '3.10',
        enunciado:
          r`Se puede elegir las bolas del [[lema-3.9|lema 3.9]] de modo que además
$$m\Big(E\setminus\bigcup_{i=1}^NB_i\Big)<2\delta.$$`,
        demo: [
          r`Sea $O\supset E$ abierto con $m(O\setminus E)<\delta$. Como se trata de un recubrimiento de Vitali de $E$, se pueden restringir todas las elecciones a bolas **contenidas en $O$**.`,
          r`Entonces $\big(E\setminus\bigcup B_i\big)\cup\bigcup B_i\subset O$, unión disjunta, y
$$m\Big(E\setminus\bigcup B_i\Big)\le m(O) - m\Big(\bigcup B_i\Big)\le m(E) + \delta - (m(E) - \delta) = 2\delta.$$`
        ],
        usa: ['lema-3.9'] },

      { t: 'fig', fig: 'exhausto', id: 'fig-exhausto', corto: r`Agotar con intervalos`, titulo: r`Agotar un conjunto con intervalos de Vitali`,
        uso: r`Avanza las rondas: en cada una se aplica el lema 1.2 a lo que queda.`,
        md:
        r`El conjunto $E$ (azul) se cubre con intervalos de una familia de Vitali. Cada ronda toma un subcubrimiento finito de lo que queda y aplica el lema 1.2: de mayor a menor, se eligen intervalos disjuntos. Lo elegido mide **al menos un tercio** de lo que quedaba (la marca lavanda sobre la barra azul), así que tras unas rondas lo que queda es menor que cualquier $\delta$ fijado. Es la demostración del lema 3.9; además la medida total elegida nunca pasa de $m(O)$, y eso acota el número de rondas.` },

      { t: 'p', md:
        r`**Fin de la demostración del [[teo-3.8|teorema 3.8]].** Basta ver $F(b) = F(a)$ (después se cambia $[a,b]$ por cualquier subintervalo). Sea $E$ el conjunto de $x\in(a,b)$ con $F'(x)$ existente y nula; $m(E) = b-a$ por hipótesis. Dado $\varepsilon>0$, para cada $x\in E$ y cada $\eta>0$ hay un intervalo abierto $I = (a_x,b_x)\ni x$ en $[a,b]$ con
$$|F(b_x) - F(a_x)|\le\varepsilon(b_x - a_x)\quad\text{y}\quad b_x - a_x<\eta.$$
Estos intervalos forman un recubrimiento de Vitali de $E$. Por el [[lema-3.9|lema 3.9]], para $\delta>0$ hay finitos disjuntos $I_i = (a_i,b_i)$, $1\le i\le N$, con $\sum m(I_i)\ge(b-a) - \delta$ (9). Sumando las desigualdades, $\sum_i|F(b_i) - F(a_i)|\le\varepsilon(b-a)$.

El complemento de $\bigcup I_j$ en $[a,b]$ son finitos intervalos cerrados $[\alpha_k,\beta_k]$ de longitud total $\le\delta$ (por (9)). Si $\delta$ se elige adecuadamente en función de $\varepsilon$, la **continuidad absoluta** da $\sum_k|F(\beta_k) - F(\alpha_k)|\le\varepsilon$. Así
$$|F(b) - F(a)|\le\sum_i|F(b_i) - F(a_i)| + \sum_k|F(\beta_k) - F(\alpha_k)|\le\varepsilon(b-a) + \varepsilon.$$
Como $\varepsilon$ es arbitrario, $F(b) = F(a)$.` },

      { t: 'thm', id: 'teo-3.11', kind: 'teorema', num: '3.11', nombre: 'Teorema fundamental del cálculo (Lebesgue)',
        enunciado:
          r`Si $F$ es absolutamente continua en $[a,b]$, entonces $F'$ existe c.t.p., es integrable y
$$F(x) - F(a) = \int_a^xF'(y)\,dy\qquad\text{para todo }a\le x\le b.$$
En particular, $F(b) - F(a) = \int_a^bF'(y)\,dy$.

Recíprocamente, si $f$ es integrable en $[a,b]$, existe una absolutamente continua $F$ con $F' = f$ c.t.p.; de hecho, se puede tomar $F(x) = \int_a^xf(y)\,dy$.`,
        idea:
          r`Se resta a $F$ la integral de su propia derivada: la diferencia es absolutamente continua con derivada $0$ c.t.p. (Lebesgue), luego constante ([[teo-3.8|teorema 3.8]]).`,
        demo: [
          r`Una AC real es diferencia de dos crecientes continuas, luego por el [[cor-3.7|corolario 3.7]] $F'$ es integrable en $[a,b]$.`,
          r`Sea $G(x) = \int_a^xF'(y)\,dy$. $G$ es absolutamente continua; por tanto también $G - F$. Por el [[teo-1.4|teorema de Lebesgue]], $G' = F'$ c.t.p., así que $(F-G)' = 0$ c.t.p.`,
          r`Por el [[teo-3.8|teorema 3.8]], $F - G$ es constante; evaluando en $x = a$ se obtiene $F(x) - F(a) = G(x)$.`,
          r`**Recíproco.** $\int_a^xf$ es absolutamente continua (observación de arriba) y por el teorema de diferenciación de Lebesgue su derivada es $f$ c.t.p.`
        ],
        usa: ['teo-3.8', 'cor-3.7', 'teo-1.4'] },

      { t: 'fig', fig: 'tfc', id: 'fig-tfc', corto: r`Integral y derivada`, titulo: r`La integral y su derivada`,
        uso: r`Arrastra $x$ y reduce $h$: la secante se pega a la tangente.`,
        md:
        r`El cociente $\frac{F(x+h)-F(x)}h$ es el **promedio de $f$** sobre $(x,x+h)$ (el rectángulo lavanda tiene la misma área que la franja violeta). Por el teorema 1.3 tiende a $f(x)$ para casi todo $x$: $F'=f$ c.t.p. (teorema 3.11). Con «Con saltos», justo en un salto solo hay derivada por un lado; con «No acotada» ($f=\frac1{2\sqrt t}$) la integral $F=\sqrt x$ tiene tangente vertical en $0$ y aun así $F(1)-F(0)=\int_0^1F'$.` },

      { t: 'nota', tono: 'idea', titulo: 'La respuesta a los dos problemas', md:
        r`Primero: si $F(x) = \int_a^xf$ con $f$ integrable, entonces $F' = f$ c.t.p. ([[teo-1.3|Teo 1.3]]). Segundo: $F(b) - F(a) = \int_a^bF'$ vale **exactamente** cuando $F$ es absolutamente continua ([[teo-3.11|Teo 3.11]]). Es decir, **las integrales indefinidas son justo las funciones absolutamente continuas.**

Cadena de clases en $[a,b]$:
$$C^1\ \subset\ \text{Lipschitz}\ \subset\ \text{abs. continuas}\ \subset\ \text{variación acotada}\ (\Rightarrow\ \text{derivable c.t.p.}).$$
La función de Cantor–Lebesgue es continua y de variación acotada, pero no absolutamente continua.` }
    ]
  },

  /* ================================================================ 3.4 */
  {
    id: '3-4',
    num: '3.4',
    corto: 'Saltos',
    titulo: 'Diferenciabilidad de las funciones de salto',
    resumen: r`Discontinuidades de monótonas, la función de salto $J$ y su derivada nula c.t.p.`,
    bloques: [

      { t: 'p', md:
        r`Para quitar la hipótesis de continuidad en la prueba del [[teo-3.4|teorema 3.4]] se estudian las monótonas **discontinuas**. Sea $F$ creciente y acotada en $[a,b]$; existen
$$F(x^-) = \lim_{y\to x^-}F(y),\qquad F(x^+) = \lim_{y\to x^+}F(y),$$
y $F(x^-)\le F(x)\le F(x^+)$. $F$ es continua en $x$ si $F(x^-) = F(x^+)$; si no, tiene una **discontinuidad de salto**. Solo puede haber numerables.` },

      { t: 'thm', id: 'lema-3.12', kind: 'lema', num: '3.12',
        enunciado:
          r`Una función creciente y acotada $F$ en $[a,b]$ tiene a lo sumo una cantidad **numerable** de discontinuidades.`,
        idea:
          r`A cada salto se le asocia un racional dentro del hueco $(F(x^-),F(x^+))$, y huecos distintos son disjuntos.`,
        demo: [
          r`Si $F$ es discontinua en $x$, se elige un racional $r_x$ con $F(x^-)<r_x<F(x^+)$.`,
          r`Si $F$ es discontinua en $x$ y en $z$ con $x<z$, entonces $F(x^+)\le F(z^-)$, luego $r_x<r_z$. Así, a cada racional corresponde a lo sumo una discontinuidad.`
        ] },

      { t: 'def', id: 'def-salto', nombre: 'Función de salto', md:
        r`Sean $\{x_n\}$ los puntos de discontinuidad de $F$ y $\alpha_n = F(x_n^+) - F(x_n^-)$ el **salto** en $x_n$. Entonces $F(x_n) = F(x_n^-) + \theta_n\alpha_n$ con $0\le\theta_n\le1$. Sea
$$j_n(x) = \begin{cases}0 & x<x_n,\\ \theta_n & x = x_n,\\ 1 & x>x_n,\end{cases}\qquad J_F(x) = \sum_{n=1}^\infty\alpha_nj_n(x).$$
$J = J_F$ es la **función de salto asociada a $F$**. Como $\sum\alpha_n\le F(b) - F(a)<\infty$, la serie converge absoluta y uniformemente.` },

      { t: 'thm', id: 'lema-3.13', kind: 'lema', num: '3.13',
        enunciado:
          r`Si $F$ es creciente y acotada en $[a,b]$:
- **(i)** $J$ es discontinua exactamente en los puntos $\{x_n\}$, y su salto en $x_n$ es el de $F$.
- **(ii)** $F - J$ es **creciente y continua**.`,
        demo: [
          r`**(i)** Si $x\ne x_n$ para todo $n$, cada $j_n$ es continua en $x$ y, por convergencia uniforme, $J$ lo es. Si $x = x_N$, se escribe $J = \sum_{n\le N}\alpha_nj_n + \sum_{n>N}\alpha_nj_n$: la segunda serie es continua en $x$ (mismo argumento) y la suma finita tiene un salto de tamaño $\alpha_N$ en $x_N$.`,
          r`**(ii)** Por (i), $F - J$ es continua. Y si $y>x$, $J(y) - J(x)\le\sum_{x<x_n\le y}\alpha_n$, que es $\le F(y) - F(x)$ (porque $F$ crece), luego $F(x) - J(x)\le F(y) - J(y)$: $F - J$ crece.`
        ],
        usa: ['def-salto'] },

      { t: 'fig', fig: 'saltos', id: 'fig-saltos', corto: r`Saltos`, titulo: r`Una función de salto`,
        uso: r`Añade saltos y activa la ampliación.`,
        md:
        r`$F=J+(F-J)$: la función de salto $J=\sum\alpha_nj_n$ (escalones) más una parte continua y creciente (lema 3.13). Los saltos cumplen $\sum\alpha_n\le F(b)-F(a)$, así que la cola $\sum_{n>N}\alpha_n$ es tan pequeña como se quiera: es lo que usa la demostración de que $J'=0$ c.t.p. (teorema 3.14). Aunque los saltos estén por todas partes, $J$ es constante entre ellos: con la ampliación se ve la escalera. Con «Huecos en el eje y», los saltos proyectados sobre el eje vertical son intervalos **disjuntos** (porque $F$ crece), y en cada uno cabe un racional distinto: así un monótono acotado tiene a lo sumo una cantidad numerable de saltos (lema 3.12).` },

      { t: 'p', md:
        r`Como $F = (F - J) + J$, con $F - J$ creciente y continua (derivable c.t.p. por lo ya visto), falta que $J$ sea derivable c.t.p.` },

      { t: 'thm', id: 'teo-3.14', kind: 'teorema', num: '3.14',
        enunciado:
          r`Si $J$ es la función de salto de arriba, $J'(x)$ existe y vale $0$ para casi todo $x$.`,
        idea:
          r`Se corta la serie en un $N$ grande: la cola $J_0$ crece muy poco en $[a,b]$ ($<\eta$), y si $J_0$ tuviera derivada superior $>\epsilon$ en un conjunto $E$ grande, un cubrimiento de Vitali daría $J_0(b) - J_0(a)\ge\epsilon\delta/6$, contradicción.`,
        demo: [
          r`Dado $\epsilon>0$, el conjunto $E$ de los $x$ con $\limsup_{h\to0}\frac{J(x+h) - J(x)}h>\epsilon$ es medible (Ejercicio 14). Sea $\delta = m(E)$; hay que ver que $\delta = 0$.`,
          r`Dado $\eta>0$ (a elegir luego), como $\sum\alpha_n$ converge hay $N$ con $\sum_{n>N}\alpha_n<\eta$. Sea $J_0 = \sum_{n>N}\alpha_nj_n$; entonces $J_0(b) - J_0(a)<\eta$ (11).`,
          r`$J - J_0$ es suma finita de $\alpha_nj_n$, así que el conjunto donde (10) vale para $J_0$ en lugar de $J$ difiere de $E$ a lo sumo en $\{x_1,\dots,x_N\}$. Luego hay un **compacto** $K$ con $m(K)\ge\delta/2$ tal que $\limsup_{h\to0}\frac{J_0(x+h) - J_0(x)}h>\epsilon$ para todo $x\in K$.`,
          r`Por tanto hay intervalos $(a_x,b_x)\ni x$, $x\in K$, con $J_0(b_x) - J_0(a_x)>\epsilon(b_x - a_x)$. Se elige un subcubrimiento finito de $K$ y se aplica el [[lema-1.2|lema 1.2]]: intervalos disjuntos $I_1,\dots,I_n$ con $\sum m(I_j)\ge m(K)/3$ y $J_0(b_j) - J_0(a_j)>\epsilon(b_j - a_j)$.`,
          r`Entonces
$$J_0(b) - J_0(a)\ge\sum_jJ_0(b_j) - J_0(a_j)>\epsilon\sum(b_j - a_j)\ge\frac\epsilon3m(K)\ge\frac\epsilon6\delta.$$
Con (11): $\epsilon\delta/6<\eta$. Como $\eta$ es libre, $\delta = 0$.`
        ],
        usa: ['lema-1.2', 'def-salto'] },

      { t: 'nota', tono: 'idea', titulo: 'Con esto queda cerrado el teorema 3.4', md:
        r`Toda $F$ creciente y acotada es $F = (F - J) + J$: la primera es creciente y continua (derivable c.t.p. por la demostración con $F$ continua), $J$ tiene derivada nula c.t.p. ([[teo-3.14|Teo 3.14]]). Con el [[teo-3.3|teorema 3.3]] se obtiene [[teo-3.4|3.4]] para toda $F$ de variación acotada.` },

      { t: 'tabla', estudio: true, titulo: 'Resumen de la sección 3',
        cols: ['Clase de función', 'Derivable c.t.p.', r`$\int F' = F(b) - F(a)$`],
        filas: [
          ['Creciente continua', 'Sí ([[teo-3.4|Teo 3.4]])', r`Solo $\le$ ([[cor-3.7|Cor 3.7]])`],
          ['Variación acotada', 'Sí', 'No en general (Cantor–Lebesgue)'],
          ['Absolutamente continua', 'Sí ([[teo-3.8|Teo 3.8]])', 'Sí ([[teo-3.11|Teo 3.11]])'],
          ['Función de salto $J$', r`Sí, y $J' = 0$ ([[teo-3.14|Teo 3.14]])`, 'No (si hay saltos)']
        ] }
    ]
  }

  ]
};
