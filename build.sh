#!/bin/bash
# ============================================================
#  build.sh — prepara dist/ con lo que se publica, y nada más
#
#  No compila nada: no hay Node, ni npm, ni dependencias. Solo COPIA,
#  y existe por una razón: el repositorio es privado y el sitio es
#  público. Sin este filtro, el arnés de pruebas y el arranque local
#  quedarían servidos en URLs adivinables (/pruebas/motor.py).
#
#  Lo usa Cloudflare Pages:
#     Build command:           bash build.sh
#     Build output directory:  dist
#
#  En local, `bash build.sh` deja el resultado en dist/ para mirar qué
#  se va a publicar antes de subirlo.
# ============================================================

set -euo pipefail
cd "$(dirname "$0")"

# Lo que necesita el sitio. Una carpeta nueva va aquí, o el sitio
# publicado se quedará sin ella y en local no se notará.
# `duna/` es la versión Duna, servida en /duna/: importa ../js, ../content y
# ../vendor, así que solo funciona publicada junto al resto.
PARTES=(index.html css js content vendor _headers duna)

rm -rf dist
mkdir -p dist

for parte in "${PARTES[@]}"; do
  if [ ! -e "$parte" ]; then
    echo "  ✗ falta '$parte' — el sitio no funcionaría sin ello" >&2
    exit 1
  fi
  cp -R "$parte" dist/
done

find dist -name '.DS_Store' -delete

# Que no se cuele el arnés de pruebas por ningún camino.
COLADOS=$(find dist \( -type d -name pruebas -o -name 'probar*' -o -name 'bundle*.js' \
                     -o -name '*.py' -o -name '*.command' \) -print)
if [ -n "$COLADOS" ]; then
  echo "  ✗ dist/ contiene el arnés de pruebas o el arranque local" >&2
  echo "$COLADOS" >&2
  exit 1
fi

echo "  ✅ dist/ listo — $(du -sh dist | cut -f1), $(find dist -type f | wc -l | tr -d ' ') archivos"
echo "     incluye /duna/ (la versión Duna)"
echo "     (fuera: pruebas/, start.command, build.sh, README.md, DESPLIEGUE.md)"
