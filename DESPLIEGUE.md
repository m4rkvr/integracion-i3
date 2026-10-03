# Publicar en Cloudflare Pages

Igual que `casino-medida` (ver su `DESPLIEGUE.md` para el detalle), pero con
repo y proyecto propios.

## Qué es, técnicamente

HTML + CSS + JS estáticos. Sin build, sin backend, sin base de datos, sin
cuentas, sin datos de usuario. ~2,3 MB, casi todo MathJax. Las rutas son de
*hash* (`#/materia/1-5`), así que **no hacen falta reglas de reescritura**.

`build.sh` copia a `dist/` solo `index.html css js content vendor _headers`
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
./pruebas/probar.command    # las seis suites en verde
bash build.sh               # dist/ sale bien
git add -A && git commit -m "…" && git push
```

Cloudflare redespliega solo con cada push a `main`.

## Dos trampas al comprobar el sitio publicado

- **Mira el contenido, no el código de estado.** Cloudflare sirve
  `index.html` para cualquier ruta que no existe: un `200` en
  `/pruebas/motor.py` no significa que esté publicado. Si el cuerpo es igual
  al de `/`, el archivo no está.
- **Usa `curl`, no `urllib`.** Cloudflare responde **403** al User-Agent por
  defecto de Python. No es un fallo del sitio.
