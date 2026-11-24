# 0035. Markdown export laid out as an Obsidian vault

- Status: Accepted
- Date: 2026-11-24

## Context

The MVP promises a full Markdown export, Obsidian compatible, with attachments in `attachments/`, and an import that round trips it. No document said how notes, collections, links and settings map to files.

## Options considered

- **One `.md` per note in its collection's folder, properties in YAML frontmatter, links as `[[path]]`, images as `![[attachments/<id>.jpg]]`, plus a `recto.json` manifest with the collections' settings** (chosen): opens as a vault with no conversion, and the manifest rebuilds what Markdown cannot carry.
- One JSON file: a faithful round trip, but useless outside rec.to.
- Markdown with rec.to's ids in file names: round trips by id, unreadable as a vault.

## Decision

The export is a zip laid out as a vault ([export and import](../domain/export-and-import.md)). Frontmatter values are written as JSON, which YAML reads, so quoting is never a problem; the import also reads plain YAML scalars and lists, so a hand-made vault imports too. Imported notes are always new: the import never changes what exists.

## Consequences

- Any Markdown editor opens the export; Obsidian follows its links.
- Dates and repetitions, moods and preferences are not in the export yet.
- Importing the same zip twice makes copies, by design.
