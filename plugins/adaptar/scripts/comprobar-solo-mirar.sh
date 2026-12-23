#!/bin/bash
# Revisa los candados de "solo mirar" antes de leer un conector. No usa la red ni cambia nada tuyo.
# Uso: comprobar-solo-mirar.sh <correo|calendario|archivos>   (por la entrada: los nombres de las herramientas
# del conector que Claude ve, uno por línea). Escribe líneas CHEQUEO y al final RESULTADO; sale 0 en ambos casos.
set -euo pipefail

uso() { echo "Uso: comprobar-solo-mirar.sh <correo|calendario|archivos>  (herramientas por la entrada, una por línea)" >&2; exit 2; }
[ "$#" -eq 1 ] || uso
conector=$1
case "$conector" in correo|calendario|archivos) ;; *) uso ;; esac

aqui="$(cd "$(dirname "$0")" && pwd)"
portero="$aqui/solo-mirar.sh"
resultado=leer

# chequeo <id> <ok|falla|pendiente> <detalle>. Solo "falla" impide leer.
chequeo() {
  echo "CHEQUEO id=$1 estado=$2 detalle=$3"
  if [ "$2" = falla ]; then resultado=no-leer; fi
}

# 1. Las herramientas de escritura que Claude todavía ve.
total=0
escriben=""
parece_correo=""
de_correo='(email|mail).*search|search.*(email|mail|message|thread)|get_message|get_thread|get_email|list_messages'
while IFS= read -r nombre || [ -n "$nombre" ]; do
  nombre=${nombre//$'\r'/}
  nombre=${nombre#"${nombre%%[![:space:]]*}"}
  nombre=${nombre%"${nombre##*[![:space:]]}"}
  [ -n "$nombre" ] || continue
  total=$((total + 1))
  corto=${nombre##*__}
  shopt -s nocasematch
  if [[ "$corto" =~ $de_correo ]]; then parece_correo=1; fi
  shopt -u nocasematch
  clase=$("$BASH" "$portero" --clasificar "$nombre" </dev/null) || clase=escribe
  if [ "$clase" != lee ]; then escriben="${escriben:+$escriben, }$nombre"; fi
done

if [ "$total" -eq 0 ]; then
  chequeo bloqueado-en-claude falla "no me llegó ninguna herramienta del conector, así que no puedo revisarlo"
elif [ -z "$escriben" ]; then
  chequeo bloqueado-en-claude ok "no veo ninguna herramienta que escriba"
elif [ "$conector" = correo ]; then
  chequeo bloqueado-en-claude falla "todavía veo herramientas que escriben (ponlas en Blocked en claude.ai): $escriben"
else
  chequeo bloqueado-en-claude pendiente "no están en Blocked en claude.ai; las frena el portero (si está cargado)"
fi

if [ "$conector" = correo ]; then
  if [ -n "$parece_correo" ]; then
    chequeo inventario ok "la lista trae herramientas de leer correo"
  else
    chequeo inventario falla "esta lista no parece la de tu correo"
  fi
fi

# 2. El portero responde bien (en una carpeta temporal, nunca en la tuya).
tmp=""
trap '[ -z "$tmp" ] || rm -rf "$tmp"' EXIT
probar() {
  local rc=0
  printf '%s' "$1" | HOME="$tmp" "$BASH" "$portero" >/dev/null 2>&1 || rc=$?
  echo "$rc"
}
if tmp=$(mktemp -d "${TMPDIR:-/tmp}/portero.XXXXXX") && HOME="$tmp" "$BASH" "$portero" --prender >/dev/null 2>&1; then
  escribe=$(probar '{"tool_name":"mcp__prueba__send_message"}')
  lee=$(probar '{"tool_name":"mcp__prueba__get_message"}')
  roto=$(probar 'roto')
  if [ "$escribe $lee $roto" = "2 0 2" ]; then
    chequeo portero ok "autoprueba: tranca lo que escribe, deja leer y se cierra si el pedido llega roto"
  else
    chequeo portero falla "autoprueba: esperaba 2 0 2 y salió $escribe $lee $roto"
  fi
else
  chequeo portero falla "no pude preparar la autoprueba"
fi

# 3. Solo mirar está prendido de verdad.
if estado=$("$BASH" "$portero" --estado </dev/null 2>/dev/null) && [ "$estado" = prendido ]; then
  chequeo portero-activo ok "solo mirar está prendido"
else
  chequeo portero-activo falla "solo mirar está apagado (se prende con solo-mirar.sh --prender)"
fi

# El latido lo escribe el portero cuando Claude corre "--estado" con su herramienta Bash: solo existe si el hook cargó.
latido=""
modo=desconocido
visto="${HOME:-}/.claude/mi-perfil/.portero-visto"
if [ -n "${HOME:-}" ] && [ -f "$visto" ]; then
  hora="" leido=""
  read -r hora leido _ < "$visto" || true
  if [[ "$hora" =~ ^[0-9]+$ ]]; then
    edad=$(( $(date +%s) - 10#$hora ))
    if (( edad >= 0 && edad < 600 )); then latido=1; modo=${leido:-desconocido}; fi
  fi
fi
if [ -n "$latido" ]; then
  chequeo portero-cargado ok "el portero está cargado en esta sesión"
else
  chequeo portero-cargado falla 'primero corre `bash solo-mirar.sh --estado` con la herramienta Bash, para ver que el portero está cargado en esta sesión'
fi
chequeo portero-frena-envio pendiente "pendiente PC Windows y cuenta de prueba: falta ver que frena un envío real"

# 4. Con una versión vieja, un hook que no arranca deja pasar la herramienta.
# En la pestaña Code de la app de escritorio "claude" no suele estar en el PATH: se busca el Claude Code que está
# corriendo esta comprobación, subiendo por los procesos padre.
claude_que_corre() {
  local pid=$$ vueltas=0 args uno dos comando exe programa
  while [ "$vueltas" -lt 12 ]; do
    pid=$(ps -o ppid= -p "$pid" 2>/dev/null | tr -d ' ') || return 1
    case "$pid" in ''|0|1) return 1 ;; esac
    # El programa entero (la app de escritorio vive en "Application Support", con espacio) y, para un script, sus
    # dos primeras palabras.
    comando=$(ps -o comm= -p "$pid" 2>/dev/null) || comando=""
    exe=$(readlink "/proc/$pid/exe" 2>/dev/null) || exe=""
    args=$(ps -o args= -p "$pid" 2>/dev/null) || args=""
    uno="" dos=""
    read -r uno dos _ <<< "$args" || true
    for programa in "$comando" "$exe" "$uno" "$dos"; do
      case "${programa##*/}" in
        claude|claude.exe) [ -f "$programa" ] && [ -x "$programa" ] && { printf '%s\n' "$programa"; return 0; } ;;
      esac
    done
    vueltas=$((vueltas + 1))
  done
  return 1
}
version=""
if command -v claude >/dev/null 2>&1; then version=$(claude --version 2>/dev/null </dev/null) || version=""; fi
# SOLO_MIRAR_SIN_BUSCAR_CLAUDE (para las pruebas) solo quita una forma de encontrar la versión: nunca afloja nada.
if ! [[ "$version" =~ [0-9]+\.[0-9]+\.[0-9]+ ]] && [ -z "${SOLO_MIRAR_SIN_BUSCAR_CLAUDE:-}" ] && programa=$(claude_que_corre); then
  version=$("$programa" --version 2>/dev/null </dev/null) || version=""
fi
if [[ "$version" =~ ([0-9]+)\.([0-9]+)\.([0-9]+) ]]; then
  numero="${BASH_REMATCH[0]}"
  a=$((10#${BASH_REMATCH[1]})); b=$((10#${BASH_REMATCH[2]})); c=$((10#${BASH_REMATCH[3]}))
  if (( a > 2 || (a == 2 && (b > 1 || (b == 1 && c >= 295))) )); then
    chequeo version ok "Claude Code $numero"
  else
    chequeo version falla "onFailure necesita Claude Code 2.1.295 o más nuevo y aquí hay $numero"
  fi
else
  # Sin la versión no se sabe si un portero que no arranca tranca o deja pasar: no se lee.
  chequeo version falla "no pude ver la versión de Claude Code (hace falta 2.1.295 o más nuevo para que, si el portero se daña, tranque)"
fi

# 5. Nada deja correr herramientas sin preguntar: ni el modo de esta sesión ni los ajustes.
motivos=""
motivo() { motivos="${motivos:+$motivos; }$1"; }
case "$modo" in auto|bypassPermissions) motivo "esta sesión está en modo $modo" ;; esac
if [ -z "${HOME:-}" ]; then
  motivo "no sé cuál es tu carpeta personal (HOME vacío)"
else
  sin_hooks='"disableAllHooks"[[:space:]]*:[[:space:]]*true|"adaptar@[^"]*"[[:space:]]*:[[:space:]]*false'
  de_modo='"defaultMode"[[:space:]]*:[[:space:]]*"(auto|bypassPermissions)"'
  de_allow='"allow"[[:space:]]*:[[:space:]]*\[([[:space:]]*"([^"\\]|\\.)*"[[:space:]]*,?)*[[:space:]]*\]'
  # Shells, intérpretes y lo que borra o mueve, con o sin opciones; PowerShell entero; o cualquier regla que nombre el candado.
  ancha='"(bash|powershell)(\((\*|(bash|sh|zsh|fish|dash|ksh|pwsh|powershell|cmd|python3?|node|perl|ruby|env|xargs|find|rm|mv|cp|rmdir|unlink|del|ri|rni|ren|eval|exec|sudo|osascript|bun|deno|npx|remove-item|move-item|rename-item|invoke-expression|iex|start-process)( -[a-z]+)*(:| )\*)\))?"|"(bash|powershell)\([^"]*(solo-mirar|mi-perfil)'
  for archivo in "$HOME/.claude/settings.json" "$HOME/.claude/settings.local.json" ./.claude/settings.json ./.claude/settings.local.json; do
    [ -e "$archivo" ] || continue
    if [ ! -f "$archivo" ] || ! contenido=$(tr -d '\r\n' 2>/dev/null < "$archivo"); then
      motivo "no pude leer $archivo"
      continue
    fi
    if [[ "$contenido" =~ $de_modo ]]; then motivo "modo auto o bypassPermissions en $archivo"; fi
    # Con los hooks apagados o el plugin desactivado, el portero no corre.
    if [[ "$contenido" =~ $sin_hooks ]]; then motivo "los hooks o el plugin adaptar están apagados en $archivo"; fi
    rc=0
    listas=$(printf '%s' "$contenido" | grep -oE "$de_allow") || rc=$?
    if [ "$rc" -gt 1 ]; then
      motivo "no pude revisar las reglas de $archivo"
    else
      shopt -s nocasematch
      es_ancha=""
      if [[ "$listas" =~ $ancha ]]; then es_ancha=1; fi
      shopt -u nocasematch
      if [ -n "$es_ancha" ]; then
        motivo "una regla deja correr comandos sin preguntarte; así el candado se podría apagar sin tu sí ($archivo)"
      fi
    fi
  done
fi
if [ -n "$motivos" ]; then
  chequeo modo-permisos falla "$motivos"
else
  case "$modo" in
    default|plan|acceptEdits|dontAsk) chequeo modo-permisos ok "modo $modo y ningún ajuste corre herramientas sin preguntar" ;;
    *) chequeo modo-permisos pendiente "no sé en qué modo de permisos está esta sesión; los ajustes no dejan correr herramientas sin preguntar" ;;
  esac
fi

case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) chequeo windows pendiente "pendiente PC Windows: los candados no se han probado en una PC Windows real (ver docs/probar-onboarding-en-windows.md)" ;;
esac

echo "RESULTADO: $resultado $conector"
