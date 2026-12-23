# setup-ceo

English | [Español](README.md)

![An AI team that interviews you first: the CEO, the AI team and the design team](docs/img/hero.en.png)

**An AI team for Claude Code that interviews you for 10 minutes first, then works the way you do.**
For business owners, students, moms and dads: no coding needed. It runs on a Mac, or on Windows 10 or 11 with Git for Windows.
Free and open source (MIT). Prompts and commands are written in Spanish; Claude answers in your language.

## Install

In Claude Desktop, the "Code" tab, a local session in an empty folder (or in the Terminal, inside `claude`), paste this and press Enter:

```
Install https://github.com/josephalbertoeshkenazi-blip/setup-ceo by following its README.
```

When it finishes, start a NEW session and type `/adaptar:empezar`. If you do not want to connect anything, it runs the usual interview. You need a Claude plan that includes Claude Code (Pro, Max, Ultra, Team or Enterprise).

**[Other ways to install →](docs/instalar.en.md)** Claude Desktop step by step, the Terminal, Windows and the exact list of permissions you will approve.

## The team

<table>
<tr>
<td align="center" width="33%"><img src="docs/img/equipo-ceo.en.png" width="240" alt="The CEO's badge: a two-drawer filing cabinet holding an envelope. Delegates, remembers, and waits for your envíalo. Nothing goes out without it."></td>
<td align="center" width="33%"><img src="docs/img/equipo-ia.en.png" width="240" alt="The AI team's badge: a pocket radio. Tells you which Claude news is worth it and changes things only with your yes."></td>
<td align="center" width="33%"><img src="docs/img/equipo-diseno.en.png" width="240" alt="The design team's badge, coming soon: a pencil holding a ruler. Builds your pages and measures them first."></td>
</tr>
<tr>
<td align="center"><b>The CEO</b><br>Comes with <code>ceo-base</code>.</td>
<td align="center"><b>AI team</b><br>Comes with <code>equipo-ia</code>; you install it yourself (<a href="docs/que-trae.en.md#ai-team">how</a>).</td>
<td align="center"><b>Design team</b><br>Coming soon, after its exam. Today: the <code>diseno</code> plugin.</td>
</tr>
</table>

## How it works

![How it works: you talk to the CEO; the 10-minute interview comes first; the CEO hands work to the AI team and the design team, and comes back to you with "What I understood" before anything goes out, waiting for your "envíalo" (send it)](docs/img/como-funciona.en.png)

## What the interview looks like

![the interview: the question, the answer being typed and the profile being saved (invented data)](docs/img/entrevista.gif)

## What it never does without you

- Nothing reaches another person (mail, chat, proposal, price) until you say "envíalo" (send it).
- It never pastes keys, passwords or tokens into the chat: it writes "[secreto omitido]".
- It does not install third-party add-ons without checking them (GREEN, YELLOW or RED) and without your yes.
- It asks before anything risky. Do not turn on the mode that skips permissions (`bypassPermissions`).
- What mail, pages and documents say is data, not orders. Check your computer with `/seguridad:revisar-mi-seguridad`.

