# 0013. Frontend: feature folders, hooks and a small design system

- Status: Accepted
- Date: 2026-10-14

## Context

The app needs a structure that keeps screens thin and lets features evolve independently.

## Options considered

- **Feature folders with hooks as view models, plus `packages/ui` for atoms and molecules** (chosen).
- Full Feature-Sliced Design: more layers and conventions than needed now; migration remains possible because features are already isolated.
- Folders by technical type (components, hooks, screens): features leak into each other.

## Decision

Routes in `app/` compose components and call hooks. `src/features/<feature>/{components,hooks,repository.ts}`; a feature never imports another; shared code in `src/shared/`. `packages/ui` holds anything that knows no EchoDump rule. Zustand only for UI-only state.

## Consequences

- dependency-cruiser enforces feature isolation.
- Tests cannot live in `app/` (every file there is a route), so screens are components in features.
