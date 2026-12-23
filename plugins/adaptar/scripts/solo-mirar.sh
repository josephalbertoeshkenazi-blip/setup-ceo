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
CORTAS='add|set|put|patch|post|pay|save|copy|edit|label|tag|star|flag|pin|book|order|clear|purge|reset|undo|snooze|mute|close|run|start|stop|sign'
clasificar() {
  local n=${1##*__} minusculas='abcdefghijklmnopqrstuvwxyz'
  # Las palabras cortas solo cuentan enteras: "set" anula, "settings" no.
  if [[ "$n" =~ (^|[^$minusculas])($CORTAS)([^$minusculas]|$) ]]; then echo escribe; return; fi
  case "$n" in
    # Una mayúscula o una palabra de cambio anula cualquier "get_" o "_search".
    *[[:upper:]]*|*create*|*update*|*delete*|*insert*|*upsert*|*execute*|*send*|*write*|*remove*|*reply*|*forward*|*archive*|*trash*|*replace*|*mark*|*move*|*share|*share[_-]*) echo escribe ;;
    *upload*|*publish*|*invite*|*rename*|*restore*|*respond*|*grant*|*accept*|*decline*|*cancel*|*schedule*|*notify*|*approve*|*submit*|*comment*|*modify*|*import*|*merge*|*assign*|*apply*|*subscribe*|*duplicate*|*clone*|*transfer*|*revoke*) echo escribe ;;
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
  printf '%s\n' "$campos" | sed -e 's/^"[a-z_]*"[[:space:]]*:[[:space:]]*"//' -e 's/"$//' \
    -e 's/\\\\/\//g' -e 's/\\n/;/g' -e 's/\\t/ /g' -e 's/\\"/"/g'
}

# Capa extra sobre Bash, PowerShell y los editores: nadie toca el archivo de solo mirar ni el latido, ni borra,
# mueve o renombra su carpeta (o ~/.claude entera, o con comodines) por fuera de este script.
VERBO='(^|[^[:alnum:]_.-])(rm|mv|rmdir|unlink|shred|trash|remove-item|move-item|rename-item|ri|rni|mi|del|erase|rd|ren|rename|move)[[:space:]]'
BLANCO="(^|[^[:alnum:]_.-])mi-perfil(/+\*?)?(\$|[^[:alnum:]_./*-])|mi-perfil/[^[:space:]]*[]*?[]|solo-mirar(\\.md|[^.[:alnum:]_-]|\$)|\\.claude/*([[:space:]\"']|\$)|\\.claude/[^[:space:]]*[]*?[]"
BUSCA_Y_BORRA='(^|[^[:alnum:]_.-])find[[:space:]].*\.claude.*[[:space:]]-(delete|exec|execdir|ok|okdir)([[:space:]]|$)'
ENTRA='(^|[^[:alnum:]_.-])(cd|pushd|chdir|set-location|sl)[[:space:]].*(mi-perfil|\.claude)'
toca_la_marca() {
  local texto trozos
  texto=$(ordenes "$1") || return 1
  # Sin -q: con pipefail, cortar antes daría un "no" falso.
  printf '%s\n' "$texto" | grep -iE 'mi-perfil/+(solo-mirar\.md|\.portero-visto)' >/dev/null && return 0
  trozos=$(printf '%s\n' "$texto" | tr ';&|' '\n\n\n')
  printf '%s\n' "$trozos" | grep -iE "$BUSCA_Y_BORRA" >/dev/null && return 0
  printf '%s\n' "$trozos" | grep -iE "$VERBO" | grep -iE "$BLANCO" >/dev/null && return 0
  # "cd ~/.claude/mi-perfil && rm solo-*": entra a la carpeta y después borra o mueve.
  printf '%s\n' "$trozos" | grep -iE "$ENTRA" >/dev/null && printf '%s\n' "$trozos" | grep -iE "$VERBO" >/dev/null
}

