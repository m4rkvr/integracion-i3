/* ============================================================
   content/pasadas.js — las pruebas pasadas que caen en la I3

   Fuente: las pautas de la I2 y del examen de los primeros semestres de
   2020 y 2021 (los PDF viven fuera del repo, en contenidos_tipo_prueba/).
   De cada prueba entran SOLO los problemas cuyo contenido evalúa esta I3
   (temas I–IV: Cap. 3.1 y 3.3, Cap. 6.1 y 6.3); los demás quedan listados
   en FUERA con el motivo. Lo del Cap. 2 ya está resuelto en la web de la
   I2; lo del Cap. 6.4 (continuidad absoluta de medidas, Radon–Nikodym) no
   lo pide este temario.

   Los ENUNCIADOS son los de las pruebas (con alguna errata de redacción
   corregida). Los DESARROLLOS (`des`, con la misma forma que
   content/desarrollos.js) NO son la pauta del profesor: son nuestros y se
   pintan con la advertencia de siempre. `gemelo` sería el ejercicio del
   temario con el mismo enunciado: en esta I3 no hay ninguno.

   Ids: '<prueba>-p<número><parte>' (ex-2020-p1c = Examen 2020, Problema 1 (c)).
   Desde el texto se enlazan con [[pp:id|texto]].
   ============================================================ */

const r = String.raw;

export const PRUEBAS = [
  { id: 'i2-2020', sigla: 'I2·20', corto: 'I2 · 2020', nombre: 'Interrogación 2', semestre: 'Primer semestre 2020', total: 60 },
  { id: 'i2-2021', sigla: 'I2·21', corto: 'I2 · 2021', nombre: 'Interrogación 2', semestre: 'Primer semestre 2021', total: 60 },
  { id: 'ex-2020', sigla: 'Ex·20', corto: 'Examen · 2020', nombre: 'Examen', semestre: 'Primer semestre 2020', total: 60 },
  { id: 'ex-2021', sigla: 'Ex·21', corto: 'Examen · 2021', nombre: 'Examen', semestre: 'Primer semestre 2021', total: 60 }
];

const VF = r`Determine si el enunciado es **cierto** o **falso**. Si es cierto, demuéstrelo; si es falso, dé un contraejemplo.`;
const VF_EX = r`Determine si el enunciado es **cierto** o **falso**. Si es cierto, demuéstrelo; si es falso, explique por qué o dé un contraejemplo.`;

