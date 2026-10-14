# 0023. Project URLs before a domain exists

- Status: Accepted
- Date: 2026-10-14

## Context

The final product name and domain are not decided. The brief used `https://echodump.app/errors/<code>` for error type URIs, but that domain is not owned.

## Options considered

- **Repository `tdah-helper` on GitHub, error type URIs pointing to anchors in `docs/architecture/errors.md`** (chosen).
- Use `echodump.app` now: the URIs would point to a domain someone else may own.
- Use `about:blank` as the type: valid in RFC 9457 but loses the link to documentation.

## Decision

The repository is `github.com/xrmstrxng/tdah-helper`. Error `type` URIs are `https://github.com/xrmstrxng/tdah-helper/blob/main/docs/architecture/errors.md#<kebab-code>` (`ERROR_TYPE_BASE_URL` in `contracts`). The product keeps the working name EchoDump in code and docs. Bundle identifiers are `com.echodump.app` as placeholders.

## Consequences

- When the domain is bought, a superseding ADR changes `ERROR_TYPE_BASE_URL` (a breaking change for clients that match on `type`; clients should match on `code`).
- Renaming the repository or product updates README, package metadata and this ADR's successor.
- Bundle identifiers must be final before store publishing.
