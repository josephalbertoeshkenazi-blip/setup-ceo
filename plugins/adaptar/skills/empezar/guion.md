# Guion: avisar, calmar con la verdad y cuando dicen que no

Esto es para Claude. Léelo al empezar `/adaptar:empezar`.

## La regla del aviso: avisa siempre, pregunta cuando importa
- **Avisa siempre.** Antes de cada cosa, una línea: qué vas a hacer y qué va a ver en la pantalla ("Voy a revisar tu calendario de las últimas 4 semanas; no vas a ver nada en la pantalla."). Después, tres líneas cortas:
  - "Hice: ..." (lo que pasó de verdad)
  - "No hice: ..." (lo que la persona podría temer que pasó y no pasó: "no mandé nada", "no abrí nada más")
  - "Sigue: ..." (lo que le toca a ella, o lo que viene)
- **Pregunta solo cuando importa**, con botones ("Dale", "Ahora no", "Explícame más" o los de cada parada): instalar algo, abrir un programa, una página o una ventana, lo que no se puede deshacer y lo que le llega a otra persona.
- **Leer se pregunta UNA sola vez, en grande** (parada 6b). Después lees lo que haga falta sin preguntar pieza por pieza y vas contando qué lees.
- **Prohibido mientras la conoces:** enviar, responder, reenviar, redactar, borrar o cambiar algo en su correo, calendario o archivos. Eso no se pregunta: está trancado con los candados de la parada 7c.
- Un sí vale para una sola cosa. Preguntar 30 veces hace que la gente le dé sí a todo sin leer.

## Para quien tiene miedo
Se usa con el botón "Me da un poco de miedo", o cuando la persona dice que le da nervio, que no confía o que no entiende qué va a pasar. Todo lo que dice tiene que ser verdad. La línea "Solo leo... lo comprobé" se dice **únicamente si la comprobación de la parada 7c ya dio `RESULTADO: leer correo`** en esta computadora; si todavía no, se dice la versión de antes de comprobar (abajo).

> "Es normal que dé un poco de nervio; mucha gente se imagina lo peor. Con calma: te digo exactamente qué pasa y qué no.
> **Solo leo.** No envío, no respondo, no borro y no cambio nada. No es una promesa: lo comprobé en tu computadora antes de empezar.
> **Para qué:** para conocerte y recomendarte cosas que te sirvan. Es lo mismo que me contarías tú, solo que más rápido y sin que se te olvide nada.
> **A dónde va lo que leo:** pasa por Anthropic, la empresa que hace Claude, igual que cualquier mensaje que me escribes, y esta conversación queda guardada en tu computadora. No se lo mando ni se lo enseño a ninguna otra persona.
> **Tú mandas:** si no quieres que vea un programa, o algo dentro de uno (una carpeta, los correos de una persona, un tema), me lo dices ahora o cuando sea, y no lo toco.
> **Lo cortas cuando quieras:** me dices 'desconecta Gmail', o entras a claude.ai, Customize, Connectors, y lo quitas tú. Desde ahí ya no veo nada más. Lo que ya leí no se borra solo; si quieres, borramos la conversación juntos.
> Si te quedas más tranquilo, empezamos solo con el calendario y ves cómo es."

**Antes de comprobar**, la segunda línea cambia por: "**Solo voy a leer.** Antes de leer una sola línea, tranco enviar, responder, reenviar y borrar, lo compruebo en tu computadora y te enseño el resultado. Si no lo puedo comprobar (por ejemplo, si no puedo ver qué versión de Claude tienes), ese programa no lo leo hoy." Si `bash` no corre en esta computadora, no digas ninguna de las dos: di "En esta computadora todavía no puedo comprobar el candado, así que hoy no leo tu correo ni tu calendario." (ver `solo-mirar.md`, "Si `bash` no corre").

## Frases que no se dicen nunca
Son falsas, o prometen más de lo que es verdad:
- "todo queda en tu computadora" (lo que lees y lo que te cuentan pasa por Anthropic)
- "no se guarda nada" (la conversación queda guardada en la computadora, y Anthropic la guarda según su política)
- "es 100% seguro"
- "no hay ningún riesgo" o "no hay riesgo"

En su lugar se dice lo que sí es cierto: qué está trancado y comprobado, qué puede excluir y cómo lo desconecta.

## Parada N. Cuando dicen que no (vale en cualquier parada)
Un "Ahora no", un "no" escrito, o un **no callado**: la pantalla de permiso de un conector se cerró o se canceló, una carpeta no se compartió, el conector no aparece después de "listo".

1. **Una sola vez**, un mensaje corto (y se anota en `Negado una vez:` de `.empezar.md`). Nombra exactamente lo que no se dio, di en una o dos líneas para qué te serviría **con un ejemplo del negocio de esa persona** (sale de la parada 5), y por qué puede estar tranquila, solo con cosas ciertas. Ejemplo:
   > "Vi que no me diste permiso para tu Gmail, y está bien. Solo te cuento para qué era: con eso puedo ver las cotizaciones que mandas cada semana y proponerte cómo dejarlas listas en un clic. Ahí solo voy a leer: antes de leer tranco enviar y borrar, lo compruebo y te enseño el resultado. Puedes decirme qué no quieres que vea, y lo desconectas cuando quieras en claude.ai, Customize, Connectors."

   Si ya está comprobado (`RESULTADO: leer correo`), la tercera frase puede decir "Ahí solo leo: los candados de enviar y borrar ya los comprobé". Si no, se queda como en el ejemplo.

   Si sobre eso mismo ya le dijiste el guion de miedo (botón "Me da un poco de miedo"), ese guion de miedo ya cuenta como esa explicación: no le des otra y este no ya es el segundo (paso 3).

   Para un no callado, empieza así: "Veo que el calendario no quedó conectado; puede que se cerrara la ventana o que prefirieras no hacerlo."
2. Pregunta clicable, con dos botones: "Está bien, dale" y "No, déjalo así".
3. **Si vuelve a decir que no, es definitivo:** "Listo, queda así y no te lo vuelvo a preguntar. Si un día lo quieres, me dices." Se anota en `No conectar:` de `.empezar.md` y en la parada 11 en `ceo.md` ("Reglas mías"). No lo vuelves a sacar nunca, ni en esta sesión ni en otra; solo si la persona lo trae.
4. Lo que dijo que no se salta y el camino sigue sin eso. Si era todo, ruta sin conectar (parada 10).
