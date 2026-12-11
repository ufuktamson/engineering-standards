# Phase 6 specification: `create-tamson-app` CLI

Roadmap: [Phase 6](../../ROADMAP.md#phase-6-create-tamson-app-cli-development). Status: [PROGRESS.md](../../PROGRESS.md). Decision: [ADR-0011](../adr/0011-project-generation-and-initialization.md).

## Scope

The scope combines the roadmap, ADR-0011 and the owner's Phase 6 brief, executed on 2026-12-11. No npm publication (Phase 7), no full-stack starter (Phase 8). Repositories stay private.

1. A new, independent repository, `create-tamson-app`: a TypeScript CLI with interactive and non-interactive use. It lets the user choose React Native, Next.js or NestJS, a project identity and optional modules, and a versioned starter source.
2. Each starter's own initializer does the work (ADR-0011 decision 3). The CLI contains no starter-specific logic and duplicates no initializer step.
3. Safe destinations, dependency installation (by the initializer), recovery from failures, clear output and errors, tests, CI and documentation.
4. Real projects generated from local or authorized private sources. Exit (roadmap): each starter in the minimal and full profiles on macOS and Linux, with tests.
5. The Phase 8 full-stack starter can be added later without redesign.

## 6.1 Design

The CLI repository's `README.md`, `docs/architecture.md` and ADR-0001 own the details; the repository has no remote yet. In short:

- **Source and version:**
  - A starter Git repository: by default `github.com/ufuktamson/<starter>`, or `--source` with a local clone or Git URL.
  - The version is the latest `vMAJOR.MINOR.PATCH` tag (prereleases are never selected), or an explicit `--ref`.
  - Access uses the user's own Git credentials. The CLI handles no tokens.
- **Workspace:** the committed files of the ref become the project's first commit, which records the starter commit SHA. Then the starter's `npm run init` runs:
  - non-interactively, with `--config` from a temporary file outside the project plus `--yes`;
  - or interactively, with the terminal handed to the initializer's prompts.
- **Result and failure:** a successful run is committed as a second commit; the project has no remote. Before the initializer completes, any failure removes what the run created. `--dry-run` validates in a temporary copy.
- **Contract with a starter:**
  - `starter.modules.json` names the starter and its modules.
  - `package.json` has an `init` script with `--config`, `--yes` and `--dry-run`.
  - The initializer exits 0 only after writing `.starter-kit.json`.

  All three starters already met this contract; none needed interface changes.

## 6.2 Evidence

Full record: `create-tamson-app/docs/verification.md`.

- **CLI gate:** `npm run validate` passes: 78 tests, 98.54% of lines and 91% of branches covered. The tests use real Git and npm against fixture starters.
- **macOS 27.0.1 (arm64):** all six combinations of starter and profile generated from the committed `main` at NestJS `ec5073e`, Next.js `a7e8c18` and React Native `5bc5267`. Three generated projects passed their own `npm run validate` again independently.
- **Other macOS runs:**
  - Next.js minimal from the private GitHub repository over HTTPS, with the owner's Git credentials.
  - An interactive NestJS run through a pseudo-terminal.
  - A dry run, and an invalid-input run that the starter rejected, followed by cleanup.
- **Linux:** the same six combinations at the same commits passed in a disposable `node:26.15.0-bookworm-slim` container (aarch64, GNU tar, Git 2.39.5). That was a local container, not a hosted runner.
- **Not run:** hosted CI, native builds and starter release tags.

## 6.3 Starter defects found and fixed

Starter CI runs the full profile only with the default identity and Turkish enabled. Generating with other inputs found:

| Starter | Defect                                                                                  | Commit               |
| ------- | --------------------------------------------------------------------------------------- | -------------------- |
| Next.js | The full profile without Turkish: the live auth spec imported the Turkish catalog       | `d9ed193`            |
| Next.js | The full profile with a project cookie prefix: two tests hard-coded the starter's names | `7c10885`            |
| Next.js | The new repository-wide tests needed Git, which the staging copy lacks                  | `a7e8c18`            |
| NestJS  | `users` and `auth` without `rbac`: an rbac-only export failed Knip                      | `538fc39`, `ec5073e` |

Each fix has a script test that failed before it.

## 6.4 Open items

- **B6-1 (closed 2026-12-11):** each starter has a setup-only `npm run check:modules` that stages every selection satisfying `dependsOn` and runs the static gates, script tests and residue check. NestJS: 24 of 24 (7 before). Next.js: 64 of 64 with and without Turkish, also with Vitest. React Native: 2 of 2. Fixes: NestJS `1ec5024` and `fe948df`, Next.js `ae5bb53`, React Native `1b51b0b`. They are module markers only; no Knip configuration changed. Invalid selections are rejected at step 1 with the fix. Six affected custom selections and an invalid one were generated end to end through the CLI. Evidence: create-tamson-app `docs/verification.md`.

- **Developer experience (closed locally 2026-12-11):** guided initialization (arrow-key menus, profiles including Recommended, derived identifiers, no suggested copyright holder), `npm run setup` with generated local secrets and free ports, and pre-run checks that name each fix. Fresh beginner and non-interactive generations of all three starters, and their Quick Start (NestJS with PostgreSQL and Redis, Next.js signing in through the local API), passed; four defects they found are fixed with failing-first tests. Commits and evidence: create-tamson-app `docs/verification.md`.
- **Codex CI changes:** React Native `4b09d7e` and `36ddf1f`, CLI `b90fb41`; committed locally, hosted verification pending.
- **Hosted CI:** the CLI workflow and the starters' new `check:modules` steps are unverified on GitHub; the owner reported the account's Actions minutes used up on 2026-12-11. The CLI workflow passes actionlint. Its generation matrix (Linux and macOS, three starters, two profiles) checks the starters out with the workflow's read-only token; they are public since 2026-12-12, so no secret is needed.
- **Release tags:** none exist, so the default version path is verified with fixture repositories only.
- **Phase 7:** the npm name `create-tamson-app` is still unchecked (O4), and `package.json` stays `"private": true` until then.
