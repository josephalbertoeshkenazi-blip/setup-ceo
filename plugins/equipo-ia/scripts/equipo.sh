#!/bin/bash
# Herramienta del equipo IA: respaldo, registro, deshacer y cola de preguntas.
# Corre igual en Mac y en Windows (con Git for Windows). No usa Python ni nada que haya que instalar.
#
#   equipo.sh cambio <archivo> "<por qué>" "<fuente, fecha>"
#       Guarda una copia del archivo ANTES de editarlo, anota el cambio y dice cómo deshacerlo.
#       Si el archivo todavía no existe, anota que es nuevo (deshacer lo aparta, no lo borra).
#   equipo.sh deshacer <id>
#       Deja el archivo exactamente como estaba antes del cambio. La versión de ese momento se guarda aparte.
#   equipo.sh cola "<qué>" "<por qué>" "<fuente>" [--motivo plata|repo-rojo|clientes|riesgo|otro]
#       Deja una pregunta para el dueño (lo que el equipo no decide solo).
#   equipo.sh cerrar <id-de-la-cola> "<qué se decidió>"
#   equipo.sh ver [n]
#       Los últimos n cambios (10 si no dices) y las preguntas que siguen abiertas.
#
# Todo vive en la carpeta de Claude de quien lo corre: ${CLAUDE_CONFIG_DIR:-~/.claude}/equipo-ia/
#   cambios.jsonl  una línea JSON por cambio o deshacer; solo se agregan líneas, nunca se reescribe
#   cola.jsonl     una línea JSON por pregunta o cierre; igual, solo se agregan líneas
#   respaldos/<id>/  la copia de cada archivo, su ruta y, si se deshizo, lo que había en ese momento
#
# Nunca respalda ni anota (y por eso el equipo no los edita): el perfil del dueño (cualquier carpeta
# mi-perfil), los archivos del propio equipo (este plugin y sus agentes), su propia carpeta de registro
# y los settings.json de Claude. Tampoco carpetas enteras ni enlaces: un archivo a la vez.
set -u

es_windows() { case "$(uname -s 2>/dev/null)" in MINGW*|MSYS*|CYGWIN*) return 0 ;; esac; return 1; }
# En Windows una ruta puede llegar como C:\Users\...; se pasa a la forma de Git Bash (/c/...).
ruta_unix() {
  if es_windows && command -v cygpath >/dev/null 2>&1; then
    case "$1" in *\\*|[A-Za-z]:*) cygpath -u "$1"; return ;; esac
  fi
  printf '%s\n' "$1"
}

CONF=$(ruta_unix "${CLAUDE_CONFIG_DIR:-$HOME/.claude}")
EQ="${CONF%/}/equipo-ia"
LOG="$EQ/cambios.jsonl"
COLA="$EQ/cola.jsonl"
RESP="$EQ/respaldos"
AQUI=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)
PLUGIN=$(dirname "$AQUI")

fallar() { echo "NO: $*" >&2; exit 1; }
ahora() { date '+%Y-%m-%dT%H:%M:%S%z'; }
minus() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }

