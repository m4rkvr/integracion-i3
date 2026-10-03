#!/bin/bash
# ============================================================
#  I3 · Integración — arranque local
#  Doble clic en Finder, o ./start.command desde la terminal.
#  Hace falta un servidor: con file:// los módulos ES fallan por CORS.
# ============================================================
cd "$(dirname "$0")" || exit 1

# Se puede forzar el puerto:  ./start.command 8791
PUERTO="${1:-8791}"
while lsof -i :"$PUERTO" >/dev/null 2>&1; do PUERTO=$((PUERTO + 1)); done
URL="http://localhost:$PUERTO/"

echo ""
echo "  ✦  I3 · Integración"
echo "  ─────────────────────────────────────────"
echo "  Sirviendo en $URL   (versión Duna: ${URL}duna/)"
echo "  Para parar: Ctrl-C  (o cierra la ventana)"
echo ""

( sleep 1; open "$URL" ) &

# Sin caché: Safari guarda los módulos ES con mucha alegría y, al editar un
# fichero, sigue ejecutando el de antes. Con no-store cada recarga lee del disco.
python3 - "$PUERTO" <<'PY'
import sys, http.server, socketserver

class SinCache(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        del self.headers['If-Modified-Since']
        del self.headers['If-None-Match']
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

    def log_message(self, formato, *args):
        sys.stderr.write("  %s\n" % (formato % args))

puerto = int(sys.argv[1])
socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('127.0.0.1', puerto), SinCache) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        pass
PY
