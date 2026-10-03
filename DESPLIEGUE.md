# Publicar en Cloudflare Pages

Igual que `casino-medida` (ver su `DESPLIEGUE.md` para el detalle), pero con
repo y proyecto propios.

## Qué es, técnicamente

HTML + CSS + JS estáticos. Sin build, sin backend, sin base de datos, sin
cuentas, sin datos de usuario. ~2,8 MB, casi todo MathJax. Las rutas son de
*hash* (`#/materia/1-5`), así que **no hacen falta reglas de reescritura**.

`build.sh` copia a `dist/` solo `index.html css js content vendor _headers duna`
y **falla** si se cuela algo del arnés (`pruebas/`, `*.py`, `*.command`). El
repo puede ser privado; el sitio es público.

## 1. Repositorio en GitHub (privado)

```bash
gh repo create integracion-i3 --private --source=. --remote=origin
git push -u origin main
```

## 2. Conectar Cloudflare (en el navegador: es OAuth)

> **Ojo: Pages, no Workers.** El panel nuevo empuja a crear un *Worker*. Si
> el log del build dice `Executing user deploy command: npx wrangler deploy`
> y la URL acaba en `.workers.dev`, se creó un Worker. La primera vez que
> pasó, ese Worker publicó la raíz del repo **con `.git/` dentro** (el repo
> privado, descargable). Desde entonces `wrangler.jsonc` limita un Worker a
> `dist/`, pero lo correcto es borrar el Worker y crear un proyecto de Pages.

1. <https://dash.cloudflare.com/> → **Workers & Pages** → **Create** →
   pestaña **Pages** → **Connect to Git**.
2. **Connect GitHub** → *Only select repositories* → `integracion-i3`.
3. Configuración del build:

| Campo | Valor |
|---|---|
| Project name | `integracion-i3` (sale en la URL) |
| Production branch | `main` |
| Framework preset | **None** |
| Build command | `bash build.sh` |
| Build output directory | `dist` |

4. **Save and Deploy**. La URL queda en `https://integracion-i3.pages.dev`, y la
   versión Duna en `https://integracion-i3.pages.dev/duna/` (va en el mismo
   `dist/`: no hay que configurar nada más).

## 3. Actualizar

```bash
./pruebas/probar.command    # las siete suites en verde
bash build.sh               # dist/ sale bien
git add -A && git commit -m "…" && git push
```

Cloudflare redespliega solo con cada push a `main`.

## Estado actual

| | |
|---|---|
| Repositorio | <https://github.com/m4rkvr/integracion-i3> (privado, rama `main`) |
| Sitio | <https://integracion-i3.pages.dev> · Duna: `/duna/` |
| Primer despliegue | 2026-10-03, desde el commit `92ca61c` (Pages, no Worker) |
| Verificado | los 79 archivos de `dist/` coinciden por hash con lo publicado; el arnés de pruebas, los PDF y `.git/` no se sirven; las páginas cargan en WebKit sin errores de JavaScript ni desbordes a 390 px |

## Comprobar lo publicado

Mira el **contenido**, no el código de estado (ver las trampas de abajo):

```bash
U=https://integracion-i3.pages.dev
bash build.sh

# 1. cada archivo de dist/ es idéntico al publicado
(cd dist && find . -type f ! -name .DS_Store ! -name _headers ! -name index.html | sort | while read -r f; do
  rel=${f#./}
  [ "$(shasum -a 256 < "$rel")" = "$(curl -sS "$U/$rel" | shasum -a 256)" ] || echo "DIFIERE: $rel"
done)
# (index.html se sirve en / y en /duna/; _headers lo consume Cloudflare y no se publica)
[ "$(shasum -a 256 < dist/index.html)" = "$(curl -sS "$U/" | shasum -a 256)" ] || echo "DIFIERE: /"
[ "$(shasum -a 256 < dist/duna/index.html)" = "$(curl -sS "$U/duna/" | shasum -a 256)" ] || echo "DIFIERE: /duna/"

# 2. lo que NO debe estar devuelve el cuerpo de / (Cloudflare sirve index.html donde no hay nada)
curl -sS "$U/" > /tmp/raiz.html
for r in pruebas/motor.py pruebas/galeria.html start.command build.sh README.md .git/config capitulo_3.pdf; do
  curl -sS "$U/$r" | cmp -s - /tmp/raiz.html && echo "ok, no está: /$r" || echo "¡PUBLICADO!: /$r"
done
```

## Dos trampas al comprobar el sitio publicado

- **Mira el contenido, no el código de estado.** Cloudflare sirve
  `index.html` para cualquier ruta que no existe: un `200` en
  `/pruebas/motor.py` no significa que esté publicado. Si el cuerpo es igual
  al de `/`, el archivo no está.
- **Usa `curl`, no `urllib`.** Cloudflare responde **403** al User-Agent por
  defecto de Python. No es un fallo del sitio.
