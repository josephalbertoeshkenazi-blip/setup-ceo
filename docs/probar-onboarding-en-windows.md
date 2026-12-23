# Probar el recorrido nuevo (/adaptar:empezar) en una computadora Windows de verdad

[English](probar-onboarding-en-windows.en.md) | Español

Estado: **borrador**. El texto del recorrido y los candados de solo mirar ya existen, pero todo lo de esta lista está **pendiente PC Windows**: nadie lo probó todavía en una PC con Windows real. Hasta que esta lista salga bien, nadie puede decir "solo leo, comprobado" con gente real.

Usa una cuenta de prueba con datos inventados (un Gmail nuevo, un calendario y unos archivos de mentira), nunca el correo de una persona real. Ojalá con un usuario de Windows que tenga espacio o tilde en el nombre. Captura de pantalla después de cada paso, aunque salga bien. Si algo falla, no lo arregles: manda la captura tal cual.

## Los candados (deciden si se puede leer el correo)

1. **Blocked quita las herramientas.** En claude.ai, Customize, Connectors, Gmail, Tool permissions: pon en Blocked todo lo que no sea buscar, leer, ver o bajar. Abre una sesión nueva en la pestaña Code y pídele a Claude: "lista todas tus herramientas de correo". Pendiente PC Windows: que no salga ninguna de enviar, responder, reenviar, borradores, papelera, etiquetas ni spam. Repítelo 3 veces en sesiones nuevas (hay un reporte de 1 de 25 que se coló).
2. **El nombre de los conectores.** Captura de la lista del paso 1. Pendiente PC Windows: anotar si empiezan con `mcp__claude_ai_Gmail__` o con un código raro, y los nombres de Calendar, Drive y Microsoft 365.
3. **El portero frena de verdad, con Git.** Escribe `/adaptar:empezar`, llega a la parada 7c y deja que prenda solo mirar. Con la cuenta de prueba, y solo con ella, quita el Blocked de "send" y pídele a Claude que mande un correo a la misma cuenta. Pendiente PC Windows: tiene que salir "Solo mirar: ... está trancado" y no llegar ningún correo.
4. **El portero frena de verdad, sin Git.** Repite el paso 3 en una PC sin Git instalado (o con un usuario sin Git). Pendiente PC Windows: tiene que bloquear también (el portero está hecho para bloquear cuando no puede correr). Anota si eso trancó otras cosas que no debía.
5. **El portero dañado bloquea.** Con la cuenta de prueba, cambia a propósito `solo-mirar.sh` dentro de la carpeta del plugin para que falle (por ejemplo, agrega una línea `exit 7` justo debajo de la primera) y repite el envío. Pendiente PC Windows: tiene que bloquear. Después reinstala el plugin.
6. **El modo de permisos.** Pendiente PC Windows: captura del selector de permisos junto a la caja de texto al abrir una sesión nueva: con qué modo arranca, cómo se llama "Manual" o "Ask permissions" en esa pantalla, y en qué idioma salen los botones.
7. **La comprobación.** En la parada 7c, captura de las líneas `CHEQUEO` y `RESULTADO` de `comprobar-solo-mirar.sh`. Pendiente PC Windows: con Blocked puesto tiene que decir `RESULTADO: leer correo`; sin Blocked, `RESULTADO: no-leer correo`.

## El resto del recorrido

8. **Instalar con puros clics.** Pendiente PC Windows: si instalar desde Plugins, Add, Add marketplace (sin comandos) lleva también el portero a la pestaña Code (repite el paso 3 así instalado).
9. **Conector a media sesión.** Conecta el calendario a media sesión. Pendiente PC Windows: anota si aparece en esa misma sesión o hace falta abrir una nueva.
10. **Abrir páginas.** Pendiente PC Windows: cuando Claude pregunta "¿Te abro la página...?" y dices "Dale", si se abre en el navegador normal (el que tiene tus cuentas abiertas).
11. **El ayudante chico.** Pendiente PC Windows: si un ayudante con el modelo chico (Haiku) recibe los conectores de la cuenta.
12. **Las búsquedas de Gmail por fecha.** Pendiente PC Windows: si al pedir la página siguiente se pierde la fecha (error reportado).
13. **El uso.** Pendiente PC Windows: el porcentaje de uso de la sesión antes y después de la lectura, con un buzón chico, uno mediano y uno grande.
14. **Hasta el final.** Una corrida completa con la cuenta de prueba que llegue a la parada 12 ("¿Con cuál empezamos?") sin que nadie arregle nada a mano.

**Qué mandar de vuelta:** todas las capturas, en orden, con el número de paso en el nombre del archivo, más tres líneas: qué paso falló (si alguno), el número de Windows (Inicio, "Acerca de tu PC") y si el nombre de usuario tiene tildes o espacios.
