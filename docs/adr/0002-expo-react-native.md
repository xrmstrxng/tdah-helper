# 0002. Expo and React Native for iOS, Android and web

- Status: Accepted
- Date: 2026-10-14

## Context

One small team must ship iOS, Android and web, fully offline, with native modules (SQLite, secure store, notifications, biometrics).

## Options considered

- **Expo with Expo Router** (chosen).
- Flutter: Dart means no code sharing with the TypeScript API; weaker web.
- Angular or Ionic: WebView based, worse native feel and offline storage.

## Decision

Expo (SDK 57 at the time of writing) with Expo Router and TypeScript. Development builds (`expo-dev-client`) from the start because the app needs native modules; Expo Go only for quick UI checks.

## Consequences

- One codebase for three platforms, sharing `contracts` and `core` with the API.
- Native changes need a development build (`pnpm --filter @echodump/mobile android|ios`).
- Expo SDK upgrades are planned work; `npx expo install --check` keeps versions aligned.