export const PASADAS = [

  /* ============================================================ I2 · 2020 */
  { id: 'i2-2020-p3', prueba: 'i2-2020', num: 'P3', puntos: 20, tema: 'II',
    titulo: r`$T_F(a,b) = F(b) - F(a)$ si y solo si $F$ crece`,
    md: r`Sea $F:[a,b]\to\R$ y denote $T_F(a,b)$ su variación total en $[a,b]$. Demuestre que
$$T_F(a,b) = F(b) - F(a)$$
si y sólo si $F$ es creciente en $[a,b]$.`,
    usa: ['def-variaciones', 'ej-bv-monotona', 'lema-3.2'],
    des: {
      idea: r`Para una creciente, toda suma de la variación es telescópica y vale $F(b) - F(a)$. Al revés, si $T_F(a,b) = F(b) - F(a)$, la partición con dos puntos intermedios $x<y$ cualesquiera obliga a $|F(y) - F(x)|\le F(y) - F(x)$: no hay bajadas.`,
      partes: [
        { et: '1', titulo: r`Si $F$ crece, $T_F(a,b) = F(b) - F(a)$`,
          pregunta: r`Suponiendo $F$ creciente, calcular la variación de cualquier partición.`,
          herramientas: [
            { ref: 'def-variaciones', md: r`$T_F(a,b) = \sup_P\sum_k|F(t_k) - F(t_{k-1})|$ sobre las particiones $P$ de $[a,b]$.` },
            { ref: 'ej-bv-monotona', md: r`Para una creciente, la variación de cada partición es $F(b) - F(a)$.` }
          ],
          pasos: [
            r`Si $F$ es creciente y $a = t_0<\dots<t_N = b$, cada $F(t_k) - F(t_{k-1})\ge0$, así que
$$\sum_{k=1}^N|F(t_k) - F(t_{k-1})| = \sum_{k=1}^N\big(F(t_k) - F(t_{k-1})\big) = F(b) - F(a),$$
por ser una suma telescópica.`,
            r`Todas las particiones dan lo mismo, así que $T_F(a,b) = F(b) - F(a)$.`
          ] },

        { et: '2', titulo: r`Si $T_F(a,b) = F(b) - F(a)$, $F$ crece`,
          pregunta: r`Suponiendo $T_F(a,b) = F(b) - F(a)$, probar que $F(x)\le F(y)$ si $a\le x<y\le b$.`,
          herramientas: [
            { ref: 'def-variaciones', md: r`Cualquier partición da una cota inferior de $T_F(a,b)$.` },
            { nombre: 'Una desigualdad trivial', md: r`$t\le|t|$ para todo $t\in\R$.` }
          ],
          pasos: [
            r`Sean $a\le x<y\le b$. Con la partición de puntos $a\le x<y\le b$ (si $x = a$ o $y = b$, el término correspondiente vale $0$),
$$T_F(a,b)\ge|F(x) - F(a)| + |F(y) - F(x)| + |F(b) - F(y)|\ge\big(F(x) - F(a)\big) + |F(y) - F(x)| + \big(F(b) - F(y)\big).$$`,
            r`El lado derecho es
$$F(b) - F(a) - \big(F(y) - F(x)\big) + |F(y) - F(x)|.$$
Como $T_F(a,b) = F(b) - F(a)$ es finito, se puede restar y queda
$$|F(y) - F(x)|\le F(y) - F(x),$$
es decir, $F(y) - F(x)\ge0$: $F$ es creciente.`
          ],
          nota: r`La pauta lo hace por contradicción, con $c<d$ tales que $F(c)>F(d)$: es la misma cuenta. Otra vía, con el lema 3.2: $F(b) - F(a) = P_F - N_F$ y $T_F = P_F + N_F$, así que $T_F = F(b) - F(a)$ obliga a $N_F(a,b) = 0$; y si $x<y$, la partición $\{a,x,y,b\}$ da $N_F(a,b)\ge F(x) - F(y)$.` }
      ],
      cierre: r`La variación total es la subida **bruta** y $F(b) - F(a)$ la subida **neta**: coinciden exactamente cuando no hay bajadas.` } },

  /* ============================================================ I2 · 2021 */
  { id: 'i2-2021-p4', prueba: 'i2-2021', num: 'P4', puntos: 15, tema: 'I',
    titulo: 'Puntos de Lebesgue y familias que ocupan una fracción de la bola',
    md: r`Suponga que $0\in\R^d$ es un punto de Lebesgue para la función $f$, la cual es localmente integrable en $\R^d$. Sea $\{E_r\}_{r>0}$ una familia de conjuntos medibles tales que $E_r\subseteq B_r(0)$ y $m(E_r)\ge c\,m(B_r)$ para todo $r>0$. Demuestre que
$$\lim_{r\to0^+}\frac1{m(E_r)}\int_{E_r}f(x)\,dx = f(0).$$`,
    usa: ['def-lebesgue-set', 'cor-1.7', 'def-regular'],
    des: {
      idea: r`Es el Corolario 1.7 con la familia $E_r$: el promedio de $|f - f(0)|$ sobre $E_r$ se acota por $\frac1c$ veces el promedio sobre la bola $B_r(0)$, que tiende a $0$ porque $0$ es punto de Lebesgue.`,
      partes: [
        { et: '1', titulo: r`Basta el promedio de $|f - f(0)|$`,
          pregunta: r`Reducir el problema a ver que $\frac1{m(E_r)}\int_{E_r}|f - f(0)|\to0$.`,
          herramientas: [
            { nombre: 'Desigualdad triangular para integrales', md: r`$\big|\int_Eg\big|\le\int_E|g|$.` }
          ],
          pasos: [
            r`Se tiene $m(E_r)\ge c\,m(B_r)>0$ (con $c>0$), y como $f$ es localmente integrable, todas las integrales son finitas. Como $f(0) = \frac1{m(E_r)}\int_{E_r}f(0)\,dx$,
$$\Big|\frac1{m(E_r)}\int_{E_r}f(x)\,dx - f(0)\Big| = \Big|\frac1{m(E_r)}\int_{E_r}\big(f(x) - f(0)\big)\,dx\Big|\le\frac1{m(E_r)}\int_{E_r}|f(x) - f(0)|\,dx.$$`
          ] },

        { et: '2', titulo: 'Comparar con la bola',
          pregunta: r`Acotar por el promedio sobre $B_r(0)$ y concluir.`,
          herramientas: [
            { ref: 'def-lebesgue-set', md: r`$0$ es punto de Lebesgue: $\frac1{m(B)}\int_B|f(y) - f(0)|\,dy\to0$ para bolas $B\ni0$ con $m(B)\to0$.` },
            { ref: 'cor-1.7', md: r`El mismo argumento para familias que se contraen regularmente.` }
          ],
          pasos: [
            r`Como $E_r\subseteq B_r(0)$, el integrando es $\ge0$ y $m(E_r)\ge c\,m(B_r)$,
$$\frac1{m(E_r)}\int_{E_r}|f(x) - f(0)|\,dx\le\frac1{c\,m(B_r)}\int_{B_r(0)}|f(x) - f(0)|\,dx.$$`,
            r`Las bolas $B_r(0)$ contienen a $0$ y $m(B_r)\to0$ cuando $r\to0^+$; como $0$ es punto de Lebesgue, el lado derecho tiende a $0$. Por la parte 1, $\frac1{m(E_r)}\int_{E_r}f\to f(0)$.`
          ],
          nota: r`El valor absoluto es imprescindible: si solo se supiera que los promedios de $f$ sobre las bolas tienden a $f(0)$, no bastaría. Con la $f$ del [[ej:5|Ejercicio 5]] los promedios sobre $(-r,r)$ valen $0 = f(0)$, pero sobre $E_r = (0,r)$, que ocupa la mitad de la bola, valen $1$.` }
      ],
      cierre: r`La constante $c$ es la de una familia que «se contrae regularmente»: en un punto de Lebesgue, cualquier familia de conjuntos que ocupe una fracción fija de su bola da el mismo límite.` } },

  /* ============================================================ Examen · 2020 */
  { id: 'ex-2020-p1c', prueba: 'ex-2020', num: 'P1', parte: '(c)', puntos: 4, tema: 'II', veredicto: 'Falso',
    titulo: r`V/F: ¿$\int_a^bF' = F(b) - F(a)$ para toda continua creciente?`,
    md: VF + r`

Toda función continua y creciente $F:[a,b]\to\R$ satisface $F'\in L^1([a,b])$ y
$$\int_a^bF'(t)\,dt = F(b) - F(a).$$`,
    usa: ['ej-cantor-lebesgue', 'cor-3.7', 'teo-3.11'],
    des: {
      idea: r`**Falso.** La función de Cantor–Lebesgue es continua y creciente con $F' = 0$ c.t.p.: $\int_0^1F' = 0\neq1 = F(1) - F(0)$. (La primera mitad, $F'\in L^1$, sí es cierta: Corolario 3.7.)`,
      partes: [
        { et: '1', titulo: 'El contraejemplo de Cantor–Lebesgue',
          pregunta: r`Exhibir una $F$ continua y creciente con $\int_a^bF'\neq F(b) - F(a)$.`,
          herramientas: [
            { ref: 'ej-cantor-lebesgue', md: r`Continua, creciente, $F(0) = 0$, $F(1) = 1$, constante en cada intervalo del complemento del conjunto de Cantor $C$, y $m(C) = 0$.` },
            { ref: 'cor-3.7', md: r`Si $F$ es creciente y continua, $F'$ existe c.t.p., es integrable y $\int_a^bF'\le F(b) - F(a)$.` }
          ],
          pasos: [
            r`Sea $F:[0,1]\to[0,1]$ la función de Cantor–Lebesgue: continua, creciente, con $F(0) = 0$, $F(1) = 1$, y constante en cada intervalo de $[0,1]\setminus C$.`,
            r`Como $m(C) = 0$, casi todo punto está en un intervalo abierto donde $F$ es constante, y ahí $F'(x) = 0$. Así $F'\in L^1([0,1])$, pero
$$\int_0^1F'(t)\,dt = 0\neq1 = F(1) - F(0).$$`,
            r`Para un $[a,b]$ cualquiera basta trasladar y dilatar: $\tilde F(x) = F\big(\frac{x - a}{b - a}\big)$ es continua, creciente, con $\tilde F' = 0$ c.t.p. y $\tilde F(b) - \tilde F(a) = 1$.`
          ],
          nota: r`Lo que falta es la continuidad absoluta: el Teorema 3.11 da la igualdad para las $F$ absolutamente continuas, y la de Cantor–Lebesgue no lo es.` }
      ] } },

  { id: 'ex-2020-p1d', prueba: 'ex-2020', num: 'P1', parte: '(d)', puntos: 4, tema: 'I', veredicto: 'Cierto',
    titulo: r`V/F: un intervalo casi lleno de $E$`,
    md: VF + r`

Sea $E\subseteq\R$ un subconjunto medible con $m(E)>0$. Para todo $\epsilon>0$ existe algún intervalo $I\subset\R$ tal que
$$m(E\cap I)>(1 - \epsilon)\,m(I).$$`,
    usa: ['cor-1.5', 'def-densidad'],
    des: {
      idea: r`**Cierto.** Casi todo punto de $E$ es punto de densidad (Corolario 1.5); como $m(E)>0$ hay al menos uno, $x_0$, y en los intervalos chicos alrededor de $x_0$ la proporción de $E$ es tan cercana a $1$ como se quiera.`,
      partes: [
        { et: '1', titulo: 'Un punto de densidad y un intervalo chico',
          pregunta: r`Dado $\epsilon>0$, encontrar el intervalo $I$.`,
          herramientas: [
            { ref: 'cor-1.5', md: r`Casi todo punto de un medible $E$ es punto de densidad de $E$.` },
            { ref: 'def-densidad', md: r`$\frac{m(E\cap I)}{m(I)}\to1$ para intervalos $I\ni x_0$ con $m(I)\to0$.` }
          ],
          pasos: [
            r`Como $m(E)>0$, $E$ no es nulo, y por el Corolario 1.5 hay un $x_0\in E$ que es punto de densidad de $E$.`,
            r`Dado $\epsilon>0$, para $r>0$ chico el intervalo $I = (x_0 - r,x_0 + r)$ cumple $\frac{m(E\cap I)}{m(I)}>1 - \epsilon$, es decir, $m(E\cap I)>(1 - \epsilon)\,m(I)$.`
          ],
          nota: r`Es la jugada del [[ej:3|Ejercicio 3]] y el primer paso de la indicación del Ejercicio 8 del Cap. 3 del libro.` }
      ] } },

  { id: 'ex-2020-p2', prueba: 'ex-2020', num: 'P2', puntos: 12, tema: 'II',
    titulo: 'Las derivadas parciales de una Lipschitz existen c.t.p.',
    md: r`Sea $F:\R^d\to\R$ una función Lipschitz, i.e. $F$ satisface
$$|F(x) - F(y)|\le M|x - y|\qquad\text{para todos } x,y\in\R^d,$$
para alguna constante $M>0$. Suponga que para cada $i = 1,2,\dots,d$, el conjunto
$$E_i := \{x\in\R^d : \text{la derivada parcial } \partial_{x_i}F(x)\text{ no existe}\}$$
es un subconjunto medible de $\R^d$. Demuestre que $m(E_i) = 0$, $i = 1,2,\dots,d$.`,
    usa: ['def-ac', 'teo-3.11', 'ej-bv-lipschitz'],
    des: {
      idea: r`En cada recta paralela al eje $x_i$, $F$ es Lipschitz en una variable, luego absolutamente continua, luego derivable c.t.p.: cada corte de $E_i$ es nulo. Como $E_i$ es medible, Fubini–Tonelli integra los cortes y da $m(E_i) = 0$.`,
      partes: [
        { et: '1', titulo: 'Los cortes son nulos',
          pregunta: r`Para $i = d$ y cada $x'\in\R^{d-1}$, ver que el corte $(E_d)_{x'}$ —los $t$ donde $\partial_{x_d}F(x',t)$ no existe— es nulo.`,
          herramientas: [
            { ref: 'def-ac', md: r`Una Lipschitz de constante $M$ es AC: basta $\delta = \varepsilon/M$ (ver el Ejercicio 12).` },
            { ref: 'teo-3.11', md: r`Una AC en $[a,b]$ es derivable c.t.p.` }
          ],
          pasos: [
            r`Por simetría basta $i = d$. Para $x'\in\R^{d-1}$ sea $F_{x'}(t) = F(x',t)$. Es Lipschitz en $\R$:
$$|F_{x'}(t) - F_{x'}(s)| = |F(x',t) - F(x',s)|\le M|t - s|.$$`,
            r`Una Lipschitz es absolutamente continua en cada $[-N,N]$ (con $\delta = \varepsilon/M$; ver el [[ej:12|Ejercicio 12]]), y por el Teorema 3.11 es derivable en casi todo punto de cada $[-N,N]$, luego en casi todo $t\in\R$: una unión numerable de nulos es nula.`,
            r`Como $\frac d{dt}F_{x'}(t) = \partial_{x_d}F(x',t)$, el corte $(E_d)_{x'}$ es nulo para **todo** $x'\in\R^{d-1}$.`
          ] },

        { et: '2', titulo: 'Fubini–Tonelli',
          pregunta: r`Concluir que $m(E_i) = 0$.`,
          herramientas: [
            { nombre: 'Tonelli para conjuntos (Cap. 2, Cor. 3.3)', md: r`Si $E\subseteq\R^{d-1}\times\R$ es medible, para c.t.p. $x'$ el corte $E_{x'}$ es medible, $x'\mapsto m(E_{x'})$ es medible y $m(E) = \int_{\R^{d-1}}m(E_{x'})\,dx'$.` }
          ],
          pasos: [
            r`Como $E_d$ es medible (hipótesis),
$$m(E_d) = \int_{\R^{d-1}}m\big((E_d)_{x'}\big)\,dx' = \int_{\R^{d-1}}0\,dx' = 0.$$`,
            r`Para otro $i$ se hace igual con las rectas paralelas al eje $x_i$ (o se permutan las coordenadas, lo que no cambia la medida).`
          ],
          nota: r`La medibilidad de $E_i$ es hipótesis porque Tonelli la necesita (de hecho se puede probar). Un resultado mucho más fuerte, el teorema de Rademacher, dice que toda Lipschitz en $\R^d$ es diferenciable c.t.p.` }
      ],
      cierre: r`El patrón: **una propiedad c.t.p. en cada recta, más medibilidad, da la propiedad c.t.p. en $\R^d$**, por Tonelli.` } },

  { id: 'ex-2020-p3', prueba: 'ex-2020', num: 'P3', puntos: 8, tema: 'III',
    titulo: 'Una premedida en un álgebra',
    md: r`Sea $\mathcal A$ una álgebra de subconjuntos del conjunto $X$ y sea $\mu_0:\mathcal A\to[0,\infty]$ una función tal que
- **(i)** existe un $E\in\mathcal A$ con $\mu_0(E)<\infty$;
- **(ii)** si $E_1,E_2,\dots,E_n\in\mathcal A$ son disjuntos, entonces $\mu_0\big(\bigcup_{k=1}^nE_k\big) = \sum_{k=1}^n\mu_0(E_k)$;
- **(iii)** si $E_1,E_2,\dots\in\mathcal A$ son disjuntos y $\bigcup_{k=1}^\infty E_k\in\mathcal A$, entonces $\mu_0\big(\bigcup_{k=1}^\infty E_k\big)\le\sum_{k=1}^\infty\mu_0(E_k)$.

Demuestre que $\mu_0$ es una premedida en $\mathcal A$.`,
    usa: ['c6-def-premedida', 'c6-def-algebra'],
    des: {
      idea: r`A la premedida le faltan $\mu_0(\emptyset) = 0$ y la desigualdad «$\ge$» en (iii). La primera sale de (ii) con el $E$ de (i) y $\emptyset$; la segunda, de que cada unión finita $G_n$ cabe en la unión total $G$ y su complemento en $G$ también está en el álgebra.`,
      partes: [
        { et: '1', titulo: r`$\mu_0(\emptyset) = 0$`,
          pregunta: r`Deducir $\mu_0(\emptyset) = 0$ de (i) y (ii).`,
          herramientas: [
            { ref: 'c6-def-premedida', md: r`(i) $\mu_0(\emptyset) = 0$; (ii) aditividad numerable cuando la unión disjunta está en $\mathcal A$.` }
          ],
          pasos: [
            r`Sea $E\in\mathcal A$ con $\mu_0(E)<\infty$ (por (i)). $E$ y $\emptyset$ son disjuntos y $E\cup\emptyset = E$, así que por (ii), $\mu_0(E) = \mu_0(E) + \mu_0(\emptyset)$. Como $\mu_0(E)$ es finito, se puede restar: $\mu_0(\emptyset) = 0$.`
          ],
          nota: r`Sin (i) no se podría restar: $\mu_0\equiv\infty$ cumple (ii) y (iii) y no es una premedida.` },

        { et: '2', titulo: 'La desigualdad que falta',
          pregunta: r`Si $E_k\in\mathcal A$ son disjuntos y $G = \bigcup_kE_k\in\mathcal A$, probar $\mu_0(G)\ge\sum_k\mu_0(E_k)$.`,
          herramientas: [
            { ref: 'c6-def-algebra', md: r`Cerrada por complementos e intersecciones finitas: $G\setminus G_n = G\cap G_n^c\in\mathcal A$.` }
          ],
          pasos: [
            r`Sea $G_n = \bigcup_{k\le n}E_k\in\mathcal A$. Como $\mathcal A$ es un álgebra, $G\setminus G_n = G\cap G_n^c\in\mathcal A$, y $G = G_n\cup(G\setminus G_n)$ es una unión disjunta. Por (ii), dos veces,
$$\mu_0(G) = \mu_0(G_n) + \mu_0(G\setminus G_n)\ge\mu_0(G_n) = \sum_{k=1}^n\mu_0(E_k).$$`,
            r`Haciendo $n\to\infty$: $\mu_0(G)\ge\sum_{k=1}^\infty\mu_0(E_k)$. Con (iii) vale la igualdad, y con la parte 1, $\mu_0$ es una premedida.`
          ] }
      ],
      cierre: r`Una función finitamente aditiva es automáticamente **superaditiva** sobre uniones numerables (por monotonía): a una premedida solo hay que pedirle, además, la subaditividad numerable.` } },

  { id: 'ex-2020-p4a', prueba: 'ex-2020', num: 'P4', parte: '(a)', puntos: 10, tema: 'III',
    titulo: 'La medida contable–cocontable',
    md: r`Defina la siguiente colección de subconjuntos de $\R$:
$$\mathcal M = \{E : E\text{ es contable o }E^c\text{ es contable}\},$$
y la función $\mu:\mathcal M\to[0,\infty)$ por
$$\mu(E) := \begin{cases}0 & \text{si } E\text{ es contable},\\ 1 & \text{si } E^c\text{ es contable}.\end{cases}$$
**(a)** Demuestre que $(\R,\mathcal M,\mu)$ es un espacio de medida.`,
    usa: ['c6-def-sigma-algebra', 'c6-def-medida'],
    des: {
      idea: r`σ-álgebra: los complementos son gratis (la definición es simétrica), y una unión numerable es contable salvo que algún conjunto sea co-contable, y entonces lo es la unión. Medida: dos co-contables nunca son disjuntos (si no, $\R$ sería contable), así que en una familia disjunta hay a lo más uno «grande».`,
      partes: [
        { et: '1', titulo: r`$\mathcal M$ es una σ-álgebra`,
          pregunta: r`Probar que $\mathcal M$ contiene a $\emptyset$ y es cerrada por complementos y uniones numerables.`,
          herramientas: [
            { ref: 'c6-def-sigma-algebra', md: r`No vacía, cerrada por complementos y por uniones numerables (las intersecciones salen por De Morgan).` },
            { nombre: 'Conjuntos contables', md: r`Las uniones numerables y los subconjuntos de contables son contables; $\R$ no es contable.` }
          ],
          pasos: [
            r`$\emptyset$ es contable, así que $\emptyset\in\mathcal M$ (y $\R = \emptyset^c\in\mathcal M$). Si $E\in\mathcal M$, también $E^c\in\mathcal M$: la definición es simétrica en $E$ y $E^c$.`,
            r`Sean $E_1,E_2,\dots\in\mathcal M$ y $E = \bigcup_kE_k$. Si todos son contables, $E$ es contable. Si algún $E_j$ tiene complemento contable, $E^c = \bigcap_kE_k^c\subseteq E_j^c$ es contable. En los dos casos $E\in\mathcal M$.`
          ] },

        { et: '2', titulo: r`$\mu$ está bien definida`,
          pregunta: r`Ver que ningún $E$ cae en los dos casos de la definición.`,
          herramientas: [
            { nombre: r`$\R$ no es contable`, md: r`Si $E$ y $E^c$ fueran contables, $\R = E\cup E^c$ lo sería.` }
          ],
          pasos: [
            r`Un $E$ no puede ser contable y co-contable a la vez: $\R = E\cup E^c$ sería contable. Así cada $E\in\mathcal M$ cae en exactamente un caso, y $\mu(E)\in\{0,1\}$ está bien definida.`
          ] },

        { et: '3', titulo: r`$\mu$ es una medida`,
          pregunta: r`Probar $\mu(\emptyset) = 0$ y la aditividad numerable.`,
          herramientas: [
            { ref: 'c6-def-medida', md: r`$\mu(\emptyset) = 0$ y $\mu\big(\bigcup_kE_k\big) = \sum_k\mu(E_k)$ para $E_k$ disjuntos.` }
          ],
          pasos: [
            r`$\mu(\emptyset) = 0$ porque $\emptyset$ es contable. Sean $E_1,E_2,\dots\in\mathcal M$ disjuntos y $E = \bigcup_kE_k$.`,
            r`**A lo más uno es co-contable.** Si $E_i$ y $E_j$, con $i\neq j$, lo fueran, como $E_i\cap E_j = \emptyset$ se tendría $\R = (E_i\cap E_j)^c = E_i^c\cup E_j^c$, contable.`,
            r`Si todos son contables, $E$ es contable y $\mu(E) = 0 = \sum_k\mu(E_k)$. Si exactamente $E_j$ es co-contable, $E^c\subseteq E_j^c$ es contable y $\mu(E) = 1 = \mu(E_j) = \sum_k\mu(E_k)$.`
          ] }
      ],
      cierre: r`El truco sirve para cualquier medida de dos valores: **en una familia disjunta cabe a lo más un conjunto «grande»**.` } },

  /* ============================================================ Examen · 2021 */
  { id: 'ex-2021-p1c', prueba: 'ex-2021', num: 'P1', parte: '(c)', puntos: 5, tema: 'I', veredicto: 'Falso',
    titulo: 'V/F: los puntos de densidad de un abierto',
    md: VF_EX + r`

Si $x$ es un punto de densidad de Lebesgue para el abierto $O\subseteq\R^d$, entonces $x\in O$.`,
    usa: ['def-densidad', 'cor-1.5'],
    des: {
      idea: r`**Falso.** Un punto de densidad no tiene por qué estar en el conjunto: basta quitarle un punto a $\R^d$, lo que no cambia ninguna medida. $O = \R^d\setminus\{0\}$ tiene densidad $1$ en $0$.`,
      partes: [
        { et: '1', titulo: r`$O = \R^d\setminus\{0\}$`,
          pregunta: r`Encontrar un abierto $O$ y un punto de densidad de $O$ que no esté en $O$.`,
          herramientas: [
            { ref: 'def-densidad', md: r`$x$ es punto de densidad de $E$ si $\frac{m(B\cap E)}{m(B)}\to1$ para bolas $B\ni x$ con $m(B)\to0$.` }
          ],
          pasos: [
            r`Sea $O = \R^d\setminus\{0\}$, abierto, y $x = 0\notin O$. Para toda bola $B\ni0$, $m(B\cap O) = m(B\setminus\{0\}) = m(B)$, porque un punto es nulo.`,
            r`Así $\frac{m(B\cap O)}{m(B)} = 1$ para todas las bolas, y el límite cuando $m(B)\to0$ es $1$: $0$ es punto de densidad de $O$ sin estar en $O$.`
          ],
          nota: r`Lo cierto es lo del Corolario 1.5: **casi todo** punto de densidad de $E$ está en $E$. La densidad no ve los conjuntos nulos: $E$ y $E\cup N$, con $N$ nulo, tienen los mismos puntos de densidad.` }
      ] } },

  { id: 'ex-2021-p1d', prueba: 'ex-2021', num: 'P1', parte: '(d)', puntos: 5, tema: 'III', veredicto: 'Falso',
    titulo: 'V/F: regularidad exterior de las medidas de Borel',
    md: VF_EX + r`

Si $\mu$ es una medida de Borel en $\R^d$, entonces
$$\mu(E) = \inf\{\mu(O) : O\subseteq\R^d\text{ es abierto y }E\subseteq O\}$$
para todo conjunto de Borel $E\subseteq\R^d$.`,
    usa: ['c6-prop-1.3', 'c6-def-medida-borel', 'c6-ej-discreto'],
    des: {
      idea: r`**Falso.** La medida de contar en los borelianos es una medida de Borel, pero en $E = \{0\}$ vale $1$ y en todo abierto que contiene a $0$ vale $\infty$. La regularidad de la Proposición 1.3 pide que la medida sea finita en las bolas.`,
      partes: [
        { et: '1', titulo: 'La medida de contar',
          pregunta: r`Encontrar una medida de Borel y un boreliano donde la igualdad falle.`,
          herramientas: [
            { ref: 'c6-ej-discreto', md: r`La medida de contar $\#$: $\#E$ es el número de puntos de $E$ ($\infty$ si es infinito).` },
            { ref: 'c6-def-medida-borel', md: r`Una medida definida en los borelianos.` },
            { ref: 'c6-prop-1.3', md: r`Si $\mu$ es de Borel y **finita en las bolas**, es regular exterior e interior.` }
          ],
          pasos: [
            r`Sea $\mu = \#$, la medida de contar restringida a los borelianos de $\R^d$: es numerablemente aditiva y está definida en $\mathcal B$, o sea, es una medida de Borel.`,
            r`Sea $E = \{0\}$, boreliano (es cerrado). Entonces $\mu(E) = 1$. Todo abierto $O\ni0$ contiene una bola, que tiene infinitos puntos: $\mu(O) = \infty$.`,
            r`Luego
$$\inf\{\mu(O) : O\supseteq E\text{ abierto}\} = \infty\neq1 = \mu(E).$$`
          ],
          nota: r`Con la hipótesis de la Proposición 1.3 —$\mu$ finita en las bolas— el enunciado **sí** es cierto: por ejemplo, para la medida de Lebesgue y las de Lebesgue–Stieltjes.` }
      ] } },

  { id: 'ex-2021-p2', prueba: 'ex-2021', num: 'P2', puntos: 14, tema: 'II',
    titulo: 'Producto de absolutamente continuas e integración por partes',
    md: r`Sean $F,G:[a,b]\to\R$ dos funciones absolutamente continuas.

**(a)** Demuestre que su producto $FG$ es una función absolutamente continua en $[a,b]$. (7 pts)

**(b)** Pruebe que $F'G$ y $FG'$ son integrables y que
$$\int_a^bF(x)G'(x)\,dx = F(b)G(b) - F(a)G(a) - \int_a^bF'(x)G(x)\,dx.$$
(7 pts)`,
    usa: ['def-ac', 'teo-3.11', 'teo-3.8'],
    des: {
      idea: r`(a) Sumando y restando $F(y)G(x)$, y como $F$ y $G$ están acotadas, las sumas de $FG$ se acotan por $M$ veces las de $F$ y $G$. (b) Teorema fundamental del cálculo para $FG$, regla del producto c.t.p., y las cotas $|F'G|\le M|F'|$, $|FG'|\le M|G'|$ para la integrabilidad.`,
      partes: [
        { et: '(a)', titulo: 'El producto de dos AC es AC',
          pregunta: r`Probar que $FG$ es absolutamente continua en $[a,b]$.`,
          herramientas: [
            { ref: 'def-ac', md: r`$\forall\epsilon\ \exists\delta$: intervalos disjuntos con $\sum(b_k - a_k)<\delta$ $\Rightarrow$ $\sum|F(b_k) - F(a_k)|<\epsilon$.` },
            { nombre: 'Acotación', md: r`Una AC es continua, y una continua en un compacto es acotada.` }
          ],
          pasos: [
            r`$F$ y $G$ son continuas en el compacto $[a,b]$: hay $M>0$ con $|F|\le M$ y $|G|\le M$.`,
            r`Para $x,y\in[a,b]$,
$$|FG(x) - FG(y)| = \big|(F(x) - F(y))\,G(x) + F(y)\,(G(x) - G(y))\big|\le M\big(|F(x) - F(y)| + |G(x) - G(y)|\big).$$`,
            r`Dado $\epsilon>0$, sea $\delta>0$ (el menor de los dos) tal que, si $\sum_k(b_k - a_k)<\delta$ con intervalos disjuntos, $\sum_k|F(b_k) - F(a_k)|<\frac\epsilon{2M}$ y $\sum_k|G(b_k) - G(a_k)|<\frac\epsilon{2M}$. Sumando la desigualdad anterior, $\sum_k|FG(b_k) - FG(a_k)|<\epsilon$.`
          ] },

        { et: '(b)', titulo: 'Integración por partes',
          pregunta: r`Probar que $F'G$ y $FG'$ son integrables y la fórmula de integración por partes.`,
          herramientas: [
            { ref: 'teo-3.11', md: r`Si $H$ es AC en $[a,b]$, $H'$ existe c.t.p., es integrable y $\int_a^bH' = H(b) - H(a)$.` },
            { ref: 'teo-3.8', md: r`Una AC es derivable c.t.p.` },
            { nombre: 'Regla del producto', md: r`Si $F$ y $G$ son derivables en $x$, $(FG)'(x) = F'(x)G(x) + F(x)G'(x)$.` }
          ],
          pasos: [
            r`Por (a), $FG$ es AC; por el Teorema 3.11, $(FG)'$ existe c.t.p., es integrable y $\int_a^b(FG)' = F(b)G(b) - F(a)G(a)$.`,
            r`Sea $A$ el conjunto donde $F$ y $G$ son derivables: $m([a,b]\setminus A) = 0$. En $A$ la regla del producto da $(FG)' = F'G + FG'$, así que la igualdad vale c.t.p.`,
            r`**Integrabilidad.** $F'$ y $G'$ son medibles e integrables (Teorema 3.11), y $|F|,|G|\le M$. Así
$$\int_a^b\big(|F'G| + |FG'|\big)\,dx\le M\int_a^b\big(|F'| + |G'|\big)\,dx<\infty.$$`,
            r`Por linealidad,
$$F(b)G(b) - F(a)G(a) = \int_a^bF'(x)G(x)\,dx + \int_a^bF(x)G'(x)\,dx,$$
que es la fórmula pedida.`
          ] }
      ],
      cierre: r`Si $G = \varphi$ se anula en $a$ y en $b$, desaparecen los términos de borde: es el [[ej:9|Ejercicio 9]].` } },

  { id: 'ex-2021-p3', prueba: 'ex-2021', num: 'P3', puntos: 12, tema: 'IV',
    titulo: 'Aproximar un boreliano acotado por uniones finitas de intervalos',
    md: r`Sea $\mu$ una medida de Borel en $\R$, la cual es finita en intervalos acotados. Suponga que $E\subseteq\R$ es un conjunto de Borel acotado. Pruebe que para todo $\epsilon>0$ existe una colección finita de intervalos disjuntos $\{I_k = (a_k,b_k]\}_{k=1}^M$ tal que
$$\mu(E\,\Delta\,F)<\epsilon,\qquad\text{donde } F := \bigcup_{k=1}^MI_k.$$
Recuerde: $E\,\Delta\,F := (E\setminus F)\cup(F\setminus E)$. (*Sugerencia*: vea $\mu$ como una medida de Lebesgue–Stieltjes.)`,
    usa: ['c6-teo-3.5', 'c6-lema-1.4', 'c6-prop-1.6'],
    des: {
      idea: r`Por el Teorema 3.5, $\mu$ es la medida de Lebesgue–Stieltjes de una $F$ creciente normalizada, y en los borelianos coincide con la medida exterior hecha con cubrimientos por intervalos $(a_j,b_j]$. Un cubrimiento casi óptimo de $E$, cortado al intervalo acotado que contiene a $E$, aproxima $E$ desde fuera; cortando la unión en una finita (continuidad de la medida) sale el $F$.`,
      partes: [
        { et: '1', titulo: r`Ver $\mu$ como una medida de Lebesgue–Stieltjes`,
          pregunta: r`Escribir $\mu(E)$ como un ínfimo sobre cubrimientos por intervalos $(a_j,b_j]$.`,
          herramientas: [
            { ref: 'c6-teo-3.5', md: r`Recíproco: si $\mu$ es de Borel y finita en los acotados, $F(x) = \mu((0,x])$ ($x>0$), $F(0) = 0$, $F(x) = -\mu((x,0])$ ($x<0$) es creciente y normalizada. Unicidad: la medida con $\mu((a,b]) = F(b) - F(a)$ es una sola.` },
            { ref: 'c6-lema-1.4', md: r`La medida exterior definida con cubrimientos coincide con la medida en los conjuntos medibles.` }
          ],
          pasos: [
            r`Por el recíproco del Teorema 3.5, la $F$ definida con $\mu$ es creciente y normalizada, y por aditividad $\mu((a,b]) = F(b) - F(a)$ para todo $a<b$ (según el signo de $a$ y $b$: por ejemplo, si $a<0<b$, $\mu((a,b]) = \mu((a,0]) + \mu((0,b])$, que es $-F(a) + F(b)$).`,
            r`Por la unicidad del Teorema 3.5, $\mu$ coincide en los borelianos con la medida $\mu_F$ de la demostración, que es la medida exterior de los cubrimientos por intervalos restringida. Así, para todo boreliano $E$,
$$\mu(E) = \inf\Big\{\sum_j\mu((a_j,b_j]) : E\subseteq\bigcup_j(a_j,b_j]\Big\}.$$`
          ] },

        { et: '2', titulo: 'Aproximar desde fuera con una unión numerable',
          pregunta: r`Encontrar $K\supseteq E$, unión numerable de intervalos $(c,d]$ dentro de un intervalo acotado, con $\mu(K\setminus E)<\frac\epsilon2$.`,
          herramientas: [
            { nombre: 'Subaditividad y monotonía', md: r`$\mu\big(\bigcup_jJ_j\big)\le\sum_j\mu(J_j)$; si $E\subseteq K$ y $\mu(E)<\infty$, $\mu(K\setminus E) = \mu(K) - \mu(E)$.` }
          ],
          pasos: [
            r`Sea $I = (a,b]$ acotado con $E\subseteq I$, y $\epsilon>0$. Por la parte 1 hay intervalos con $E\subseteq\bigcup_j(a_j,b_j]$ y $\sum_j\mu((a_j,b_j])<\mu(E) + \frac\epsilon2$.`,
            r`Sea $J_j = (a_j,b_j]\cap I$: es otro intervalo de la forma $(c,d]$ (o vacío), con $\mu(J_j)\le\mu((a_j,b_j])$, y los $J_j$ siguen cubriendo $E$ porque $E\subseteq I$. Sea $K = \bigcup_jJ_j\subseteq I$.`,
            r`Por subaditividad, $\mu(K)\le\sum_j\mu(J_j)<\mu(E) + \frac\epsilon2$; como $E\subseteq K$ y $\mu(E)\le\mu(I)<\infty$, $\mu(K\setminus E) = \mu(K) - \mu(E)<\frac\epsilon2$.`
          ] },

        { et: '3', titulo: 'Cortar en una unión finita',
          pregunta: r`Pasar de $K$ a una unión finita y disjunta de intervalos $(a_k,b_k]$.`,
          herramientas: [
            { nombre: 'Continuidad por abajo', md: r`$K_N\nearrow K$ y $\mu(K)<\infty\Rightarrow\mu(K\setminus K_N)\to0$.` },
            { nombre: r`Uniones finitas de intervalos $(c,d]$`, md: r`Ordenando los extremos, una unión finita de intervalos $(c,d]$ es una unión finita **disjunta** de intervalos de la misma forma.` }
          ],
          pasos: [
            r`$K_N = \bigcup_{j\le N}J_j\nearrow K$ y $\mu(K)\le\mu(I)<\infty$: por continuidad, $\mu(K\setminus K_N)<\frac\epsilon2$ para $N$ grande.`,
            r`Como $E\subseteq K$, se tiene $E\setminus K_N\subseteq K\setminus K_N$ y $K_N\setminus E\subseteq K\setminus E$:
$$\mu(E\,\Delta\,K_N)\le\mu(K\setminus K_N) + \mu(K\setminus E)<\epsilon.$$`,
            r`$K_N$ es una unión finita de intervalos $(c,d]$; ordenando sus extremos se reescribe como una unión finita **disjunta** $F = \bigcup_{k=1}^MI_k$ de intervalos $I_k = (a_k,b_k]$. Es el $F$ pedido.`
          ],
          nota: r`Otra vía, con la regularidad de la Proposición 1.3: un abierto $O\supseteq E$ con $\mu(O\setminus E)$ chico es unión de intervalos abiertos disjuntos; se toman finitos y cada $(c,d)$ se cambia por $(c,d - \eta]$ con $\eta$ chico (continuidad por abajo). Hay que cuidar los átomos: $(c,d)$ y $(c,d]$ difieren en $\mu(\{d\})$, que puede ser positivo.` }
      ],
      cierre: r`Es el [[ej:14|Ejercicio 14]] (b) en concreto: el álgebra son las uniones finitas disjuntas de intervalos $(a,b]$, y la premedida, $F(b) - F(a)$.` } }
];