# Texto como cadena JSON: comillas, barras y saltos escapados; otros caracteres de control se quitan.
json() {
  local s
  s=$(printf '%s' "$1" | LC_ALL=C tr -d '\000-\010\013\014\016-\037\177')
  s=${s//\\/\\\\}
  s=${s//\"/\\\"}
  s=${s//$'\t'/\\t}
  s=${s//$'\r'/\\r}
  s=${s//$'\n'/\\n}
  printf '"%s"' "$s"
}

agregar() { # archivo línea: solo agrega al final
  mkdir -p "$EQ" || return 1
  printf '%s\n' "$2" >>"$1"
}

# Ruta absoluta con la carpeta real (sin enlaces ni ".."). Sale 1 si la carpeta no existe.
absoluta() {
  local p dir base
  p=$(ruta_unix "$1")
  case "$p" in */*) dir="${p%/*}"; base="${p##*/}" ;; *) dir=.; base="$p" ;; esac
  [ -n "$dir" ] || dir=/
  case "$base" in ""|.|..) return 1 ;; esac
  dir=$(cd "$dir" 2>/dev/null && pwd -P) || return 1
  printf '%s/%s' "${dir%/}" "$base"
}
real() { if [ -d "$1" ]; then (cd "$1" && pwd -P); else printf '%s' "$1"; fi; }
dentro_de() { # <ruta> <carpeta>, sin importar mayúsculas (Mac y Windows no las distinguen)
  local r b
  r=$(minus "$1"); b=$(minus "$(real "$2")"); b="${b%/}"
  [ "$r" = "$b" ] && return 0
  case "$r" in "$b"/*) return 0 ;; esac
  return 1
}

# Imprime por qué el equipo no puede tocar esta ruta, o nada si puede.
motivo_prohibido() {
  local p="$1" m padre nombre
  m=$(minus "$p")
  case "/$m/" in */mi-perfil/*)
    echo "es parte del perfil del dueño (mi-perfil). El equipo IA nunca lo edita: si hace falta un cambio ahí, se le propone al dueño y lo hace él."; return ;;
  esac
  if dentro_de "$p" "$EQ"; then
    echo "es el registro del propio equipo ($EQ). Ese registro no se edita."; return
  fi
  if dentro_de "$p" "$PLUGIN"; then
    echo "es un archivo del propio equipo IA. El equipo no edita sus propias reglas ni sus agentes."; return
  fi
  case "$m" in
    */plugins/cache/*/equipo-ia/*|*/plugins/marketplaces/*/plugins/equipo-ia/*)
      echo "es un archivo del propio equipo IA. El equipo no edita sus propias reglas ni sus agentes."; return ;;
  esac
  nombre="${m##*/}"; padre="${m%/*}"; padre="${padre##*/}"
  case "$padre/$nombre" in agents/gerente-claude.md|agents/experto-claude.md)
    echo "es el archivo de un agente del equipo IA. El equipo no edita sus propios agentes."; return ;;
  esac
  case "$nombre" in settings.json|settings.local.json)
    if [ "$padre" = ".claude" ] || dentro_de "$p" "$CONF"; then
      echo "es la configuración de Claude (settings). En esta versión el equipo no la cambia: explícale al dueño el cambio y que lo haga él."; return
    fi ;;
  esac
}

# El comando lleva escrita la carpeta de Claude ya convertida (en Windows, /c/Users/...): así corre en una
# terminal nueva aunque CLAUDE_CONFIG_DIR no esté puesta o venga como C:\..., que Git Bash no convierte solo.
# La carpeta de la versión se busca al correrlo (ls -dt), porque cambia cuando el plugin se actualiza.
como_deshacer() { # id
  local q  # entre comillas simples; una comilla simple adentro queda como '\''
  q="'$(printf '%s' "$CONF" | sed "s/'/'\\\\''/g")'"
  printf 'CLAUDE_CONFIG_DIR=%s bash "$(ls -dt %s/plugins/cache/*/equipo-ia/*/scripts 2>/dev/null | head -1)/equipo.sh" deshacer %s' "$q" "$q" "$1"
}

iguales() { # a b: byte por byte
  if command -v cmp >/dev/null 2>&1; then cmp -s "$1" "$2"; else diff -q "$1" "$2" >/dev/null 2>&1; fi
}

