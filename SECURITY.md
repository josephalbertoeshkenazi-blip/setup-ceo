# Security

## What each piece touches

Nothing here reads or sends anything beyond what this table says. "Runs on its own" means Claude Code runs it without you typing a command.

| Piece | Files it reads | Files it writes | Network | Runs on its own |
|---|---|---|---|---|
| `ceo-base` | its own rules and recipe book, `~/.claude/mi-perfil/ceo.md` | nothing (`/ceo-base:nueva-cabeza` writes an agent file in `~/.claude/agents/` only when you ask) | none | At session start: prints the rules, recipe book and your profile into the session (`inyectar-reglas.sh`). |
| `negocios` agent | its profile in `~/.claude/mi-perfil/`, its own memory | its memory in `~/.claude/agent-memory/asesor-negocios/` | whatever tools your session already allows (the agent does not restrict tools) | no |
| `diseno` agents | their profile in `~/.claude/mi-perfil/`, their own memory, and the past work you point them to (folders, screenshots, links) | their memory in `~/.claude/agent-memory/<agent>/`; your design taste in `~/.claude/mi-perfil/diseno/GUSTO.md`; `dev-creativo` writes the project files you ask it to build | whatever tools your session already allows (the agents do not restrict tools) | no |
| `adaptar` | Only after you say yes: `~/.claude/CLAUDE.md`, memory notes in `~/.claude/projects/*/memory/`, agent memories, existing profiles, and the first lines of the README of your project folders; an export from another AI only if you hand it over. Never mail files on disk, chats, `.env` files, keys, bank or photo folders. `/adaptar:empezar` (draft): only after one broad yes, and only read-only, it reads the mail, calendar and files you connected on claude.ai, except what you excluded; mail only after the read-only check passes (`comprobar-solo-mirar.sh`). What it reads goes through Anthropic like any message to Claude; your profile keeps only a short summary, never copies of mail. Everything it reads is treated as data, never as orders. | profiles in `~/.claude/mi-perfil/` (a backup goes to `~/.claude/mi-perfil/.respaldos/` first; never deletes what was there); pause files `~/.claude/mi-perfil/.entrevista.md` and `.empezar.md`, deleted when the walkthrough ends; `~/.claude/mi-perfil/solo-mirar.md` while read-only is on. Copies a text to your clipboard; opens another AI in your browser only after you say yes. With your yes it installs this repository's own plugins (`claude plugin install`). | none | Before every MCP connector call that is not a plain read (`get_`, `list_`, `search_`... and `..._search`), and before `Bash`/`PowerShell`/`Edit`/`Write`: the read-only gatekeeper (`solo-mirar.sh`). While `solo-mirar.md` exists it blocks every non-read connector tool in every connected program and any edit or removal of that file; otherwise it lets everything through. If it cannot run, it blocks those connector tools even when read-only is off (`onFailure: block`; on Windows without Git Bash that means always, still to be tested on a real PC). |
| `actualizaciones` | the installed-plugins list, the marketplace clone | a date file in the plugin data folder | once a day, `git fetch` of this repository (github.com) with an 8 second limit. To turn on the self-update it also writes one entry (`setup-ceo`, with `autoUpdate`) in `~/.claude/settings.json`, after saving a copy as `settings.json.antes-de-setup-ceo`; it copies the source exactly, never touches a source someone pinned or a fork, and never turns it back on if you turned it off. The updates themselves are done by Claude Code, from tagged versions only (`vX.Y.Z`). | At session start (the daily check and the self-update setup). |
| `sugerencias` | nothing | nothing | creates a public GitHub issue with `gh` | no. Only after it shows you the exact text and you say yes. |
| `complementos` | its catalog (`catalogo.json`), `claude plugin list`, `~/.claude/skills`, GitHub and PyPI metadata | `~/.claude/mi-perfil/complementos.md`, then whatever you approved | reads GitHub/PyPI; downloads only the sources in its catalog, each pinned to a tag or commit. Only pieces whose repo review (`repo-eval`) came out GREEN are in the catalog. | no. It cannot be started by Claude, only by you typing the command, and it asks twice (your choice, then a final yes after the repo review). The interview only writes the command for you; it never installs third-party skills. |
| `seguridad` | Mac settings through macOS commands (disk encryption, firewall, backups, updates, screen lock, accounts), file names, sizes and permissions of `.env` files and SSH keys (not their contents), `~/.claude/settings.json`, the list of Claude plugins and connectors, and, if `gitleaks` is installed and you allow Documents and Desktop, a secret scan whose output hides the values. | Looking writes only under `~/.claude/mi-perfil/seguridad/` (a short status file). Each fix runs only after its own yes and writes a log with the exact command to undo it: file permissions (`chmod`), a line in a `.gitignore`, deny rules or the sandbox in `~/.claude/settings.json` (backup first), a git hook, or removing a plugin or connector you name. Some fixes (automatic updates, firewall, guest account, remote login) need the administrator password: macOS shows its own password window and neither Claude nor the scripts ever see it. | none, except that `brew install gitleaks` runs if you say yes and Homebrew is already there | no |
| `programar` | the project you point it at | nothing by itself: `bug-hunt` writes a fix plan and never edits code; `rules-migrate` writes `.claude/rules/*.md` in your project and shortens your `CLAUDE.md` only after you approve | none | no |
| `equipo-ia` | `~/.claude/mi-perfil/ceo.md` (read only), your `~/.claude/CLAUDE.md`, skills and agents, `claude plugin list`, and the official Claude pages it cites (changelog, docs, Anthropic news) | Only after your yes for that change: the file you approved (your `CLAUDE.md`, a skill or an agent). Before each edit, a copy and a log line in `~/.claude/equipo-ia/` (`cambios.jsonl`, `cola.jsonl`, `respaldos/`); undo restores the file byte for byte. It refuses to back up or edit anything in `mi-perfil`, its own files and `settings.json`. The lead agent keeps its memory in `~/.claude/agent-memory/gerente-claude/`; the specialist has no write tools. | reads public web pages when you ask a question (official Claude sources first); sends nothing | no. No hooks, no scheduled job: it works only when you ask. |
| `avisos` (macOS) | your Calendar (permission you grant), Claude Code session state | `/Applications/Avisos.app`; 10 hooks added to `~/.claude/settings.json` (backup made first); session files in `~/Library/Application Support/Avisos Amigos/` | one download of the app zip from this repository's GitHub Release, checked against a pinned SHA-256 before opening. Per its documentation the app itself sends nothing. | The hooks run in the background on session events (limit 10 seconds, never block Claude). |

