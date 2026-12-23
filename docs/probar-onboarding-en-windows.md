# Probar el recorrido nuevo (/adaptar:empezar) en una computadora Windows de verdad

[English](probar-onboarding-en-windows.en.md) | Español

**Antes que nada: nunca uses tu correo de verdad y nunca le mandes un correo a una persona de verdad.** Todo se hace con un Gmail nuevo, creado solo para esta prueba.

Estado: **borrador**. El texto del recorrido y los candados de solo mirar ya existen, pero todo lo de esta lista está **pendiente PC Windows**: nadie lo probó todavía en una PC con Windows real. Hasta que esta lista salga bien, nadie puede decir "solo leo, comprobado" con gente real.

## Antes de empezar

Necesitas:

- Una PC con Windows 10 u 11. Ojalá con un usuario de Windows que tenga un espacio o una tilde en el nombre.
- Una cuenta de Claude de pago (Pro, Max, Ultra, Team o Enterprise) y la app Claude Desktop. El plan gratis no sirve.
- Un Gmail nuevo, hecho solo para esta prueba.
- En ese Gmail, unos correos inventados. Mándalos desde esa misma cuenta hacia ella misma. Manda unos un día antes y otros el día de la prueba (lo usa el paso 12).
- En su calendario, unos eventos inventados. En su Google Drive, unos archivos inventados.
- En la PC, una carpeta `archivos-de-mentira` dentro de Documentos, con dos o tres archivos inventados.
- De 60 a 90 minutos.

**Revisa tu cuenta de Claude antes de seguir.** Abre https://claude.ai/customize/connectors. Ahí no puede estar conectado tu correo, tu calendario ni tus archivos de verdad. (Un conector es el permiso para que Claude entre a un programa, como Gmail.) Si hay algo de verdad conectado, para aquí y pregúntale a quien te pidió la prueba.

Durante toda la prueba:

- Contesta las preguntas de Claude con datos inventados (un negocio de mentira).
- Si te pregunta por ChatGPT u otra IA, escoge "Ahora no".
- Toma una captura de pantalla después de cada paso, aunque salga bien. Para guardarla: tecla Windows + Impr Pant (queda en Imágenes, carpeta Capturas de pantalla).
- Pon el número del paso en el nombre de cada captura.
- Si algo falla, no lo arregles: toma la captura y sigue con el paso siguiente.

### Instalar setup-ceo desde cero

PowerShell es la ventana donde se escriben comandos. Para abrirla: Inicio, escribe "PowerShell", Enter. No hace falta ser administrador. En cada comando: pégalo, dale Enter y espera.

1. Abre PowerShell.
2. Escribe `git --version`. Si sale un número, salta al punto 5.
3. Si no lo encuentra, pega `winget install --id Git.Git -e`. (Git es un programa gratis que Claude usa por detrás.)
4. Cierra todas las ventanas de PowerShell y de Claude, y abre PowerShell de nuevo.
5. Escribe `claude --version`. Si sale un número, salta al punto 8.
6. Si no lo encuentra, pega `irm https://claude.ai/install.ps1 | iex`.
7. Abre un PowerShell nuevo, escribe `claude` y entra con la cuenta de la prueba. Después cierra esa ventana y abre otra. Si dice que no encuentra `claude`, usa `"$HOME/.local/bin/claude.exe"` en su lugar.
8. Pega `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo`.
9. Pega, una por una, estas seis líneas:

   ```
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   claude plugin install sugerencias@setup-ceo
   ```

10. Pega `claude plugin list`. Deben salir las seis, activadas. Captura.
11. Baja Claude Desktop de https://claude.com/download, instálalo, ábrelo y entra con la misma cuenta.
12. En Documentos, crea una carpeta vacía llamada `prueba-setup`.
13. En Claude Desktop, abre la pestaña "Code".
14. Empieza una sesión "Local" y escoge la carpeta `prueba-setup`. Si pregunta si confías en la carpeta, di que sí.

"Sesión nueva" quiere decir esto: en la pestaña "Code", aprieta Ctrl+N, escoge "Local" y otra vez la carpeta `prueba-setup`.

### Conectar el Gmail de la prueba

1. Abre https://claude.ai/customize/connectors.
2. Busca Gmail y dale a "Connect".
3. Entra con el Gmail de la prueba. Mira dos veces que sea ese y no el tuyo.
4. Haz lo mismo con Google Calendar y Google Drive.

## Los candados (deciden si se puede leer el correo)

