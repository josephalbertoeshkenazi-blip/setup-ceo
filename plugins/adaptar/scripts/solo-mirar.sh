#!/bin/bash
# Portero de "solo mirar": mientras exista ~/.claude/mi-perfil/solo-mirar.md, en los conectores solo pasa lo que lee.
# Uso: solo-mirar.sh                          (hook PreToolUse: el pedido llega en JSON por la entrada; 0 pasa, 2 tranca)
#      solo-mirar.sh --clasificar <nombre>    (imprime "lee" o "escribe")
#      solo-mirar.sh --prender | --apagar | --estado
# Ante la duda tranca: un nombre que no anuncia una lectura limpia cuenta como escritura.
# El matcher de hooks/hooks.json repite la regla de clasificar(); la prueba compara los dos nombre por nombre.
set -euo pipefail

uso() { echo "Uso: solo-mirar.sh [--clasificar <nombre>|--prender|--apagar|--estado]" >&2; exit 2; }

# El servidor del conector cambia de nombre según la pantalla: solo cuenta la parte después del último "__".
clasificar() {
  case "${1##*__}" in
    # Una mayúscula o una palabra de cambio anula cualquier "get_" o "_search".
    *[[:upper:]]*|*create*|*update*|*delete*|*insert*|*upsert*|*execute*|*send*|*write*|*remove*|*reply*|*forward*|*archive*|*trash*|*replace*|*mark*|*move*|*share|*share[_-]*) echo escribe ;;
    # Microsoft 365 nombra al revés: outlook_email_search, sharepoint_search.
    get[_-]*|list[_-]*|search[_-]*|read[_-]*|download[_-]*|fetch[_-]*|find[_-]*|*[_-]search) echo lee ;;
    *) echo escribe ;;
  esac
}

marca() {
  [ -n "${HOME:-}" ] || return 1
  printf '%s\n' "$HOME/.claude/mi-perfil/solo-mirar.md"
}
# Un enlace roto también cuenta: ante la duda, prendido.
prendido() { [ -e "$1" ] || [ -L "$1" ]; }

decidido=""
al_salir() {
  [ -n "$decidido" ] && return 0
  echo "Solo mirar: no pude revisar esta herramienta, así que no la dejo pasar." >&2
  exit 2
}
pasar() { decidido=1; exit 0; }
trancar() { decidido=1; echo "Solo mirar: $1" >&2; exit 2; }

# Los comandos y las rutas del pedido, sin el escape del JSON ("\\" de Windows pasa a "/", "\n" a ";").
ordenes() {
  local campos
  campos=$(printf '%s' "$1" | grep -oE '"(command|file_path|notebook_path)"[[:space:]]*:[[:space:]]*"([^"\\]|\\.)*"') || return 1
  printf '%s\n' "$campos" | sed -e 's/\\\\/\//g' -e 's/\\n/;/g' -e 's/\\t/ /g' -e 's/\\"/"/g'
}

# Capa extra sobre Bash, PowerShell y los editores: nadie toca el archivo de solo mirar (ni borra o mueve su
# carpeta) por fuera de este script.
BORRA='(^|[^[:alnum:]_.-])(rm|mv|rmdir|remove-item|move-item)[[:space:]](.*[^[:alnum:]_.-])?mi-perfil(/+\*?)?($|[^[:alnum:]_./*-])'
toca_la_marca() {
  local texto
  texto=$(ordenes "$1") || return 1
  # Sin -q: con pipefail, cortar antes daría un "no" falso.
  printf '%s\n' "$texto" | grep -iE 'mi-perfil/+solo-mirar\.md' >/dev/null && return 0
  printf '%s\n' "$texto" | tr ';&|' '\n\n\n' | grep -iE "$BORRA" >/dev/null
}

# Latido: cuando corre "solo-mirar.sh --estado" con la herramienta Bash, el portero anota que está cargado en esta
# sesión y con qué modo de permisos. Lo lee comprobar-solo-mirar.sh. Si algo falla aquí, no tranca nada.
latido() {
  local modo carpeta=${2%/*}
  printf '%s' "$1" | grep -E '"tool_name"[[:space:]]*:[[:space:]]*"(Bash|PowerShell)"' >/dev/null 2>&1 || return 0
  ordenes "$1" 2>/dev/null | grep -E "solo-mirar\.sh[\"']?[[:space:]]+--estado" >/dev/null 2>&1 || return 0
  modo=$(printf '%s' "$1" | grep -oE '"permission_mode"[[:space:]]*:[[:space:]]*"[A-Za-z]+"' 2>/dev/null) || modo=""
  modo=${modo%%$'\n'*}
  modo=${modo%\"}
  modo=${modo##*\"}
  { mkdir -p "$carpeta" && printf '%s %s\n' "$(date +%s)" "${modo:-desconocido}" > "$carpeta/.portero-visto"; } 2>/dev/null || true
}

gancho() {
  trap al_salir EXIT
  local archivo entrada nombres linea nombre extra=""
  archivo=$(marca) || trancar "no sé cuál es tu carpeta personal, así que no dejo pasar nada."
  entrada=$(cat 2>/dev/null) || entrada=""
  if ! prendido "$archivo"; then
    latido "$entrada" "$archivo" || true
    pasar
  fi
  nombres=$(printf '%s' "$entrada" | grep -oE '"tool_name"[[:space:]]*:[[:space:]]*"[^"\\]+"') || nombres=""
  [ -n "$nombres" ] || trancar "no pude saber qué herramienta es, así que no la dejo pasar."
  # Se revisan todos los "tool_name" que aparezcan: uno metido en los datos no puede tapar al de verdad.
  while IFS= read -r linea; do
    nombre=${linea%\"}
    nombre=${nombre##*\"}
    case "$nombre" in
      Bash|PowerShell|Edit|Write|NotebookEdit) extra=1 ;;
      *) [ "$(clasificar "$nombre")" = lee ] ||
           trancar "$nombre está trancado mientras te conozco (no envío, no respondo, no borro ni cambio nada). Si la persona quiere cambiarlo, que lo pida y se apaga con su sí." ;;
    esac
  done <<< "$nombres"
  if [ -n "$extra" ] && toca_la_marca "$entrada"; then
    trancar "ese archivo solo lo cambia solo-mirar.sh con el sí de la persona."
  fi
  latido "$entrada" "$archivo" || true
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
        if prendido "$archivo"; then echo prendido; else echo apagado; fi
        ;;
      --prender)
        if [ -L "$archivo" ] || { [ -e "$archivo" ] && [ ! -f "$archivo" ]; }; then
          echo "Solo mirar: $archivo no es un archivo normal (es un enlace o una carpeta). No lo toco." >&2
          exit 2
        fi
        mkdir -p "${archivo%/*}"
        [ -f "$archivo" ] || cat > "$archivo" <<TEXTO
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
