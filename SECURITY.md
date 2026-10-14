# Security policy

EchoDump stores personal notes, so security reports are taken seriously.

## Supported versions

The project is in early development (below 1.0.0). Only the latest release on `main` receives fixes.

## Reporting a vulnerability

**Do not open a public issue.** Report it privately through [GitHub private vulnerability reporting](https://github.com/xrmstrxng/tdah-helper/security/advisories/new).

Include what you found, how to reproduce it, and the impact you expect. You will get an acknowledgment within 7 days. Please give us a reasonable time to fix the issue before disclosing it publicly; we will credit you in the advisory unless you prefer otherwise.

## Scope

In scope: the API, the app, the sync and authentication flows, and the default self-hosting setup in `infra/`. Out of scope: issues that need a compromised device, and denial of service against your own self-hosted instance.

How the project handles security today: [docs/architecture/security.md](docs/architecture/security.md).