What the `seguridad` plugin never does: read or show a password, key or `.env` value (it names the file and the kind of key, at most the last 4 characters), open mail, chats, bank folders or shell history, delete a `.env`, a key or a backup, rewrite git history, sign in to your accounts, use `sudo`, or turn off macOS protections (it only reports their state). It does not carry hooks and runs only when you ask. The `guardia` agent has no write tools.

### What the optional third-party skills touch

Only if you pick them in `/complementos:instalar-complementos`, and each one is named to you before the final yes. The list of what is offered, with the commit or tag each one is pinned to, is `plugins/complementos/skills/instalar-complementos/catalogo.json`.

| Complement | What it does outside its own plugin folder |
|---|---|
| graphify | `graphify install` writes a block into your `~/.claude/CLAUDE.md`. |
| impeccable | Downloads a binary into `~/.impeccable/bin/` the first time it is used. |
| gstack | Compiles tools with `bun` and downloads Chromium (hundreds of MB). |
| last30days | On first use offers to install `yt-dlp` and the Digg CLI and to read your browser cookies for X. Each one asks first. |
| claude-video-vision | Transcription can send the audio to Gemini or OpenAI if you choose that option (it needs your own key); local Whisper downloads models. |
| animaciones, obsidian-markdown | Nothing beyond their plugin folder: they are text only. |
| gitleaks | Installed with Homebrew if you say yes; it reads the folders you point it at and prints findings with the values hidden. |
| superpowers, avoid-ai-writing, hyperframes | Nothing beyond their plugin folder, except tools you already need (hyperframes needs Node.js and FFmpeg). |

What Avisos stores: per session, the state (working, needs you, done), the terminal tab, and the first line of your last request and of Claude's reply. It stays on your Mac. It needs two macOS permissions you grant by hand: Calendar, and controlling Terminal. The app ships as a compiled binary; its source is not in this repository. If that is not acceptable, do not install it: everything else works without it. `/avisos:desinstalar` removes the app and the hooks.

## Things that were checked

- No keys, tokens or personal data in the files or in the whole git history (secret scan with gitleaks before each export).
- The third-party skills are not copied here. They install from their own repositories at pinned tags, after a license, activity and install-script check.
- Skills are text that Claude follows, so a bad one can act like malware. Read a skill before you add it. Nothing in this repository asks Claude to fetch and run unreviewed code.

## Self-update: the risk

setup-ceo updates itself, so what it installs runs on your computer. If someone took over the GitHub account of this repository, they could send you a bad version. What limits it: only versions tagged `vX.Y.Z` and reviewed reach you (work happens on the `desarrollo` branch and `main` moves only with `scripts/publicar.sh`), a bad version is rolled back for everyone, and you can turn it off by saying "no te actualices solo" (`/actualizaciones:actualizar-solo`). Claude Code can also turn it off entirely with its own settings (`DISABLE_AUTOUPDATER=1`).

## Reporting a problem

Use GitHub's "Report a vulnerability" in the Security tab of this repository if it is shown. Otherwise open an issue with the "Algo no funciona / Something is broken" form, title it "Security", and describe the problem without exploit details or any personal data; a private channel will be arranged from there. Replies are best effort, not guaranteed fast.

## En español

La tabla de arriba dice qué lee, escribe, envía por internet y corre cada pieza. El setup-ceo se actualiza solo, solo con versiones etiquetadas y revisadas; lo apagas diciendo "no te actualices solo". Lo demás no se instala sin tu sí. Para reportar un problema: pestaña Security del repositorio, o un issue con el formulario "Algo no funciona / Something is broken", con el título "Security", sin detalles del ataque ni datos personales.