cmd_cambio() {
  [ $# -eq 3 ] || fallar 'uso: equipo.sh cambio <archivo> "<por qué, en una línea>" "<fuente, fecha>"'
  local por_que fuente p motivo base n id d nuevo
  por_que=$(printf '%s' "$2" | tr '\n' ' '); fuente=$(printf '%s' "$3" | tr '\n' ' ')
  [ -n "${por_que// /}" ] || fallar "falta el por qué del cambio."
  [ -n "${fuente// /}" ] || fallar "falta la fuente (enlace y fecha) del cambio."
  case "$1" in *$'\n'*) fallar "la ruta tiene un salto de línea." ;; esac
  p=$(absoluta "$1") || fallar "no encuentro la carpeta de $1. Pasa la ruta completa de un archivo en una carpeta que exista."
  [ -L "$p" ] && fallar "$p es un enlace. Respalda el archivo real, no el enlace."
  [ -d "$p" ] && fallar "$p es una carpeta. Se respalda un archivo a la vez."
  motivo=$(motivo_prohibido "$p")
  [ -z "$motivo" ] || fallar "$p $motivo"

  mkdir -p "$RESP" || fallar "no pude crear $RESP."
  base=$(date '+%Y%m%d-%H%M%S'); n=1
  until mkdir "$RESP/$base-$n" 2>/dev/null; do
    n=$((n + 1)); [ "$n" -le 999 ] || fallar "no pude crear la carpeta del respaldo en $RESP."
  done
  id="$base-$n"; d="$RESP/$id"
  printf '%s\n' "$p" >"$d/ruta" || fallar "no pude escribir en $d."
  if [ -e "$p" ]; then
    cp -p "$p" "$d/original" 2>/dev/null && iguales "$p" "$d/original" ||
      fallar "no pude copiar $p. No edites el archivo: no hay respaldo."
    nuevo=false
  else
    : >"$d/nuevo"; nuevo=true
  fi
  agregar "$LOG" "{\"id\":\"$id\",\"fecha\":$(json "$(ahora)"),\"accion\":\"cambio\",\"ruta\":$(json "$p"),\"por_que\":$(json "$por_que"),\"fuente\":$(json "$fuente"),\"nuevo\":$nuevo,\"respaldo\":$(json "$d"),\"deshacer\":$(json "$(como_deshacer "$id")")}" ||
    fallar "no pude escribir el registro $LOG. No edites el archivo."
  echo "Cambio $id anotado: $p"
  if [ "$nuevo" = true ]; then echo "Es un archivo nuevo: deshacer lo aparta en $d (no lo borra)."; else echo "Respaldo: $d/original"; fi
  echo "Para deshacer: $(como_deshacer "$id")"
  echo "O pídele a Claude: deshaz el cambio $id"
}

cmd_deshacer() {
  [ $# -eq 1 ] || fallar "uso: equipo.sh deshacer <id>"
  local id="$1" d p
  case "$id" in
    [0-9][0-9][0-9][0-9][0-9][0-9][0-9][0-9]-[0-9][0-9][0-9][0-9][0-9][0-9]-[0-9]*) ;;
    *) fallar "no existe ningún cambio con el id '$id'. Los ids se ven con: equipo.sh ver" ;;
  esac
  case "$id" in *[!0-9-]*) fallar "no existe ningún cambio con el id '$id'. Los ids se ven con: equipo.sh ver" ;; esac
  d="$RESP/$id"
  [ -f "$d/ruta" ] || fallar "no existe ningún cambio con el id '$id' en $RESP. Los ids se ven con: equipo.sh ver"
  [ -e "$d/deshecho" ] && fallar "el cambio $id ya se deshizo el $(cat "$d/deshecho"). No hice nada."
  p=$(cat "$d/ruta")
  if [ -e "$d/nuevo" ]; then
    if [ -e "$p" ]; then mv "$p" "$d/creado-despues" || fallar "no pude apartar $p."; fi
    echo "Deshecho $id: $p era nuevo; quedó apartado en $d/creado-despues (no se borró)."
  else
    [ -f "$d/original" ] || fallar "falta el respaldo de $id ($d/original). No toqué nada."
    if [ -e "$p" ]; then cp -p "$p" "$d/antes-de-deshacer" || fallar "no pude guardar la versión actual de $p. No toqué nada."; fi
    mkdir -p "$(dirname "$p")" && cp -p "$d/original" "$p" && iguales "$d/original" "$p" ||
      fallar "no pude devolver $p a como estaba. El respaldo sigue en $d/original."
    echo "Deshecho $id: $p quedó exactamente como estaba antes del cambio."
    [ -e "$d/antes-de-deshacer" ] && echo "Lo que tenía hasta ahora quedó guardado en $d/antes-de-deshacer."
  fi
  ahora >"$d/deshecho"
  agregar "$LOG" "{\"id\":\"$id\",\"fecha\":$(json "$(ahora)"),\"accion\":\"deshacer\",\"ruta\":$(json "$p")}" ||
    echo "Aviso: el archivo ya quedó como antes, pero no pude anotarlo en $LOG." >&2
  return 0
}

