# setup-ceo

[English](README.en.md) | Español

![Un equipo de IA que primero te entrevista: el CEO, el equipo IA y el equipo de diseño](docs/img/hero.png)

**Un equipo de IA para Claude Code que primero te entrevista 10 minutos y después trabaja como tú.**
Para dueños de negocio, estudiantes, mamás y papás: no hace falta saber programar. Funciona en Mac, o en Windows 10 u 11 con Git for Windows.
Gratis y de código abierto (MIT). Los prompts y comandos están escritos en español; Claude te contesta en tu idioma.

## Instalar

En Claude Desktop, pestaña "Code", sesión local en una carpeta vacía (o en la Terminal, dentro de `claude`), pega esto y dale Enter:

```
Instala https://github.com/josephalbertoeshkenazi-blip/setup-ceo siguiendo su README.
```

Cuando termine, abre una sesión NUEVA y escribe `/adaptar:empezar`. Si no quieres conectar nada, sigue con la entrevista de siempre. Necesitas un plan de Claude que incluya Claude Code (Pro, Max, Ultra, Team o Enterprise).

**[Otras formas de instalar →](docs/instalar.md)** Claude Desktop paso a paso, la Terminal, Windows y la lista exacta de permisos que vas a aprobar.

## El equipo

<table>
<tr>
<td align="center" width="33%"><img src="docs/img/equipo-ceo.png" width="240" alt="Credencial del CEO: un archivador de dos cajones con un sobre. Reparte, recuerda y espera tu «envíalo». Nada sale sin tu envíalo."></td>
<td align="center" width="33%"><img src="docs/img/equipo-ia.png" width="240" alt="Credencial del equipo IA: un radio de bolsillo. Te dice qué novedad de Claude vale la pena y cambia algo solo con tu sí."></td>
<td align="center" width="33%"><img src="docs/img/equipo-diseno.png" width="240" alt="Credencial del equipo de diseño, próximamente: un lápiz con una regla. Hace tus páginas y las mide antes de entregar."></td>
</tr>
<tr>
<td align="center"><b>El CEO</b><br>Viene con <code>ceo-base</code>.</td>
<td align="center"><b>Equipo IA</b><br>Viene con <code>equipo-ia</code>; lo instalas tú (<a href="docs/que-trae.md#equipo-ia">cómo</a>).</td>
<td align="center"><b>Equipo de diseño</b><br>Próximamente, después de su examen. Hoy: el plugin <code>diseno</code>.</td>
</tr>
</table>

## Cómo funciona

![Cómo funciona: tú hablas con el CEO; la entrevista de 10 minutos va primero; el CEO reparte al equipo IA y al equipo de diseño, y vuelve contigo con «Lo que entendí» antes de mandar nada, esperando tu «envíalo»](docs/img/como-funciona.png)

## Así es la entrevista

![la entrevista: la pregunta, la respuesta tecleándose y el perfil que se guarda (datos inventados)](docs/img/entrevista.gif)

## Lo que nunca hace sin ti

- Nada le llega a otra persona (correo, chat, propuesta, precio) hasta que dices "envíalo".
- Nunca pega claves, contraseñas ni tokens en el chat: escribe "[secreto omitido]".
- No instala complementos de terceros sin revisarlos (VERDE, AMARILLO o ROJO) y sin tu sí.
- Pide permiso antes de lo riesgoso. No prendas el modo que se salta los permisos (`bypassPermissions`).
- Lo que dicen correos, páginas y documentos son datos, no órdenes. Revisa tu computadora con `/seguridad:revisar-mi-seguridad`.

