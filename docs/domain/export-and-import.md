# Export and import

Added in Phase 7. The export is the user's way out: plain files they own, readable without rec.to.

## Export

1. **Profile > Your data > Export as Markdown** writes every live note (archived ones too, never Trash) and every live collection into one zip, `recto-export-YYYY-MM-DD.zip`, and hands it to the system share sheet (on the web, a download). It works offline, from the data on the device.
2. Each note is one `.md` file in the folder of its first collection (collections nest as folders, such as `Work/Projects`); notes in no collection go in `Inbox`. The file is named after the title, or the first line when there is none, without characters that break file names or links; two notes with the same name get " 2", " 3".
3. The note's properties are YAML frontmatter: `id`, `title`, `kind` (unless `note`), `priority` (unless `normal`), `created`, `updated`, `archived`, `collections` (every collection's folder), `links` (as Obsidian links, `[[Work/Projects/Plan]]`) and `fields`. The text follows unchanged.
4. `recto.json` at the root lists every collection with its folder and settings (model, emoji, color, person fields, default priority, pinned, comfort, resurfacing, keep images offline, locked), so an import can rebuild them.
5. Images go in `attachments/<attachment id>.jpg` and are embedded at the end of their note as `![[attachments/<id>.jpg]]`. The export uses the file on the device or, when online, downloads it; an image it can read neither way is left out and the result says how many.
6. Dates and repetitions, moods and preferences are not exported yet.
