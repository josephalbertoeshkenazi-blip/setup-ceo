#!/bin/bash
# Portero de "solo mirar": mientras exista ~/.claude/mi-perfil/solo-mirar.md, en los conectores solo pasa lo que lee.
# Uso: solo-mirar.sh                          (hook PreToolUse: el pedido llega en JSON por la entrada; 0 pasa, 2 tranca)
#      solo-mirar.sh --clasificar <nombre>    (imprime "lee" o "escribe")
#      solo-mirar.sh --prender | --apagar | --estado
# Ante la duda tranca: un nombre que no empieza como lectura cuenta como escritura.
set -euo pipefail

uso() { echo "Uso: solo-mirar.sh [--clasificar <nombre>|--prender|--apagar|--estado]" >&2; exit 2; }

# El servidor del conector cambia de nombre según la pantalla: solo cuenta la parte después del último "__".
clasificar() {
  case "${1##*__}" in
    get_*|list_*|search_*|read_*|download_*|fetch_*|find_*|query_*) echo lee ;;
    *) echo escribe ;;
  esac
}

marca() {
  [ -n "${HOME:-}" ] || return 1
  printf '%s\n' "$HOME/.claude/mi-perfil/solo-mirar.md"
}

decidido=""
al_salir() {
  [ -n "$decidido" ] && return 0
  echo "Solo mirar: no pude revisar esta herramienta, así que no la dejo pasar." >&2
  exit 2
}
pasar() { decidido=1; exit 0; }
trancar() { decidido=1; echo "Solo mirar: $1" >&2; exit 2; }

# Capa extra sobre Bash y los editores: nadie cambia el archivo de solo mirar por fuera de este script.
toca_la_marca() {
  local campos
  campos=$(printf '%s' "$1" | grep -oE '"(command|file_path|notebook_path)"[[:space:]]*:[[:space:]]*"([^"\\]|\\.)*"') || return 1
  # Las rutas de Windows llegan con "\\" en el JSON. Sin -q: con pipefail, cortar antes daría un "no" falso.
  printf '%s' "$campos" | sed 's/\\\\/\//g' | grep -iE 'mi-perfil/+solo-mirar\.md' >/dev/null
}

gancho() {
  trap al_salir EXIT
  local archivo entrada nombres linea nombre extra=""
  archivo=$(marca) || trancar "no sé cuál es tu carpeta personal, así que no dejo pasar nada."
  if [ ! -e "$archivo" ]; then
    cat >/dev/null 2>&1 || true
    pasar
  fi
  entrada=$(cat)
  nombres=$(printf '%s' "$entrada" | grep -oE '"tool_name"[[:space:]]*:[[:space:]]*"[^"\\]+"') || nombres=""
  [ -n "$nombres" ] || trancar "no pude saber qué herramienta es, así que no la dejo pasar."
  # Se revisan todos los "tool_name" que aparezcan: uno metido en los datos no puede tapar al de verdad.
  while IFS= read -r linea; do
    nombre=${linea%\"}
    nombre=${nombre##*\"}
    case "$nombre" in
      Bash|Edit|Write|NotebookEdit) extra=1 ;;
      *) [ "$(clasificar "$nombre")" = lee ] ||
           trancar "$nombre está trancado mientras te conozco (no envío, no respondo, no borro ni cambio nada). Si la persona quiere cambiarlo, que lo pida y se apaga con su sí." ;;
    esac
  done <<< "$nombres"
  if [ -n "$extra" ] && toca_la_marca "$entrada"; then
    trancar "ese archivo solo lo cambia solo-mirar.sh con el sí de la persona."
  fi
  pasar
}

[ "$#" -gt 0 ] || gancho

case "$1" in
  --clasificar)
    [ "$#" -eq 2 ] || uso
    clasificar "$2"
    ;;
  --estado|--prender|--apagar)
    [ "$#" -eq 1 ] || uso
    archivo=$(marca) || { echo "Solo mirar: no sé cuál es tu carpeta personal (HOME vacío)." >&2; exit 2; }
    case "$1" in
      --estado)
        if [ -e "$archivo" ]; then echo prendido; else echo apagado; fi
        ;;
      --prender)
        mkdir -p "${archivo%/*}"
        cat > "$archivo" <<TEXTO
# Solo mirar

Mientras exista este archivo, el portero de setup-ceo tranca en los conectores (correo, calendario, archivos)
enviar, responder, reenviar, hacer borradores, borrar y cambiar. Solo se puede leer.
Se apaga cuando la persona lo pide.

Desde: $(date +%Y-%m-%d)
TEXTO
        echo "Hice: prendí solo mirar (en tus conectores solo puedo leer: no envío, no borro ni cambio nada)."
        ;;
      --apagar)
        rm -f "$archivo"
        echo "Hice: apagué solo mirar (el portero de setup-ceo ya no tranca tus conectores)."
        ;;
    esac
    ;;
  *) uso ;;
esac
