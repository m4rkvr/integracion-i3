#!/usr/bin/env python3
"""El formulario: los resultados de la I3 por número, para tener a mano.

  A. El formulario, en dos columnas: cada resultado numerado (1.1, 1.2…)
     del Cap. 3 que pide el temario y los del Cap. 6, con algunas
     definiciones entre ellos,
     con su enunciado ABREVIADO (content/formulario.js: «lin., ad., mon.»,
     símbolos en vez de palabras), la leyenda de abreviaturas arriba, y
     «Úsalo en»: los
     ejercicios del temario y de las pruebas pasadas que lo usan. Se calcula
     de los datos —los `usa` de cada ejercicio, las herramientas de cada
     desarrollo y las citas de los compactos—, así que no se desincroniza.
  B. Para anotar: los mismos rótulos con renglones en blanco, para escribir
     los enunciados de memoria antes de hacer los ejercicios.

Reusa el conversor, el preámbulo y la compilación de imprimir/desarrollos.py
(tectonic). El PDF NO se publica: queda en la raíz, fuera de git y de dist/.

    python3 imprimir/formulario.py                 # → I3_formulario.pdf
    python3 imprimir/formulario.py ~/Desktop/x.pdf # a otra ruta
    python3 imprimir/formulario.py --tex           # deja también el .tex al lado
"""

import datetime, math, os, re, shutil, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
sys.path.insert(0, os.path.join(RAIZ, 'pruebas'))
sys.path.insert(0, AQUI)
import motor  # noqa: E402
import desarrollos as base  # noqa: E402  el conversor, el preámbulo y tectonic

SALIDA = os.path.join(RAIZ, 'I3_formulario.pdf')
RENGLON = 9  # mm entre renglones de la versión para anotar

SONDA = r"""
var refs = {};
REFS.forEach(function (e, id) {
  refs[id] = { larga: etiquetaRef(id), kind: e.bloque.t === 'def' ? 'def' : (e.bloque.kind || ''), num: e.bloque.num || '',
               nombre: e.bloque.nombre || '', sigla: e.bloque.sigla || '', seccion: e.parte.seccion.id };
});
var secciones = SECCIONES.map(function (s) { return { id: s.id, num: s.num, titulo: s.titulo, cap: s.cap || 0 }; });
return JSON.stringify({ curso: CURSO, formulario: FORMULARIO, especies: ESPECIES, abreviaturas: ABREVIATURAS,
  secciones: secciones, refs: refs,
  ejercicios: EJERCICIOS, desarrollos: DESARROLLOS, pasadas: PASADAS, pruebas: PRUEBAS, citas: CITAS });
"""

def contenido():
    d = motor.correr(SONDA, {
        'content/index.js': ['REFS', 'SECCIONES', 'etiquetaRef'],
        'content/temario.js': ['CURSO'],
        'content/formulario.js': ['FORMULARIO', 'ESPECIES', 'ABREVIATURAS'],
        'content/ejercicios.js': ['EJERCICIOS'],
        'content/desarrollos.js': ['DESARROLLOS'],
        'content/pasadas.js': ['PASADAS', 'PRUEBAS'],
        'content/memoria.js': ['CITAS'],
    }, 'bundle_imprimir_formulario.js')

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


def usos(d):
    """ref → [(grupo, número, ejercicio)] de los ejercicios que lo usan, en
    orden: primero los del temario (('Ej', '4', 'ej:4')), luego los pasados
    (('I2·21', 'P1a', 'pp:i2-2021-p1a'))."""
    pruebas = {p['id']: p for p in d['pruebas']}
    orden, sigla, uso = [], {}, {}

    def anotar(item, ref):
        if ref:
            uso.setdefault(ref, set()).add(item)

    for e in d['ejercicios']:
        k = 'ej:%d' % e['n']
        orden.append(k)
        sigla[k] = ('Ej', str(e['n']))
        for u in e.get('usa') or []:
            anotar(k, u)
    for x in d['desarrollos']:
        for p in x['partes']:
            for h in p['herramientas']:
                anotar('ej:%d' % x['n'], h.get('ref'))
    for p in d['pasadas']:
        k = 'pp:' + p['id']
        orden.append(k)
        parte = (p.get('parte') or '').strip('()')
        sigla[k] = (pruebas[p['prueba']]['sigla'], p['num'] + parte)
        for u in p.get('usa') or []:
            anotar(k, u)
        for q in p['des']['partes']:
            for h in q['herramientas']:
                anotar(k, h.get('ref'))
    for c in d['citas']:
        for k in c['en']:
            anotar(k, c.get('ref'))
    return {ref: [sigla[k] + (k,) for k in orden if k in ks] for ref, ks in uso.items()}


