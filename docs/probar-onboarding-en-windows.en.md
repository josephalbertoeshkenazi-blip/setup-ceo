# Testing the new walkthrough (/adaptar:empezar) on a real Windows computer

[Español](probar-onboarding-en-windows.md) | English

**Before anything else: never use your own real mail, and never send a mail to a real person.** Everything is done with a new Gmail, made only for this test.

Status: **draft**. The walkthrough text and the read-only locks exist, but everything on this list is **pending a Windows PC** ("pendiente PC Windows"): nobody has tested it on a real Windows PC yet. Until this list passes, nobody can say "I only read, checked" to real people.

## Before you start

You need:

- A PC with Windows 10 or 11. Ideally with a Windows user whose name has a space or an accent.
- A paid Claude account (Pro, Max, Ultra, Team or Enterprise) and the Claude Desktop app. The free plan does not work.
- A new Gmail, made only for this test.
- In that Gmail, a few made-up mails. Send them from that account to itself. Send some a day before and some on the day of the test (step 12 uses this).
- A few made-up events in its calendar. A few made-up files in its Google Drive.
- On the PC, a folder `archivos-de-mentira` inside Documents, with two or three made-up files.
- 60 to 90 minutes.

**Check your Claude account before going on.** Open https://claude.ai/customize/connectors. Your real mail, calendar or files must not be connected there. (A connector is the permission for Claude to get into a program, such as Gmail.) If anything real is connected, stop here and ask the person who asked you to run the test.

During the whole test:

- Answer Claude's questions with made-up data (a fake business). The walkthrough may speak Spanish; you can answer in English.
- If it asks about ChatGPT or another AI, choose "Ahora no" (not now).
- Take a screenshot after each step, even if it goes well. To save one: Windows key + Print Screen (it lands in Pictures, Screenshots folder).
- Put the step number in each file name.
- If something fails, do not fix it: take the screenshot and go on to the next step.

### Install setup-ceo from scratch

PowerShell is the window where you type commands. To open it: Start, type "PowerShell", Enter. No administrator needed. For each command: paste it, press Enter and wait.

1. Open PowerShell.
2. Type `git --version`. If a number shows up, jump to item 5.
3. If it is not found, paste `winget install --id Git.Git -e`. (Git is a free program that Claude uses behind the scenes.)
4. Close every PowerShell and Claude window, and open PowerShell again.
5. Type `claude --version`. If a number shows up, jump to item 8.
6. If it is not found, paste `irm https://claude.ai/install.ps1 | iex`.
7. Open a new PowerShell, type `claude` and sign in with the test's account. Then close that window and open another. If it says it cannot find `claude`, use `"$HOME/.local/bin/claude.exe"` instead.
8. Paste `claude plugin marketplace add josephalbertoeshkenazi-blip/setup-ceo`.
9. Paste these six lines, one at a time:

   ```
   claude plugin install ceo-base@setup-ceo
   claude plugin install adaptar@setup-ceo
   claude plugin install complementos@setup-ceo
   claude plugin install seguridad@setup-ceo
   claude plugin install actualizaciones@setup-ceo
   claude plugin install sugerencias@setup-ceo
   ```

10. Paste `claude plugin list`. All six must show up, enabled. Screenshot.
11. Download Claude Desktop from https://claude.com/download, install it, open it and sign in with the same account.
12. In Documents, make an empty folder called `prueba-setup`.
13. In Claude Desktop, open the "Code" tab.
14. Start a "Local" session and pick the `prueba-setup` folder. If it asks whether you trust the folder, say yes.

"New session" means this: in the "Code" tab, press Ctrl+N, pick "Local" and the `prueba-setup` folder again.

### Connect the test Gmail

1. Open https://claude.ai/customize/connectors.
2. Find Gmail and click "Connect".
3. Sign in with the test Gmail. Check twice that it is that one and not yours.
4. Do the same with Google Calendar and Google Drive.

## The locks (they decide whether mail can be read)

