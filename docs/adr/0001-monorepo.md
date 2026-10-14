# 0001. Monorepo with pnpm workspaces and Turborepo

- Status: Accepted
- Date: 2026-10-14

## Context

The app, the API and shared rules must stay in sync. Business rules (recurrence, priority) run both on the device and on the server.

## Options considered

- **Monorepo with pnpm workspaces and Turborepo** (chosen).
- Multiple repositories: shared code would need publishing and versioning between repos for every rule change.
- Nx: more features than needed and more configuration to learn.

## Decision

One repository with `apps/*` and `packages/*` as pnpm workspaces. Turborepo runs `build`, `lint`, `typecheck`, `test` and `openapi` with dependency ordering and caching. pnpm uses the hoisted node linker (set in `pnpm-workspace.yaml`) because Metro and Expo resolve packages most reliably from a flat `node_modules`.

## Consequences

- A rule change in `core` and its use in app and API land in one commit.
- Internal packages are consumed from source (`ui`) or from `dist` built by Turborepo (`contracts`, `core`).
- pnpm 12 reads settings from `pnpm-workspace.yaml`, not `.npmrc`.
