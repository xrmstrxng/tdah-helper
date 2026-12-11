# People and tags

## Collection models are data

1. A collection model (`notes`, `checklist`, `person`) is a value, not a table. Adding a model means inserting its field suggestions and, if it needs special behavior, adding a rule in `packages/core`. No migration.
2. User-defined models are out of the MVP.

## People

3. A person is a collection with `model = 'person'`. Creating a person only requires a name.
4. Person data (birthday, favorite color, address...) lives in the collection's `fields` (JSONB on the server, JSON on the device).
5. Only filled fields are shown on a person's page. Empty suggested fields are invisible.
6. A person can have **sections**: sub-collections such as Gifts, Bills to pay or any custom name. Sections follow the collection depth rule (notes and collections rule 9).
7. A person can be locked; opening a locked person requires biometrics (Phase 7).

## Field suggestions

8. Field suggestions are **never mandatory**. No flow blocks because a field is empty.
9. Suggestions are offered as a dismissible invite card, **one question at a time**, each with "skip". Skipping a field does not ask it again in the same card session.
10. Suggestions are also offered in context, for example "Save her birthday?" when the user creates a birthday reminder for a person.
11. Each suggestion has a `key` (stored), a `label_key` (translated by the app), a `type` (`text`, `date`, `list`, `number`), a `group` and a `sort_order`.
12. App defaults have `user_id = null`. The user can edit, deactivate or add suggestions; those rows carry the user's ID and take precedence over the defaults with the same key.
13. A suggestion with `creates_event = true` (for example `birthday`) creates a yearly event when filled (see [scheduling](scheduling.md) rule 13).

Default person suggestions: birthday, favorite color, pets, address, clothing size, shoe size, favorite series, favorite food, allergies, gift ideas.

## Tags

14. Tags are created by the user: name, color (palette key) and optional emoji.
15. Tag names are unique per user among non-deleted tags (`TAG_NAME_TAKEN`). Comparison ignores case and accents.
16. A person or collection can have many tags, and a tag can be on many people and collections (`collection_tags`).
17. Tags can be created inline while tagging.
18. Tags are filters in Browse, People. They do not apply to notes in the MVP; the search filter by tag (notes and collections rule 43) finds notes through their tagged collections.

## Added in Phase 3

Numbered after the rules above so existing references stay valid.

19. A person's page shows their filled details, the invite card, their tags, their sections and the notes on their page. People and their sections are not listed among collections, and a person cannot be moved inside a collection.
20. "Skip" hides a question until the person's page is opened again. "Don't ask again" saves the user's own copy of the suggestion switched off (rule 12), for every person.
21. A field the user adds is saved as their own suggestion (key made from its label, unique), so it can be suggested for other people too.
22. Date fields are typed in the order the language writes dates (day first in pt-BR, month first in English); the year is optional. Only real dates are saved. Lists are typed separated by commas.
23. Tags filter one at a time, in People and in Collections. A tag's name is checked on the device first, then by the API (rule 15).

## Worked example: how the `pet` model was added (Phase 4b, see rule 24)

To add a pet model after the MVP:

1. Allow `pet` in the collection model schema in `contracts`.
2. Insert default field suggestions for `model = 'pet'`: `species` (text), `birthday` (date, `creates_event = true`), `vet` (text), `vaccines` (list), `food` (text).
3. Add translation keys for the model name and each `label_key` in every locale.
4. If pets need special behavior (for example a vaccine reminder every year from the last vaccine date), add a pure rule in `packages/core` and test it.

No table, column or migration is needed. This is why models are data.

## Added in Phase 4b

24. **Pets and places** are profiles like people: collections with `model = 'pet'` or `'place'`, created with only a name, with their own default field suggestions (pets: species, birthday, food, vet, vaccines; places: address, what to order, what to look for, opening hours), sections, tags and notes, and a page like a person's. A pet's birthday creates a yearly event like a person's (rule 13). Pets and places are not mentioned with `@`, which stays for people. In the UI, people, places and the top-level collections are listed together as **Spaces**. Pets left that list on 2026-11-25 (maintainer: not everyone has one, and the row took room); the model stays for pets already created, whose pages still open, and nothing offers a new one.