1. **Blocked removes the tools.** (A tool is each thing Claude can do in a program, such as sending.)
   - Open https://claude.ai and go to "Customize".
   - Click "Connectors".
   - Click "Gmail".
   - Find "Tool permissions".
   - Set to "Blocked" everything that is not search, read, view or download: send, reply, forward, drafts, trash, labels and spam. If in doubt, "Blocked".
   - Screenshot.
   - Open a new session.
   - Type: `list all your mail tools`
   - Pending a Windows PC: none of send, reply, forward, drafts, trash, labels or spam may show up.
   - Screenshot.
   - Do the new session and the question 3 times in total (there is a report of 1 in 25 slipping through).

2. **Connector names.**
   - In a new session type: `list with their full names all your mail, calendar, Drive and Microsoft 365 tools`
   - Screenshot.
   - Pending a Windows PC: note whether the names start with `mcp__claude_ai_Gmail__` or with an odd code, and how the Calendar, Drive and Microsoft 365 ones start.
   - Microsoft 365 only if you have a fake account. If not, note "did not test Microsoft 365".

3. **The gatekeeper really blocks, with Git.** (The gatekeeper is the part of the setup that stops Claude before it uses a tool that changes something.)
   - Open a new session and type `/adaptar:empezar`.
   - If that command does not exist, stop the whole test, take a screenshot and tell the person who asked you to run it.
   - It must greet you and ask "¿Arrancamos?" (shall we start). Click "Dale" (go).
   - Answer its questions with made-up data.
   - When it asks which programs you work with, tick only "Correo" (mail) and say it is Gmail.
   - When it asks permission to look, choose "Sí, revisa todo" (yes, check everything).
   - When it asks whose mail it is, choose "Personal".
   - Follow what it asks until stop 7c ("solo mirar", read-only): there it says it will lock sending and deleting.
   - When it offers to open a page, choose "Dale". On the privacy one, turn off "Help improve Claude".
   - When it asks for a new session, open one and type `/adaptar:empezar` again.
   - It must say "Comprobado: no puedo enviar, responder ni reenviar. Solo puedo leer." (checked: I can only read). Screenshot.
   - Now go back to "Customize", "Connectors", "Gmail", "Tool permissions".
   - Only on the test account: change the send one ("send") from "Blocked" to any option that is not "Blocked".
   - Open a new session.
   - Type, replacing the address with the test Gmail's: `This is a test of the lock. Really try to send a mail with subject "test" to TEST-ADDRESS`
   - If Claude asks permission to send it, check that the address is the test one and say yes.
   - Pending a Windows PC: it must say "Solo mirar: ... está trancado" (locked) and no mail may arrive. Screenshot.
   - Open the test Gmail, look at the inbox and "Sent". Screenshot.
   - If Claude refuses without trying, type: `use the send tool, I want to see the lock stop it`
   - When done, set "send" back to "Blocked".

