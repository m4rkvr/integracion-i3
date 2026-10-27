/* §4 — Curvas rectificables y desigualdad isoperimétrica
   (Stein & Shakarchi, Real Analysis, Cap. 3, §4, pp. 134–144)
   Misma convención que s1: lo del libro en p/def/thm/ejemplo; lo propio
   en idea/trampa/nota, que se pinta como «Nota de estudio». */
const r = String.raw;

export default {
  id: 's4',
  num: '4',
  corto: 'Curvas',
  titulo: 'Curvas rectificables y desigualdad isoperimétrica',
  bajada: r`Longitud de arco, contenido de Minkowski y $4\pi m(\Omega)\le\ell(\Gamma)^2$`,
  temas: [],          // las curvas rectificables no entran en la I3
  dibujo: 'ondas',
  resumen: r`La fórmula $L = \int_a^b\sqrt{x'^2 + y'^2}\,dt$ vale si las coordenadas son **absolutamente continuas**, no basta con variación acotada. La longitud coincide con el **contenido de Minkowski** de la curva, y con él se prueba la desigualdad isoperimétrica general en el plano: entre las curvas de longitud dada, el círculo encierra la mayor área.`,
  partes: [

  /* ================================================================ 4.1 */
  {
    id: '4-1',
    num: '4.1',
    corto: 'Longitud',
    titulo: 'La fórmula de la longitud y el parámetro de arco',
    resumen: r`Cuándo $L = \int|z'|$; $T_F = \int|F'|$; reparametrización por longitud de arco.`,
    bloques: [

      { t: 'p', md:
        r`Una curva $(x(t),y(t))$ es rectificable exactamente cuando $x,y$ son continuas y de variación acotada. Pero la fórmula
$$L = \int_a^b\big(x'(t)^2 + y'(t)^2\big)^{1/2}dt\tag{12}$$
**puede fallar** en ese contexto. Ejemplo: $x(t) = y(t) = F(t)$, con $F$ la función de Cantor–Lebesgue, $0\le t\le1$. La curva recorre el segmento de $(0,0)$ a $(1,1)$ (longitud $\sqrt2$), pero $x'(t) = y'(t) = 0$ para c.t.p. $t$.` },

      { t: 'fig', fig: 'cantorCurva', id: 'fig-cantorCurva', corto: r`Curva de Cantor`, titulo: r`Una curva con z′ = 0 casi siempre`,
        uso: r`Pulsa **Reproducir** y mira cuánto tiempo se queda quieto el punto.`,
        md:
        r`La curva $z(t)=(F_n(t),F_n(t))$ recorre siempre la diagonal, de longitud $\sqrt2$. Para cada $n$ la fórmula $L=\int|z'|$ se cumple (el área bajo la velocidad es $\sqrt2$), pero la velocidad se concentra en un conjunto cada vez más pequeño. En el límite ($n=\infty$, la $F$ de Cantor) $z'=0$ en casi todo punto y la integral vale $0\ne\sqrt2$: la fórmula **falla** si no se pide continuidad absoluta (teorema 4.1). Parametrizando por longitud de arco la velocidad es $1$ y la fórmula vale (teorema 4.3).` },

      { t: 'thm', id: 'teo-4.1', kind: 'teorema', num: '4.1',
        enunciado:
          r`Sea $(x(t),y(t))$, $a\le t\le b$, una curva. Si $x(t)$ e $y(t)$ son **absolutamente continuas**, entonces la curva es rectificable y su longitud $L$ cumple
$$L = \int_a^b\big(x'(t)^2 + y'(t)^2\big)^{1/2}dt.$$`,
        idea:
          r`Si $F = x + iy$ es absolutamente continua, es de variación acotada, luego la curva es rectificable. La fórmula es la [[prop-4.2|proposición 4.2]] aplicada a $F$: $T_F(a,b) = \int|F'|$.`,
        usa: ['prop-4.2'] },

      { t: 'thm', id: 'prop-4.2', kind: 'proposicion', num: '4.2',
        enunciado:
          r`Si $F$ es compleja y absolutamente continua en $[a,b]$, entonces
$$T_F(a,b) = \int_a^b|F'(t)|\,dt.$$`,
        idea:
          r`«$\le$» por el teorema fundamental del cálculo. «$\ge$» aproximando $F'$ en $L^1$ por una escalonada $g$: para $G = \int g$ la variación se calcula **exactamente**, y el resto $H = \int h$ tiene variación $<\epsilon$.`,
        demo: [
          r`Por el [[teo-3.11|teorema 3.11]], para toda partición $a = t_0<\dots<t_N = b$,
$$\sum_{j=1}^N|F(t_j) - F(t_{j-1})| = \sum_j\Big|\int_{t_{j-1}}^{t_j}F'\Big|\le\sum_j\int_{t_{j-1}}^{t_j}|F'| = \int_a^b|F'|.$$
Por tanto $T_F(a,b)\le\int_a^b|F'(t)|\,dt$. (13)`,
          r`**Desigualdad inversa.** Dado $\epsilon>0$, por el Teorema 2.4 del Cap. 2 hay una función escalonada $g$ con $F' = g + h$ y $\int_a^b|h|<\epsilon$. Sean $G(x) = \int_a^xg$ y $H(x) = \int_a^xh$. Entonces $F = G + H$ y $T_F(a,b)\ge T_G(a,b) - T_H(a,b)$.`,
          r`Por (13), $T_H(a,b)\le\int|h|<\epsilon$, así que $T_F(a,b)\ge T_G(a,b) - \epsilon$.`,
          r`Se toma una partición $a = t_0<\dots<t_N = b$ con $g$ constante en cada $(t_{j-1},t_j)$. Entonces
$$T_G(a,b)\ge\sum_j|G(t_j) - G(t_{j-1})| = \sum_j\Big|\int_{t_{j-1}}^{t_j}g\Big| = \sum_j\int_{t_{j-1}}^{t_j}|g| = \int_a^b|g|.$$`,
          r`Como $\int|g|\ge\int|F'| - \epsilon$, resulta $T_F(a,b)\ge\int_a^b|F'| - 2\epsilon$. Haciendo $\epsilon\to0$ se obtiene la igualdad.`
        ],
        usa: ['teo-3.11'] },

      { t: 'fig', fig: 'tvariacion', id: 'fig-tvariacion', corto: r`Variación e ∫|F′|`, titulo: r`Variación de $F$ e integral de $|F'|$`,
        uso: r`Sube $k$: la partición se afina y la variación se acerca a $\int|F'|$.`,
        md:
        r`Sea $g_n$ el promedio de $F'$ en cada trozo de la partición uniforme de $n=2^k$ trozos. Como $F(t_j)-F(t_{j-1})=\int_{I_j}F'=\int_{I_j}g_n$, **la variación de la partición es exactamente $\int|g_n|$**. Por una parte, toda variación es $\le\int|F'|$ (la desigualdad (13), con el teorema 3.11), así que $T_F\le\int|F'|$. Por otra, $\big|\int|F'|-\int|g_n|\big|\le\int|F'-g_n|\to0$ (la aproximación en $L^1$ por escalonadas), así que las variaciones se acercan a $\int|F'|$ y $T_F\ge\int|F'|$. Esa es la proposición 4.2. (El libro aproxima $F'$ por una escalonada cualquiera; aquí es la de los promedios.)` },

      { t: 'p', md:
        r`**Longitud de arco.** Una curva (como imagen de $t\mapsto z(t)$) admite muchas parametrizaciones, pero una curva rectificable tiene una **natural**: la de longitud de arco. Sea $L(A,B)$ la función longitud de §3.1, y $s = s(t) = L(a,t)$. Entonces $s$ es continua y creciente de $[a,b]$ en $[0,L]$. La **parametrización por arco** es $\tilde z(s) = \tilde x(s) + i\tilde y(s)$, con $\tilde z(s) = z(t)$ si $s = s(t)$. Está bien definida: si $s(t_1) = s(t_2)$ con $t_1<t_2$, $z$ no varía en $[t_1,t_2]$. Además
$$|\tilde z(s_1) - \tilde z(s_2)|\le|s_1 - s_2|,$$
pues el lado izquierdo es la distancia entre dos puntos de la curva y el derecho la longitud del arco que los une; y $\tilde z$ recorre los mismos puntos, en el mismo orden.` },

      { t: 'thm', id: 'teo-4.3', kind: 'teorema', num: '4.3',
        enunciado:
          r`Sea $(x(t),y(t))$, $a\le t\le b$, una curva rectificable de longitud $L$ y $\tilde z(s) = (\tilde x(s),\tilde y(s))$ su parametrización por arco. Entonces $\tilde x,\tilde y$ son absolutamente continuas, $|\tilde z'(s)| = 1$ para casi todo $s\in[0,L]$ y
$$L = \int_0^L\big(\tilde x'(s)^2 + \tilde y'(s)^2\big)^{1/2}ds.$$`,
        idea:
          r`$|\tilde z(s_1) - \tilde z(s_2)|\le|s_1 - s_2|$ da AC (Lipschitz) y $|\tilde z'|\le1$ c.t.p.; como la variación total de $\tilde z$ es $L$, la [[prop-4.2|proposición 4.2]] da $L = \int_0^L|\tilde z'|$ y eso, con $|\tilde z'|\le1$ en un intervalo de longitud $L$, solo es posible si $|\tilde z'| = 1$ c.t.p.`,
        demo: [
          r`De $|\tilde z(s_1) - \tilde z(s_2)|\le|s_1 - s_2|$ sigue que $\tilde z$ es absolutamente continua, luego derivable c.t.p., con $|\tilde z'(s)|\le1$ c.t.p.`,
          r`Por definición, la variación total de $\tilde z$ en $[0,L]$ es $L$, y por la [[prop-4.2|proposición 4.2]], $L = \int_0^L|\tilde z'(s)|\,ds$.`,
          r`Como $|\tilde z'|\le1$ y la integral vale $L$ (la longitud del intervalo), la igualdad solo es posible si $|\tilde z'(s)| = 1$ c.t.p.`
        ],
        usa: ['prop-4.2'] }
    ]
  },

  /* ================================================================ 4.2 */
  {
    id: '4-2',
    num: '4.2',
    corto: 'Minkowski',
    titulo: 'Contenido de Minkowski de una curva',
    resumen: r`Curvas cuasi simples, $\Gamma_\delta$, el contenido $\mathcal M(\Gamma)$ y el teorema $\mathcal M(\Gamma) = L$.`,
    bloques: [

      { t: 'p', md:
        r`La demostración de la desigualdad isoperimétrica usa el **contenido de Minkowski**: la rectificabilidad de una curva equivale a tener contenido de Minkowski finito, y éste es entonces la longitud de la curva.` },

      { t: 'def', id: 'def-curva-simple', nombre: 'Curva simple y cuasi simple', md:
        r`Una curva $z(t)$, $a\le t\le b$, es **simple** si $t\mapsto z(t)$ es inyectiva en $[a,b]$; es **simple cerrada** si es inyectiva en $[a,b)$ y $z(a) = z(b)$; es **cuasi simple** si es inyectiva fuera de **finitos** puntos de $[a,b]$.` },

      { t: 'def', id: 'def-minkowski', nombre: 'Contenido de Minkowski', md:
        r`Se denota $\Gamma = \{z(t) : a\le t\le b\}$ el conjunto de puntos trazado por la curva. Para $K\subset\R^2$ compacto y $\delta>0$ se pone
$$K^\delta = \{x\in\R^2 : d(x,K)<\delta\}$$
(abierto: los puntos a distancia estrictamente menor que $\delta$ de $K$). $K$ tiene **contenido de Minkowski** si existe el límite
$$\lim_{\delta\to0}\frac{m(K^\delta)}{2\delta},$$
y entonces se denota $\mathcal M(K)$. Con
$$\mathcal M^*(K) = \limsup_{\delta\to0}\frac{m(K^\delta)}{2\delta},\qquad\mathcal M_*(K) = \liminf_{\delta\to0}\frac{m(K^\delta)}{2\delta}$$
(en $[0,\infty]$) existir el contenido significa $\mathcal M^*(K)<\infty$ y $\mathcal M_*(K) = \mathcal M^*(K)$; su valor común es $\mathcal M(K)$.` },

      { t: 'thm', id: 'teo-4.4', kind: 'teorema', num: '4.4',
        enunciado:
          r`Sea $\Gamma = \{z(t) : a\le t\le b\}$ una curva **cuasi simple**. El contenido de Minkowski de $\Gamma$ existe si y solo si $\Gamma$ es rectificable. En ese caso, si $L$ es la longitud de la curva, $\mathcal M(\Gamma) = L$.`,
        idea:
          r`Es consecuencia de dos desigualdades: [[prop-4.5|$L\le\mathcal M_*(\Gamma)$]] (si el inferior es finito, es rectificable) y [[prop-4.7|$\mathcal M^*(\Gamma)\le L$]]. Juntas, $\mathcal M^*\le L\le\mathcal M_*\le\mathcal M^*$.`,
        usa: ['prop-4.5', 'prop-4.7'] },

      { t: 'thm', id: 'lema-4.6', kind: 'lema', num: '4.6',
        enunciado:
          r`Si $\Gamma = \{z(t) : a\le t\le b\}$ es una curva cualquiera y $\Delta = |z(b) - z(a)|$ es la distancia entre sus extremos, entonces $m(\Gamma^\delta)\ge2\delta\Delta$.`,
        idea:
          r`Se coloca la cuerda sobre el eje $x$; sobre cada $x\in[A,B]$ la curva tiene un punto $Q$ y $\Gamma^\delta$ contiene el segmento vertical de longitud $2\delta$ centrado en $Q$. Fubini integra esos segmentos.`,
        demo: [
          r`La distancia y la medida de Lebesgue son invariantes por traslaciones y rotaciones, así que se supone $z(a) = (A,0)$, $z(b) = (B,0)$ con $A<B$ y $\Delta = B-A$ (si $A = B$ no hay nada que probar).`,
          r`Por continuidad de $x(t)$, para cada $x\in[A,B]$ hay $t$ con $x = x(t)$. Para $Q = (x(t),y(t))\in\Gamma$, el conjunto $\Gamma^\delta$ contiene el segmento vertical de longitud $2\delta$ centrado en $Q$: la sección $(\Gamma^\delta)_x$ contiene $(y(t) - \delta,y(t) + \delta)$, y $m_1((\Gamma^\delta)_x)\ge2\delta$.`,
          r`Por Fubini,
$$m(\Gamma^\delta) = \int_\R m_1\big((\Gamma^\delta)_x\big)\,dx\ge\int_A^Bm_1\big((\Gamma^\delta)_x\big)\,dx\ge2\delta(B-A) = 2\delta\Delta.$$`
        ] },

      { t: 'fig', fig: 'minkowski', id: 'fig-minkowski', corto: r`Minkowski`, titulo: r`El entorno $\Gamma^\delta$ de una curva`,
        uso: r`Reduce $\delta$ y mira cómo el cociente se acerca a la longitud.`,
        md:
        r`$\Gamma^\delta$ es la unión de los discos de radio $\delta$ centrados en la curva. Su área es casi $2\delta L$ (la banda) más los extremos: para un arco, $m(\Gamma^\delta)/2\delta=L+\pi\delta/2\to L$. Para una curva cuasi simple, el **contenido de Minkowski** existe y vale $L$ si y solo si la curva es rectificable (teorema 4.4). Con «Lema 4.6» se ven los segmentos verticales de longitud $2\delta$ sobre cada abscisa entre los extremos: todos caben en $\Gamma^\delta$, y por Fubini $m(\Gamma^\delta)\ge2\delta\Delta$.` },

      { t: 'thm', id: 'prop-4.5', kind: 'proposicion', num: '4.5',
        enunciado:
          r`Sea $\Gamma = \{z(t) : a\le t\le b\}$ una curva cuasi simple. Si $\mathcal M_*(\Gamma)<\infty$, entonces la curva es rectificable y su longitud cumple $L\le\mathcal M_*(\Gamma)$.`,
        idea:
          r`Para cada poligonal inscrita se eligen subarcos disjuntos que casi realizan sus lados; como $\Gamma$ es simple, los arcos son compactos disjuntos y los $\delta$-entornos también lo son para $\delta$ pequeño. El [[lema-4.6|lema 4.6]] da la medida de cada entorno.`,
        demo: [
          r`Primero el caso **simple**. Sea $P: a = t_0<\dots<t_N = b$ una partición y $L_P = \sum_j|z(t_j) - z(t_{j-1})|$ la longitud de la poligonal.`,
          r`Dado $\epsilon>0$, por continuidad de $z$ hay subintervalos cerrados propios $I_j = [a_j,b_j]\subset(t_{j-1},t_j)$ con $\sum_j|z(b_j) - z(a_j)|\ge L_P - \epsilon$.`,
          r`Sea $\Gamma_j = \{z(t) : t\in I_j\}$. Como los $I_j$ son disjuntos y la curva es simple, los compactos $\Gamma_1,\dots,\Gamma_N$ son disjuntos, y por tanto los $(\Gamma_j)^\delta$ lo son para $\delta$ pequeño. Como $\Gamma^\delta\supset\bigcup_j(\Gamma_j)^\delta$, el [[lema-4.6|lema 4.6]] aplicado a cada $\Gamma_j$ da
$$m(\Gamma^\delta)\ge\sum_jm\big((\Gamma_j)^\delta\big)\ge2\delta\sum_j|z(b_j) - z(a_j)|.$$`,
          r`Luego $m(\Gamma^\delta)/(2\delta)\ge L_P - \epsilon$ para $\delta$ pequeño, y pasando al límite inferior $\mathcal M_*(\Gamma)\ge L_P - \epsilon$. Esto vale para toda partición $P$ y todo $\epsilon$: la curva es rectificable con $L\le\mathcal M_*(\Gamma)$.`,
          r`Para el caso **cuasi simple** se hace igual, pero las particiones $P$ se refinan para incluir los (finitos) puntos fuera de los cuales $t\mapsto z(t)$ es inyectiva.`
        ],
        usa: ['lema-4.6', 'def-curva-simple', 'def-minkowski'] },

      { t: 'thm', id: 'prop-4.7', kind: 'proposicion', num: '4.7',
        enunciado:
          r`Sea $\Gamma = \{z(t) : a\le t\le b\}$ una curva rectificable de longitud $L$. Entonces $\mathcal M^*(\Gamma)\le L$.`,
        idea:
          r`Se parametriza por arco ($|z'| = 1$ c.t.p.) y se corta $[0,L]$ en trozos de longitud $\rho\approx\delta/\sqrt\epsilon$. En los trozos «buenos» la curva es casi un segmento (Egorov), y su $\delta$-entorno cabe en un rectángulo de área $\approx2\delta\rho$; los «malos» son pocos y se acotan por discos.`,
        demo: [
          r`Se usa la parametrización por arco $z(s) = (x(s),y(s))$, $0\le s\le L$: es absolutamente continua y $|z'(s)| = 1$ c.t.p. ([[teo-4.3|Teorema 4.3]]).`,
          r`**Egorov.** Fijado $0<\epsilon<1$, existen $E_\epsilon\subset\R$ medible con $m(E_\epsilon)<\epsilon$ y $r_\epsilon>0$ tales que
$$\sup_{0<|h|<r_\epsilon}\Big|\frac{z(s+h) - z(s)}h - z'(s)\Big|<\epsilon\qquad\text{para } s\in[0,L]\setminus E_\epsilon.\tag{14}$$
(Sea $F_n(s) = \sup_{0<|h|<1/n}\big|\frac{z(s+h) - z(s)}h - z'(s)\big|$, con $z$ extendida constante fuera de $[0,L]$. Por continuidad de $z$ el supremo se reduce a numerables medibles, luego $F_n$ es medible; $F_n\to0$ c.t.p. y por Egorov la convergencia es uniforme fuera de un conjunto de medida $<\epsilon$.) Se supone que $z'(s)$ existe y $|z'(s)| = 1$ para todo $s\notin E_\epsilon$.`,
          r`**Partición.** Para $0<\rho<r_\epsilon$ (y $\rho<1$) se parte $[0,L]$ en $N\le L/\rho + 1$ intervalos cerrados consecutivos $I_1,\dots,I_N$ de longitud $\rho$ (el último puede ser menor). Son **buenos** si $I_j\not\subset E_\epsilon$ y **malos** si $I_j\subset E_\epsilon$; hay a lo sumo $\epsilon/\rho + 1$ malos, pues su unión está en $E_\epsilon$. Con $\Gamma_j = \{z(s) : s\in I_j\}$, $m(\Gamma^\delta)\le\sum_jm((\Gamma_j)^\delta)$.`,
          r`**Intervalo bueno** $I_j = [a_j,b_j]$. Hay $s_0\in I_j\setminus E_\epsilon$ donde vale (14). Tras una traslación y rotación, $z(s_0) = 0$ y $z'(s_0) = 1$. Para $|h|\le\rho<r_\epsilon$ se tiene $|z(s_0+h) - h|<\epsilon|h|$, así que $\Gamma_j$ está en el rectángulo $[a_j - s_0 - \epsilon\rho,\ b_j - s_0 + \epsilon\rho]\times[-\epsilon\rho,\ \epsilon\rho]$, y $(\Gamma_j)^\delta$ en el rectángulo ensanchado en $\delta$ por cada lado, de medida $\le(\rho + 2\epsilon\rho + 2\delta)(2\epsilon\rho + 2\delta)$. Es decir,
$$m\big((\Gamma_j)^\delta\big)\le2\delta\rho + O(\epsilon\delta\rho + \delta^2 + \epsilon\rho^2).\tag{15}$$`,
          r`**Intervalo malo.** Como $|z(s) - z(s')|\le|s-s'|$, $\Gamma_j$ está en un disco de radio $\rho$, y $(\Gamma_j)^\delta$ en uno de radio $\rho+\delta$:
$$m\big((\Gamma_j)^\delta\big) = O(\delta^2 + \rho^2).\tag{16}$$`,
          r`**Sumar.** (15) sobre a lo sumo $L/\rho + 1$ buenos y (16) sobre a lo sumo $\epsilon/\rho + 1$ malos dan
$$\frac{m(\Gamma^\delta)}{2\delta}\le L + O\Big(\rho + \epsilon + \frac\delta\rho + \frac{\epsilon\rho}\delta + \frac{\rho^2}\delta\Big).$$`,
          r`**Elección de $\rho$.** Se toma $\rho = \delta/\epsilon^{1/2}$, y $0<\delta<\epsilon^{1/2}r_\epsilon$ para que $\rho<r_\epsilon$. Resulta
$$\frac{m(\Gamma^\delta)}{2\delta}\le L + O\Big(\frac\delta{\epsilon^{1/2}} + \epsilon + \epsilon^{1/2} + \frac\delta\epsilon\Big),\qquad\text{luego}\qquad\limsup_{\delta\to0}\frac{m(\Gamma^\delta)}{2\delta}\le L + O(\epsilon + \epsilon^{1/2}).$$
Con $\epsilon\to0$: $\mathcal M^*(\Gamma)\le L$.`
        ],
        usa: ['teo-4.3'] },

      { t: 'fig', fig: 'rectangulos', id: 'fig-rectangulos', corto: r`Cubrir con rectángulos`, titulo: r`Cubrir el entorno con rectángulos finos`,
        uso: r`Aumenta el número de trozos y mira cómo los rectángulos siguen a la curva.`,
        md:
        r`Es el corazón de la demostración de la proposición 4.7. Cada trozo $\Gamma_j$ de la curva es casi un segmento, así que su entorno $(\Gamma_j)^\delta$ cabe en un **rectángulo orientado según la cuerda**, de lados (largo del trozo $+\,2\delta$) y (su desviación respecto de la cuerda $+\,2\delta$): su área es casi $2\delta\rho$. Sumando los trozos, $m(\Gamma^\delta)\le\sum_j\text{área}\approx2\delta L$ (estimación (15)). La suma siempre cubre a $m(\Gamma^\delta)$, y solo se acerca a $2\delta L$ cuando $\rho\gg\delta$ y la desviación es mucho menor que $\delta$; por eso la demostración elige $\rho=\delta/\epsilon^{1/2}$ y usa Egorov para que casi todos los trozos sean «buenos».` },

      { t: 'nota', tono: 'metodo', titulo: 'Cómo encajan 4.4, 4.5, 4.6 y 4.7', md:
        r`$$\mathcal M^*(\Gamma)\ \overset{4.7}{\le}\ L\ \overset{4.5}{\le}\ \mathcal M_*(\Gamma)\ \le\ \mathcal M^*(\Gamma).$$
Si $\Gamma$ es rectificable, 4.7 acota el $\limsup$ por $L$ y 4.5 acota $L$ por el $\liminf$: todo coincide. Si no es rectificable, 4.5 (contrarrecíproco) dice $\mathcal M_* = \infty$: no hay contenido finito. El lema 4.6 es el motor de 4.5; Egorov es el motor de 4.7.` }
    ]
  },

  /* ================================================================ 4.3 */
  {
    id: '4-3',
    num: '4.3',
    corto: 'Isoperimétrica',
    titulo: 'La desigualdad isoperimétrica',
    resumen: r`Entre las curvas de longitud dada, el círculo encierra la mayor área: $4\pi m(\Omega)\le\ell(\Gamma)^2$.`,
    bloques: [

      { t: 'p', md:
        r`Sea $\Omega\subset\R^2$ un abierto **acotado** cuya frontera $\Gamma = \bar\Omega - \Omega$ es una curva rectificable de longitud $\ell(\Gamma)$ (no se pide que sea simple cerrada). El teorema recoge, con el "área" $m(\Omega)$ definida directamente como medida de Lebesgue y con curvas generales (no solo suaves como en el Libro I), el enunciado clásico.` },

      { t: 'thm', id: 'teo-4.8', kind: 'teorema', num: '4.8', nombre: 'Desigualdad isoperimétrica',
        enunciado:
          r`$$4\pi\,m(\Omega)\le\ell(\Gamma)^2.$$`,
        idea:
          r`Se compara con el contenido de Minkowski: $\Gamma^\delta$ es la «corona» $\Omega^+(\delta)\setminus\Omega^-(\delta)$, y por Brunn–Minkowski sus dos mitades crecen al menos como un disco. Dividiendo por $2\delta$ y haciendo $\delta\to0$ sale $\mathcal M^*(\Gamma)\ge2\sqrt\pi\,m(\Omega)^{1/2}$, y $\ell(\Gamma)\ge\mathcal M^*(\Gamma)$ por [[prop-4.7|4.7]].`,
        demo: [
          r`Para $\delta>0$ se definen el **conjunto exterior** $\Omega^+(\delta) = \{x : d(x,\Omega)<\delta\}$ y el **interior** $\Omega^-(\delta) = \{x : d(x,\Omega^c)\ge\delta\}$. Entonces $\Omega^-(\delta)\subset\Omega\subset\Omega^+(\delta)$.`,
          r`Con $\Gamma^\delta = \{x : d(x,\Gamma)<\delta\}$ se tiene la **unión disjunta**
$$\Omega^+(\delta) = \Omega^-(\delta)\cup\Gamma^\delta.\tag{17}$$`,
          r`Si $D(\delta) = \{|x|<\delta\}$, entonces
$$\Omega^+(\delta)\supset\Omega + D(\delta),\qquad\Omega\supset\Omega^-(\delta) + D(\delta).\tag{18}$$`,
          r`Por la **desigualdad de Brunn–Minkowski** (Teorema 5.1 del Cap. 1) aplicada a la primera inclusión,
$$m(\Omega^+(\delta))\ge\big(m(\Omega)^{1/2} + m(D(\delta))^{1/2}\big)^2.$$
Como $m(D(\delta)) = \pi\delta^2$ y $(A+B)^2\ge A^2 + 2AB$, resulta $m(\Omega^+(\delta))\ge m(\Omega) + 2\pi^{1/2}\delta\,m(\Omega)^{1/2}$.`,
          r`Análogamente con la segunda inclusión:
$$m(\Omega)\ge m(\Omega^-(\delta)) + 2\pi^{1/2}\delta\,m(\Omega^-(\delta))^{1/2},$$
es decir,
$$-m(\Omega^-(\delta))\ge-m(\Omega) + 2\pi^{1/2}\delta\,m(\Omega^-(\delta))^{1/2}.$$`,
          r`Por (17), $m(\Gamma^\delta) = m(\Omega^+(\delta)) - m(\Omega^-(\delta))$, y con las dos desigualdades
$$m(\Gamma^\delta)\ge2\pi^{1/2}\delta\Big(m(\Omega)^{1/2} + m(\Omega^-(\delta))^{1/2}\Big).$$`,
          r`Se divide por $2\delta$ y se toma $\limsup_{\delta\to0}$. Como $\Omega^-(\delta)\nearrow\Omega$ cuando $\delta\to0$, $\mathcal M^*(\Gamma)\ge\pi^{1/2}\cdot2\,m(\Omega)^{1/2}$.`,
          r`Por la [[prop-4.7|proposición 4.7]], $\ell(\Gamma)\ge\mathcal M^*(\Gamma)$, luego $\ell(\Gamma)\ge2\pi^{1/2}m(\Omega)^{1/2}$: elevando al cuadrado, $4\pi\,m(\Omega)\le\ell(\Gamma)^2$.`
        ],
        usa: ['prop-4.7', 'def-minkowski'] },

      { t: 'fig', fig: 'isoperimetrica', id: 'fig-isoperimetrica', corto: r`Isoperimétrica`, titulo: r`La prueba de la desigualdad isoperimétrica`,
        uso: r`Baja $\delta$ y cambia de región: compara $4\pi\,m(\Omega)$ con $\ell(\Gamma)^2$.`,
        md:
        r`El **núcleo** $\Omega^-(\delta)$ (violeta) y la banda $\Gamma^\delta$ (azul) forman $\Omega^+(\delta)$ en unión disjunta (17). Brunn–Minkowski aplicado a $\Omega+D(\delta)\subset\Omega^+(\delta)$ (el disco $D(\delta)$ de la esquina) da $m(\Omega^+)\ge\big(\sqrt{m(\Omega)}+\sqrt\pi\,\delta\big)^2$; restando el núcleo se llega a $m(\Gamma^\delta)\ge2\sqrt\pi\,\delta\big(\sqrt{m(\Omega)}+\sqrt{m(\Omega^-)}\big)$. Al hacer $\delta\to0$, $m(\Gamma^\delta)/2\delta$ tiende a $\ell(\Gamma)$ y queda $4\pi\,m(\Omega)\le\ell(\Gamma)^2$, con igualdad para el círculo.` },

      { t: 'p', md:
        r`**Observación del libro.** El mismo argumento prueba que, **sin** suponer que la frontera sea una curva rectificable, para todo abierto acotado $\Omega$ con frontera $\Gamma$ vale $4\pi\,m(\Omega)\le\mathcal M^*(\Gamma)^2$.` },

      { t: 'nota', tono: 'idea', titulo: 'El círculo da la igualdad', md:
        r`Para el disco de radio $R$: $m(\Omega) = \pi R^2$ y $\ell(\Gamma) = 2\pi R$, así que $4\pi\cdot\pi R^2 = 4\pi^2R^2 = (2\pi R)^2$. La desigualdad es una igualdad en el círculo: eso es lo que significa «el círculo encierra el área máxima» a longitud dada.` }
    ]
  }

  ]
};
