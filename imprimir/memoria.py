#!/usr/bin/env python3
"""El PDF de la memoria: el formulario abreviado y los 27 desarrollos compactos.

  I.   El formulario: el mismo de imprimir/formulario.py —los resultados de
       la I3 por número, abreviados, con la leyenda—, y en «Úsalo en» cada
       ejercicio enlaza a su desarrollo, más abajo en el mismo PDF.
  II.  Los 27 ejercicios —los 16 del temario y los 11 de pruebas pasadas—,
       en orden (Ej 1…15, después las pruebas): el nombre, el enunciado y el
       desarrollo compacto como se escribe en la prueba, en una hoja
       cuadriculada. Nada más, y ningún ejercicio se parte entre páginas.

Lee el MISMO contenido que la web —content/formulario.js, compactos.js,
ejercicios.js y pasadas.js— con el motor de las pruebas y reusa el
conversor markdown → LaTeX, el preámbulo y la compilación de
imprimir/desarrollos.py (tectonic). El PDF NO se publica: queda en la raíz,
fuera de git (*.pdf) y fuera de dist/.

    python3 imprimir/memoria.py                 # → I3_memoria.pdf
    python3 imprimir/memoria.py ~/Desktop/x.pdf # a otra ruta
    python3 imprimir/memoria.py --tex           # deja también el .tex al lado
"""

import datetime, os, re, shutil, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, os.path.join(RAIZ, 'pruebas'))
sys.path.insert(0, AQUI)
import motor  # noqa: E402
import desarrollos as base  # noqa: E402  el conversor, el preámbulo y tectonic
import formulario  # noqa: E402  la primera parte

SALIDA = os.path.join(RAIZ, 'I3_memoria.pdf')

SONDA = r"""
var refs = {};
REFS.forEach(function (e, id) { refs[id] = { larga: etiquetaRef(id), corta: etiquetaCorta(id) }; });
return JSON.stringify({ curso: CURSO, compactos: COMPACTOS,
  ejercicios: EJERCICIOS, pasadas: PASADAS, pruebas: PRUEBAS, refs: refs });
"""


def contenido():
    d = motor.correr(SONDA, {
        'content/index.js': ['REFS', 'etiquetaRef', 'etiquetaCorta'],
        'content/temario.js': ['CURSO'],
        'content/compactos.js': ['COMPACTOS'],
        'content/ejercicios.js': ['EJERCICIOS'],
        'content/pasadas.js': ['PASADAS', 'PRUEBAS'],
    }, 'bundle_imprimir_memoria.js')

    # osascript lee el bundle como Mac Roman (ver desarrollos.py): se deshace.
    def arreglar(x):
        if isinstance(x, str):
            return x.encode('mac_roman').decode('utf-8')
        if isinstance(x, list):
            return [arreglar(v) for v in x]
        if isinstance(x, dict):
            return {arreglar(k): arreglar(v) for k, v in x.items()}
        return x
    return arreglar(d)


def items(d):
    """'ej:8' / 'pp:ex-2020-p2' → su sigla, título y enunciado; en orden: los
    del temario y después los de las pruebas, como los cita «Úsalo en»."""
    pruebas = {p['id']: p for p in d['pruebas']}
    out = {}
    for e in d['ejercicios']:
        out['ej:%d' % e['n']] = dict(sigla='Ej %d' % e['n'], titulo=e['titulo'], md=e['md'])
    for p in d['pasadas']:
        parte = (p.get('parte') or '').strip('()')
        out['pp:' + p['id']] = dict(sigla='%s %s%s' % (pruebas[p['prueba']]['sigla'], p['num'], parte),
                                    titulo=p['titulo'], md=p['md'])
    return out


def ancla(ref):
    return 'c-' + ref.replace(':', '-')


# ------------------------------------------------------------ lo que se añade al preámbulo

EXTRA = r"""
% El enunciado: como el de desarrollos.py, pero sin partirse.
\newtcolorbox{enun}[1]{enhanced, arc=0pt, boxrule=0.6pt,
  colback=papel, colframe=acento, colbacktitle=acento, coltitle=white,
  fonttitle=\small\sffamily\bfseries, title={#1},
  left=8pt, right=8pt, top=6pt, bottom=6pt, before skip=6pt, after skip=0pt}
% La hoja de la prueba: cuadriculada, con el filete azul de lo que es nuestro
% y el «∎» al pie, como en la web.
\newtcolorbox{hoja}{enhanced, arc=0pt, boxrule=0.5pt, colframe=azul!65, colback=white,
  borderline west={2.4pt}{0pt}{azul},
  underlay={\begin{tcbclipinterior}\draw[step=4mm, color=azul!12, line width=0.25pt]
    (interior.south west) grid (interior.north east);\end{tcbclipinterior}},
  left=10pt, right=9pt, top=5pt, bottom=4pt, before skip=4pt, after skip=14pt,
  after upper={\par\nopagebreak\hfill\textcolor{azul}{$\blacksquare$}}}
\newcommand{\parteM}[2]{\phantomsection\pdfbookmark[0]{#2}{parte-#1}%
  {\LARGE\bfseries #2}\par\vspace{2pt}{\color{acento}\rule{\linewidth}{1.2pt}}\par\medskip}
\newcommand{\compacto}[4]{\phantomsection\label{#1}\pdfbookmark[1]{#4}{#1}%
  \noindent{\sffamily\bfseries\color{acento}\Large #2}\enspace{\large\bfseries #3}\par}
% Un ejercicio —#1: encabezado y enunciado; #2: la hoja— no se parte entre
% páginas: se arma en una caja y, si cabe en una página, va entero (LaTeX
% lo pasa a la siguiente si no cabe al pie). Si es más alto que una página,
% el encabezado y el enunciado siguen juntos y solo la hoja puede pasar a la
% página siguiente: nunca queda un encabezado huérfano.
\newsavebox{\unidad}
\newcommand{\junto}[2]{\par
  \sbox{\unidad}{\begin{minipage}{\linewidth}\setlength{\parskip}{4pt plus 2pt}#1\par\vspace{8pt}#2\end{minipage}}%
  \ifdim\dimexpr\ht\unidad+\dp\unidad\relax<\dimexpr\textheight-3\baselineskip\relax
    \noindent\usebox{\unidad}\par\bigskip
  \else
    \sbox{\unidad}{\begin{minipage}{\linewidth}\setlength{\parskip}{4pt plus 2pt}#1\end{minipage}}%
    \noindent\usebox{\unidad}\par\vspace{8pt}#2\par\bigskip
  \fi}
"""