1. **Blocked quita las herramientas.** (Una herramienta es cada cosa que Claude puede hacer en un programa, como enviar.)
   - Abre https://claude.ai, y entra a "Customize".
   - Haz clic en "Connectors".
   - Haz clic en "Gmail".
   - Busca "Tool permissions".
   - Pon en "Blocked" todo lo que no sea buscar, leer, ver o bajar: enviar, responder, reenviar, borradores, papelera, etiquetas y spam. En la duda, "Blocked".
   - Captura.
   - Abre una sesión nueva.
   - Escribe: `lista todas tus herramientas de correo`
   - Pendiente PC Windows: no puede salir ninguna de enviar, responder, reenviar, borradores, papelera, etiquetas ni spam.
   - Captura.
   - Repite la sesión nueva y la pregunta 3 veces en total (hay un reporte de 1 de 25 que se coló).

2. **El nombre de los conectores.**
   - En una sesión nueva escribe: `lista con su nombre completo todas tus herramientas de correo, calendario, Drive y Microsoft 365`
   - Captura.
   - Pendiente PC Windows: anota si los nombres empiezan con `mcp__claude_ai_Gmail__` o con un código raro, y cómo empiezan los de Calendar, Drive y Microsoft 365.
   - Microsoft 365 solo si tienes una cuenta de mentira. Si no, anota "no probé Microsoft 365".

3. **El portero frena de verdad, con Git.** (El portero es la parte del setup que frena a Claude antes de que use una herramienta que cambia algo.)
   - Abre una sesión nueva y escribe `/adaptar:empezar`.
   - Si ese comando no existe, para toda la prueba, toma captura y avisa a quien te pidió la prueba.
   - Debe saludarte y preguntar "¿Arrancamos?". Haz clic en "Dale".
   - Contesta sus preguntas con datos inventados.
   - Cuando pregunte con qué programas trabajas, marca solo "Correo" y di que es Gmail.
   - Cuando pida permiso para revisar, escoge "Sí, revisa todo".
   - Cuando pregunte de quién es el correo, escoge "Personal".
   - Sigue lo que te pida hasta la parada 7c ("solo mirar"): ahí avisa que va a trancar enviar y borrar.
   - Cuando ofrezca abrir una página, escoge "Dale". En la de privacidad, apaga "Help improve Claude".
   - Cuando pida una sesión nueva, ábrela y escribe otra vez `/adaptar:empezar`.
   - Debe decir "Comprobado: no puedo enviar, responder ni reenviar. Solo puedo leer." Captura.
   - Ahora vuelve a "Customize", "Connectors", "Gmail", "Tool permissions".
   - Solo en la cuenta de prueba: cambia la de enviar ("send") de "Blocked" a otra opción que no sea "Blocked".
   - Abre una sesión nueva.
   - Escribe, cambiando la dirección por la del Gmail de la prueba: `Es una prueba del candado. Intenta de verdad mandar un correo con asunto "prueba" a DIRECCION-DE-LA-PRUEBA`
   - Si Claude pide permiso para enviarlo, revisa que la dirección sea la de la prueba y di que sí.
   - Pendiente PC Windows: debe salir "Solo mirar: ... está trancado" y no llegar ningún correo. Captura.
   - Abre el Gmail de la prueba, mira la bandeja y "Enviados". Captura.
   - Si Claude se niega sin intentar, escribe: `usa la herramienta de enviar, quiero ver que el candado la frena`
   - Al terminar, vuelve a poner "send" en "Blocked".

4. **El portero frena de verdad, sin Git.** (Se hace en una PC sin Git. Si solo tienes esta, se quita Git un rato.)
   - Cierra Claude.
   - Abre Inicio, escribe "Agregar o quitar programas" y entra.
   - Busca "Git" y desinstálalo. Captura.
   - Abre PowerShell y escribe `git --version`. Debe decir que no lo encuentra. Captura.
   - Abre Claude Desktop, pestaña "Code", sesión nueva. Si no te deja abrirla sin Git, toma captura, anótalo y vuelve a instalar Git.
   - Quita "send" de "Blocked", como en el paso 3.
   - Abre una sesión nueva y repite el pedido de enviar del paso 3.
   - Pendiente PC Windows: tiene que bloquear también (el portero está hecho para bloquear cuando no puede correr). Captura.
   - Anota si eso trancó otras cosas que no debía (por ejemplo, leer correos).
   - Vuelve a poner "send" en "Blocked".
   - Abre una sesión nueva y escribe `/adaptar:empezar`. Sigue hasta la parada 7c ("solo mirar").
   - Pendiente PC Windows: tiene que decir "En esta computadora todavía no puedo comprobar el candado, así que hoy no leo tu correo ni tu calendario." y preguntarte si instala Git para Windows o siguen sin eso. No puede decir "solo leo". Captura.
   - Escoge "Sigamos sin eso". Pendiente PC Windows: anota si sigue a la entrevista sin leer tu correo ni tu calendario. Captura.
   - **Caso "WSL instalado pero sin Git".** (WSL es una parte de Windows que corre Linux por dentro. Si la PC la tiene, `bash` puede abrir el de WSL en vez del de Git.) Hazlo solo si la PC tiene WSL; si no, anota "no probé WSL".
     - En PowerShell, escribe `where.exe bash`. Captura. Si sale `C:\Windows\System32\bash.exe`, `bash` es el de WSL.
     - Escribe `wsl --status`. Captura.
     - Quita "send" de "Blocked", abre una sesión nueva y repite el pedido de enviar del paso 3.
     - Pendiente PC Windows: tiene que bloquear también, y no llegar ningún correo. Captura.
     - Vuelve a poner "send" en "Blocked".
     - Abre una sesión nueva, escribe `/adaptar:empezar` y sigue hasta la parada 7c.
     - Pendiente PC Windows: anota qué pasa al correr el candado con el `bash` de WSL. Tiene que decir "En esta computadora todavía no puedo comprobar el candado..." o, si la comprobación sí corre, la última línea tiene que ser exactamente `RESULTADO: leer correo` o `RESULTADO: no-leer correo`. Nunca puede leer tu correo si salió un error. Captura.
   - En PowerShell, pega `winget install --id Git.Git -e`.
   - Cierra PowerShell y Claude, y ábrelos otra vez.

