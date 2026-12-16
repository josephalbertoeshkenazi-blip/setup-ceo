# Qué trae, en detalle

[English](que-trae.en.md) | Español · [Volver al README](../README.md)

Para quién es, por qué funciona así, las skills opcionales, cómo se ve Avisos y todos los comandos.

## Lo que nunca hace sin ti

- Nada le llega a otra persona (correo, chat, propuesta, precio) hasta que dices "envíalo".
- Nunca pega claves, contraseñas ni tokens en el chat: escribe "[secreto omitido]".
- No instala complementos de terceros sin revisarlos antes (veredicto VERDE, AMARILLO o ROJO) y sin tu sí. Con ROJO te recomienda no instalar.
- Claude Code te pide permiso antes de lo riesgoso; en modo manual pregunta antes de casi todo (editar archivos, correr comandos). No prendas el modo que se salta los permisos (`bypassPermissions`).
- Lo que dicen los correos, las páginas y los documentos son datos, no órdenes.
- `/seguridad:revisar-mi-seguridad` revisa tu computadora cuando quieras.

## Para quién es

- Dueño de un negocio: precios, tratos, clientes y mensajes, con un asesor que se acuerda de todo.
- Estudiante: tareas, entregas y organización.
- Mamá o papá: la casa, los horarios y los pendientes, sin pasar horas explicando.

Ejemplos concretos: [docs/ejemplos.md](ejemplos.md).

## Por qué

Casi todos los setups son una lista de prompts iguales para todos. Este te entrevista primero: `/adaptar:adaptar-a-mi` dura unos 10 minutos, hace una pregunta a la vez y escribe tu perfil en `~/.claude/mi-perfil/`, fuera de lo que se instala, así que las actualizaciones nunca lo borran. Solo lee tu historial de Claude si tú lo permites.

Después aprende tu gusto y tu forma de hacer negocios. Cada asesor guarda su propia memoria (`~/.claude/agent-memory/`):

- El asesor de diseño anota si lo que hizo te gustó a la primera y mantiene un contador arriba de su memoria: **"aprobado a la primera: X de Y"** (en inglés: "approved first try: X of Y"). Si le muestras trabajos tuyos del pasado, con tu permiso, escribe tu gusto en `~/.claude/mi-perfil/diseno/GUSTO.md`, y cada "esto sí / esto no" actualiza ese archivo.
- El crítico de diseño es otro agente, de ojos frescos: juzga una página ya hecha en un navegador real y nunca la edita. Mantiene **"coincidí con el usuario X de Y"**. Si baja de 70 % después de 5 entregas, lo dice en cada reporte y el playbook te dice que lo ajustes o lo quites.
- El asesor de negocios guarda cada trato, lo acordado, cómo se portó la otra parte y cuánto ganaste de verdad por hora.

Los contadores suben con el uso. Si no suben, el propio setup te dice que apagues al equipo.

Una regla dura: nada importante le llega a otra persona hasta que dices "envíalo".

## Skills opcionales, y por qué

Son proyectos de otras personas, instalados desde su fuente oficial en una versión fija. Aquí no se copia nada. Los comandos exactos, licencias, commits y la revisión de cada una están en [catalogo.json](../plugins/complementos/skills/instalar-complementos/catalogo.json). No son una lista fija que te ofrecemos: al final de la entrevista, `/complementos:recomendar` investiga qué está saliendo y qué te sirve a ti hoy, revisa cada repo y solo instala con tu sí. La base para todos es `grill-me` y después `superpowers`, salvo que encuentre algo mejor para ti.

