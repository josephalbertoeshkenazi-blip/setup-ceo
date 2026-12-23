# Testing the new walkthrough (/adaptar:empezar) on a real Windows computer

[Español](probar-onboarding-en-windows.md) | English

Status: **draft**. The walkthrough text and the read-only locks exist, but everything on this list is **pending a Windows PC** ("pendiente PC Windows"): nobody has tested it on a real Windows PC yet. Until this list passes, nobody can say "I only read, checked" to real people.

Use a test account with made-up data (a new Gmail, a calendar and some fake files), never a real person's mail. Ideally with a Windows user whose name has a space or an accent. Take a screenshot after each step, even if it goes well. If something fails, do not fix it: send the screenshot as it is.

## The locks (they decide whether mail can be read)

1. **Blocked removes the tools.** On claude.ai, Customize, Connectors, Gmail, Tool permissions: set everything that is not search, read, view or download to Blocked. Open a new session in the Code tab and ask Claude: "list all your mail tools". Pending a Windows PC: none of send, reply, forward, drafts, trash, labels or spam may show up. Repeat 3 times in new sessions (there is a report of 1 in 25 slipping through).
2. **Connector names.** Screenshot of the list from step 1. Pending a Windows PC: note whether they start with `mcp__claude_ai_Gmail__` or with an odd code, and the names for Calendar, Drive and Microsoft 365.
3. **The gatekeeper really blocks, with Git.** Type `/adaptar:empezar`, reach stop 7c and let it turn on read-only. With the test account, and only with it, remove the Blocked from "send" and ask Claude to send a mail to the same account. Pending a Windows PC: it must say "Solo mirar: ... está trancado" and no mail may arrive.
4. **The gatekeeper really blocks, without Git.** Repeat step 3 on a PC without Git (or a user without Git). Pending a Windows PC: it must block too (the gatekeeper is built to block when it cannot run). Note whether that blocked other things it should not.
5. **A broken gatekeeper blocks.** With the test account, break `solo-mirar.sh` inside the plugin folder on purpose (for example, add a line `exit 7` right below the first one) and repeat the send. Pending a Windows PC: it must block. Then reinstall the plugin.
6. **Permission mode.** Pending a Windows PC: screenshot of the permission selector next to the text box when a new session opens: which mode it starts in, what "Manual" or "Ask permissions" is called on that screen, and the language of the buttons.
7. **The check.** At stop 7c, screenshot of the `CHEQUEO` and `RESULTADO` lines from `comprobar-solo-mirar.sh`. Pending a Windows PC: with Blocked set it must say `RESULTADO: leer correo`; without Blocked, `RESULTADO: no-leer correo`.

## The rest of the walkthrough

8. **Install with clicks only.** Pending a Windows PC: whether installing from Plugins, Add, Add marketplace (no commands) also brings the gatekeeper to the Code tab (repeat step 3 installed this way).
9. **Connector added mid-session.** Connect the calendar mid-session. Pending a Windows PC: note whether it shows up in that same session or a new one is needed.
10. **Opening pages.** Pending a Windows PC: when Claude asks "¿Te abro la página...?" and you say "Dale", whether it opens in the normal browser (the one with your accounts signed in).
11. **The small helper.** Pending a Windows PC: whether a helper on the small model (Haiku) gets the account's connectors.
12. **Gmail date searches.** Pending a Windows PC: whether asking for the next page loses the date (reported bug).
13. **Usage.** Pending a Windows PC: the session usage percentage before and after reading, with a small, a medium and a large mailbox.
14. **All the way.** One full run with the test account that reaches stop 12 ("¿Con cuál empezamos?") without anyone fixing anything by hand.

**What to send back:** all screenshots, in order, with the step number in the file name, plus three lines: which step failed (if any), the Windows version (Start, "About your PC") and whether the user name has accents or spaces.
