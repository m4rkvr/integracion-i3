#!/usr/bin/env python3
"""El PDF para imprimir: los 16 ejercicios de la I3 con sus desarrollos.

Lee el MISMO contenido que la web —content/temario.js, ejercicios.js y
desarrollos.js— con el motor de las pruebas (JavaScriptCore), lo pasa a
LaTeX y lo compila con tectonic (`brew install tectonic`; la primera vez
descarga los paquetes que usa). Así el PDF no se desincroniza de la web:
se corrige el contenido y se vuelve a generar.

El PDF NO se publica: queda en la raíz del proyecto, que .gitignore
excluye de git (*.pdf) y que build.sh no copia a dist/.

    python3 imprimir/desarrollos.py                 # → I3_desarrollos.pdf
    python3 imprimir/desarrollos.py ~/Desktop/x.pdf # a otra ruta
    python3 imprimir/desarrollos.py --tex           # deja también el .tex al lado
"""

import datetime, json, os, re, shutil, subprocess, sys, tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, os.path.join(RAIZ, 'pruebas'))
import motor  # noqa: E402

SALIDA = os.path.join(RAIZ, 'I3_desarrollos.pdf')

SONDA = r"""
var refs = {};
REFS.forEach(function (e, id) { refs[id] = { larga: etiquetaRef(id), corta: etiquetaCorta(id) }; });
return JSON.stringify({ curso: CURSO, temas: TEMAS, ejercicios: EJERCICIOS, desarrollos: DESARROLLOS, refs: refs });
"""


def contenido():
    d = motor.correr(SONDA, {
        'content/index.js': ['REFS', 'etiquetaRef', 'etiquetaCorta'],
        'content/ejercicios.js': ['EJERCICIOS'],
        'content/temario.js': ['TEMAS', 'CURSO'],
        'content/desarrollos.js': ['DESARROLLOS'],
    }, 'bundle_imprimir.js')

    # osascript lee el bundle como Mac Roman: cada byte UTF-8 llega como un
    # carácter suelto («Teor√≠a»). Las pruebas no lo notan (comparan ASCII);
    # aquí se deshace, y es exacto porque Mac Roman cubre los 256 bytes.
    def arreglar(x):
        if isinstance(x, str):
            return x.encode('mac_roman').decode('utf-8')
        if isinstance(x, list):
            return [arreglar(v) for v in x]
        if isinstance(x, dict):
            return {k: arreglar(v) for k, v in x.items()}
        return x
    return arreglar(d)


# ------------------------------------------------------------ markdown mínimo → LaTeX
#
# El mismo dialecto que js/math.js: $…$ y $$…$$, **negrita**, *cursiva*,
# `código`, [[id|texto]], [[ej:N|texto]], listas con «- » o «1. » y
# párrafos separados por una línea en blanco.

FORMULA = re.compile(r'\$\$[\s\S]+?\$\$|\$(?:\\.|[^$\\\n])+?\$')
AB, CI = '\x01', '\x02'

# Símbolos que aparecen fuera de las fórmulas (en nombres de resultados).
# Las letras griegas y la prima no están en la fuente del texto (Latin Modern):
# fuera de las fórmulas se escriben como fórmulas.
UNICODE = {'⇒': r'$\Rightarrow$', '→': r'$\to$', '≤': r'$\le$', '≥': r'$\ge$',
           '¹': r'\textsuperscript{1}', '✦': '', '▸': '',
           'σ': r'$\sigma$', 'δ': r'$\delta$', 'ε': r'$\varepsilon$', 'μ': r'$\mu$',
           '′': r"$'$", '−': r'$-$', '↗': r'$\nearrow$'}

REFS = {}


def escapar(t):
    t = t.replace('\\', '\x03')
    for a, b in (('{', r'\{'), ('}', r'\}'), ('&', r'\&'), ('%', r'\%'), ('#', r'\#'),
                 ('_', r'\_'), ('~', r'\textasciitilde{}'), ('^', r'\textasciicircum{}')):
        t = t.replace(a, b)
    t = t.replace('\x03', r'\textbackslash{}')
    for a, b in UNICODE.items():
        t = t.replace(a, b)
    return t


