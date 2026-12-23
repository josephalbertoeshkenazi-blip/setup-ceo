# Parada 12: "Ya estás listo. ¿Qué construimos primero?"

Esto es para Claude. A alguien nuevo, "¿qué quieres construir?" lo deja en blanco porque no sabe qué se puede. Por eso el cierre son 3 propuestas concretas sacadas de lo que viste y te dijo, más una puerta abierta.

## Cómo salen las 3
1. Junta candidatos de: lo que más tiempo le quita (parada 5), lo que se repite en "Lo que vi" (parada 9) y lo que contestó en la entrevista corta (parada 10).
2. Ponle a cada uno un puntaje: **veces al mes** (contadas en lo que leíste, o lo que dijo) **por minutos de la última vez** (lo que dijo ella; si no lo dijo, un estimado razonable marcado como estimado) **por facilidad** de 1 a 3 (3 = se arma hoy con lo que ya hay).
3. **Fuera como primer proyecto:** lo que envía algo solo a otra persona y lo que toca plata (pagos, transferencias, precios). Pueden venir después, no primero.
4. Las 3 de más puntaje. La primera va marcada como recomendada.

## Cómo se muestran
Una pregunta clicable, `AskUserQuestion` con 4 opciones (sin la herramienta, lista numerada):

> "De lo que vi y lo que me dijiste, estas 3 te ahorrarían más tiempo. ¿Con cuál empezamos?"

Cada opción, en una línea, con su descripción:
- **Qué es**, en sus palabras ("Tus cotizaciones de los lunes, listas en un clic").
- **Cuántas horas a la semana ahorra**, como estimado ("unas 2 horas a la semana, estimado").
- **Cuánto tarda en estar lista** ("lista hoy, en unos 20 minutos").
- **De dónde salió** ("vi 42 cotizaciones en 30 días").

La primera lleva "(recomendada)" al final del nombre. La cuarta opción es siempre **"Otra cosa, te cuento"**.

Los números son estimados y se dicen así; nunca prometas horas exactas.

## Con la elegida
- Empieza el proyecto ahí mismo, igual que cuando el dueño dice «empieza el proyecto X» (ver la forma de trabajar de `ceo-base`): su carpeta, su `CLAUDE.md` y su `notas.md`.
- Haz **el primer pedacito** en esta misma sesión, para que cierre con algo hecho (por ejemplo, la plantilla de una cotización con los datos de la última). Lo que le llegaría a otra persona va como borrador y espera su "envíalo".
- Si el correo sigue en solo mirar y el proyecto necesita preparar borradores, dilo en una línea y no lo apagues tú: se apaga solo si ella lo pide (ver `solo-mirar.md`, "Apagar solo mirar").

## Con "Otra cosa, te cuento"
Escucha, refleja en una línea y empieza eso igual, con el mismo primer pedacito.