def lista_usos(en, E, enlazar=None):
    """[('Ej','4','ej:4'), ('Ej','6','ej:6'), ('I2·21','P1a',…)] → «Ej 4, 6; I2·21 P1a»:
    cada grupo de una pieza (no se corta en «I2·21 | P1a»). Con `enlazar`
    (ejercicio → etiqueta de LaTeX), cada número lleva a su desarrollo: así
    lo usa la memoria, que trae los ejercicios en el mismo PDF."""
    grupos = {}
    for g, k, item in en:
        num = '\\hyperref[%s]{%s}' % (enlazar(item), E(k)) if enlazar else E(k)
        grupos.setdefault(g, []).append(num)
    return '; '.join('\\mbox{%s~%s}' % (E(g), ', '.join(ks)) for g, ks in grupos.items())


def rotulo(x, r, especies, E, L):
    """«Teo. 3.11» en color y «(TFC)» al lado: el nombre abreviado del
    formulario, o la sigla, o el nombre de la materia. Una definición es
    «Def.» y su nombre."""
    cab = especies[r['kind']] + (' ' + r['num'] if r['num'] else '')
    n = x.get('nombre') or r['sigla'] or r['nombre']
    nombre = ' (%s)' % L(n, en_linea=True) if n else ''
    return '\\textcolor{acento}{\\textbf{%s}}\\textbf{%s}' % (E(cab), nombre)


def largo(md):
    """Lo que ocupa escrito a mano, en caracteres: cada comando de TeX es un símbolo."""
    t = re.sub(r'\\[A-Za-z]+', '#', md)
    return len(re.sub(r'\s+', ' ', re.sub(r'[*`$\\{}^_]', '', t)).strip())


def leyenda(abreviaturas, E, L):
    """El recuadro de abreviaturas: «lin. lineal: …», en dos columnas."""
    filas = []
    for a in abreviaturas:
        abr = L(a['abr'], en_linea=True) if a['abr'].startswith('$') else E(a['abr'])
        filas.append('\\abrev{%s}{%s}' % (abr, L(a['dice'], en_linea=True)))
    return ('\\begin{leyenda}\n\\begin{multicols}{2}\n' + '\n'.join(filas)
            + '\n\\end{multicols}\n\\end{leyenda}\n')


EXTRA = r"""
\usepackage{multicol}
\setlength{\columnsep}{18pt}
\setlength{\columnseprule}{0.3pt}
\renewcommand{\columnseprulecolor}{\color{gris!40}}
\newcommand{\seccionF}[2]{\par\needspace{6\baselineskip}\medskip
  \noindent{\sffamily\bfseries\color{acento}\S#1}\enspace{\sffamily\bfseries #2}\par\nopagebreak
  \vspace{-2pt}{\color{acento}\rule{\linewidth}{0.5pt}}\par\nopagebreak\smallskip}
\newcommand{\resultado}[3]{\par\needspace{3\baselineskip}\noindent #1. #2\par#3\smallskip}
\newcommand{\usalo}[1]{{\scriptsize\sffamily\color{gris}\noindent Úsalo en: #1\par}}
\newcommand{\pista}[1]{\quad{\small\itshape\color{gris}#1}}
% La leyenda de abreviaturas: cada una en negrita, con su sangría francesa.
\newtcolorbox{leyenda}{enhanced, breakable, colback=azulfondo, colframe=azul!35, boxrule=0.5pt,
  arc=2pt, left=8pt, right=8pt, top=5pt, bottom=4pt, fontupper=\footnotesize,
  title={\sffamily\bfseries\footnotesize Abreviaturas y símbolos}, coltitle=azul,
  colbacktitle=azulfondo, titlerule=0pt, toptitle=2pt, bottomtitle=0pt}
\newcommand{\abrev}[2]{\par\noindent\hangindent=1.2em\hangafter=1\textbf{#1}\enspace #2\par}
% Renglones para escribir a mano: sin \parskip, el \baselineskip es la
% distancia exacta de una raya a la siguiente (y del rótulo a la primera).
\newcommand{\renglon}{\noindent\textcolor{gris!45}{\rule{\linewidth}{0.35pt}}\par}
\newenvironment{renglones}{\par\nopagebreak\begingroup\setlength{\parskip}{0pt}\setlength{\baselineskip}{%(mm)smm}}{\endgroup}
"""


def extra():
    """Lo que el formulario añade al preámbulo (también lo usa la memoria)."""
    return EXTRA.replace('%(mm)s', str(RENGLON))


def titulo_seccion(s, L):
    """«Derivación de la integral»; las del Cap. 6 lo dicen."""
    t = L(s['titulo'], en_linea=True)
    return t + (' · Cap.~%d' % s['cap'] if s.get('cap') else '')


def cuerpo(d, enlazar=None):
    """El formulario en sí: la leyenda y los resultados en dos columnas, por
    sección, con «Úsalo en». Lo usan este PDF y la primera parte de la memoria."""
    L, E = base.latex, base.escapar
    refs, uso = d['refs'], usos(d)
    secciones = {s['id']: s for s in d['secciones']}
    o = [leyenda(d['abreviaturas'], E, L) + '\\medskip\n', '\\begin{multicols}{2}\\small\n']
    actual = None
    for x in d['formulario']:
        r = refs[x['ref']]
        if r['seccion'] != actual:
            actual = r['seccion']
            s = secciones[actual]
            o.append('\\seccionF{%s}{%s}\n' % (s['num'], titulo_seccion(s, L)))
        en = uso.get(x['ref'], [])
        linea = '\\usalo{%s}' % lista_usos(en, E, enlazar) if en else ''
        o.append('\\resultado{%s}{%s}{%s}\n' % (rotulo(x, r, d['especies'], E, L), L(x['md'], en_linea=True), linea))
    o.append('\\end{multicols}\n')
    return ''.join(o)