def enlaces(t):
    t = re.sub(r'\[\[ej:(\d+)\|([^\]]+)\]\]', r'\2', t)
    t = re.sub(r'\[\[([^\]|]+)\|([^\]]+)\]\]', r'\2', t)
    return re.sub(r'\[\[([^\]]+)\]\]', lambda m: REFS.get(m.group(1), {}).get('larga', m.group(1)), t)


def latex(md, en_linea=False):
    if not md:
        return ''
    formulas = []

    def aparcar(m):
        formulas.append(m.group(0))
        return AB + str(len(formulas) - 1) + CI

    t = FORMULA.sub(aparcar, enlaces(md))
    t = escapar(t)
    t = re.sub(r'`([^`]+)`', r'\\texttt{\1}', t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'\\textbf{\1}', t)
    t = re.sub(r'(^|[\s(¡¿—-])\*([^*\n]+)\*', r'\1\\emph{\2}', t, flags=re.M)

    salida = []
    for bloque in re.split(r'\n{2,}', t.strip()):
        b = bloque.strip()
        if not b:
            continue
        grupos = []
        for linea in b.split('\n'):
            tipo = ('ul' if re.match(r'^\s*[-•]\s+', linea)
                    else 'ol' if re.match(r'^\s*\d+[.)]\s+', linea) else 'p')
            if grupos and grupos[-1][0] == tipo:
                grupos[-1][1].append(linea)
            else:
                grupos.append((tipo, [linea]))
        trozos = []
        for tipo, lineas in grupos:
            if tipo == 'ul':
                trozos.append('\\begin{itemize}\n' + ''.join(
                    '\\item ' + re.sub(r'^\s*[-•]\s+', '', l) + '\n' for l in lineas) + '\\end{itemize}')
            elif tipo == 'ol':
                trozos.append('\\begin{enumerate}\n' + ''.join(
                    '\\item ' + re.sub(r'^\s*\d+[.)]\s+', '', l) + '\n' for l in lineas) + '\\end{enumerate}')
            else:
                trozos.append('\n'.join(l.strip() for l in lineas))
        salida.append('\n'.join(trozos))
    t = (' ' if en_linea else '\n\n').join(salida)

    def devolver(m):
        f = formulas[int(m.group(1))]
        if f.startswith('$$'):
            return '\\[' + f[2:-2].strip() + '\\]'
        return f
    return re.sub(AB + r'(\d+)' + CI, devolver, t)


def plano(md):
    """Para los marcadores del PDF: sin fórmulas ni marcas."""
    return re.sub(r'\s+', ' ', re.sub(r'[*`$\\{}^_]', '', md)).strip()


# ------------------------------------------------------------ el documento