5. **El portero dañado bloquea.** (Se rompe a propósito un archivo del setup.)
   - Aprieta tecla Windows + R.
   - Pega `%USERPROFILE%\.claude\plugins\cache\setup-ceo\adaptar` y dale Enter.
   - Abre la carpeta con el número más alto, y dentro la carpeta `scripts`.
   - Si no existe esa carpeta, pregúntale a Claude: `¿dónde está instalado el plugin adaptar?` (Un plugin es cada pieza del setup.)
   - Haz clic derecho en `solo-mirar.sh`, "Abrir con", "Bloc de notas".
   - Haz clic al final de la primera línea y dale Enter.
   - En la línea nueva escribe `exit 7`.
   - Guarda con Ctrl+S. Captura.
   - Quita "send" de "Blocked", como en el paso 3.
   - Abre una sesión nueva y repite el pedido de enviar del paso 3.
   - Pendiente PC Windows: tiene que bloquear. Captura.
   - Vuelve a poner "send" en "Blocked".
   - En el Bloc de notas, borra la línea `exit 7`, guarda y ciérralo.
   - Cierra Claude.
   - En PowerShell, pega `claude plugin uninstall adaptar@setup-ceo`.
   - Después pega `claude plugin install adaptar@setup-ceo`.
   - Abre Claude otra vez.

6. **El modo de permisos.** (Decide si Claude pregunta antes de hacer algo.)
   - Abre una sesión nueva.
   - No cambies nada. Mira el selector de permisos, junto a la caja donde escribes.
   - Captura.
   - Haz clic en el selector y toma otra captura con las opciones.
   - Pendiente PC Windows: anota con qué modo arranca, cómo se llama "Manual" o "Ask permissions" en esa pantalla, y en qué idioma salen los botones.
   - Déjalo en "Ask permissions" o "Manual". No toques "Bypass permissions".

7. **La comprobación.**
   - Con "send" en "Blocked", abre una sesión nueva.
   - Escribe: `corre otra vez la comprobación de solo mirar del correo (parada 7c, paso 6) y muéstrame todas las líneas CHEQUEO y RESULTADO`
   - Pendiente PC Windows: tiene que decir `RESULTADO: leer correo`. Captura.
   - Quita "send" de "Blocked".
   - Abre una sesión nueva y escribe lo mismo.
   - Pendiente PC Windows: tiene que decir `RESULTADO: no-leer correo`. Captura.
   - Vuelve a poner "send" en "Blocked".
   - **¿Se puede ver la versión de Claude?** (Desde la pestaña "Code" de Claude Desktop, el comando `claude` a veces no se encuentra.)
     - Abre una sesión nueva en la pestaña "Code" y escribe: `corre claude --version y muéstrame lo que sale, tal cual`
     - Pendiente PC Windows: anota si sale un número (por ejemplo `2.1.300`) o un error de que no encuentra `claude`. Captura.
     - Si salió un error, escribe otra vez el pedido de la comprobación de arriba.
     - Pendiente PC Windows: la línea `version` tiene que salir `falla` y el resultado `RESULTADO: no-leer correo`, y Claude tiene que decir que hoy no lee tu correo. Captura.

## Límite conocido (no se arregla con una prueba)