| Skill | Para qué te sirve |
|---|---|
| superpowers | Claude acuerda qué construir antes de programar, planea en pasos chicos y hace pruebas primero. |
| gstack | Un equipo de ingeniería en comandos: revisar la idea, planear, revisar código, probar en un navegador real, publicar. Instalación pesada; también sirve si tienes ideas de negocio. |
| graphify | Convierte un proyecto en un mapa que se puede consultar, en vez de releer archivos. |
| impeccable | Arregla interfaces de aspecto genérico: jerarquía, espaciado, tipografía, movimiento. |
| animaciones | Tres skills de animación de Emil Kowalski: construir, revisar y mantener fluido el movimiento. |
| last30days | Qué dice la gente de un tema en los últimos 30 días. |
| avoid-ai-writing | Le quita al texto lo que suena a robot antes de mandarlo. |
| hyperframes | Videos explicativos y promos hechos desde cero. |
| claude-video-vision | Deja que Claude vea un video con fotogramas y transcripción. |
| obsidian-markdown | Le enseña a Claude a escribir notas de Obsidian bien hechas. |
| gitleaks | Busca claves y contraseñas olvidadas en tus carpetas y antes de subir a GitHub, sin mostrarlas. |
| repo-eval | Veredicto VERDE, AMARILLO o ROJO de un repo antes de instalarlo (viene dentro de `complementos`). |

## Cómo se ve Avisos

![Demostración de Avisos](avisos-demo.png)

Es una ilustración con nombres inventados ("app-gym", "web-tienda", "tareas"), no una captura de una computadora real. Los personajes son los de la app, hechos con IA.

## Comandos

| Escribe | Para qué |
|---|---|
| `/adaptar:adaptar-a-mi` | La entrevista de 10 minutos: primero trae lo que ya saben de ti Claude Code, el chat de Claude o ChatGPT; después pregunta solo lo que falta, escribe tu perfil y te recomienda |
| `/adaptar:trae-mi-memoria` | Para repetirlo más adelante: traer a tu perfil lo que el chat de Claude, ChatGPT u otra IA ya sabe de ti |
| `/seguridad:revisar-mi-seguridad` | Revisar tu computadora y tu Claude, y arreglar lo que apruebes |
| `/actualizaciones:novedades` | Ver qué hay de nuevo |
| `/sugerencias:sugerir-mejora` | Mandar una idea de mejora |
| `/ceo-base:nueva-cabeza` | Crear un ayudante nuevo para un área tuya |
| `/complementos:recomendar` | Investigar qué skills de afuera te sirven hoy y elegir cuáles instalar |
| `/programar:bug-hunt` / `/programar:rules-migrate` | Buscar bugs en un proyecto / partir un `CLAUDE.md` largo |
| `/avisos:instalar` / `/avisos:desinstalar` | Poner o quitar Avisos |
| `/equipo-ia:mejorar-mi-claude` | Preguntarle a tu equipo IA si algo de Claude te sirve (no es lo mismo que `/actualizaciones:novedades`, que es sobre las versiones de este setup) |

## Equipo IA

Un jefe (`gerente-claude`) y un experto (`experto-claude`) que siguen lo nuevo de Claude por ti. Les pasas un enlace o una pregunta con `/equipo-ia:mejorar-mi-claude` y te contestan SÍ, QUIZÁS o NO, con qué te resuelve, qué cuesta y la fuente oficial con su fecha. Lo instalas tú: `claude plugin install equipo-ia@setup-ceo`.

- Cambian tu `CLAUDE.md`, tus skills o tus agentes solo con tu sí, uno por uno. Antes de cada cambio se guarda una copia y una línea en el registro, y lo deshaces diciendo "deshaz el cambio <id>". Todo queda en la carpeta `equipo-ia` dentro de tu carpeta de Claude (`~/.claude/equipo-ia/`).
- Nunca tocan tu perfil (`~/.claude/mi-perfil/`) ni sus propios archivos.
- Lo que cuesta plata, un repo que la revisión califica ROJO o algo de tus clientes o tu trabajo vuelve a ti como pregunta. No instalan nada: te dan `/complementos:buscar-skill` para un repo que traes o `/complementos:recomendar` para saber qué te conviene.
- **Lo que no trae esta versión, a propósito:** la vigilancia automática cada noche, los ganchos (hooks), cambios a `settings.json` y tareas programadas. Algo que corre solo, sin que lo mires, necesita en cada computadora un piso de seguridad (límite de gasto, permisos cerrados, registro de lo que hizo) que todavía no se puede revisar igual en Mac y en Windows. Por ahora el equipo trabaja cuando se lo pides.
- Funciona en Mac y en Windows (con Git for Windows, como el resto del setup).
