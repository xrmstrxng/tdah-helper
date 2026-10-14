# packages/core

The functional core: EchoDump's business rules. Read the root [AGENTS.md](../../AGENTS.md) first.

## Local rules

- **Pure functions only.** No DB, network, file system, React, Expo, NestJS, Drizzle or PowerSync. Depends only on `@echodump/contracts` (dependency-cruiser enforces it).
- **"Now" and the timezone are parameters**: `schedule(event, { now, timezone })`. Never `new Date()` or `Date.now()` inside a rule.
- Rules are called on the device before writing and on the API when receiving uploads, so they must not depend on where they run.
- Invalid input throws `AppError` with a catalog code (for example `COLLECTION_CYCLE`).
- **Tests next to the code** (`*.test.ts`, Vitest) and they **cite domain rules** by number: `it('falls on the last day of shorter months (scheduling rule 7)')`.
- One folder per concept (`recurrence/`, `reminders/`, `priority/`...), created only when a phase needs it. Subpath exports (`@echodump/core/recurrence`); `src/index.ts` is the public API only.
- Keep dependencies minimal (`rrule`, `chrono-node`, `date-fns`, `date-fns-tz` when the scheduling phase needs them).
