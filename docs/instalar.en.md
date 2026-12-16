# Installing setup-ceo

English | [Español](instalar.md) · [Back to the README](../README.en.md)

Everything the README used to say about installing, word for word: Claude Desktop, the Terminal, Windows and the permissions list.

## Start in 5 minutes

What you need first:

- A Mac, or a Windows 10 or 11 computer. On Windows you also need Git for Windows (a free program that Claude Code uses behind the scenes to run the setup's notices and checks); how to install it is below.
- A Claude plan that includes Claude Code: Pro, Max, Ultra, Team or Enterprise (or a Console account). The free plan does not include it ([source](https://code.claude.com/docs/en/setup)).

### With Claude Desktop

1. Download Claude Desktop from [claude.com/download](https://claude.com/download), open it and sign in.
2. Create an empty folder called `mi-claude` inside Documents. In Claude Desktop open the "Code" tab, start a **local** session (it runs on your computer, not in the cloud) and pick that folder. If it asks whether you trust the folder, say yes.
3. Paste this and press Enter:

   ```
   Install https://github.com/josephalbertoeshkenazi-blip/setup-ceo by following its README.
   ```

   Claude will ask permission for commands. Say yes only to these: `claude --version`, `curl -fsSL https://claude.ai/install.sh | bash` (only if Claude Code is missing), `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo` and the six `claude plugin install ...@setup-ceo`. On Windows, instead of `curl`, it may also ask for these: `git --version`, `winget install --id Git.Git -e` (only if Git is missing), `irm https://claude.ai/install.ps1 | iex` (only if Claude Code is missing) and `"$HOME/.local/bin/claude.exe"` (if it can't find `claude`). If it asks for anything else, say no and ask what it is for.

4. When it finishes, start a NEW session in the "Code" tab and type `/adaptar:adaptar-a-mi`.

More detail, and what works and what does not in the Chat and Cowork tabs: [docs/claude-desktop.en.md](claude-desktop.en.md).

### With the Terminal

On Mac: open the Terminal with Cmd + Space, type "Terminal" and press Enter. Windows has its own section, [With Windows](#with-windows), further down.

1. Install Claude Code with the official installer (skip this if `claude --version` already prints a number):

   ```
   curl -fsSL https://claude.ai/install.sh | bash
   ```

   Open a new Terminal window and run `claude` once to sign in.
2. Add the catalog:

   ```
   claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo
   ```

3. Install the six base pieces:

   ```
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   claude plugin install sugerencias@setup-ceo
   ```

4. In the Terminal type `claude` and press Enter. Inside, type `/adaptar:adaptar-a-mi`.

The interview takes about 10 minutes. You can talk freely or by voice, pause and come back another day, and bring what another AI (ChatGPT, for example) already knows about you. It loses nothing from before. At the end it recommends what fits you and installs the rest of the plugins (`negocios`, `diseno`, `programar`, `avisos`) only with your yes. Outside add-ons do not come from a fixed list: the interview researches what is new and what fits you today (`/complementos:recomendar`), checks each repo and asks you before installing.

The first thing `/adaptar:adaptar-a-mi` does is ask whether you have used Claude Code before and whether you use the Claude chat or ChatGPT. If you do, it brings in what they already know about you with one copy and paste (you decide what gets read and you confirm the summary before anything is saved), and then asks only what is missing. If you use none of those, the full interview runs.

To run it again later: `/adaptar:trae-mi-memoria` brings in, in 2 minutes, what the Claude chat, ChatGPT, Gemini or another AI already knows about you, without redoing the interview.

**Shortcut.** Instead of typing the commands, paste this to Claude Code:

```
Install https://github.com/josephalbertoeshkenazi-blip/setup-ceo by following its README.
```

Tested with Claude Code 2.1.318 on macOS, 2026-11-05. On Windows 10 and 11 every piece works except Avisos (Mac only); the test on a real Windows computer is still pending and follows the list in [docs/probar-en-windows.md](probar-en-windows.md) (in Spanish).

### With Windows

Open PowerShell (the Start button, type "PowerShell" and press Enter). You do not need to be an administrator.

1. Install Git for Windows (skip this if `git --version` already prints a number):

   ```
   winget install --id Git.Git -e
   ```

   Close every PowerShell and Claude window and open them again. Without Git, the setup's notices and checks do not run.
2. Install Claude Code (skip this if `claude --version` already prints a number):

   ```
   irm https://claude.ai/install.ps1 | iex
   ```

   Open a new PowerShell window and run `claude` once to sign in. If it says it cannot find `claude`, use `"$HOME/.local/bin/claude.exe"` instead.
3. Add the catalog and the six base pieces with the same `claude plugin marketplace add ...` and `claude plugin install ...@setup-ceo` commands from "With the Terminal".
4. Type `claude` and press Enter. Inside, type `/adaptar:adaptar-a-mi`.

Python is optional: if you have it (`py -3`), the setup saves a few extra memory items; if not, everything else works the same. If a Microsoft Store window opens when you type `python`, close it: that is not a real Python. More help in [docs/problemas.en.md](problemas.en.md).

### Your CEO runs your projects

Tell it "empieza el proyecto X" (start project X). Your CEO creates the folder (`Proyectos/<name>`, next to the CEO folder, with `CLAUDE.md` and `notas.md`), opens its session itself if the app has the tool and otherwise hands the work to background helpers. It tells you when you ask. You can go into the project if you want, but you do not have to. Pick one surface: Desktop (recommended) or Terminal, because they cannot see each other. Sources: [messaging between sessions](https://code.claude.com/docs/en/cross-session-messaging.md) and [Claude Code on Desktop](https://code.claude.com/docs/en/desktop.md).