PREAMBULO = r"""\documentclass[11pt]{article}
\usepackage[letterpaper, top=2.3cm, bottom=2.3cm, left=2.3cm, right=2.3cm, headheight=14pt, headsep=16pt]{geometry}
\usepackage{fontspec}
\usepackage{amsmath, amssymb}
\usepackage[spanish, es-nodecimaldot, es-noshorthands, es-nolists]{babel}
\unaccentedoperators
\usepackage{microtype}
\usepackage{xcolor}
\usepackage[most]{tcolorbox}
\usepackage{enumitem}
\usepackage{fancyhdr}
\usepackage{needspace}
\usepackage[hidelinks, pdfusetitle]{hyperref}

% Los de la web de la I3: el violeta hondo de las definiciones y el azul de
% las notas de estudio, en versión para papel.
\definecolor{acento}{HTML}{6A3FC4}
\definecolor{azul}{HTML}{2B6E94}
\definecolor{azulfondo}{HTML}{EEF5FA}
\definecolor{papel}{HTML}{F6F3FB}
\definecolor{gris}{HTML}{5B5466}

% Las macros de la web (index.html): \R, \N, \Q, \Z, \C, \Rd, \abs, \norm.
\providecommand{\R}{}\renewcommand{\R}{\mathbb{R}}
\providecommand{\N}{}\renewcommand{\N}{\mathbb{N}}
\providecommand{\Q}{}\renewcommand{\Q}{\mathbb{Q}}
\providecommand{\Z}{}\renewcommand{\Z}{\mathbb{Z}}
\providecommand{\C}{}\renewcommand{\C}{\mathbb{C}}
\providecommand{\Rd}{}\renewcommand{\Rd}{\mathbb{R}^d}
\providecommand{\abs}{}\renewcommand{\abs}[1]{\left|#1\right|}
\providecommand{\norm}{}\renewcommand{\norm}[1]{\|#1\|}

\setlength{\parindent}{0pt}
\setlength{\parskip}{4pt plus 2pt}
\setlength{\emergencystretch}{2.5em}
\setlist{itemsep=3pt, topsep=4pt, parsep=2pt}
\setlist[itemize]{label=\textcolor{acento}{--}}

\pagestyle{fancy}
\fancyhf{}
\fancyhead[L]{\small\sffamily\color{gris} I3 · Teoría de Integración — desarrollos de los ejercicios}
\fancyhead[R]{\small\sffamily\color{gris} \thepage}
\renewcommand{\headrulewidth}{0.4pt}

\newtcolorbox{enunciado}[1]{enhanced, breakable, arc=0pt, boxrule=0.6pt,
  colback=papel, colframe=acento, colbacktitle=acento, coltitle=white,
  fonttitle=\small\sffamily\bfseries, title={#1},
  left=8pt, right=8pt, top=6pt, bottom=6pt, before skip=6pt, after skip=8pt}
\newtcolorbox{usa}{enhanced, breakable, arc=0pt, boxrule=0.5pt,
  colback=azulfondo, colframe=azul, colbacktitle=azul, coltitle=white,
  fonttitle=\footnotesize\sffamily\bfseries, title={LO QUE SE USA},
  left=8pt, right=8pt, top=4pt, bottom=5pt, before skip=6pt, after skip=6pt}
\newtcolorbox{nota}{enhanced, breakable, blanker, left=10pt, top=2pt, bottom=2pt,
  borderline west={1.2pt}{0pt}{azul, dashed}, before skip=6pt, after skip=6pt}

\newcommand{\tema}[4]{\clearpage\phantomsection\pdfbookmark[1]{#4}{tema-#1}%
  {\sffamily\color{acento}\bfseries\large Tema #2}\par\smallskip
  {\LARGE\bfseries #3\par}\vspace{2pt}{\color{acento}\rule{\linewidth}{1.2pt}}\par\bigskip}
\newcommand{\ejercicio}[4]{\par\needspace{10\baselineskip}\bigskip\phantomsection\label{ej-#1}%
  \pdfbookmark[2]{#4}{ej-#1}%
  {\color{acento}\sffamily\bfseries\Huge #1}\hspace{10pt}{\Large\bfseries #2}\par
  \vspace{2pt}{\small\sffamily\color{gris}#3}\par\smallskip}
\newcommand{\parte}[2]{\par\needspace{7\baselineskip}\bigskip
  \noindent\colorbox{azul}{\strut\textcolor{white}{\sffamily\bfseries #1}}\enspace{\large\bfseries #2}\par\nopagebreak\smallskip}
\newcommand{\etiqueta}[1]{{\small\sffamily\bfseries\color{azul}\MakeUppercase{#1}}}
"""


def herramienta(h):
    if h.get('ref'):
        r = REFS.get(h['ref'], {})
        nombre = latex(r.get('larga', h['ref']), en_linea=True)
    else:
        nombre = latex(h['nombre'], en_linea=True)
    return '\\item \\textbf{%s}. %s\n' % (nombre, latex(h['md'], en_linea=True))


