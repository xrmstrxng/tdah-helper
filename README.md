# rec.to

> Record now. Recover later.

[Leia em português](README.pt-BR.md)

rec.to is an open source, local-first note app designed for people with ADHD. You record a thought the second it shows up, in under three seconds, and the app brings it back when it matters: at a time you pick, on a day it picks for you, on a birthday. The name reads as "record to" and "reconnect to" (and "recto" means straight).

> **rec.to is a support tool, not a treatment.** It does not diagnose or treat ADHD and does not replace professional care. Its design draws on evidence-informed strategies for adult ADHD ([sources](docs/product/adhd-principles.md)).

**Status:** early development. Phases 0 to 6 are built (foundation, accounts, capture and sync, organization, scheduling, the rec.to rebrand, priority and preferences, motion and accessibility) and Phase 7, the last of the MVP, is in review: attach images to notes, speak a note and see it as text, export everything as Markdown (and import it, or an Obsidian vault), lock collections behind Face ID, a monthly calendar of moods and notes, an optional hard day mode and "Remember this?", on top of capture from a sheet, recaps, people, pets and places, mood of the day, priority and notifications, all offline first. See the [roadmap](docs/product/roadmap.md).

## Principles

1. **Capture in under 3 seconds.** The app opens straight to writing. Nothing is mandatory.
2. **Organizing is optional and can happen later.** Search finds a note without folders or tags.
3. **The note comes back to you.** Reminders, birthdays, Today and "remember this?".
4. **Time is visible.** Countdowns and "time to leave", not only start times.
5. **Queue instead of block.** Everything works offline; sync happens later.

What makes it different: it connects things **through people**, it has an **emotional side** (comfort collections, an optional "hard day" mode), it is designed **against habituation**, and it is **open, offline and yours** (self-hostable, full Markdown export). More in the [vision](docs/product/vision.md).

## Stack

Expo (iOS, Android, web) · NestJS · PostgreSQL · PowerSync and SQLite · TypeScript and Zod end to end · pnpm and Turborepo monorepo. See the [architecture overview](docs/architecture/overview.md).

## Quick start

Requirements: Node.js 24, pnpm 12, Docker.

```sh
pnpm install
pnpm build
docker compose -f infra/docker-compose.yml up --build   # API on http://localhost:3000
pnpm --filter @recto/mobile web                       # app on http://localhost:8081
```

Full instructions, including Android and iOS development builds: [local setup](docs/guides/local-setup.md). Running your own instance: [self-hosting](docs/guides/self-hosting.md).

## Documentation

Everything lives in [docs/](docs/README.md): product, numbered domain rules, architecture, design, decisions (ADRs), guides and the delivery plan.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Security issues: [SECURITY.md](SECURITY.md).

## License

[AGPL-3.0](LICENSE). If you distribute a modified version or offer it as a network service, you must publish its source under the same license. This keeps rec.to and its forks open, matching its "your data is yours" stance.
