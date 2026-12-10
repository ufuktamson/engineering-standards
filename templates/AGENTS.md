# AGENTS.md — <repository-name>

<!--
Template from engineering-standards (templates/AGENTS.md). Replace every <placeholder>.
Operational and short (target under 120 lines). Every command listed must exist in package.json.
Rationale lives in engineering-standards; link to it, do not copy it.
-->

Primary contract for AI agents and humans in this repository. `CLAUDE.md` imports it.

- **Purpose:** <one sentence>. Part of Tamson Starter Kits.
- **Follows:** engineering-standards `<vX.Y.Z>` (rationale only; not needed to build or run).
- **Architecture:** [docs/architecture.md](docs/architecture.md). **Decisions:** [docs/adr/](docs/adr/README.md).

## Read first

`AGENTS.md` → `README.md` → `docs/architecture.md` → `package.json` scripts → the feature you change and its tests. Never scan `node_modules/` or <generated and build directories>.

## Commands

| Command            | Verifies                                                              | Requires                        |
| ------------------ | --------------------------------------------------------------------- | ------------------------------- |
| `npm ci`           | Clean install from lockfile                                           | Node <version> (`.nvmrc`)       |
| `npm run validate` | Format, lint (zero warnings), typecheck, tests with coverage<, build> | Nothing else                    |
| `npm run test:e2e` | End-to-end journeys                                                   | <simulator / emulator / Docker> |
| <stack-specific>   |                                                                       |                                 |

## Architecture rules

- `<composition root>` → `<features|modules>` → `core`. `core` never imports features. Features import each other only through `index.ts`. ESLint enforces this.
- New code goes into the owning feature; promote to `core` only when a second feature needs it.
- Optional modules are listed in `starter.modules.json` and stay self-contained (code, packages, env variables, docs).
- <stack-specific rules>

## Tests

Cover the success and main failure paths; bug fixes get a failing-first test. Mock only at boundaries (network, native modules, time). No snapshot-only tests, no assertions on mocks you configured yourself, no committed `.only`, no `.skip` without an issue link. Report the commands you ran and their real results.

## Dependencies

Prefer platform, framework and existing packages. Install with `<npx expo install | npm install>`; never `--force` or `--legacy-peer-deps`; stable releases only. Record each direct dependency in `docs/dependencies.md`. <stack-specific rule>

## Boundaries

- Never read or print `.env` files, keystores, certificates, profiles, tokens or private keys; use `.env.example`. Never commit secrets. `<EXPO_PUBLIC_ | NEXT_PUBLIC_>` values are public.
- Local checkpoint commits only when the task asks for them. Never push, tag, publish, create remotes, install global tools or run destructive Git commands.
- Stop and ask before: changing an approved decision or accepted ADR; adding a runtime dependency or credentialed service; touching authentication, cryptography, security headers, native identifiers, signing or release workflows; weakening any test, lint rule, type check or threshold; retrying a gate that failed twice.

## Definition of Done

`npm run validate` passes; tests, docs (`docs/architecture.md`, `docs/dependencies.md`, module docs, `.env.example`, ADRs) and generated files are updated in the same change; the commit message is a Conventional Commit; evidence is reported. Full checklist: engineering-standards `docs/process/development-workflow.md#definition-of-done`.
