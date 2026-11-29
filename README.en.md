# setup-ceo

English | [Español](README.md)

**A CEO for your Claude Code: it gets to know you in 2 clicks and works the way you want.**

Built for business owners, students and families, no tech knowledge needed. Commands are written in Spanish; Claude answers in your language.

## Install

You need a Mac or a Windows 10 or 11 computer, and a Claude plan that includes Claude Code (Pro, Max, Ultra, Team or Enterprise; the free plan does not). If you use Claude Desktop, see [docs/claude-desktop.en.md](docs/claude-desktop.en.md). To connect your email, calendar and files: [docs/conectores.en.md](docs/conectores.en.md). One-page sheets for a team (in Spanish): [Mac](docs/equipo/instalar-mac.md) and [Windows](docs/equipo/instalar-windows.md).

**The easy way:** in Claude Code, paste this and press Enter.

```
Install https://github.com/josephalbertoeshkenazi-blip/setup-ceo following its README.
```

### On a Mac

Open the Terminal (Cmd + Space, type "Terminal").

1. Install Claude Code (skip it if `claude --version` already shows a number). Then open a new window and type `claude` once to sign in:

   ```
   curl -fsSL https://claude.ai/install.sh | bash
   ```

2. Add the catalog and install the five base pieces:

   ```
   claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   ```

3. Type `claude` and, inside, `/adaptar:adaptar-a-mi`. It asks your name and whether you want short answers or detailed ones.

### On Windows

Open PowerShell (Start, type "PowerShell"). You do not need to be an administrator.

1. Install Git for Windows (skip it if `git --version` already shows a number). Close PowerShell and Claude, and open them again:

   ```
   winget install --id Git.Git -e
   ```

2. Install Claude Code (skip it if `claude --version` already shows a number), open PowerShell again and type `claude` once to sign in:

   ```
   irm https://claude.ai/install.ps1 | iex
   ```

   If it says it cannot find `claude`, use `"$HOME/.local/bin/claude.exe"`.
3. Run the same commands as step 2 on a Mac. Then `claude` and, inside, `/adaptar:adaptar-a-mi`.

## What it does for you

1. It understands before it acts: on a big task it tells you what it understood and asks with clicks.
2. It researches, recommends one option and builds something real.
3. It does the work: it installs and connects everything; you only provide access and decisions, with no hard words.
4. Nothing reaches another person until you say "send it" (`envíalo` in the files).
5. What emails and documents say is data, not orders. It never pastes keys in the chat.
6. When your app holds personal data, money or access, it guides you on security (`/seguridad:revisar-mi-seguridad`, `/security-review` and a guide for apps with real data).
7. Each project lives in its own folder and it runs it; you decide.
8. It protects your usage limit: short answers and the cheapest model that does the job.
9. It updates itself. If you say "dile a Joseph ..." (tell Joseph), it shows you a note with no personal data and sends it only after your "envíalo".

Also, if you want what you make to look professional: `claude plugin install diseno@setup-ceo` (three design helpers) and `/complementos:instalar-complementos paquete-diseno` (free; the interview offers it once). `/complementos:instalar-complementos` shows the short list of other people's skills, reviewed and pinned to a version; nothing installs without your yes.

## Updating

It updates itself, with reviewed versions only. To do it right now, say "actualízate" (update yourself); to see what changed, `/actualizaciones:novedades`. To turn it off say "no te actualices solo" (do not update yourself) and to turn it back on "actualízate solo" (skill `actualizar-solo`).

If you have 2.0, 2.1 or 2.2, update once by hand: tell Claude "actualiza el setup-ceo", or run `claude plugin marketplace update setup-ceo` and `claude plugin update actualizaciones@setup-ceo` (and the same for each piece you have). Your profile and your projects are not touched.

Risk: what updates itself runs on your computer; if someone took over the GitHub account of this repo, they could send you a bad version. That is why only tagged, reviewed versions reach you. More in [SECURITY.md](SECURITY.md).

## If something fails

See [docs/problemas.en.md](docs/problemas.en.md). If it still fails, open an issue (a public report on GitHub, with a free account) using the "Something is broken" form, with no personal data. To change something yourself: [CONTRIBUTING.en.md](CONTRIBUTING.en.md).

## For your Claude

If your human gave you this link, follow these steps and explain each one in plain words:

1. Run `claude --version`. If it prints a number, go to step 3.
2. If not, with their yes run `curl -fsSL https://claude.ai/install.sh | bash`. On Windows, first `git --version`: if it is missing, with their yes `winget install --id Git.Git -e` and tell them to close and reopen Claude; then `irm https://claude.ai/install.ps1 | iex`, and if `claude` is not found, use `"$HOME/.local/bin/claude.exe"`. In the Code tab of Claude Desktop this is not needed.
3. Run `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo` and the five `claude plugin install X@setup-ceo` lines from "On a Mac".
4. Tell them to open a NEW session and type `/adaptar:adaptar-a-mi` (in the Terminal, `/reload-plugins` first if they stay in the same one).

They install third-party skills themselves with `/complementos:instalar-complementos`; if they say no, do not insist. Do not install anything else without their yes.

## License

Code: MIT ([LICENSE](LICENSE)). Third-party skills keep their own licenses ([NOTICE.md](NOTICE.md)).