def documento(d):
    global REFS
    REFS = d['refs']
    temas, ejercicios = d['temas'], d['ejercicios']
    if not ejercicios:
        raise SystemExit('Aún no hay ejercicios en content/ejercicios.js (el profesor no los ha publicado): no hay nada que imprimir.')
    des = {x['n']: x for x in d['desarrollos']}
    curso = d['curso']
    hoy = datetime.date.today()
    meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
             'septiembre', 'octubre', 'noviembre', 'diciembre']
    fecha = f'{hoy.day} de {meses[hoy.month - 1]} de {hoy.year}'

    o = [PREAMBULO, '\\hypersetup{pdftitle={I3 · Teoría de Integración — desarrollos}}\n',
         '\\begin{document}\n']

    # ---- portada e índice
    o.append(r"""\thispagestyle{empty}
{\sffamily\color{acento}\bfseries %s · %s}\par\medskip
{\Huge\bfseries Interrogación 3}\par\smallskip
{\LARGE Los %d ejercicios de práctica, desarrollados por partes}\par\medskip
{\color{acento}\rule{\linewidth}{1.2pt}}\par\medskip
{\small\color{gris} %s. Generado el %s desde la página de estudio de la I3.}\par\medskip
\begin{tcolorbox}[enhanced, arc=0pt, boxrule=0.5pt, colback=azulfondo, colframe=azul, left=10pt, right=10pt]
\textbf{Cómo leerlo.} Cada ejercicio trae su enunciado y, por cada parte, la \textbf{pregunta}, un recuadro \textbf{«Lo que se usa»} con los teoremas y hechos que intervienen (en una o dos líneas) y el \textbf{desarrollo} paso a paso. Las partes con letra, (a), (b)…, son las del enunciado; cuando el enunciado no trae partes, la división numerada es nuestra.

\smallskip
\textbf{Qué es de quién.} Los enunciados son los del temario y, cuando el temario solo cita el libro, la traducción de Stein--Shakarchi, \emph{Real Analysis}, caps.~3 y 6. Los números de resultados (Teorema 3.11, Corolario 1.5…) son los del Cap.~3; los del Cap.~6 lo dicen («Teorema 1.5 del Cap.~6»). \textbf{Los desarrollos no son del libro ni del profesor}: son una propuesta para estudiar y conviene contrastarlos con la materia.
\end{tcolorbox}
\medskip
{\sffamily\bfseries\color{acento}\large Índice}\par
""" % (escapar(curso['sigla']), escapar(curso['nombre']), len(ejercicios), escapar(curso['documento']), fecha))

    for t in temas:
        o.append('\\needspace{4\\baselineskip}\\smallskip{\\sffamily\\bfseries\\color{acento}(%s)}\\enspace\\textbf{%s}\\par\n'
                 % (t['id'], latex(t['corto'], en_linea=True)))
        for e in [e for e in ejercicios if e['tema'] == t['id']]:
            o.append('{\\small\\hspace*{1.6em}\\hyperref[ej-%d]{%d · %s}\\dotfill\\pageref{ej-%d}\\par}\n'
                     % (e['n'], e['n'], latex(e['titulo'], en_linea=True), e['n']))

    # ---- los temas y sus ejercicios
    for t in temas:
        o.append('\\tema{%s}{(%s) · %s}{%s}{%s}\n' % (
            t['id'], t['id'], escapar(t['fuente']), latex(t['titulo'], en_linea=True),
            escapar('Tema %s · %s' % (t['id'], plano(t['corto'])))))
        for e in [e for e in ejercicios if e['tema'] == t['id']]:
            fuente = escapar(e['fuente']) if e.get('fuente') else 'Enunciado del temario'
            if e.get('puntos'):
                fuente += ' · %d pts' % e['puntos']
            o.append('\\ejercicio{%d}{%s}{%s}{%s}\n' % (
                e['n'], latex(e['titulo'], en_linea=True), fuente,
                escapar('Ejercicio %d · %s' % (e['n'], plano(e['titulo'])))))
            o.append('\\begin{enunciado}{Enunciado}\n%s\n\\end{enunciado}\n' % latex(e['md']))
            if e.get('pista'):
                o.append('\\begin{nota}\\small\\textbf{Indicación del libro.} %s\\end{nota}\n' % latex(e['pista']))

            x = des.get(e['n'])
            if not x:
                continue
            del_enunciado = all(p['et'].startswith('(') for p in x['partes'])
            o.append('\\etiqueta{Estrategia}\\par\\nopagebreak %s\n\n' % latex(x['idea']))
            o.append('{\\small\\itshape\\color{gris} %s}\\par\n' % (
                'Las partes son las del enunciado.' if del_enunciado
                else 'El enunciado no trae partes: la división numerada es nuestra.'))
            for p in x['partes']:
                o.append('\\parte{%s}{%s}\n' % (escapar(p['et']), latex(p['titulo'], en_linea=True)))
                o.append('\\textbf{Pregunta.} %s\n' % latex(p['pregunta']))
                o.append('\\begin{usa}\n\\begin{itemize}[leftmargin=1.1em, itemsep=2pt, topsep=0pt]\n%s\\end{itemize}\n\\end{usa}\n'
                         % ''.join(herramienta(h) for h in p['herramientas']))
                o.append('\\etiqueta{Desarrollo}\\par\\nopagebreak\n')
                o.append('\\begin{enumerate}[label=\\textbf{\\arabic*.}, leftmargin=1.8em, itemsep=5pt]\n%s\\end{enumerate}\n'
                         % ''.join('\\item %s\n' % latex(s) for s in p['pasos']))
                if p.get('nota'):
                    o.append('\\begin{nota}\\small\\textbf{Nota.} %s\\end{nota}\n' % latex(p['nota']))
            if x.get('cierre'):
                o.append('\\medskip\\begin{nota}\\textbf{Para llevarse.} %s\\end{nota}\n' % latex(x['cierre']))

    o.append('\\end{document}\n')
    return ''.join(o)