cmd_cola() {
  local motivo="" args=() que por_que fuente base n id
  while [ $# -gt 0 ]; do
    case "$1" in
      --motivo) [ $# -ge 2 ] || fallar "--motivo sin valor."; motivo="$2"; shift 2 ;;
      *) args+=("$1"); shift ;;
    esac
  done
  [ "${#args[@]}" -eq 3 ] || fallar 'uso: equipo.sh cola "<qué>" "<por qué>" "<fuente>" [--motivo plata|repo-rojo|clientes|riesgo|otro]'
  case "$motivo" in ""|plata|repo-rojo|clientes|riesgo|otro) ;; *) fallar "motivo '$motivo' no existe: plata, repo-rojo, clientes, riesgo u otro." ;; esac
  que="${args[0]}"; por_que="${args[1]}"; fuente="${args[2]}"
  [ -n "${que// /}" ] || fallar "falta qué se le pregunta al dueño."
  base="c-$(date '+%Y%m%d-%H%M%S')"; n=1
  while [ -f "$COLA" ] && grep -qF "\"id\":\"$base-$n\"" "$COLA"; do n=$((n + 1)); done
  id="$base-$n"
  agregar "$COLA" "{\"id\":\"$id\",\"fecha\":$(json "$(ahora)"),\"accion\":\"cola\",\"que\":$(json "$que"),\"por_que\":$(json "$por_que"),\"fuente\":$(json "$fuente"),\"motivo\":$(json "${motivo:-otro}"),\"estado\":\"abierta\"}" ||
    fallar "no pude escribir $COLA."
  echo "Pregunta $id en la cola para el dueño: $que"
}

ids_cerrados() { [ -f "$COLA" ] && grep '"accion":"cerrar"' "$COLA" | sed 's/^{"id":"\([^"]*\)".*/\1/'; return 0; }

cmd_cerrar() {
  [ $# -eq 2 ] || fallar 'uso: equipo.sh cerrar <id-de-la-cola> "<qué se decidió>"'
  local id="$1"
  case "$id" in c-*) ;; *) fallar "'$id' no es un id de la cola (empiezan con c-)." ;; esac
  case "$id" in *[!a-z0-9-]*) fallar "'$id' no es un id de la cola." ;; esac
  [ -f "$COLA" ] && grep -qF "{\"id\":\"$id\",\"fecha\":" "$COLA" || fallar "no existe la pregunta $id en $COLA."
  ids_cerrados | grep -qxF "$id" && fallar "la pregunta $id ya estaba cerrada."
  agregar "$COLA" "{\"id\":\"$id\",\"fecha\":$(json "$(ahora)"),\"accion\":\"cerrar\",\"decision\":$(json "$2")}" || fallar "no pude escribir $COLA."
  echo "Pregunta $id cerrada."
}

cmd_ver() {
  local n="${1:-10}" cerrados linea id
  case "$n" in ''|*[!0-9]*) fallar "uso: equipo.sh ver [cuántos cambios]" ;; esac
  echo "Carpeta del equipo: $EQ"
  echo "Últimos cambios:"
  if [ -s "$LOG" ]; then tail -n "$n" "$LOG"; else echo "(ninguno todavía)"; fi
  echo "Preguntas abiertas para el dueño:"
  cerrados=$(ids_cerrados)
  local hay=0
  if [ -f "$COLA" ]; then
    while IFS= read -r linea; do
      case "$linea" in *'"accion":"cola"'*) ;; *) continue ;; esac
      id=$(printf '%s' "$linea" | sed 's/^{"id":"\([^"]*\)".*/\1/')
      printf '%s\n' "$cerrados" | grep -qxF "$id" && continue
      printf '%s\n' "$linea"; hay=1
    done <"$COLA"
  fi
  [ "$hay" = 1 ] || echo "(ninguna)"
}

CMD="${1:-}"; [ $# -gt 0 ] && shift
case "$CMD" in
  cambio) cmd_cambio "$@" ;;
  deshacer) cmd_deshacer "$@" ;;
  cola) cmd_cola "$@" ;;
  cerrar) cmd_cerrar "$@" ;;
  ver) cmd_ver "$@" ;;
  *) echo "Uso: equipo.sh cambio|deshacer|cola|cerrar|ver ... (detalle al inicio de este archivo)" >&2; exit 2 ;;
esac
