# Instalar setup-ceo

[English](instalar.en.md) | Español · [Volver al README](../README.md)

Todo lo que antes estaba en el README sobre cómo instalar, palabra por palabra: Claude Desktop, la Terminal, Windows y la lista de permisos.

## Empieza en 5 minutos

Lo que necesitas antes:

- Una computadora con Mac, o con Windows 10 u 11. En Windows también necesitas Git for Windows (un programa gratis que Claude Code usa por detrás para correr sus avisos y revisiones); abajo va cómo instalarlo.
- Un plan de Claude que incluya Claude Code: Pro, Max, Ultra, Team o Enterprise (o una cuenta de Console). El plan gratis no lo incluye ([fuente](https://code.claude.com/docs/en/setup)).

### Con Claude Desktop

1. Baja Claude Desktop de [claude.com/download](https://claude.com/download), ábrelo y entra con tu cuenta.
2. Crea una carpeta vacía llamada `mi-claude` dentro de Documentos. En Claude Desktop abre la pestaña "Code", empieza una sesión **local** (corre en tu computadora, no en la nube) y escoge esa carpeta. Si te pregunta si confías en la carpeta, di que sí.
3. Pega esto y dale Enter:

   ```
   Instala https://github.com/josephalbertoeshkenazi-blip/setup-ceo siguiendo su README.
   ```

   Claude te va a pedir permiso para comandos. Di que sí solo a estos: `claude --version`, `curl -fsSL https://claude.ai/install.sh | bash` (solo si falta Claude Code), `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo` y los seis `claude plugin install ...@setup-ceo`. En Windows, en vez del `curl`, también puede pedir estos: `git --version`, `winget install --id Git.Git -e` (solo si falta Git), `irm https://claude.ai/install.ps1 | iex` (solo si falta Claude Code) y `"$HOME/.local/bin/claude.exe"` (si no encuentra `claude`). Si pide otra cosa, di que no y pregúntale para qué es.

4. Cuando termine, abre una sesión NUEVA en la pestaña "Code" y escribe `/adaptar:adaptar-a-mi`.

Más detalle, y qué se puede y qué no en las pestañas Chat y Cowork: [docs/claude-desktop.md](claude-desktop.md).

Hojas cortas para el equipo, una página cada una: [instalar en Windows](equipo/instalar-windows.md), [instalar en Mac](equipo/instalar-mac.md) y [actualizar](equipo/actualizar.md).

### Con la Terminal

En Mac: abre la Terminal con Cmd + Espacio, escribe "Terminal" y Enter. En Windows hay una sección propia, [Con Windows](#con-windows), más abajo.

1. Instala Claude Code con el instalador oficial (sáltate esto si `claude --version` ya muestra un número):

   ```
   curl -fsSL https://claude.ai/install.sh | bash
   ```

   Abre una ventana nueva de la Terminal y corre `claude` una vez para entrar con tu cuenta.
2. Agrega el catálogo:

   ```
   claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo
   ```

3. Instala las seis piezas base:

   ```
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   claude plugin install sugerencias@setup-ceo
   ```

4. En la Terminal escribe `claude` y Enter. Adentro, escribe `/adaptar:adaptar-a-mi`.

La entrevista dura unos 10 minutos. Puedes hablar libre o por voz, pausar y seguir otro día, y traer lo que otra IA (ChatGPT, por ejemplo) ya sabe de ti. No pierde nada de lo anterior. Al final te recomienda lo que te sirve e instala el resto de los plugins (`negocios`, `diseno`, `programar`, `avisos`) solo con tu sí. Lo de afuera no sale de una lista fija: la entrevista investiga qué está saliendo y qué te sirve hoy (`/complementos:recomendar`), revisa cada repo y te pregunta antes de instalar.

Lo primero que hace `/adaptar:adaptar-a-mi` es preguntarte si ya usaste Claude Code y si usas el chat de Claude o ChatGPT. Si es así, trae lo que ya saben de ti con un copiar y pegar (tú decides qué se lee y confirmas el resumen antes de guardarlo), y después te pregunta solo lo que falta. Si no usas nada de eso, la entrevista corre completa.

Para repetirlo más adelante: `/adaptar:trae-mi-memoria` trae en 2 minutos lo que el chat de Claude, ChatGPT, Gemini u otra IA ya sabe de ti, sin repetir la entrevista.

**Más rápido.** En vez de escribir los comandos, pégale esto a Claude Code:

```
Instala https://github.com/josephalbertoeshkenazi-blip/setup-ceo siguiendo su README.
```

Revisado con Claude Code 2.1.318 en macOS, 2026-11-05. En Windows 10 y 11 funcionan todas las piezas menos Avisos (solo Mac); falta la prueba en una computadora Windows real, que sigue la lista de [docs/probar-en-windows.md](probar-en-windows.md).

### Con Windows

Abre PowerShell (el botón de Inicio, escribe "PowerShell" y Enter). No hace falta ser administrador.

1. Instala Git for Windows (sáltate esto si `git --version` ya muestra un número):

   ```
   winget install --id Git.Git -e
   ```

   Cierra todas las ventanas de PowerShell y de Claude y ábrelas de nuevo. Sin Git, los avisos y revisiones del setup no corren.
2. Instala Claude Code (sáltate esto si `claude --version` ya muestra un número):

   ```
   irm https://claude.ai/install.ps1 | iex
   ```

   Abre una ventana nueva de PowerShell y corre `claude` una vez para entrar con tu cuenta. Si dice que no encuentra `claude`, usa `"$HOME/.local/bin/claude.exe"` en su lugar.
3. Agrega el catálogo y las seis piezas base, con los mismos comandos `claude plugin marketplace add ...` y `claude plugin install ...@setup-ceo` de "Con la Terminal".
4. Escribe `claude` y Enter. Adentro, escribe `/adaptar:adaptar-a-mi`.

Python es opcional: si lo tienes (`py -3`), el setup guarda algunas cosas de memoria extra; si no, todo lo demás funciona igual. Si te sale una ventana de la Microsoft Store al escribir `python`, ciérrala: eso no es Python de verdad. Más ayuda en [docs/problemas.md](problemas.md).

### Tus proyectos los lleva tu CEO

Dile «empieza el proyecto X». Tu CEO crea la carpeta (`Proyectos/<nombre>`, al lado de la carpeta del CEO, con `CLAUDE.md` y `notas.md`), abre su sesión él mismo si la app trae la herramienta y, si no, le pasa el trabajo a ayudantes en segundo plano. Te cuenta cuando le preguntas. Puedes entrar al proyecto si quieres, pero no hace falta. Elige una sola superficie: Desktop (recomendado) o Terminal, porque no se ven entre sí. Fuentes: [mensajes entre sesiones](https://code.claude.com/docs/en/cross-session-messaging.md) y [Claude Code en Desktop](https://code.claude.com/docs/en/desktop.md).