# Lo que pasa sin preguntar aunque nombre el candado o la carpeta del plugin: cada forma sola en el comando, sin
# comodines ni nada pegado. La ruta de un script va tal cual o con "${CLAUDE_PLUGIN_ROOT}" delante.
DONDE='"?[^[:space:]"'"'"'`;&|<>()*?[]*/\.claude/mi-perfil'
ruta() {
  printf '%s' '("(\$\{CLAUDE_PLUGIN_ROOT\})?[^"$`;&|<>()*?[]*'"$1"'"|'"'"'[^'"'"'$`;&|<>()*?[]*'"$1"''"'"'|[^[:space:]"'"'"'$`;&|<>()*?[]*'"$1"')'
}
PUROS=(
  "^[[:space:]]*(bash[[:space:]]+)?$(ruta 'solo-mirar\.sh')[[:space:]]+--(estado|prender)[[:space:]]*\$"
  "^[[:space:]]*(bash[[:space:]]+)?$(ruta 'copiar-prompt-memoria\.sh')([[:space:]]+--abrir)?[[:space:]]+(chatgpt|claude|gemini|otra)[[:space:]]+(es|en)[[:space:]]*\$"
  "^[[:space:]]*printf[[:space:]]+('%s/n'|\"%s/n\")([[:space:]]+[[:alnum:]_-]+)+[[:space:]]*[|][[:space:]]*(bash[[:space:]]+)?$(ruta 'comprobar-solo-mirar\.sh')[[:space:]]+(correo|calendario|archivos)[[:space:]]*\$"
  "^[[:space:]]*rm[[:space:]]+-f[[:space:]]+$DONDE/\\.empezar\\.md\"?[[:space:]]*\$"
  "^[[:space:]]*remove-item[[:space:]]+-force[[:space:]]+-erroraction[[:space:]]+silentlycontinue[[:space:]]+$DONDE/\\.empezar\\.md\"?[[:space:]]*\$"
  "^[[:space:]]*mkdir[[:space:]]+-p[[:space:]]+$DONDE/?\"?[[:space:]]*\$"
)
puro() {
  local texto p
  texto=$(ordenes "$1") || return 1
  [ "$(printf '%s\n' "$texto" | wc -l | tr -d ' ')" = 1 ] || return 1
  for p in "${PUROS[@]}"; do
    printf '%s\n' "$texto" | grep -iE "$p" >/dev/null && return 0
  done
  return 1
}
# Lo que pide la pregunta: el candado, su latido, la carpeta de los plugins o de adaptar, apagar o quitar un plugin,
# y los ajustes de Claude Code (ahí se apagan los hooks o el plugin).
AJUSTES='\.claude/+settings|settings(\.local)?\.json|managed-settings|disableallhooks|enabledplugins'
SENSIBLE="mi-perfil|solo-mirar|portero-visto|\\.claude/+plugins|plugins/+(cache|marketplaces)|(^|[/[:space:]\"'])adaptar([/[:space:]\"'@]|\$)|(^|[^[:alnum:]_-])claude[[:space:]]+plugins?[[:space:]]+(disable|uninstall|remove|rm|marketplace)|$AJUSTES"
nombra_el_candado() {
  local texto
  texto=$(ordenes "$1") || return 1
  printf '%s\n' "$texto" | grep -iE "$SENSIBLE" >/dev/null
}
toca_ajustes() {
  local texto
  texto=$(ordenes "$1") || return 1
  # Los ajustes de Claude Code y el propio portero (sus scripts y hooks, en la caché o en un marketplace local).
  printf '%s\n' "$texto" | grep -iE '\.claude/+settings|managed-settings|\.claude/+plugins|plugins/+(cache|marketplaces)|/adaptar/+(scripts|hooks)/' >/dev/null
}
# Un comodín que podría dar con el candado ("solo-mir*.sh", "mi-*", "s*"): cada trozo de ruta con * ? o [ se prueba
# contra esos nombres. Si el patrón ni se entiende, cuenta como que sí.
comodin_al_candado() {
  local texto palabra trozo re nombre rc
  texto=$(ordenes "$1") || return 1
  while IFS= read -r palabra; do
    [ -n "$palabra" ] || continue
    while IFS= read -r trozo; do
      case "$trozo" in *[*?[]*) ;; *) continue ;; esac
      re=$(printf '%s' "$trozo" | tr '[:upper:]' '[:lower:]' | sed -e 's/[.^$+(){}|\\]/\\&/g' -e 's/\*/.*/g' -e 's/?/./g')
      for nombre in solo-mirar.sh solo-mirar.md comprobar-solo-mirar.sh mi-perfil .portero-visto adaptar plugins \
        settings.json settings.local.json; do
        rc=0
        [[ "$nombre" =~ ^($re)$ ]] || rc=$?
        [ "$rc" -eq 1 ] || return 0
      done
    done < <(printf '%s\n' "$palabra" | tr '/' '\n')
  done < <(printf '%s\n' "$texto" | grep -oE "[^[:space:]\"';&|<>()=]*[*?[][^[:space:]\"';&|<>()]*" || true)
  return 1
}
# "ask" saca la pregunta de permiso aunque una regla de "allow" la deje pasar.
preguntar() {
  decidido=1
  printf '%s\n' '{"hookSpecificOutput":{"hookEventName":"PreToolUse","permissionDecision":"ask","permissionDecisionReason":"Esto apaga o toca el candado de solo mirar. Dale Yes solo si tú lo pediste."}}'
  exit 0
}

# Latido: cuando corre "solo-mirar.sh --estado" con la herramienta Bash, el portero anota que está cargado en esta
# sesión y con qué modo de permisos. Lo lee comprobar-solo-mirar.sh. Si algo falla aquí, no tranca nada.
latido() {
  local modo carpeta=${2%/*}
  printf '%s' "$1" | grep -E '"tool_name"[[:space:]]*:[[:space:]]*"(Bash|PowerShell)"' >/dev/null 2>&1 || return 0
  puro "$1" 2>/dev/null || return 0
  ordenes "$1" 2>/dev/null | grep -E -- "--estado" >/dev/null 2>&1 || return 0
  modo=$(printf '%s' "$1" | grep -oE '"permission_mode"[[:space:]]*:[[:space:]]*"[A-Za-z]+"' 2>/dev/null) || modo=""
  modo=${modo%%$'\n'*}
  modo=${modo%\"}
  modo=${modo##*\"}
  { mkdir -p "$carpeta" && printf '%s %s\n' "$(date +%s)" "${modo:-desconocido}" > "$carpeta/.portero-visto"; } 2>/dev/null || true
}

gancho() {
  trap al_salir EXIT
  local archivo entrada nombres linea nombre extra="" consola="" editor=""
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
      Bash|PowerShell) extra=1; consola=1 ;;
      Edit|Write|NotebookEdit) extra=1; editor=1 ;;
      *) [ "$(clasificar "$nombre")" = lee ] ||
           trancar "$nombre está trancado mientras te conozco (no envío, no respondo, no borro ni cambio nada). Si la persona quiere cambiarlo, que lo pida y se apaga con su sí." ;;
    esac
  done <<< "$nombres"
  if [ -n "$extra" ] && toca_la_marca "$entrada"; then
    trancar "ese archivo solo lo cambia solo-mirar.sh con el sí de la persona."
  fi
  if [ -n "$consola" ] && { nombra_el_candado "$entrada" || comodin_al_candado "$entrada"; } && ! puro "$entrada"; then
    preguntar
  fi
  if [ -n "$editor" ] && toca_ajustes "$entrada"; then
    preguntar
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
