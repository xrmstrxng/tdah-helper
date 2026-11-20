# Vision

## Identity

- **Name:** rec.to, always lowercase ([ADR 0032](../adr/0032-product-name-recto-and-home.md); formerly EchoDump). The repository is still `tdah-helper` until a domain exists ([ADR 0023](../adr/0023-project-urls-before-a-domain.md)).
- **Tagline (EN):** "Record now. Recover later."
- **Tagline (PT-BR):** "Registre agora. Recupere depois."
- **Meaning:** "record to" and "reconnect to": get it out of your head now, and the app brings it back at the right moment. "Recto" also means straight.
- **License:** AGPL-3.0 ([ADR 0021](../adr/0021-license-agpl-3.0.md)).

rec.to is an open source, local-first note app designed for people with ADHD. It is a support tool, **not a treatment**.

## Problem

For people with ADHD the hard part is not writing things down, it is finding them again at the right moment. Existing apps fail in three ways:

1. **Organizing before writing.** Choosing a folder, title or tag creates friction. While the app loads or asks for decisions, the thought is gone.
2. **Notes become a dump.** Simple apps (Google Keep, Apple Notes) are fast, but notes pile up and become impossible to find.
3. **Nothing comes back on its own.** A note only helps if you remember it exists. Birthdays, due dates, gift ideas and things someone said are stored but forgotten.

At the other extreme, Zettelkasten tools (Obsidian, Logseq) are powerful but demand setup and discipline, and personal CRMs (Monica) handle people well but are not built for fast mobile capture.

## Solution

Five principles. Every feature must trace back to at least one (details and sources in [adhd-principles.md](adhd-principles.md)):

1. **Capture in under 3 seconds.** The app opens straight to writing. Nothing is mandatory.
2. **Organizing is optional and can happen later.** Links, collections and fields exist, but search finds a note without them.
3. **The note comes back to you.** Reminders, birthdays, the Today view, the optional home summary and "remember this?" bring information to the point of use.
4. **Time is visible.** Countdown to the next commitment and "time to leave", not only the start time.
5. **Queue instead of block.** Without internet the action still happens; results arrive later. No idea is lost for lack of connection.

Everything is a note or a collection. This keeps the Zettelkasten spirit (anything can link to anything) without requiring the user to know the method.

## Differentiators

1. Connects things **through people**, not folders.
2. Has an **emotional side**, not only productivity: comfort collections, "remember this?", optional "hard day" mode.
3. Designed **against habituation**: important things must not become wallpaper.
4. **Open, offline and owned by the user**: local-first, self-hostable with one command, full Markdown export.
5. **Zettelkasten without bureaucracy**: the app creates most links itself.

## Audience

Primary audience: adults with ADHD. Everything is customizable so it works for anyone.

## Risks

| Risk                                                            | Mitigation                                                                                                                       |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Feature creep turns the app into the cluttered tool it replaces | Every feature traces to a principle; post-MVP list is explicit; KISS and YAGNI rules in [AGENTS.md](../../AGENTS.md)             |
| Notifications become noise and get ignored (habituation)        | Highlight budget, escalation, daily limits, quiet hours ([priority](../domain/priority.md), [reminders](../domain/reminders.md)) |
| Sync bugs lose data, which destroys trust                       | Local SQLite is the source of truth on device; atomic writes; queued uploads never block ([sync](../architecture/sync.md))       |
| People read the app as medical advice                           | README and app copy state it is a support tool, not a treatment                                                                  |
| Self-hosting is too hard for contributors                       | One `docker compose up` ([self-hosting](../guides/self-hosting.md))                                                              |
| Local-first web support is less mature than native              | Verified per release; implications in [sync](../architecture/sync.md)                                                            |
