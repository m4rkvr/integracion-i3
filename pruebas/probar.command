#!/bin/bash
# ============================================================
#  Las siete suites (tres de la versión clásica, tres de la de Duna y la de
#  las figuras interactivas, que sirve a las dos).
#  Doble clic en Finder, o ./pruebas/probar.command
#  Sale con código 1 si alguna falla.
# ============================================================
cd "$(dirname "$0")/.." || exit 1

fallo=0
for suite in probar_modulos probar_contenido probar_figuras probar_vistas probar_duna_escena probar_duna_sonido probar_duna_vistas; do
  echo ""
  echo "── $suite"
  python3 "pruebas/$suite.py" || fallo=1
done

echo ""
if [ $fallo -eq 0 ]; then echo "  ✅ todo en verde"; else echo "  ✗ hay fallos"; fi
exit $fallo