def compilar(tex, destino):
    if not shutil.which('tectonic'):
        raise SystemExit('Falta tectonic: brew install tectonic')
    with tempfile.TemporaryDirectory() as tmp:
        fuente = os.path.join(tmp, 'desarrollos.tex')
        open(fuente, 'w', encoding='utf-8').write(tex)
        r = subprocess.run(['tectonic', '-X', 'compile', '--outdir', tmp, fuente],
                           capture_output=True, text=True)
        pdf = os.path.join(tmp, 'desarrollos.pdf')
        if r.returncode != 0 or not os.path.exists(pdf):
            print(r.stdout[-4000:], r.stderr[-4000:], sep='\n')
            raise SystemExit('✗ tectonic no pudo compilar (arriba, su salida)')
        avisos = [l for l in (r.stderr or '').splitlines() if 'warning' in l.lower()]
        shutil.copyfile(pdf, destino)
        return avisos


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    destino = os.path.abspath(os.path.expanduser(args[0])) if args else SALIDA
    tex = documento(contenido())
    if '--tex' in sys.argv:
        open(os.path.splitext(destino)[0] + '.tex', 'w', encoding='utf-8').write(tex)
    avisos = compilar(tex, destino)
    paginas = subprocess.run(['pdfinfo', destino], capture_output=True, text=True).stdout if shutil.which('pdfinfo') else ''
    n = re.search(r'Pages:\s+(\d+)', paginas)
    print(f'  ✅ {os.path.relpath(destino, RAIZ) if destino.startswith(RAIZ) else destino}'
          f'{f" — {n.group(1)} páginas" if n else ""}{f", {len(avisos)} avisos de LaTeX" if avisos else ""}')


if __name__ == '__main__':
    main()
