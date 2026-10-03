#!/usr/bin/env python3
"""Comprobaciones estáticas: lo que se ve leyendo los archivos, sin ejecutar.

Para las DOS apps (la clásica, `index.html` + `js/app.js`, y la de Duna,
`duna/index.html` + `duna/js/app.js`):

  1. Ningún módulo guarda nada: ni localStorage, ni sessionStorage, ni
     cookies, ni IndexedDB. Es una promesa de la página (ver README).
  2. Todo import con nombre existe como export en el módulo de destino, y
     ningún módulo exporta un `let` (el enlazador de las pruebas copia el
     valor al cargar: un `let` exportado que luego cambia mentiría).
  3. En content/ no hay `${`: los textos son String.raw sin interpolación, y
     un `${` ahí se comería un trozo de fórmula sin avisar. Y ninguna cadena
     entre comillas lleva `\`: fuera de String.raw, JavaScript se come la
     barra sin avisar (`'$L^1(\R^d)$'` pinta R^d; `'\nearrow'`, un salto de
     línea y «earrow»).
  4. Toda clase que pinta el JS ALCANZABLE desde cada app tiene al menos una
     regla en el CSS de ESA app (Duna re-viste los bloques de
     js/views/bloques.js: sus clases tienen que existir en duna/css). Las
     que se construyen con `${…}` (k-${b.kind}) se comprueban por prefijo.
  5. Todo lo que enlazan los dos index.html y cada hoja (url(), fuentes)
     existe en disco, resuelto desde el sitio de cada archivo.
  6. El bloque de macros de MathJax es IDÉNTICO en los dos index.html:
     pintan el mismo contenido.

    python3 pruebas/probar_modulos.py
"""

import os, re, sys, glob

SP = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(SP)
sys.path.insert(0, SP)
import motor


def leer(p):
    return open(os.path.join(RAIZ, p), encoding='utf-8').read()


def archivos(patron):
    return sorted(os.path.relpath(p, RAIZ) for p in glob.glob(os.path.join(RAIZ, patron), recursive=True))


def hojas_de(html):
    """Las hojas de estilo que enlaza un HTML, resueltas desde su carpeta: el CSS
    de una app es el que ESA app carga (Duna carga también ../css/figuras.css)."""
    base = os.path.dirname(html)
    hrefs = re.findall(r'<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"', leer(html))
    return [os.path.normpath(os.path.join(base, h)) for h in hrefs if not re.match(r'^[a-z]+:', h)]


APPS = [
    {'nombre': 'clásica', 'html': 'index.html', 'entrada': 'js/app.js', 'css': hojas_de('index.html')},
    {'nombre': 'duna', 'html': 'duna/index.html', 'entrada': 'duna/js/app.js', 'css': hojas_de('duna/index.html')},
]
JS = sorted(set(archivos('js/**/*.js') + archivos('content/**/*.js') + archivos('duna/js/**/*.js')))
fallos = []

# 1 ---------------------------------------------------------------- nada se guarda
for f in JS:
    for prohibido in ('localStorage', 'sessionStorage', 'document.cookie', 'indexedDB'):
        if prohibido in leer(f):
            fallos.append(f'{f}: usa {prohibido}')

# 2 ---------------------------------------------------------------- imports y exports
IMPORT = re.compile(r"""^\s*import\s+(?P<que>[^;]*?)\s+from\s*['"](?P<de>[^'"]+)['"]""", re.M | re.S)
EXPORTA = re.compile(r"^\s*export\s+(?:const|let|var|function|async function|class)\s+([A-Za-z_$][\w$]*)", re.M)
for f in JS:
    src = leer(f)
    if re.search(r'^\s*export\s+let\s', src, re.M):
        fallos.append(f'{f}: exporta un `let` (usa una función que lo devuelva)')
    for m in IMPORT.finditer(src):
        destino = os.path.normpath(os.path.join(os.path.dirname(f), m.group('de')))
        if not os.path.exists(os.path.join(RAIZ, destino)):
            fallos.append(f'{f}: importa {m.group("de")}, que no existe')
            continue
        dsrc = leer(destino)
        exports = set(EXPORTA.findall(dsrc))
        tiene_default = re.search(r'^\s*export\s+default\s', dsrc, re.M)
        que = m.group('que')
        suelto = que.split('{')[0].strip().rstrip(',').strip()
        if suelto and not suelto.startswith('*') and not tiene_default:
            fallos.append(f'{f}: import por defecto de {destino}, que no tiene export default')
        llaves = re.search(r"\{(.*)\}", que, re.S)
        for parte in (llaves.group(1).split(',') if llaves else []):
            nombre = parte.strip().split(' as ')[0].strip()
            if nombre and nombre not in exports:
                fallos.append(f'{f}: importa {{{nombre}}} de {destino}, que no lo exporta')

