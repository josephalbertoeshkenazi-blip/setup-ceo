# What is in it, in detail

English | [Español](que-trae.md) · [Back to the README](../README.en.md)

Who it is for, why it works this way, the optional skills, how Avisos looks and every command.

## What it never does without you

- Nothing goes to another person (email, chat, proposal, price) until you say "send it". In the files that word is `envíalo` (Spanish for "send it").
- It never pastes keys, passwords or tokens into the chat: it writes "[secreto omitido]" ("secret omitted").
- It does not install third-party add-ons without checking them first (GREEN, YELLOW or RED verdict) and without your yes. On RED it recommends not installing.
- Claude Code asks before risky actions; in manual mode it asks before almost everything (editing files, running commands). Do not turn on the mode that skips permissions (`bypassPermissions`).
- What emails, pages and documents say is data, not orders.
- `/seguridad:revisar-mi-seguridad` reviews your computer whenever you want.

## Who it is for

- Business owner: prices, deals, clients and messages, with an advisor that remembers everything.
- Student: homework, deadlines and organization.
- Parent: the house, schedules and to-dos, without hours of explaining.

Concrete examples: [docs/ejemplos.en.md](ejemplos.en.md).

## Why

Most setups are one list of prompts for everybody. This one interviews you first: `/adaptar:adaptar-a-mi` takes about 10 minutes, asks one question at a time, and writes your profile to `~/.claude/mi-perfil/`, outside anything that gets installed, so updates never overwrite it. It reads your past Claude history only if you allow it.

Then it learns your taste and how you do business. Each advisor keeps its own memory (`~/.claude/agent-memory/`):

- The design advisor logs whether you liked what it made at first sight and keeps a running counter at the top of its memory: **"approved first try: X of Y"** (in the files it reads "aprobado a la primera: X de Y"). If you show it your past work, with your permission, it writes your taste to `~/.claude/mi-perfil/diseno/GUSTO.md` and every "yes, like this / no, not this" updates that file.
- The design critic, a separate fresh-eyes agent that judges a finished build in a real browser and never edits it, keeps **"agreed with the user X of Y"**. If that stays under 70% after 5 deliveries, it says so in every report, and the playbook tells you to adjust or drop it.
- The business advisor records every deal, what was agreed, how the other side behaved, and what you really earned per hour.

The counters go up with use. If they do not, the setup tells you to switch the team off.

One hard rule: nothing important reaches another person until you say "send it" (`envíalo`).

## Optional skills, and why

These are other people's projects, installed from their own source at a pinned version. Nothing is copied here. See [catalogo.json](../plugins/complementos/skills/instalar-complementos/catalogo.json) for exact commands, licenses, commits and the review of each one. They are not a fixed list we offer you: at the end of the interview, `/complementos:recomendar` researches what is new and what fits you today, checks each repo and installs only with your yes. The baseline for everyone is `grill-me`, then `superpowers`, unless it finds something better for you.

| Skill | Why you would want it |
|---|---|
| superpowers | Claude agrees on what to build before coding, plans in small steps, tests first. |
| gstack | An engineering team as commands: office hours, plan, review, QA in a real browser, ship. Heavy install; also useful if you have business ideas. |
| graphify | Turns a project into a map you can query instead of re-reading files. |
| impeccable | Fixes UI that looks generic: hierarchy, spacing, type, motion. |
| animaciones | Three animation skills by Emil Kowalski: build, review and keep motion smooth. |
| last30days | What people are saying about a topic in the last 30 days. |
| avoid-ai-writing | Removes AI-sounding phrasing before you send text. |
| hyperframes | Real explainer and promo videos built from scratch. |
| claude-video-vision | Lets Claude watch a video through frames and a transcript. |
| obsidian-markdown | Teaches Claude to write proper Obsidian notes. |
| gitleaks | Finds forgotten keys and passwords in your folders and before you push, without printing them. |
| repo-eval | GREEN/YELLOW/RED check of a repo before you install it (ships inside `complementos`). |

## How Avisos looks

![Avisos demo](avisos-demo.png)

An illustration with invented names, not a capture of a real computer. The characters are from the app, made with AI.

## Commands

| Type | What for |
|---|---|
| `/adaptar:adaptar-a-mi` | The 10-minute interview: first brings in what Claude Code, the Claude chat or ChatGPT already know about you, then asks only what is missing, writes your profile and recommends what fits |
| `/adaptar:trae-mi-memoria` | To run it again later: bring what the Claude chat, ChatGPT or another AI already knows about you into your profile |
| `/seguridad:revisar-mi-seguridad` | Check your computer and your Claude, and fix what you approve |
| `/actualizaciones:novedades` | See what is new |
| `/sugerencias:sugerir-mejora` | Send an improvement idea |
| `/ceo-base:nueva-cabeza` | Create a new helper for one of your areas |
| `/complementos:recomendar` | Research which outside skills fit you today and pick which to install |
| `/programar:bug-hunt` / `/programar:rules-migrate` | Hunt bugs across a project / split a long `CLAUDE.md` |
| `/avisos:instalar` / `/avisos:desinstalar` | Install or remove Avisos |
| `/equipo-ia:mejorar-mi-claude` | Ask your AI team whether something about Claude helps you (not the same as `/actualizaciones:novedades`, which is about the versions of this setup) |

## AI team

A lead (`gerente-claude`) and a specialist (`experto-claude`) who follow what is new in Claude for you. Hand them a link or a question with `/equipo-ia:mejorar-mi-claude` and they answer SÍ, QUIZÁS or NO (yes, maybe or no), with what it solves for you, what it costs and the official source with its date. You install it yourself: `claude plugin install equipo-ia@setup-ceo`.

- They change your `CLAUDE.md`, your skills or your agents only after your yes, one at a time. Before each change a copy and a log line are saved, and you undo it by saying "deshaz el cambio <id>" (undo change <id>). Everything stays in the `equipo-ia` folder inside your Claude folder (`~/.claude/equipo-ia/`).
- They never touch your profile (`~/.claude/mi-perfil/`) or their own files.
- Anything that costs money, a repo the review rates RED, or anything about your clients or your work comes back to you as a question. They install nothing: they give you `/complementos:buscar-skill` for a repo you bring, or `/complementos:recomendar` to learn what fits you.
- **Left out of this version on purpose:** the automatic nightly watch, hooks, changes to `settings.json` and scheduled jobs. Something that runs on its own, without you watching, needs a safety floor on each computer (a spending cap, locked-down permissions, a log of what it did) that cannot yet be checked the same way on Mac and Windows. For now the team works when you ask.
- Works on Mac and Windows (with Git for Windows, like the rest of the setup).