def documento(d, f):
    """`d`: los ejercicios y sus compactos; `f`: el formulario (formulario.contenido())."""
    base.REFS = d['refs']
    L = base.latex
    E = base.escapar
    it = items(d)
    compactos, curso = d['compactos'], d['curso']
    hoy = datetime.date.today()
    meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
             'septiembre', 'octubre', 'noviembre', 'diciembre']
    fecha = f'{hoy.day} de {meses[hoy.month - 1]} de {hoy.year}'
    numerados = sum(1 for x in f['formulario'] if f['refs'][x['ref']]['num'])
    temario = sum(1 for r in it if r.startswith('ej:'))

    pre = base.PREAMBULO.replace('desarrollos de los ejercicios', 'memoria: formulario y desarrollos compactos')
    o = [pre, formulario.extra(), EXTRA,
         '\\hypersetup{pdftitle={I3 · Teoría de Integración — memoria}}\n', '\\begin{document}\n']

    # ---------------------------------------------------------------- I. el formulario
    o.append(r"""\thispagestyle{empty}\phantomsection\pdfbookmark[0]{Formulario}{parte-formulario}
{\sffamily\color{acento}\bfseries %s · %s}\par\smallskip
{\huge\bfseries Interrogación 3 · Memoria}\par\smallskip
{\large El formulario abreviado y los %d desarrollos compactos}\par\smallskip
{\color{acento}\rule{\linewidth}{1.2pt}}\par
{\footnotesize\color{gris} Primero, el formulario: los %d resultados numerados del temario (Cap.~3 y Cap.~6 de Stein--Shakarchi) y algunas definiciones, abreviados (ver el recuadro) y completos en sus hipótesis; en «Úsalo en», cada ejercicio lleva a su desarrollo. Después, los %d ejercicios —los %d del temario y los %d de pruebas pasadas—, cada uno con su enunciado y el desarrollo compacto, como se escribe en la prueba. Los números de los resultados son los del libro; los desarrollos son una propuesta para estudiar, no del libro ni del profesor. Generado el %s.}\par\medskip
""" % (E(curso['sigla']), E(curso['nombre']), len(it), numerados, len(it), temario, len(it) - temario, fecha))
    o.append(formulario.cuerpo(f, enlazar=ancla))

    # ---------------------------------------------------------------- II. los compactos
    o.append('\\clearpage\n\\parteM{compactos}{Los desarrollos compactos}\n')
    o.append('{\\small\\color{gris} Cada ejercicio con su enunciado y, en la hoja cuadriculada, lo que se escribe en la prueba: riguroso pero corto. Primero los %d del temario, después los de las pruebas pasadas; ninguno se parte entre páginas.}\\par\\medskip\n' % temario)
    for r, x in it.items():
        o.append('\\junto{%\n')
        o.append('\\compacto{%s}{%s}{%s}{%s}\n' % (ancla(r), E(x['sigla']), L(x['titulo'], en_linea=True),
                                                  E('%s · %s' % (x['sigla'], base.plano(x['titulo'])))))
        o.append('\\begin{enun}{Enunciado}\n\\small %s\n\\end{enun}\n' % L(x['md']))
        o.append('}{%\n')
        o.append('\\begin{hoja}\\etiqueta{Desarrollo compacto}\\par\\smallskip\n%s\n\\end{hoja}\n' % L(compactos[r]))
        o.append('}\n')

    o.append('\\end{document}\n')
    return ''.join(o)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    destino = os.path.abspath(os.path.expanduser(args[0])) if args else SALIDA
    tex = documento(contenido(), formulario.contenido())
    if '--tex' in sys.argv:
        open(os.path.splitext(destino)[0] + '.tex', 'w', encoding='utf-8').write(tex)
    avisos = base.compilar(tex, destino)
    paginas = subprocess.run(['pdfinfo', destino], capture_output=True, text=True).stdout if shutil.which('pdfinfo') else ''
    n = re.search(r'Pages:\s+(\d+)', paginas)
    print(f'  ✅ {os.path.relpath(destino, RAIZ) if destino.startswith(RAIZ) else destino}'
          f'{f" — {n.group(1)} páginas" if n else ""}{f", {len(avisos)} avisos de LaTeX" if avisos else ""}')


if __name__ == '__main__':
    main()