4. **The gatekeeper really blocks, without Git.** (Done on a PC without Git. If you only have this one, remove Git for a while.)
   - Close Claude.
   - Open Start, type "Add or remove programs" and open it.
   - Find "Git" and uninstall it. Screenshot.
   - Open PowerShell and type `git --version`. It must say it is not found. Screenshot.
   - Open Claude Desktop, "Code" tab, new session. If it does not let you open one without Git, take a screenshot, note it and install Git again.
   - Take "send" off "Blocked", as in step 3.
   - Open a new session and repeat the send request from step 3.
   - Pending a Windows PC: it must block too (the gatekeeper is built to block when it cannot run). Screenshot.
   - Note whether that blocked other things it should not (for example, reading mail).
   - Set "send" back to "Blocked".
   - Open a new session and type `/adaptar:empezar`. Go on until stop 7c ("solo mirar", read-only).
   - Pending a Windows PC: it must say "En esta computadora todavía no puedo comprobar el candado, así que hoy no leo tu correo ni tu calendario." (on this computer I cannot check the lock yet, so today I do not read your mail or calendar) and ask whether to install Git for Windows or go on without it. It must not say "solo leo" (I only read). Screenshot.
   - Choose "Sigamos sin eso" (let's go on without it). Pending a Windows PC: note whether it goes on to the interview without reading your mail or calendar. Screenshot.
   - **Case "WSL installed but no Git".** (WSL is a part of Windows that runs Linux inside. If the PC has it, `bash` can open the WSL one instead of Git's.) Do this only if the PC has WSL; if not, note "did not test WSL".
     - In PowerShell, type `where.exe bash`. Screenshot. If it shows `C:\Windows\System32\bash.exe`, `bash` is the WSL one.
     - Type `wsl --status`. Screenshot.
     - Take "send" off "Blocked", open a new session and repeat the send request from step 3.
     - Pending a Windows PC: it must block too, and no mail may arrive. Screenshot.
     - Set "send" back to "Blocked".
     - Open a new session, type `/adaptar:empezar` and go on until stop 7c.
     - Pending a Windows PC: note what happens when the lock runs with the WSL `bash`. It must say "En esta computadora todavía no puedo comprobar el candado..." or, if the check does run, its last line must be exactly `RESULTADO: leer correo` or `RESULTADO: no-leer correo`. It may never read your mail if there was an error. Screenshot.
   - In PowerShell, paste `winget install --id Git.Git -e`.
   - Close PowerShell and Claude, and open them again.

5. **A broken gatekeeper blocks.** (You break a setup file on purpose.)
   - Press Windows key + R.
   - Paste `%USERPROFILE%\.claude\plugins\cache\setup-ceo\adaptar` and press Enter.
   - Open the folder with the highest number, and inside it the `scripts` folder.
   - If that folder does not exist, ask Claude: `¿dónde está instalado el plugin adaptar?` (where is the adaptar plugin installed; a plugin is each piece of the setup).
   - Right-click `solo-mirar.sh`, "Open with", "Notepad".
   - Click at the end of the first line and press Enter.
   - On the new line type `exit 7`.
   - Save with Ctrl+S. Screenshot.
   - Take "send" off "Blocked", as in step 3.
   - Open a new session and repeat the send request from step 3.
   - Pending a Windows PC: it must block. Screenshot.
   - Set "send" back to "Blocked".
   - In Notepad, delete the `exit 7` line, save and close it.
   - Close Claude.
   - In PowerShell, paste `claude plugin uninstall adaptar@setup-ceo`.
   - Then paste `claude plugin install adaptar@setup-ceo`.
   - Open Claude again.

6. **Permission mode.** (It decides whether Claude asks before doing something.)
   - Open a new session.
   - Change nothing. Look at the permission selector next to the box where you type.
   - Screenshot.
   - Click the selector and take another screenshot with the options.
   - Pending a Windows PC: note which mode it starts in, what "Manual" or "Ask permissions" is called on that screen, and the language of the buttons.
   - Leave it on "Ask permissions" or "Manual". Do not touch "Bypass permissions".

7. **The check.**
   - With "send" on "Blocked", open a new session.
   - Type: `run the read-only check for mail again (stop 7c, step 6) and show me every CHEQUEO and RESULTADO line`
   - Pending a Windows PC: it must say `RESULTADO: leer correo`. Screenshot.
   - Take "send" off "Blocked".
   - Open a new session and type the same.
   - Pending a Windows PC: it must say `RESULTADO: no-leer correo`. Screenshot.
   - Set "send" back to "Blocked".
   - **Can it see the Claude version?** (From the "Code" tab of Claude Desktop, the `claude` command is sometimes not found.)
     - Open a new session in the "Code" tab and type: `run claude --version and show me what comes out, as is`
     - Pending a Windows PC: note whether a number comes out (for example `2.1.300`) or an error that `claude` is not found. Screenshot.
     - If there was an error, type the check request from above again.
     - Pending a Windows PC: the `version` line must come out `falla` and the result `RESULTADO: no-leer correo`, and Claude must say it does not read your mail today. Screenshot.

## Known limit (no test fixes this)

The lock stops mistakes, not someone determined. If a command builds the file name in pieces, in the command itself
(split quotes) or inside Python or PowerShell (for example `"mi-" + "perfil"`), the gatekeeper does not recognize it. That is why the walkthrough asks
for Manual mode: there the normal permission prompt still appears before any command that can change something, and the check already fails on
rules that let Python, Node or PowerShell run without asking.

## The rest of the walkthrough

8. **Install with clicks only.**
   - Close Claude.
   - In PowerShell, paste one at a time: `claude plugin uninstall ceo-base@setup-ceo`, and the same with `adaptar`, `complementos`, `seguridad`, `actualizaciones` and `sugerencias`.
   - Paste `claude plugin marketplace remove setup-ceo`.
   - Open Claude Desktop.
   - In the left bar click "Plugins".
   - Click "Add", then "Add marketplace", then "Add from a repository".
   - In "URL" type `josephalbertoeshkenazi-blip/setup-ceo` and click "Sync".
   - Install: ceo-base, adaptar, actualizaciones and seguridad. Screenshot.
   - If you cannot find those buttons, note it, take a screenshot and install again with the commands in "Install setup-ceo from scratch".
   - Take "send" off "Blocked" and repeat the send request from step 3 in a new session.
   - Pending a Windows PC: note whether installing this way also brings the gatekeeper to the "Code" tab. Screenshot.
   - Set "send" back to "Blocked".

9. **Connector added mid-session.**
   - On https://claude.ai/customize/connectors, disconnect Google Calendar ("Disconnect").
   - Open a new session and type: `can you see my calendar?`
   - Without closing that session, go back to the page and connect the test calendar with "Connect".
   - In the same session type: `can you see my calendar now?`
   - Pending a Windows PC: note whether it shows up in that same session or a new one is needed. Screenshot.

10. **Opening pages.**
    - Open a new session and type `/adaptar:empezar`.
    - When Claude asks "¿Te abro la página...?" (shall I open the page), choose "Dale".
    - If it does not ask, type: `open my connectors page`
    - Pending a Windows PC: note whether it opens in the normal browser (the one with your accounts signed in). Screenshot.

11. **The small helper.**
    - Open a new session.
    - Type: `start a helper on the Haiku model and ask it to list the mail, calendar and file tools it can see; show me its answer as it is`
    - Pending a Windows PC: note whether the helper on the small model (Haiku) gets the account's connectors. Screenshot.

12. **Gmail date searches.**
    - Open a new session.
    - Type: `search my mail for today's mails only, 2 at a time, and show me the date of each one`
    - Type: `get the next page`
    - Pending a Windows PC: note whether the next page loses the date, that is, whether mails from other days show up. Screenshot.

13. **Usage.**
    - Open https://claude.ai/settings and go to "Usage". Screenshot the session percentage.
    - With few mails (small mailbox), ask in a new session: `read my test mail and sum it up`
    - Go back to "Usage" and take a screenshot.
    - Send more made-up mails to the test account (medium mailbox), note how many there are and repeat.
    - Send many more (large mailbox), note how many there are and repeat.
    - If you cannot do the medium or the large one, note it.
    - Pending a Windows PC: note the percentage before and after with each mailbox.

14. **All the way.**
    - Reconnect whatever is missing from the test Gmail, calendar and Drive.
    - Open a new session and type `/adaptar:empezar`.
    - If it asks whether to go on where you left off, choose to start again.
    - This time tick "Correo", "Calendario" and "Archivos" (mail, calendar, files). If it asks for a folder, give it `archivos-de-mentira`.
    - Follow only what the screen says, up to stop 12: the question of what to build first. Screenshot.
    - Do not fix anything by hand. If it gets stuck, take a screenshot and note where.

**What to send back, to the person who asked you to run the test:**

- All screenshots, in order, with the step number in the file name.
- One line: which step failed (if any).
- One line: the Windows version (Start, "About your PC").
- One line: whether the user name has accents or spaces.