/* Lo que no entra en la I3, con el motivo. Los puntos de PASADAS y FUERA
   suman el total de cada prueba (la prueba de contenido lo exige). */
export const FUERA = [
  { prueba: 'i2-2020', num: 'P1', puntos: 25, titulo: r`Las dilataciones convergen en $L^1$`, porque: 'Densidad en L¹: Cap. 2, I2' },
  { prueba: 'i2-2020', num: 'P2', puntos: 15, titulo: r`Integrable desde $|f(x) - f(y)|$`, porque: 'Fubini: Cap. 2, I2' },
  { prueba: 'i2-2021', num: 'P1', puntos: 18, titulo: r`Tres «cierto o falso» de convergencia de integrales`, porque: 'Teoremas de convergencia: Cap. 2, I2' },
  { prueba: 'i2-2021', num: 'P2', puntos: 15, titulo: r`$|x|^{-d}(\log|x|)^{-a}$ fuera de $B_2(0)$`, porque: 'Integrabilidad por anillos: Cap. 2, I2' },
  { prueba: 'i2-2021', num: 'P3', puntos: 12, titulo: r`Integral de $f(x)g(y)$`, porque: 'Fubini: Cap. 2, I2' },
  { prueba: 'ex-2020', num: 'P1', parte: '(a)', puntos: 4, titulo: r`V/F: dominadas por $|x|^{-d-1}$ fuera de la bola`, porque: 'Convergencia dominada: Cap. 2, I2' },
  { prueba: 'ex-2020', num: 'P1', parte: '(b)', puntos: 4, titulo: r`V/F: no negativas que tienden a $0$`, porque: 'Convergencia de integrales: Cap. 2, I2' },
  { prueba: 'ex-2020', num: 'P4', parte: '(b)', puntos: 2, titulo: r`¿Es $\mu$ absolutamente continua respecto de $m$?`, porque: 'Continuidad absoluta de medidas: Cap. 6.4, no entra en la I3' },
  { prueba: 'ex-2020', num: 'P5', puntos: 12, titulo: r`Si las integrales convergen, convergen en cada $E$`, porque: 'Lema de Fatou: Cap. 2, I2' },
  { prueba: 'ex-2021', num: 'P1', parte: '(a)', puntos: 5, titulo: r`V/F: un nulo por un no medible`, porque: 'Medibilidad en productos: Cap. 2, I2' },
  { prueba: 'ex-2021', num: 'P1', parte: '(b)', puntos: 5, titulo: r`V/F: de $L^1$ a casi uniforme`, porque: 'Subsucesiones y Egorov: Cap. 2, I2' },
  { prueba: 'ex-2021', num: 'P4', puntos: 14, titulo: 'La derivada de Radon–Nikodym en el producto', porque: 'Medidas producto y Radon–Nikodym: Cap. 6.3.1 y 6.4, no entran en la I3' }
];

export function prueba(id) {
  return PRUEBAS.find(p => p.id === id) || null;
}

export function pasada(id) {
  return PASADAS.find(p => p.id === id) || null;
}

/* Sin plantillas con interpolación: en un archivo de texto (con String.raw)
   la prueba de módulos las prohíbe, para que nunca se interpole una fórmula. */

/** «Examen · 2021 · P1 (c)». */
export function etiquetaPasada(p) {
  const pr = prueba(p.prueba);
  return (pr ? pr.corto : p.prueba) + ' · ' + p.num + (p.parte ? ' ' + p.parte : '');
}

/** «Ex·21 P1c», para chips y filas estrechas. */
export function siglaPasada(p) {
  const pr = prueba(p.prueba);
  return (pr ? pr.sigla : p.prueba) + ' ' + p.num + (p.parte ? p.parte.replace(/[()]/g, '') : '');
}