def documento(d):
    base.REFS = {k: {'larga': v['larga']} for k, v in d['refs'].items()}
    L, E = base.latex, base.escapar
    refs = d['refs']
    secciones = {s['id']: s for s in d['secciones']}
    curso = d['curso']
    hoy = datetime.date.today()
    meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
             'septiembre', 'octubre', 'noviembre', 'diciembre']
    fecha = f'{hoy.day} de {meses[hoy.month - 1]} de {hoy.year}'
    numerados = sum(1 for x in d['formulario'] if refs[x['ref']]['num'])
    defs = sum(1 for x in d['formulario'] if refs[x['ref']]['kind'] == 'def')

    pre = base.PREAMBULO.replace('desarrollos de los ejercicios', 'formulario: los resultados de la I3')
    o = [pre, extra(), '\\hypersetup{pdftitle={I3 · Teoría de Integración — formulario}}\n', '\\begin{document}\n']

    # ---------------------------------------------------------------- A. el formulario
    o.append(r"""\thispagestyle{empty}
{\sffamily\color{acento}\bfseries %s · %s}\par\smallskip
{\huge\bfseries Formulario · Interrogación 3}\par\smallskip
{\large Los %d resultados numerados del temario —Cap.~3 y Cap.~6 de Stein--Shakarchi—, por número, y %d definiciones}\par\smallskip
{\color{acento}\rule{\linewidth}{1.2pt}}\par
{\footnotesize\color{gris} Enunciados abreviados (ver el recuadro), completos en sus hipótesis; los números son los del libro (los de la §5 son del Cap.~6). La §4 del Cap.~3, curvas rectificables, no entra en la I3. «Úsalo en» remite a los ejercicios del temario (Ej) y de las pruebas pasadas (I2·20, Ex·21…). Al final, la misma lista para anotar de memoria. Generado el %s.}\par\medskip
""" % (E(curso['sigla']), E(curso['nombre']), numerados, defs, fecha))
    o.append(cuerpo(d))

    # ---------------------------------------------------------------- B. para anotar
    o.append('\\clearpage\n{\\sffamily\\color{acento}\\bfseries Para anotar}\\par\\smallskip\n'
             '{\\Large\\bfseries Escribe cada enunciado de memoria}\\par\\smallskip\n'
             '{\\color{acento}\\rule{\\linewidth}{1.2pt}}\\par\n'
             '{\\footnotesize\\color{gris} Antes de hacer los ejercicios: el enunciado completo, con todas sus hipótesis. Con las abreviaturas del recuadro de la p.~1, para ahorrar tinta. Después, compáralo con la primera parte. En gris, una pista donde el resultado no tiene nombre.}\\par\\medskip\n')
    actual = None
    for x in d['formulario']:
        r = refs[x['ref']]
        # Tantos renglones como pide el enunciado abreviado (unos 45 símbolos por renglón escrito a mano).
        n = max(2, math.ceil(largo(x['md']) / 45))
        alto = n * RENGLON + 10
        if r['seccion'] != actual:
            actual = r['seccion']
            s = secciones[actual]
            # El título de la sección no se queda solo al pie: pide sitio para él y su primer resultado.
            o.append('\\par\\needspace{%dmm}\\seccionF{%s}{%s}\n'
                     % (alto + 16, s['num'], titulo_seccion(s, L)))
        pista = '\\pista{%s}' % L(x['pista'], en_linea=True) if x.get('pista') else ''
        o.append('\\par\\needspace{%dmm}\\noindent %s%s\n\\begin{renglones}%s\\end{renglones}\\medskip\n'
                 % (alto, rotulo(x, r, d['especies'], E, L), pista, '\\renglon' * n))

    o.append('\\end{document}\n')
    return ''.join(o)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    destino = os.path.abspath(os.path.expanduser(args[0])) if args else SALIDA
    tex = documento(contenido())
    if '--tex' in sys.argv:
        open(os.path.splitext(destino)[0] + '.tex', 'w', encoding='utf-8').write(tex)
    avisos = base.compilar(tex, destino)
    paginas = subprocess.run(['pdfinfo', destino], capture_output=True, text=True).stdout if shutil.which('pdfinfo') else ''
    n = re.search(r'Pages:\s+(\d+)', paginas)
    print(f'  ✅ {os.path.relpath(destino, RAIZ) if destino.startswith(RAIZ) else destino}'
          f'{f" — {n.group(1)} páginas" if n else ""}{f", {len(avisos)} avisos de LaTeX" if avisos else ""}')


if __name__ == '__main__':
    main()