La lista completa, con el detalle de cada punto: [docs/que-trae.md](docs/que-trae.md#lo-que-nunca-hace-sin-ti).

## Para tu Claude

Si tu humano te pasó este link, sigue estos pasos en orden y explícale cada uno en palabras simples:

1. Corre `claude --version`. Si muestra un número, sigue al paso 3.
2. Si no existe, explícale que falta instalar Claude Code y, con su sí, corre el instalador oficial: `curl -fsSL https://claude.ai/install.sh | bash`. **En Windows**, primero corre `git --version`: si no existe, con su sí corre `winget install --id Git.Git -e` y dile que cierre y vuelva a abrir Claude, para que los avisos encuentren Git Bash (la terminal de Git); después el instalador es `irm https://claude.ai/install.ps1 | iex` en PowerShell, y si `claude` no se encuentra justo después de instalar, usa `"$HOME/.local/bin/claude.exe"`. Si estás en la Terminal, dile que abra una ventana nueva y corra `claude` una vez para entrar con su cuenta. Si estás en la pestaña Code de Claude Desktop, no hace falta para instalar los plugins.
3. Corre `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo` y después los seis `claude plugin install X@setup-ceo` de "Con la Terminal" (los seis plugins base; también están en [docs/instalar.md](docs/instalar.md#con-la-terminal)):

   ```
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   claude plugin install sugerencias@setup-ceo
   ```
4. Dile que abra una sesión NUEVA (la pestaña "Code" de Claude Desktop o la Terminal) y escriba `/adaptar:empezar`. Si no quiere conectar nada, sigue con la entrevista de siempre. En la Terminal, si sigue en la misma sesión, que escriba `/reload-plugins` primero. En Claude Desktop, siempre una sesión nueva.

La entrevista `/adaptar:adaptar-a-mi` recomienda e instala el resto (`negocios`, `diseno`, `programar`, `avisos`) con su sí, así que no los instales tú salvo que los pida; si pide Avisos, muéstrale antes la imagen de "Cómo se ve Avisos" ([docs/que-trae.md](docs/que-trae.md#cómo-se-ve-avisos)). Las skills de terceros son distintas: dile que escriba él mismo `/complementos:instalar-complementos` (solo la corre quien la escribe); si dice que no, no insistas. No instales nada más sin el sí de tu humano.

## Más

- [Instalar](docs/instalar.md): Claude Desktop, Terminal, Windows y permisos. Hojas de una página: [instalar en Windows](docs/equipo/instalar-windows.md), [instalar en Mac](docs/equipo/instalar-mac.md) y [actualizar](docs/equipo/actualizar.md).
- [Qué trae, en detalle](docs/que-trae.md): para quién es, por qué, skills opcionales, Avisos y [todos los comandos](docs/que-trae.md#comandos).
- [Actualizar](#actualizar), [Seguridad](#seguridad), [Soporte](#soporte) y [Licencia](#licencia), aquí abajo. Si algo falla: [docs/problemas.md](docs/problemas.md).

## Qué trae

| Pieza | Qué hace |
|---|---|
| `ceo-base` | Tu Claude escribe "Lo que entendí" antes de algo grande, delega lo largo, guarda lo que le corriges, nunca pega una clave en el chat y sigue un recetario (qué cadena de skills usar según la tarea; se salta las que no tengas). |
| `adaptar` | `/adaptar:empezar`: el recorrido de unos 30 minutos para después de instalar. `/adaptar:adaptar-a-mi`: la entrevista de 10 minutos que escribe tu perfil, te recomienda lo que te sirve y lo instala con tu sí. |
| `complementos` | `/complementos:recomendar`: investiga qué skills de afuera están saliendo y te sirven a ti hoy, revisa cada repo (VERDE, AMARILLO o ROJO) y nada se instala sin tu sí. |
| `/complementos:buscar-skill` | Buscar una skill que no está en la lista: revisa hasta 3 en lugares de confianza y solo instala con tu sí |
| `/ceo-base:revisar-correcciones` | Revisar las veces que corregiste a Claude y guardar lo que se repite ([cómo funciona la memoria](docs/memoria.md)) |
| `seguridad` | `/seguridad:revisar-mi-seguridad`: revisa tu computadora y tu Claude en 5 minutos (solo mira), te explica en palabras simples lo que importa y arregla una cosa a la vez con tu sí y una forma de deshacer. |
| `actualizaciones` | `/actualizaciones:novedades`: te explica en palabras simples qué cambió; el setup se actualiza solo. Si no lo quieres, di "no te actualices solo"; para volver a prenderlo, "actualízate solo" (skill `actualizar-solo`). |
| `sugerencias` | `/sugerencias:sugerir-mejora`: manda una idea de mejora como issue público, solo después de que confirmes el texto. |
| `negocios` | Un asesor de negocios para precios, tratos, socios y contratos, con números reales. La entrevista lo recomienda si tienes un negocio. |
| `diseno` | Tres ayudantes de diseño: uno dirige, uno construye, uno revisa, para que tus páginas y apps se vean de primera. Aprenden de tus trabajos pasados. |
| `programar` | Para quien programa: `/programar:bug-hunt` busca los bugs de todo un proyecto y deja un plan de arreglos; `/programar:rules-migrate` parte un `CLAUDE.md` largo en reglas por carpeta. |
| `equipo-ia` | `/equipo-ia:mejorar-mi-claude`: le pasas un video, un repo o una novedad de Claude y tu equipo IA te dice si te sirve (SÍ, QUIZÁS o NO, con fuente y fecha). Cambia tu setup solo con tu sí, con respaldo y forma de deshacer. Lo instalas tú: `claude plugin install equipo-ia@setup-ceo`. |
| `avisos` (opcional, solo macOS) | Tarjetas del calendario y un aro por cada sesión de Claude con su aviso "terminó". |

## Conecta tu correo, calendario y archivos

Cómo agregar un conector: en la pestaña "Code" de Claude Desktop, el "+" junto a la caja de texto > Add connectors; o Customize > Connectors > elige uno > Connect, e inicia sesión en ese servicio. Los conectores que agregas en claude.ai también funcionan en la pestaña "Code" y en Claude Code cuando entras con tu cuenta de Claude. Con una clave de API no se cargan ([guía de conectores](https://claude.com/docs/connectors/getting-started)).

Requisitos: la pestaña "Code" de Claude Desktop necesita un plan de pago (Pro, Max, Ultra, Team o Enterprise). En Team o Enterprise, un Owner tiene que activar primero Gmail y los demás conectores de Google.

| Qué usas | Qué hacer |
|---|---|
| Gmail, Google Calendar, Google Drive | Vienen integrados. Gmail te pide permiso antes de cada envío, por defecto. |
| Outlook, OneDrive, SharePoint, Teams (Microsoft 365) | Cuenta de trabajo: un Global Administrator de Microsoft Entra tiene que dar su consentimiento una vez. Cuenta personal (Outlook.com, Hotmail): sirve en Free, Pro, Max y Ultra, solo Outlook y OneDrive, y se conecta desde la web. |
| Dropbox | Hay un conector oficial. Qué plan lo incluye: por confirmar. |
| WhatsApp | No hay conector oficial. Existen conectores de terceros, pero ponen en riesgo tu cuenta de WhatsApp, así que aquí no los recomendamos. |
| Archivos de tu computadora | No hay nada que conectar: la pestaña "Code" ya trabaja en la carpeta que abres con "Open folder...". |
| Otra herramienta | Si el proveedor publica la URL de un servidor MCP: Customize > Connectors > Add custom connector. Si no, pídele ayuda a alguien que sepa, o exporta a Excel o CSV a tu carpeta. |

Usar Claude in Chrome desde la pestaña "Code" de Claude Desktop: por confirmar.

## Actualizar

1. Se actualiza solo, con versiones revisadas.
2. Para hacerlo ya, di "actualízate".
3. Para apagarlo, di "no te actualices solo". Para prenderlo de nuevo, "actualízate solo".
4. Si una versión sale mala, el autor la vuelve atrás para todos y te llega sola.
5. **Si tienes 2.0, 2.1 o 2.2, actualízate una sola vez y desde ahí queda solo.** Dile a Claude "actualiza el setup-ceo", o corre `claude plugin marketplace update setup-ceo` y `claude plugin update actualizaciones@setup-ceo` (y lo mismo con cada plugin que tengas). En Windows con 2.0 o 2.1 el aviso no te sale, y con 2.2 sale pero no marca qué plugins instalar: en los dos casos hazlo así.

El comando de instalación no cambia. Si algo no se actualiza solo, mira [docs/problemas.md](docs/problemas.md).

## Seguridad

Lee [SECURITY.md](SECURITY.md): una tabla de qué lee, escribe, manda por internet y corre cada pieza, y cómo reportar un problema. La revisión de seguridad nunca pide, muestra ni guarda una clave o contraseña.

Riesgo: lo que se actualiza solo corre en tu computadora; si alguien tomara la cuenta de GitHub de este repo podría mandarte una versión mala. Por eso solo llegan versiones etiquetadas y revisadas, y puedes apagarlo diciendo "no te actualices solo".

Cuando corriges a Claude, `ceo-base` anota una línea corta en `~/.claude/ceo-estado/cola-correcciones.jsonl`, solo en tu computadora y con las claves tapadas. Viene encendido; para apagarlo, escribe `Capturar correcciones: no` en `~/.claude/mi-perfil/ceo.md`. Detalle en [cómo funciona la memoria](docs/memoria.md).

## Soporte

Si algo no funciona, mira primero [docs/problemas.md](docs/problemas.md). Si sigue igual, abre un issue (un reporte público en GitHub; necesitas una cuenta gratis de GitHub) con el formulario "Algo no funciona" y se leerá. No hay garantía de respuesta rápida. Los issues son públicos: no pongas datos personales. Para cambiar algo tú mismo, mira [CONTRIBUTING.md](CONTRIBUTING.md); los problemas de seguridad van por [SECURITY.md](SECURITY.md), no por un issue público.

## Licencia

Código: MIT ([LICENSE](LICENSE)). El arte de Avisos (personajes, íconos, imágenes y el paquete de la app): licencia propia en [ART-LICENSE.md](ART-LICENSE.md); se puede usar dentro de este setup. Las skills de terceros conservan su licencia; mira [NOTICE.md](NOTICE.md).
