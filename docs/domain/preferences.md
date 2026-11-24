# Preferences

Added in Phase 5.

1. A user has at most one preferences row (`user_preferences`). Without one, every default applies: appearance follows the system, text size and density are the defaults, reduce motion is off, the Home summary is off, hard day mode is off, "remember this?" comes at most once a day, escalation by deadline is on ([priority](priority.md) rule 5), notes in the Inbox are archived after 30 days ([auto-archive](auto-archive.md) rule 3), there are no quiet hours, Important items still notify during quiet hours, and the language follows the device. A device writes the row the first time something changes, and every device reuses it; a second row is rejected (`SYNC_INVALID_OPERATION`).
2. A user has at most one notification settings row per type (`commitment`, `bill`, `birthday`; resurfacing arrives in Phase 7). Without one, the type's defaults apply: a commitment is reminded 1 hour before, a bill 1 day before, a birthday at 9:00 on the day; reminders fire once, discreetly; "nag until done" repeats every 30 minutes ([reminders](reminders.md) rules 19 to 21).
3. Archive days go from 7 to 365. Quiet hours are local times ("22:00" to "07:00"); a window may cross midnight.
4. The app offers only settings that work: there is no theme choice (one rec.to theme, ADR 0031). High contrast (Phase 6) swaps in a palette where every text pair reaches 7:1, in light and dark. Readable font (Phase 6) swaps the serif and Geist for Atkinson Hyperlegible; dates stay in Geist Mono.
