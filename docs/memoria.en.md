# What `ceo-base` does on its own

`ceo-base` does one thing without being asked: when a session starts, it loads into the session its 9 rules, the recipe book and your profile (`~/.claude/mi-perfil/ceo.md`, plus `lecciones-globales.md` if it exists).

| What | When | Where it lives | How to turn it off |
|---|---|---|---|
| Loads the rules, the recipe book and your profile | At the start of every session | Stores nothing: it only reads | Uninstall `ceo-base`, or delete your profile so it is not loaded |

Your profile is yours: it lives in `~/.claude/mi-perfil/`, outside anything that gets installed, so updates never delete it. To have something remembered, say "acuérdate de esto: ..." (remember this).
