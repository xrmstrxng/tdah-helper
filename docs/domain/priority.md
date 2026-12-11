# Priority

## Levels

1. A note has one of three priorities: `high` (UI "Important"), `normal` (default), `low` (UI "Can wait").
2. The note page shows the three levels side by side and one tap picks one (changed by the maintainer on 2026-11-23: the single chip with a long press was not clear).
3. A note created in a collection with a `default_priority` takes that priority. Changing the collection default later does not change existing notes.
4. When a note belongs to several collections with different defaults at creation, the highest default wins.

## Escalation by deadline

5. When the `auto_escalate` preference is on (default), a note with a date gets a higher **effective** priority as the date approaches. The stored priority does not change.
6. Escalation is calculated by a pure function in `core` with `now` and the timezone as parameters. Thresholds (confirmed by the maintainer on 2026-11-23), counted in local calendar days: `low` becomes `normal` 3 days before; anything becomes `high` 1 day before; anything overdue is shown as overdue regardless of priority.
7. Done, skipped or snoozed occurrences do not escalate until they are due again.

## Highlight budget

8. Screens that list items use three visual levels:
   - **now**: at most **1** item, the strong color and the big card.
   - **attention**: at most **3** items. Overflow is shown as "+N more", never as more highlighted cards.
   - **calm**: everything else, plain text with no box.
9. Items are ranked for the budget by effective priority, then by how soon they are due, then by manual order.
10. Color is never the only signal: each level also differs by size, position and an icon or text.
11. An item ignored repeatedly changes shape (for example moves to a neutral, quieter style with a "still relevant?" prompt). It never turns into a nagging red.

## Added in Phase 5

12. Only items whose effective priority is Important, or that are overdue, are highlighted. When there are fewer than four, the remaining slots stay empty: a Normal or Can wait item is never highlighted to fill the budget.

## Added in the Phase 7 review

13. The capture sheet shows the three levels under its options, none picked until a tap, so a note can be Important with no date (maintainer, 2026-11-25). A pick wins over the collection defaults of rules 3 and 4; without one they apply as before. Tapping the picked level again gives the choice back to the default.
