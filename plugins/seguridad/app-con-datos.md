# Seguridad para una app con datos de personas

Esta lista es para cuando tu app tiene inicio de sesión, cobra dinero o guarda datos de otras personas (clientes, pacientes, alumnos). Si tu app no guarda nada de eso, no hace falta: sigue con la revisión normal.

Cada punto va con su por qué. Claude te acompaña paso a paso y no cambia nada sin tu sí.

## 1. Las claves nunca van dentro del código
Una clave es la contraseña que usa tu app para hablar con otro servicio (Supabase, Stripe, tu correo). Si queda escrita en el código o se sube al repositorio (la carpeta donde se guarda tu proyecto, por ejemplo en GitHub), cualquiera que lo vea puede usarla. Las claves viven en un archivo aparte llamado `.env`, o en el panel de tu hosting.

## 2. Que esos archivos nunca se suban
Apunta estas dos rutas en el archivo `.gitignore` (la lista de lo que git, el sistema que guarda las versiones de tu proyecto, debe ignorar):
- `.env*` (el asterisco cubre también `.env.local` y `.env.production`, que usan muchas apps)
- `.claude/settings.local.json` (guarda permisos y a veces claves que Claude usa en tu computadora)

Si alguna ya se subió una vez, no basta con borrarla: hay que cambiar esa clave por otra nueva.

## 3. Si usas Supabase
- **RLS activado en todas las tablas.** RLS (seguridad por filas) es la regla que decide qué filas puede ver cada persona. Sin ella, cualquiera con la dirección de tu app puede leer la tabla entera. Pídele a Claude que te muestre qué tablas no la tienen.
- **Avisos de seguridad.** Pídele a tu CEO que corra los avisos de seguridad de Supabase (`get_advisors`). Es una revisión que hace Supabase misma y marca tablas abiertas y otros descuidos.
- **Guía al día de Supabase.** Instala `supabase-agent-skills` con `/complementos:instalar-complementos supabase-agent-skills`. Le enseña a Claude a cuidar bien las tablas.

## 4. Antes de publicar, revisa el código
Corre `/security-review`. Viene con Claude Code, no hay nada que instalar. Ojo: `/security-review` solo mira los cambios pendientes, los que todavía no se guardaron en la rama (la línea de versiones en la que trabajas). Si tu app ya está hecha y no hay nada pendiente, no encontrará nada aunque haya problemas.

En ese caso pídele a un ayudante una revisión completa de todo el código. Que mire tres cosas: dónde hay claves, cómo funciona el inicio de sesión y quién puede ver qué datos. Pídele el resultado en palabras simples, con lo más grave primero.

## 5. La computadora también cuenta
Tu app puede estar perfecta y aun así filtrarse desde una computadora sin cifrar o con claves sueltas. Pídele al ayudante `seguridad:guardia` que revise la computadora: solo mira, no cambia nada.