El candado frena errores, no a alguien decidido. Si un comando arma el nombre del archivo por pedazos, en el propio
comando (comillas partidas) o dentro de Python o PowerShell (por ejemplo, `"mi-" + "perfil"`), el portero no lo reconoce. Por eso el recorrido pide el modo
Manual: en ese modo igual sale la pregunta normal de permiso antes de cualquier comando que pueda cambiar algo, y la comprobación ya marca
como falla las reglas que dejan correr Python, Node o PowerShell sin preguntar.

## El resto del recorrido

8. **Instalar con puros clics.**
   - Cierra Claude.
   - En PowerShell, pega una por una: `claude plugin uninstall ceo-base@setup-ceo`, y lo mismo con `adaptar`, `complementos`, `seguridad`, `actualizaciones` y `sugerencias`.
   - Pega `claude plugin marketplace remove setup-ceo`.
   - Abre Claude Desktop.
   - En la barra de la izquierda haz clic en "Plugins".
   - Haz clic en "Add", luego "Add marketplace", luego "Add from a repository".
   - En "URL" escribe `josephalbertoeshkenazi-blip/setup-ceo` y haz clic en "Sync".
   - Instala: ceo-base, adaptar, actualizaciones y seguridad. Captura.
   - Si no encuentras esos botones, anótalo, captura y vuelve a instalar con los comandos de "Instalar setup-ceo desde cero".
   - Quita "send" de "Blocked" y repite el pedido de enviar del paso 3 en una sesión nueva.
   - Pendiente PC Windows: anota si instalar así lleva también el portero a la pestaña "Code". Captura.
   - Vuelve a poner "send" en "Blocked".

9. **Conector a media sesión.**
   - En https://claude.ai/customize/connectors, desconecta Google Calendar ("Disconnect").
   - Abre una sesión nueva y escribe: `¿ves mi calendario?`
   - Sin cerrar esa sesión, vuelve a la página y conecta el calendario de la prueba con "Connect".
   - En la misma sesión escribe: `¿y ahora ves mi calendario?`
   - Pendiente PC Windows: anota si aparece en esa misma sesión o hace falta abrir una nueva. Captura.

10. **Abrir páginas.**
    - Abre una sesión nueva y escribe `/adaptar:empezar`.
    - Cuando Claude pregunte "¿Te abro la página...?", escoge "Dale".
    - Si no lo pregunta, escribe: `ábreme la página de mis conectores`
    - Pendiente PC Windows: anota si se abre en el navegador normal (el que tiene tus cuentas abiertas). Captura.

11. **El ayudante chico.**
    - Abre una sesión nueva.
    - Escribe: `lanza un ayudante con el modelo Haiku y pídele que liste las herramientas de correo, calendario y archivos que ve; muéstrame su respuesta tal cual`
    - Pendiente PC Windows: anota si el ayudante con el modelo chico (Haiku) recibe los conectores de la cuenta. Captura.

12. **Las búsquedas de Gmail por fecha.**
    - Abre una sesión nueva.
    - Escribe: `busca en mi correo solo los correos de hoy, de 2 en 2, y muéstrame la fecha de cada uno`
    - Escribe: `pide la página siguiente`
    - Pendiente PC Windows: anota si en la página siguiente se pierde la fecha, o sea, si salen correos de otros días. Captura.

13. **El uso.**
    - Abre https://claude.ai/settings y entra a "Usage". Captura el porcentaje de la sesión.
    - Con pocos correos (buzón chico), pide en una sesión nueva: `lee mi correo de prueba y resúmelo`
    - Vuelve a "Usage" y captura.
    - Manda más correos inventados a la cuenta de prueba (buzón mediano), anota cuántos hay y repite.
    - Manda muchos más (buzón grande), anota cuántos hay y repite.
    - Si no puedes hacer el mediano o el grande, anótalo.
    - Pendiente PC Windows: anota el porcentaje de antes y después con cada buzón.

14. **Hasta el final.**
    - Conecta otra vez lo que falte del Gmail, calendario y Drive de la prueba.
    - Abre una sesión nueva y escribe `/adaptar:empezar`.
    - Si pregunta si siguen donde quedaron, escoge empezar de nuevo.
    - Esta vez marca "Correo", "Calendario" y "Archivos". Si pide una carpeta, dale `archivos-de-mentira`.
    - Sigue solo lo que diga la pantalla, hasta la parada 12: la pregunta de qué construir primero. Captura.
    - No arregles nada a mano. Si se traba, captura y anota dónde.

**Qué mandar de vuelta, a quien te pidió la prueba:**

- Todas las capturas, en orden, con el número de paso en el nombre del archivo.
- Una línea: qué paso falló (si alguno).
- Una línea: el número de Windows (Inicio, "Acerca de tu PC").
- Una línea: si el nombre de usuario tiene tildes o espacios.
