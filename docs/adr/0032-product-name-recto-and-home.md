# 0032. Product name rec.to and a fuller Home

- Status: Accepted; the Home order is superseded by [0037](0037-home-without-greeting-and-a-navy-accent.md)
- Date: 2026-11-20
- Supersedes in part: [0023](0023-project-urls-before-a-domain.md) (working name only)

## Context

The working name EchoDump is replaced by **rec.to** ("record to", "reconnect to"; "recto" also means straight). Tagline: "Record now. Recover later." (PT-BR: "Registre agora. Recupere depois."). The redesign also changes Home, which user-flows.md limited to two actions.

## Decision

- Product name in UI, docs and metadata: `rec.to`, always lowercase. Package scope `@recto/*`.
- On-device keys `echodump.session` and `echodump.db` keep their names: renaming them would sign users out and orphan the local database.
- Infra names (Postgres user, S3 bucket) keep `echodump` for now.
- Home shows, in order: date, mood of the day, greeting, a one-tap dump bar, the count of echoes coming back today, recent notes. Capture stays one tap from every tab through the center record button.
- UI names: collections are shown as "Spaces"; the Today agenda is shown as "Echoes". Code keeps `collection` and `today`.

## Consequences

- One breaking `refactor(repo)!` commit for the package scope.
- user-flows.md and the glossary are updated in the phase docs commit.