# 3 ---------------------------------------------------------------- ${ en el contenido
for f in archivos('content/**/*.js'):
    if 'String.raw' not in leer(f):
        continue                        # index.js es código, no texto
    for i, linea in enumerate(leer(f).split('\n'), 1):
        if '${' in linea:
            fallos.append(f'{f}:{i}: "${{" dentro de un texto — se interpolaría')


def sin_plantillas(src):
    """El código sin comentarios /* */ ni plantillas `…`, CONSERVANDO los saltos
    de línea (para que los números de línea sigan valiendo)."""
    blanco = lambda m: re.sub(r'[^\n]', ' ', m.group(0))
    src = re.sub(r'/\*[\s\S]*?\*/', blanco, src)
    return re.sub(r'`[^`]*`', blanco, src)


for f in archivos('content/**/*.js'):
    codigo = sin_plantillas(leer(f))
    for m in re.finditer(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"", codigo):
        if '\\' in m.group(0):
            linea = codigo[:m.start()].count('\n') + 1
            fallos.append(f'{f}:{linea}: cadena con «\\» fuera de String.raw ({m.group(0)[:50]}): JavaScript se come la barra')

# 4 ---------------------------------------------------------------- clases con CSS, por app
def clases_de(archivo):
    src = leer(archivo)
    usadas = []
    for attr in re.findall(r'class="([^"]*)"', src):
        limpio = re.sub(r"\$\{[^}]*\?\s*'\s*([\w-]+)'\s*:\s*''\s*\}", r' \1', attr)
        usadas += limpio.split()
    usadas += re.findall(r"classList\.(?:add|remove|toggle|contains)\('([\w-]+)'", src)
    usadas += [c for v in re.findall(r"\.className\s*=\s*'([^']+)'", src) for c in v.split()]
    return usadas


for app in APPS:
    reglas = '\n'.join(leer(c) for c in app['css'])
    clases_css = set(re.findall(r'\.([A-Za-z_][\w-]*)', re.sub(r'/\*[\s\S]*?\*/', '', reglas)))
    modulos = [m for m in motor.orden(app['entrada']) if m.endswith('.js') and not m.startswith('content/')]
    vistas = {}
    for f in modulos + [app['html']]:
        for tok in clases_de(f):
            vistas.setdefault(tok, f)
    for tok, f in sorted(vistas.items()):
        if '${' in tok:
            prefijo = tok.split('${')[0]
            if prefijo and not any(c.startswith(prefijo) for c in clases_css):
                fallos.append(f'[{app["nombre"]}] {f}: la clase dinámica "{tok}" no tiene reglas con el prefijo "{prefijo}"')
            continue
        if tok not in clases_css:
            fallos.append(f'[{app["nombre"]}] {f}: la clase "{tok}" no tiene CSS en las hojas que carga esa app')
    app['n_clases'] = len(vistas)
    app['n_modulos'] = len(modulos)

# 5 ---------------------------------------------------------------- lo enlazado existe
for app in APPS:
    html = leer(app['html'])
    base = os.path.dirname(app['html'])
    for ref in re.findall(r'(?:href|src)="([^"#]+)"', html):
        if re.match(r'^[a-z]+:', ref) or ref.startswith('../#') or ref == '../':
            continue                    # data:, https:, y el enlace a la otra versión
        if not os.path.exists(os.path.normpath(os.path.join(RAIZ, base, ref))):
            fallos.append(f'{app["html"]} enlaza {ref}, que no existe')
    for c in app['css']:
        for ref in re.findall(r'url\((?![\'"]?data:)([^)]+)\)', leer(c)):
            ref = ref.strip('\'"')
            if ref.startswith('%23') or ref.startswith('#'):
                continue                # url(#filtro) dentro de un SVG en data URI
            if not os.path.exists(os.path.normpath(os.path.join(RAIZ, os.path.dirname(c), ref))):
                fallos.append(f'{c} carga {ref}, que no existe')

# 6 ---------------------------------------------------------------- macros idénticas
def macros(p):
    m = re.search(r'macros:\s*\{([\s\S]*?)\n\s*\}', leer(p))
    return re.sub(r'\s+', '', m.group(1)) if m else None


if macros(APPS[0]['html']) is None or macros(APPS[0]['html']) != macros(APPS[1]['html']):
    fallos.append('las macros de MathJax de index.html y duna/index.html no coinciden')

for app in APPS:
    print(f'módulos [{app["nombre"]}]: {app["n_modulos"]} módulos, {app["n_clases"]} clases, {len(app["css"])} hojas')
for f in fallos:
    print('  FALLO', f)
print('OK' if not fallos else f'{len(fallos)} FALLOS')
sys.exit(0 if not fallos else 1)