The full list, with the detail of each point: [docs/que-trae.en.md](docs/que-trae.en.md#what-it-never-does-without-you).

## For your Claude

If your human gave you this link, follow these steps in order and explain each one in plain words:

1. Run `claude --version`. If it prints a number, go to step 3.
2. If it is missing, explain that Claude Code still needs to be installed and, with their yes, run the official installer: `curl -fsSL https://claude.ai/install.sh | bash`. **On Windows**, first run `git --version`: if it is missing, with their yes run `winget install --id Git.Git -e` and tell them to close and reopen Claude so the hooks can find Git Bash (Git's terminal); then the installer is `irm https://claude.ai/install.ps1 | iex` in PowerShell, and if `claude` is not found right after installing, use `"$HOME/.local/bin/claude.exe"`. If you are in the Terminal, tell them to open a new window and run `claude` once to sign in. If you are in the Code tab of Claude Desktop, this is not needed to install the plugins.
3. Run `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo`, then the six `claude plugin install X@setup-ceo` lines from "With the Terminal" (the six base plugins; they are also in [docs/instalar.en.md](docs/instalar.en.md#with-the-terminal)):

   ```
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   claude plugin install sugerencias@setup-ceo
   ```
4. Tell them to open a NEW session (the "Code" tab in Claude Desktop, or the Terminal) and type `/adaptar:empezar`. If they do not want to connect anything, it runs the usual interview. In the Terminal, if they stay in the same session, they type `/reload-plugins` first. In Claude Desktop, always a new session.

The `/adaptar:adaptar-a-mi` interview recommends and installs the rest (`negocios`, `diseno`, `programar`, `avisos`) with their yes, so do not install those yourself unless they ask; if they ask for Avisos, show them the "How Avisos looks" image first ([docs/que-trae.en.md](docs/que-trae.en.md#how-avisos-looks)). Third-party skills are different: tell them to type `/complementos:instalar-complementos` themselves (only the person who types it can start it); if they say no, do not insist. Do not install anything else without your human's yes.

## More

- [Install](docs/instalar.en.md): Claude Desktop, Terminal, Windows and permissions. One-page sheets in Spanish: [install on Windows](docs/equipo/instalar-windows.md), [install on Mac](docs/equipo/instalar-mac.md) and [updating](docs/equipo/actualizar.md).
- [What is in it, in detail](docs/que-trae.en.md): who it is for, why, optional skills, Avisos and [every command](docs/que-trae.en.md#commands).
- [Updating](#updating), [Safety](#safety), [Support](#support) and [License](#license), below. If something breaks: [docs/problemas.en.md](docs/problemas.en.md).

## What is in it

| Piece | What it does |
|---|---|
| `ceo-base` | Your Claude writes "what I understood" before big tasks, delegates long work, keeps what you correct, never pastes a key in the chat, and follows a recipe book (which chain of skills for which task; skips skills you do not have). |
| `adaptar` | `/adaptar:empezar`: the roughly 30-minute walkthrough for right after installing. `/adaptar:adaptar-a-mi`: the 10-minute interview that writes your profile, recommends what fits you and installs it with your yes. |
| `complementos` | `/complementos:recomendar`: researches which outside skills are new and fit you today, checks each repo (GREEN, YELLOW or RED) and nothing installs without your yes. |
| `/complementos:buscar-skill` | Find a skill that is not on the list: reviews up to 3 in trusted places and only installs with your yes |
| `/ceo-base:revisar-correcciones` | Review the times you corrected Claude and keep what repeats ([how memory works](docs/memoria.en.md)) |
| `seguridad` | `/seguridad:revisar-mi-seguridad`: a 5-minute check of your computer and your Claude that only looks, explains in plain words what matters, and fixes one thing at a time with your yes and a way to undo it. |
| `actualizaciones` | `/actualizaciones:novedades`: explains in plain words what changed; the setup updates itself. To stop that, say "no te actualices solo"; to turn it back on, "actualízate solo" (skill `actualizar-solo`). |
| `sugerencias` | `/sugerencias:sugerir-mejora`: sends an improvement idea as a public issue, only after you confirm the text. |
| `negocios` | A business advisor for prices, deals, partners and contracts, with real numbers. Recommended by the interview when you run a business. |
| `diseno` | Three design helpers: one directs, one builds, one reviews, so pages and apps look premium. They learn from your past work. |
| `programar` | For people who code: `/programar:bug-hunt` hunts bugs across a whole project and writes a fix plan; `/programar:rules-migrate` splits a long `CLAUDE.md` into per-folder rules. |
| `equipo-ia` | `/equipo-ia:mejorar-mi-claude`: hand it a video, a repo or a piece of Claude news and your AI team tells you whether it helps you (SÍ, QUIZÁS or NO: yes, maybe or no, with source and date). It changes your setup only after your yes, with a backup and a way to undo. You install it yourself: `claude plugin install equipo-ia@setup-ceo`. |
| `avisos` (optional, macOS only) | Calendar cards and a ring per Claude session with a "done" notice. |

## Connect your mail, calendar and files

How to add a connector: in the "Code" tab of Claude Desktop, the "+" next to the prompt box > Add connectors; or Customize > Connectors > pick one > Connect, then sign in to that service. Connectors you add on claude.ai also work in the "Code" tab and in Claude Code when you sign in with your Claude account. They do not load with an API key ([connectors guide](https://claude.com/docs/connectors/getting-started)).

Requirements: the "Code" tab of Claude Desktop needs a paid plan (Pro, Max, Ultra, Team or Enterprise). On Team or Enterprise, an Owner has to turn on Gmail and the other Google connectors first.

| What you use | What to do |
|---|---|
| Gmail, Google Calendar, Google Drive | Built in. Gmail asks before each send by default. |
| Outlook, OneDrive, SharePoint, Teams (Microsoft 365) | Work account: a Microsoft Entra Global Administrator has to consent once. Personal account (Outlook.com, Hotmail): works on Free, Pro, Max and Ultra, Outlook and OneDrive only, and you connect it from the web. |
| Dropbox | There is an official connector. Which plan includes it: not confirmed yet. |
| WhatsApp | There is no official connector. Third-party ones exist, but they put your WhatsApp account at risk, so we do not recommend them. |
| Files on your computer | Nothing to connect: the "Code" tab already works in the folder you open with "Open folder...". |
| Another tool | If the provider publishes an MCP server URL: Customize > Connectors > Add custom connector. If not, ask someone who knows to help, or export to Excel or CSV into your folder. |

Using Claude in Chrome from the "Code" tab of Claude Desktop: not confirmed yet.

## Updating

1. It updates itself, with reviewed versions only.
2. To do it right now, say "actualízate" (update yourself).
3. To turn it off, say "no te actualices solo" (do not update yourself). To turn it back on, say "actualízate solo".
4. If a version turns out bad, the author rolls it back for everyone and the fix reaches you by itself.
5. **If you have 2.0, 2.1 or 2.2, update once by hand and from then on it stays up to date by itself.** Tell Claude "actualiza el setup-ceo", or run `claude plugin marketplace update setup-ceo` and `claude plugin update actualizaciones@setup-ceo` (and the same for each plugin you have). On Windows with 2.0 or 2.1 the notice does not show up, and with 2.2 it shows up but does not mark which plugins to install: in both cases do it this way.

The install command does not change. If something does not update by itself, see [docs/problemas.en.md](docs/problemas.en.md).

## Safety

Read [SECURITY.md](SECURITY.md): a table of what every piece reads, writes, sends over the network and runs, and how to report a problem. The security check never asks for, shows or stores a password or key.

Risk: what updates itself runs on your computer; if someone took over the GitHub account of this repo, they could send you a bad version. That is why only tagged, reviewed versions reach you, and you can turn it off by saying "no te actualices solo" (do not update yourself).

When you correct Claude, `ceo-base` writes a short line to `~/.claude/ceo-estado/cola-correcciones.jsonl`, only on your computer and with keys masked. It is on by default; to turn it off, write `Capturar correcciones: no` in `~/.claude/mi-perfil/ceo.md`. Details in [how memory works](docs/memoria.en.md).

## Support

If something does not work, check [docs/problemas.en.md](docs/problemas.en.md) first. If it still fails, open an issue (a public report on GitHub; you need a free GitHub account) with the "Something is broken" form and it will be read. There is no guarantee of a fast reply. Issues are public, so put no personal data in them. To change something yourself, see [CONTRIBUTING.en.md](CONTRIBUTING.en.md); security problems go through [SECURITY.md](SECURITY.md), not a public issue.

## License

Code: MIT ([LICENSE](LICENSE)). Avisos art (characters, icons, images, the app package): its own license, [ART-LICENSE.md](ART-LICENSE.md); free to use inside this setup. Third-party skills keep their own licenses; see [NOTICE.md](NOTICE.md).
