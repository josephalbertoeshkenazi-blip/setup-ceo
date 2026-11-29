# Campos del perfil: ceo

Archivo de perfil: `~/.claude/mi-perfil/ceo.md` (lo carga la capa base al empezar cada sesión).

`/adaptar:adaptar-a-mi` escribe solo dos líneas, y solo agrega: nunca borra ni reescribe lo que ya estaba.

- **Me llamo**: `Me llamo: <nombre>`. Cómo llamar al dueño.
- **Estilo**: `Estilo: corto|detallado`. Con `corto`, respuestas cortas y directas; con `detallado`, explicado paso a paso. La regla 8 de la forma de trabajar lo lee.

Líneas de versiones anteriores: un perfil hecho con una versión vieja puede traer otras líneas (por ejemplo `Nivel técnico:`, `Nivel con IA:`, `Tipo de persona:`, `Cómo aprende:`, `Tips ya dados:`, `Modo:` o `Sesión principal:`). Se quedan como están; nada las borra ni las reescribe, y el dueño puede editarlas a mano. Solo `Me llamo:` y `Estilo:` los cambia `/adaptar:adaptar-a-mi`, y la línea vieja pasa al "Historial" con su fecha.

Otras líneas que el dueño puede escribir cuando quiera (no se preguntan):

- **Temas que no toco**: lo que no quiere que Claude lea, mencione o toque (una persona, una carpeta, un asunto).
- **Horarios sin envíos** (no se pregunta): solo si el dueño lo dice por su cuenta, se guarda la línea `Horarios sin envíos: <lo que dijo>`.
- **Sesión principal**: `Sesión principal: <ruta de la carpeta>`. Es una línea vieja de versiones anteriores: se conserva, pero ya nada la lee.
- **Guardar mis mensajes** (no se pregunta): `Guardar mis mensajes: sí` enciende un registro local de lo que el dueño escribe, para encontrar "te lo mandé". Apagado por defecto.
- **Capturar correcciones** (no se pregunta): `Capturar correcciones: no` apaga la cola de correcciones. Encendido por defecto.
