---
name: cambio-seguro
description: Cambia un archivo del setup de Claude del dueño (su CLAUDE.md, una skill, un agente, una regla) con respaldo, una línea en el registro y un comando para deshacer. Úsala antes de cada edición que haga el equipo IA, y cuando el dueño diga "deshaz el cambio <id>" o "¿qué cambió el equipo?".
---
# Cambio seguro

La idea: todo cambio al setup tiene respaldo, registro y forma de deshacer, o no se hace.

La herramienta es `${CLAUDE_PLUGIN_ROOT}/scripts/equipo.sh` (Mac y Windows; en Windows hace falta Git for Windows, como el resto del setup). Si esa variable sale vacía, búscala con `ls -dt ~/.claude/plugins/cache/*/equipo-ia/*/scripts | head -1`. Guarda todo en la carpeta de Claude del dueño, en `equipo-ia/`: el registro `cambios.jsonl`, la cola `cola.jsonl` y los respaldos.

## Antes de empezar: ¿hay un sí?
Solo se cambia algo si el dueño dijo que sí a ESE cambio en esta conversación: qué archivo y qué cambia, dicho en una línea antes de su sí. Un sí por cambio. Si no hay sí, propón el cambio y espera.

No pasan por aquí (vuelven al dueño como pregunta, con `equipo.sh cola`): lo que cuesta plata, instalar algo, un repo ROJO, lo que toca a sus clientes o su trabajo, `settings.json`, ganchos (hooks) y tareas que corren solas.

## Pasos
1. **Anota antes de editar**, como un solo comando, y sigue solo si sale bien:

   ```bash
   bash "${CLAUDE_PLUGIN_ROOT}/scripts/equipo.sh" cambio "<ruta completa del archivo>" "<por qué, en una línea>" "<fuente: enlace, fecha>"
   ```

   Guarda una copia exacta del archivo, deja una línea en el registro e imprime el id y el comando para deshacer. Si el archivo todavía no existe, anota que es nuevo. Guarda el id.
   - Si imprime `NO: ...`, no edites. Ese mensaje es la respuesta: por ejemplo, el perfil del dueño (`mi-perfil`) y los archivos del propio equipo nunca se tocan.
   - Nunca encadenes la edición después de un fallo, ni escondas la salida con `| tail` o `| head`.
   - Un archivo a la vez: si vas a cambiar tres, son tres `cambio`.
2. **El cambio más chico que funcione.** Un archivo de reglas queda igual de largo o más corto. Las líneas que el dueño dictó con fecha son decisiones suyas: no se tocan.
3. **Compruébalo de verdad**: abre el archivo y mira que quedó bien; una skill se usa una vez; un agente se revisa con `claude agents` o se le pide algo corto.
4. **Si algo se rompe, primero deshaz, después piensa:**

   ```bash
   bash "${CLAUDE_PLUGIN_ROOT}/scripts/equipo.sh" deshacer <id>
   ```

   Deja el archivo exactamente como estaba (byte por byte). Lo que tenía en ese momento queda guardado al lado del respaldo, así que deshacer tampoco pierde nada. Un id que no existe da `NO:` y no toca nada.
5. **Cuéntale al dueño**, en sus palabras: qué cambió, el id y cómo deshacerlo (decir "deshaz el cambio <id>" basta).

## Ver lo que hizo el equipo
`bash "${CLAUDE_PLUGIN_ROOT}/scripts/equipo.sh" ver` muestra los últimos cambios y las preguntas abiertas. Cuando el dueño contesta una pregunta de la cola: `equipo.sh cerrar <id> "<qué decidió>"`.
