# Export and import

Added in Phase 7. The export is the user's way out: plain files they own, readable without rec.to.

## Export

1. **Profile > Your data > Export as Markdown** writes every live note (archived ones too, never Trash) and every live collection into one zip, `recto-export-YYYY-MM-DD.zip`, and hands it to the system share sheet (on the web, a download). It works offline, from the data on the device.
2. Each note is one `.md` file in the folder of its first collection (collections nest as folders, such as `Work/Projects`); notes in no collection go in `Inbox`. The file is named after the title, or the first line when there is none, without characters that break file names or links; two notes with the same name get " 2", " 3".
3. The note's properties are YAML frontmatter: `id`, `title`, `kind` (unless `note`), `priority` (unless `normal`), `created`, `updated`, `archived`, `collections` (every collection's folder), `links` (as Obsidian links, `[[Work/Projects/Plan]]`) and `fields`. The text follows unchanged.
4. `recto.json` at the root lists every collection with its folder and settings (model, emoji, color, person fields, default priority, pinned, comfort, resurfacing, keep images offline, locked), so an import can rebuild them.
5. Images go in `attachments/<attachment id>.jpg` and are embedded at the end of their note as `![[attachments/<id>.jpg]]`. The export uses the file on the device or, when online, downloads it; an image it can read neither way is left out and the result says how many.
6. Dates and repetitions, moods and preferences are not exported yet.

## Import

7. **Profile > Your data > Import Markdown** takes a zip: a rec.to export, or any zipped folder of Markdown files such as an Obsidian vault. A single folder wrapping everything is ignored, and so are `__MACOSX` files.
8. Folders become collections. A collection whose folder matches one the user already has (same names, ignoring case) is reused; otherwise it is created, with its settings from `recto.json` when there is one. Folders deeper than 3 levels join their third-level ancestor ([notes and collections](notes-and-collections.md) rule 9), and people, pets and places stay at the top level.
9. Every file becomes a **new** note: importing the same zip twice makes copies, and nothing already in the app is changed. Title, kind, priority, dates, archive state, fields and collections come from the frontmatter; without a `title`, a file outside a rec.to export is titled after its file name (Obsidian's convention). Links in `links` that point at another imported file become note links.
10. Images embedded as `![[...jpg]]` (or png, webp, heic) that are in the zip become the note's attachments and are removed from its text. They are kept on the device and upload like any new image ([attachments](attachments.md) rule 4); one over 10 MB is skipped.
11. An import works offline: everything goes into the device's database and syncs later. A file that is not a zip, or has nothing readable, shows "Couldn't read that file" and adds nothing.

Not exported yet: the note rating (notes and collections rule 45), with the dates, repetitions, moods and preferences listed in the Phase 7 review.
