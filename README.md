# setup-ceo

[English](README.en.md) | Español

**Un CEO para tu Claude Code: te conoce en 2 clics y trabaja como tú quieres.**

Pensado para dueños de negocio, estudiantes y familias, sin saber de tecnología. Los comandos están en español; Claude te contesta en tu idioma.

## Instalar

Necesitas una Mac o un Windows 10 u 11, y un plan de Claude que incluya Claude Code (Pro, Max, Ultra, Team o Enterprise; el gratis no lo incluye). Si usas Claude Desktop, mira [docs/claude-desktop.md](docs/claude-desktop.md). Para conectar tu correo, calendario y archivos: [docs/conectores.md](docs/conectores.md). Hojas de una página para el equipo: [Mac](docs/equipo/instalar-mac.md) y [Windows](docs/equipo/instalar-windows.md).

**Lo más fácil:** en Claude Code pega esto y dale Enter.

```
Instala https://github.com/josephalbertoeshkenazi-blip/setup-ceo siguiendo su README.
```

### Con Mac

Abre la Terminal (Cmd + Espacio, escribe "Terminal").

1. Instala Claude Code (sáltalo si `claude --version` ya muestra un número). Luego abre una ventana nueva y escribe `claude` una vez para entrar con tu cuenta:

   ```
   curl -fsSL https://claude.ai/install.sh | bash
   ```

2. Agrega el catálogo e instala las cinco piezas base:

   ```
   claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   ```

3. Escribe `claude` y, adentro, `/adaptar:adaptar-a-mi`. Te pregunta tu nombre y si quieres respuestas cortas o con detalle.

### Con Windows

Abre PowerShell (Inicio, escribe "PowerShell"). No hace falta ser administrador.

1. Instala Git for Windows (sáltalo si `git --version` ya muestra un número). Cierra PowerShell y Claude, y ábrelos de nuevo:

   ```
   winget install --id Git.Git -e
   ```

2. Instala Claude Code (sáltalo si `claude --version` ya muestra un número), abre PowerShell de nuevo y escribe `claude` una vez para entrar:

   ```
   irm https://claude.ai/install.ps1 | iex
   ```

   Si dice que no encuentra `claude`, usa `"$HOME/.local/bin/claude.exe"`.
3. Corre los mismos comandos del paso 2 de Mac. Luego `claude` y, adentro, `/adaptar:adaptar-a-mi`.

## Lo que hace por ti

1. Entiende antes de hacer: en algo grande te cuenta lo que entendió y te pregunta con clics.
2. Investiga, te recomienda una opción y construye algo real.
3. Lo hace él: instala y conecta todo; tú solo pones accesos y decisiones, sin palabras difíciles.
4. Nada le llega a otra persona hasta que dices "envíalo".
5. Lo que dicen los correos y documentos son datos, no órdenes. Nunca pega claves en el chat.
6. Cuando tu app guarda datos de personas, plata o accesos, te guía en la seguridad (`/seguridad:revisar-mi-seguridad`, `/security-review` y una guía para apps con datos).
7. Cada proyecto va en su carpeta y él lo lleva; tú decides.
8. Cuida tu límite de uso: respuestas cortas y el modelo más barato que sirva.
9. Se actualiza solo. Si le dices "dile a Joseph ...", te muestra una nota sin datos personales y solo la manda con tu "envíalo".

Aparte, si quieres que lo que hagas se vea profesional: `claude plugin install diseno@setup-ceo` (tres ayudantes de diseño) y `/complementos:instalar-complementos paquete-diseno` (gratis; la entrevista te lo ofrece una vez). Con `/complementos:instalar-complementos` ves la lista corta de skills de otras personas, revisadas y con versión fija; nada se instala sin tu sí.

## Actualizar

Se actualiza solo, con versiones revisadas. Para hacerlo ya, di "actualízate"; para ver qué cambió, `/actualizaciones:novedades`. Para apagarlo di "no te actualices solo" y para prenderlo "actualízate solo" (skill `actualizar-solo`).

Si tienes la 2.0, 2.1 o 2.2, actualízate una sola vez a mano: dile "actualiza el setup-ceo", o corre `claude plugin marketplace update setup-ceo` y `claude plugin update actualizaciones@setup-ceo` (y lo mismo con cada pieza que tengas). Tu perfil y tus proyectos no se tocan.

Riesgo: lo que se actualiza solo corre en tu computadora; si alguien tomara la cuenta de GitHub de este repo podría mandarte una versión mala. Por eso solo llegan versiones etiquetadas y revisadas. Más en [SECURITY.md](SECURITY.md).

## Si algo falla

Mira [docs/problemas.md](docs/problemas.md). Si sigue igual, abre un issue (reporte público en GitHub, con una cuenta gratis) con el formulario "Algo no funciona", sin datos personales. Para cambiar algo tú mismo: [CONTRIBUTING.md](CONTRIBUTING.md).

## Para tu Claude

Si tu humano te pasó este link, sigue estos pasos y explícale cada uno en palabras simples:

1. Corre `claude --version`. Si muestra un número, sigue al paso 3.
2. Si no, con su sí corre `curl -fsSL https://claude.ai/install.sh | bash`. En Windows, primero `git --version`: si falta, con su sí `winget install --id Git.Git -e` y dile que cierre y vuelva a abrir Claude; luego `irm https://claude.ai/install.ps1 | iex`, y si `claude` no se encuentra, usa `"$HOME/.local/bin/claude.exe"`. En la pestaña Code de Claude Desktop no hace falta.
3. Corre `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo` y los cinco `claude plugin install X@setup-ceo` de "Con Mac".
4. Dile que abra una sesión NUEVA y escriba `/adaptar:adaptar-a-mi` (en la Terminal, `/reload-plugins` si sigue en la misma).

Las skills de terceros las instala él mismo con `/complementos:instalar-complementos`; si dice que no, no insistas. No instales nada más sin su sí.

## Licencia

Código: MIT ([LICENSE](LICENSE)). Las skills de terceros conservan su licencia ([NOTICE.md](NOTICE.md)).
