# Contributing to EchoDump

Thank you for helping. EchoDump is built for people with ADHD, so contributions that reduce friction, noise or cognitive load are especially welcome.

## Before you start

- Read [AGENTS.md](AGENTS.md): structure, commands, principles and rules for code, commits and docs. It applies to humans and AI agents alike.
- Check the [roadmap](docs/product/roadmap.md) and the current phase in [docs/plan](docs/plan/). Features outside the MVP scope are not accepted yet, even small ones.
- For anything beyond a small fix, open an issue first so we can agree on the approach.

## Setup

See [local setup](docs/guides/local-setup.md). In short: Node.js 24, pnpm 12, Docker, then `pnpm install && pnpm build`.

## Making a change

1. Create a branch: `feat/...`, `fix/...` or `docs/...`.
2. Keep the change focused. If it touches a domain rule, update the file in `docs/domain/` in the same commit; a new decision gets an ADR in `docs/adr/`.
3. Add or update tests. Tests in `packages/core` cite the domain rule they check.
4. Run `pnpm lint`, `pnpm typecheck` and `pnpm test`. If you changed the API, run `pnpm openapi` and commit `apps/api/openapi.json`.
5. Commit with [Conventional Commits](https://www.conventionalcommits.org/): `feat(mobile): add the Inbox list`. Scopes: `mobile`, `api`, `core`, `contracts`, `ui`, `infra`, `repo`, `deps`. The subject becomes a changelog line, so write it for people.
6. Open a pull request using the template.

The git hooks run Prettier, ESLint and commitlint for you.

## Writing style

- Plain, direct English in code, comments, commits and docs.
- **No em dashes or en dashes** anywhere in prose. Use commas, colons, parentheses or two sentences. Hyphens inside words (`local-first`) are fine. CI checks it.
- No AI attribution in commits or pull requests (no `Co-Authored-By` for an AI, no "Generated with" lines).

## UI text and translations

Every visible string goes through `t()` and needs both English (`apps/mobile/src/i18n/locales/en.json`) and Brazilian Portuguese (`pt-BR.json`).

**Adding a language** is a great first contribution: copy `en.json` to a new file named after the language tag (for example `es.json`), translate every value, and register it as described in [docs/architecture/i18n.md](docs/architecture/i18n.md#adding-a-language).

## License

EchoDump is licensed under [AGPL-3.0](LICENSE). By contributing, you agree that your contributions are licensed under the same terms.
