# Progress

Persistent status tracker for Tamson Starter Kits. Update it whenever an item is completed, blocked or deferred. Plan and exit criteria: [ROADMAP.md](ROADMAP.md).

Last updated: 2026-12-15

The [developer experience standard](docs/standards/developer-experience.md) applies to all seven repositories. The [v0.2.0 release](docs/process/release-0.2.0.md) is in preparation. G-NX1 closed on 2026-12-16.

## Phase overview

| Phase | Scope                                        | Status                                                                                                                                                                  |
| ----- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0     | Engineering standards and independent review | **Complete**: review GO WITH FIXES; all findings closed in documentation; local initial commit                                                                          |
| 1     | React Native starter                         | **Implemented, independent review GO WITH FIXES**: Android builds and Maestro flows run in hosted CI (2026-12-12); store release signing and device checks remain open  |
| 2     | Next.js starter                              | **Independent review remediated locally**. ADR-0015 accepted. Release gate G-NX1 open.                                                                                  |
| 3     | NestJS starter                               | **Independent review remediated**. Hosted CI passed (2026-12-12).                                                                                                       |
| 4     | Integration and quality                      | **Complete**: clients pass against the real NestJS API; backlog closed. G-NX1 and the native release checks remain release gates                                        |
| 5     | GitHub public release of the three starters  | **Released v0.1.0** (2026-12-12): all seven repositories public and tagged `v0.1.0`; hosted CI passed on every release commit                                           |
| 6     | `create-tamson-app` CLI development          | **Complete**: CLI generates all three starters (minimal, full) on macOS and Linux; every valid module selection checked (B6-1 closed); hosted CI passed                 |
| 7     | npm publication                              | **Published** (2026-12-12): `create-tamson-app@0.1.0` on npm, staged with provenance and approved with the owner's 2FA; trusted publishing deferred to the next release |
| 8     | Full-stack starter                           | **Complete**: implementation and review remediation complete; hosted composition of three profiles passed; release gates remain open                                    |
| 9     | Agent platform integration                   | **Cancelled** (owner, 2026-12-11): the kits stay AI-provider, IDE and project-management-tool agnostic                                                                  |
| 10    | Open-source launch                           | **In progress**. v0.1.0 is released and the website is live; the launch announcement follows the Next.js security release check on 2026-12-15                           |

## Phase 0 review findings (independent review verdict: GO WITH FIXES)

All findings were closed in documentation. "Runtime verification" lists what only Phase 1 or later can prove. Nothing native, auth-related, signing-related or initialization-related has been built or executed yet.

| ID     | Finding                           | Status                                    | Files changed                                                                                                                    | Evidence                                                                                                                                                                                                                                                                                                           | Runtime verification still required                                                    |
| ------ | --------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| R-0-1  | Native regeneration safety        | Closed (docs)                             | ADR-0006, project-initialization.md, phase-1 spec 1.3/1.7                                                                        | Drift check uses a disposable worktree of `HEAD` and reports added, deleted, modified and untracked paths; init refuses on dirty or untracked native files and regenerates only in staging; generated projects have no `prebuild --clean` routine                                                                  | Phase 1, milestone 1.3 checks 1–4 and 1.7 checks 5 and 7                               |
| R-0-2  | Git checkpoint lifecycle          | Closed                                    | development-workflow.md, AGENTS.md, ADR-0012, ci-cd-and-release.md, engineering-conventions.md, review checklist                 | Local checkpoint commits allowed; review gates publication; drift, clean-clone and init checks run against `HEAD`; this commit is the committed baseline                                                                                                                                                           | None                                                                                   |
| R-0-3  | Android toolchain                 | Closed (docs)                             | compatibility baseline, phase-1 spec                                                                                             | compileSdk 37, targetSdk 36, minSdk 24, build-tools 37.0.0, NDK 27.1.12297006 from `react-native@0.88.2` `gradle/libs.versions.toml`, matching the Expo SDK reference; local platform 37 and build-tools 37.0.0 are missing                                                                                        | Phase 1, milestone 1.2 (no Android readiness claimed before a successful build)        |
| R-0-4  | Module removal and initialization | Closed (docs)                             | ADR-0005, ADR-0011, project-initialization.md, nestjs-starter.md, ci-cd-and-release.md, testing.md                               | Eight-step stage-verify-apply lifecycle; recovery and retry rules; full and minimal profiles replace the per-module matrix; NestJS module ownership of Prisma schema, migrations, seeds and OpenAPI                                                                                                                | Phase 1, milestone 1.7; NestJS parts in Phase 3                                        |
| R-0-5  | Identity and environment          | Closed (docs)                             | project-initialization.md, environment-configuration.md, security.md, react-native-starter.md, phase-1 spec                      | Platform rules cited (Android: letters, digits, `_`, segments start with a letter; iOS: letters, digits, `-`, `.`); common subset `^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$` fixes the earlier regex that allowed `_` (invalid on iOS); static `EXPO_PUBLIC_*` references; `APP_ENV` corrected to `EXPO_PUBLIC_APP_ENV` | Phase 1, milestone 1.7 checks 1–3 and identity rule unit tests                         |
| R-0-6  | Android signing                   | Closed (docs)                             | security.md, project-initialization.md, phase-1 spec 1.8, react-native-starter.md                                                | `assembleRelease` and `bundleRelease` must fail without credentials and succeed with a disposable key; certificate inspection with `apksigner` and `keytool`; debug-key guard; EAS fields `null`; EAS described as unverified recipes                                                                              | Phase 1, milestone 1.8                                                                 |
| R-0-7  | Authentication contract           | Closed (docs)                             | api-contracts.md, security.md                                                                                                    | Sign-out is `POST /v1/auth/sessions/revoke` (idempotent `204`); atomic rotation; superseded grace window versus reuse revocation; invalidation triggers; single-flight refresh and a single retry boundary; Next.js refresh only in Route Handlers or Server Actions; no client auth framework                     | Phase 1, milestone 1.6 (mobile, against stub); Phase 3 (server); Phase 4 (integration) |
| R-0-8  | KaTeX advisory                    | Closed (recorded; residual risk accepted) | compatibility baseline (advisories), dependency-policy.md                                                                        | GHSA-238p-pmpm-9mq7, low, dev-only; no patched version within `micromark-extension-math`'s `^0.16.0`; renderer not invoked by markdownlint; no forced overrides or downgrades; `npm audit --omit=dev`: 0                                                                                                           | Re-check when Renovate updates markdownlint                                            |
| R-0-9  | Documentation simplification      | Closed                                    | development-workflow.md (new, merges two files), templates/AGENTS.md, AGENTS.md, repository-and-documentation.md, docs/README.md | `ai-development-workflow.md` and `definition-of-done.md` merged into one owner; the PR template links to the DoD instead of copying it; `AGENTS.md` cut to operational content; the starter template trimmed                                                                                                       | None                                                                                   |
| R-0-10 | Infrastructure simplification     | Closed (docs)                             | ci-cd-and-release.md, ADR-0012, ADR-0002, react-native-starter.md, phase-1 spec                                                  | Seven workflows reduced to two (`ci.yml`, `mobile.yml`); release tooling and commitlint deferred to Phase 5; Maestro kept as a 1.9 prerequisite; AsyncStorage (Expo-managed 2.2.0) replaces MMKV unless a requirement is demonstrated; SecureStore moved into the optional `auth` module                           | Phase 1, milestone 1.10                                                                |

## Phase 0 checklist

| #        | Item                                                                                                                                                                                      | Status                                                                                                                                                                                                                                                 |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0.1–0.15 | Original Phase 0 deliverables (environment inspection, compatibility evidence, repository, standards, blueprints, ADRs, initialization, Phase 1 plan, roadmap, tracker, review checklist) | Done                                                                                                                                                                                                                                                   |
| 0.16     | Independent review                                                                                                                                                                        | Done: GO WITH FIXES                                                                                                                                                                                                                                    |
| 0.17     | Review findings R-0-1 to R-0-10                                                                                                                                                           | Closed (see matrix)                                                                                                                                                                                                                                    |
| 0.18     | Owner decisions recorded consistently                                                                                                                                                     | Done ([ADR-0002](docs/adr/0002-approved-technology-baseline.md))                                                                                                                                                                                       |
| 0.19     | Product identity (Tamson Starter Kits, `create-tamson-app`) and roadmap Phases 0–10                                                                                                       | Done                                                                                                                                                                                                                                                   |
| 0.20     | `npm run validate` and consistency checks                                                                                                                                                 | Passed 2026-12-10: Prettier clean; markdownlint 0 issues; all relative links and anchors resolve; `npm ci` reproducible; `renovate-config-validator` passes; `npm audit --omit=dev` 0; `npm audit` 4 low entries, all one KaTeX advisory chain (R-0-8) |
| 0.21     | Local initial commit                                                                                                                                                                      | Done                                                                                                                                                                                                                                                   |

## Prerequisites and open items

| ID  | Item                                                                                                                                                     | Needed by              | Owner                     |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------- |
| P2  | Node.js 26 LTS, at least 26.15.0: **done** (26.15.0 via nvm; the shell default is still 24.x)                                                            | Phase 1, milestone 1.1 | Owner                     |
| P3  | Writable npm cache: **done** (owner fixed permissions; cache verified)                                                                                   | Phase 1, milestone 1.1 | Owner                     |
| P4  | Android SDK Platform android-37 and Build-Tools 37.0.0: **deferred by the owner**; blocks 1.2 Android, 1.7 Android build and deep link, 1.8, 1.9 Android | Phase 1 verification   | Owner                     |
| P7  | Maestro CLI: **deferred by the owner**; blocks 1.9 end-to-end runs and the 1.7 deep-link checks                                                          | Phase 1 verification   | Owner                     |
| O1  | **Done**: Prisma 7.10.1 selected ([ADR-0008](docs/adr/0008-prisma-stable-releases-only.md) Phase 3 note)                                                 | Phase 3 start          | Agent, with evidence      |
| O2  | **Done**: Vitest selected ([ADR-0009](docs/adr/0009-nestjs-12-esm-and-test-runner.md) Phase 3 note)                                                      | Phase 3 start          | Agent, with evidence      |
| O3  | **Done**: owner retained the tested custom JWT and session module                                                                                        | Phase 3                | Owner decision recorded   |
| O4  | **Done**: `create-tamson-app` published as 0.1.0 (2026-12-12)                                                                                            | Phase 7                | Agent, before publication |

The owner accepted [ADR-0013](docs/adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md)
and [ADR-0014](docs/adr/0014-react-native-eslint-config-without-eslint-config-expo.md) on 2026-12-10.

Local environment details: [compatibility baseline](docs/compatibility/2026-12-baseline.md#local-development-environment-v-local-2026-12-10).

## Phase 1 milestones

Repository: `react-native-starter` (local only, no remote). Evidence: `react-native-starter/docs/verification.md` (original verification record `1312594`, updated implementation `2b6d980` and profile check `356fe5c`). PASS means the check was run on 2026-12-10 and passed; DEFERRED means it was not run and is not claimed.

| #    | Milestone                          | Status                                   | Evidence summary                                                                                                                                                                                                                                                                                   |
| ---- | ---------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1  | Scaffold                           | PASS                                     | Expo SDK 58 bare template (A-RN3); `npm run validate` passes; `npm ci` reproducible                                                                                                                                                                                                                |
| 1.2  | Debug builds                       | iOS PASS; Android DEFERRED (P4)          | iOS simulator debug build, install and launch without `.env` or network; Gradle not run                                                                                                                                                                                                            |
| 1.3  | Identity and initialization safety | PASS                                     | Drift check checks 1–4; identity rule unit tests; A-RN2 finding normalized                                                                                                                                                                                                                         |
| 1.4  | Core                               | PASS                                     | Config, errors, HTTP, query, storage, i18n, theme and native UI integrations with tests. The core Home form runs without auth                                                                                                                                                                      |
| 1.5  | Settings                           | PASS (unit, component, iOS render)       | Persisted language and theme; restart persistence on a device is a Maestro flow (DEFERRED, P7)                                                                                                                                                                                                     |
| 1.6  | Auth against stub                  | PASS (Jest and Node)                     | Session manager, single-flight refresh, SecureStore storage, contract test; real client against the stub in an integration test; on-device sign-in is a Maestro flow (DEFERRED, P7)                                                                                                                |
| 1.7  | Init and minimal profile           | PASS except Android build and deep links | Fresh-clone init to AcmeField / "Açık Saha", auth removed: validate, native identity, residue, `.starter-kit.json`, recovery and safety checks, iOS build PASS; Android build DEFERRED (P4); `acmefield://settings` on devices DEFERRED (P7; iOS shows a confirmation dialog for `simctl openurl`) |
| 1.8  | Android signing                    | Implemented; verification DEFERRED (P4)  | Config plugin and unit tests pass; `npm run verify:release-signing` written, not run                                                                                                                                                                                                               |
| 1.9  | Tests and Maestro                  | Coverage PASS; Maestro DEFERRED (P7)     | Jest coverage above thresholds; four flows written, not run                                                                                                                                                                                                                                        |
| 1.10 | CI and Renovate                    | PASS locally; not run on GitHub          | actionlint 1.7.12 and `renovate-config-validator` pass; job commands run locally except Gradle and Maestro                                                                                                                                                                                         |
| 1.11 | Docs, EAS recipe, review           | Independent review GO WITH FIXES         | README, AGENTS.md, architecture, dependencies, module docs, six starter ADRs, unverified EAS recipe                                                                                                                                                                                                |

Phase 1 is **not** marked complete: the Definition of Done requires every acceptance check to pass, and the Android and Maestro checks above have not run.

### Core enhancements and review preparation

The full and freshly initialized minimal profiles passed validation. The full validation recorded
143 Jest and 92 script tests. The generated minimal app retained the core form and removed auth,
and passed 71 Jest and 17 script tests. Native drift and the iOS simulator build passed. Evidence
and dependency advisories are in the starter’s `docs/verification.md` and `docs/dependencies.md`.

The independent review returned **GO WITH FIXES**, with zero blockers and zero high-severity
findings. The owner accepted findings 1–3 as resolved. Findings 4–8 are implemented and locally
verified, including the sign-in race regression, the offline safe-area and navigation tests,
the public theme exports, and the compatibility and advisory records. Full validation passed
148 Jest and 93 script tests. The auth-free minimal profile passed 72 Jest and 18 script tests.
The offline layout is verified at code level. Device visuals, Android and signing, Maestro,
and hosted CI remain open release gates.

## Phase 2 milestones

Repository: `nextjs-starter` (local only, no remote), [specification](docs/phases/phase-2-nextjs-starter.md).
The table records the original 2026-12-10 results at `8988f3f`. Current evidence is in
`nextjs-starter/docs/verification.md`.

| #    | Milestone                        | Status                             | Evidence summary                                                                                                                                                                           |
| ---- | -------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2.1  | Bootstrap and toolchain          | PASS                               | `npm ci` without peer warnings or forced flags; ESLint 10 CLI without `eslint-config-next` (ADR-0015); Knip, Prettier, `.env.example`, `SECURITY.md`                                       |
| 2.2  | Core shell                       | PASS                               | Layouts, loading, error and not-found states; typed environment; startup validation exits on bad configuration; logger with redaction; translation parity                                  |
| 2.3  | Locale routing                   | PASS                               | `/`, `/tr`, switching, `lang`, `Accept-Language` in Playwright                                                                                                                             |
| 2.4  | Security headers                 | PASS                               | A-NX1 verified; per-response CSP nonce, no `unsafe-eval` in production; cross-origin `POST` answers `403`                                                                                  |
| 2.5  | Forms and Server Actions         | PASS                               | Client and server validation with one schema; server-rejected submissions                                                                                                                  |
| 2.6  | Optional auth                    | PASS                               | Codec, integration against the stub over HTTP, and Playwright journeys including refresh, concurrent tabs, account isolation and cross-origin action replay                                |
| 2.7  | Query, state, uploads, telemetry | PASS                               | Behavioral tests; upload origin, size and type limits; span exported to a local OTLP receiver                                                                                              |
| 2.8  | Initialization and profiles      | PASS                               | Fresh minimal init ("Açık Portal", English only, no modules): validate, build, Playwright 18 passed, Docker healthy                                                                        |
| 2.9  | Tests                            | PASS                               | Full profile: 177 Vitest tests, coverage 95.77% statements, 90.63% branches; 46 script tests; Playwright 54 passed with axe on every page                                                  |
| 2.10 | Docker and self-hosting          | PASS                               | Non-root image, healthy, `/api/health` 200 with security headers; A-NX3 verified with the loopback `HOSTNAME` finding                                                                      |
| 2.11 | CI, Renovate, docs, review       | PASS locally; hosted CI unverified | actionlint and `renovate-config-validator --strict` pass; Gitleaks, audits and signatures pass; README, AGENTS.md, architecture, dependencies, deployment, module docs, seven starter ADRs |

### Phase 2 independent review remediation (2026-12-11)

The review of `8988f3f` and standards `b999900` returned **NO-GO** with two HIGH, three
MEDIUM and three LOW findings. The remediation verifies both HIGH findings for the supported
single-process auth deployment. Browser tests deliver the old refresh response last after
sign-out and after an account switch. HTTP integration tests verify independent coordinators
cannot erase a winner's cookie. Replica-wide single-flight remains unsupported. The shared API
rotation, grace and reuse rules are unchanged.

The remaining findings cover the normalized redirect, bounded multipart input, full trusted
Origin, canonical session key encoding, feature import enforcement and dated dependency
maintenance exceptions. ADR-0015 is accepted. Full and fresh minimal verification are recorded in
`nextjs-starter/docs/verification.md`. Playwright uses installed Chrome in the desktop and mobile
projects. Hosted CI verification and integration with the real NestJS API remain for later
phases.

**Phase 3 readiness:** remediation evidence supports closing Phase 2 for the documented scope.
Phase 3 has not started. **Public release:** G-NX1 remains open until the December 15 Next.js
patch is adopted and the full verification repeated. The Phase 0–10 roadmap is unchanged.

### Phase 2 security verification (2026-12-11)

The security verification of the remediated Phase 2 returned **GO** with four LOW findings. They are
moved to the Phase 4 backlog below; none blocks Phase 3.

## Phase 3 milestones

Repository: `nestjs-starter` (local only, no remote; 15 local commits `9bcef15`…`4b0be57`), [specification](docs/phases/phase-3-nestjs-starter.md).
Evidence with real output: `nestjs-starter/docs/verification.md`. Versions and advisories:
[compatibility baseline](docs/compatibility/2026-12-baseline.md#phase-3-verification-2026-12-11).

| #    | Milestone                      | Status                               | Evidence summary                                                                                                                                                                                 |
| ---- | ------------------------------ | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 3.1  | Kickoff verification and spike | PASS                                 | Prisma 7.10.1 (8.0 is RC only), PostgreSQL 18.7, Node 26.15.0, TypeScript 6.0.3; A-NS1 false, Vitest selected (ADR-0008, ADR-0009 notes)                                                         |
| 3.2  | Bootstrap and toolchain        | PASS                                 | ESM, strict TypeScript, SWC build, ESLint `strictTypeChecked` with an enforced module-boundary rule, Prettier, Knip; `npm ci` without forced flags or peer warnings; `npm run validate`          |
| 3.3  | Core platform                  | PASS                                 | Typed configuration that fails fast, pino redaction and request IDs, Problem Details (422, 404, 413, 429 with `Retry-After`), Helmet, CORS, throttling, `/v1`, liveness and readiness, shutdown  |
| 3.4  | Database, migrations and seeds | PASS                                 | `migrate deploy` and seeding twice against PostgreSQL 18.7 in both profiles; seeds refused in production                                                                                         |
| 3.5  | Optional `users`               | PASS                                 | argon2id, 12–128 characters plus a common-password list; 10 concurrent registrations of one email give one `201` and `409 EMAIL_TAKEN` for the rest                                              |
| 3.6  | Optional `auth`                | PASS                                 | Real PostgreSQL: 25 parallel refreshes give exactly one success; grace `SUPERSEDED`; `REUSED` revokes the family; sign-out race; account isolation; password change; contract compatibility test |
| 3.7  | Optional `rbac`                | PASS                                 | Deny by default, `403 FORBIDDEN`, role assignment reaching tokens, concurrent role replacement (advisory lock), deactivation revoking sessions                                                   |
| 3.8  | Optional integrations          | PASS                                 | Cache and an atomic rate-limit store shared across two app instances through real Redis; a BullMQ report completes; HTTP, Express and database spans reach a local OTLP receiver                 |
| 3.9  | Initialization and profiles    | PASS                                 | Fresh minimal init ("Acme Inventory API", all modules removed) and fresh full init ("Orbit Field API"): validate, migrate, seed twice, coverage, e2e, Docker Compose, no residue                 |
| 3.10 | Tests                          | PASS                                 | Full: 89 tests, 87.22% branches, 94.45% lines, 5 e2e. Minimal: thresholds met (see verification record). No mocked repositories                                                                  |
| 3.11 | Docker and Compose             | PASS                                 | Non-root, read-only image with `HEALTHCHECK`; `migrate` before `api`; journey 14/14 incl. 10 parallel refreshes (one `200`, nine `SUPERSEDED`); `docker compose stop` exits 0                    |
| 3.12 | CI, Renovate, docs, review     | PASS locally; hosted CI remains open | actionlint and `renovate-config-validator --strict` pass; Gitleaks (history), `npm audit --omit=dev --audit-level=high`, signatures; README, AGENTS.md, architecture, ledger, module docs, ADRs  |

Defects found by the Phase 3 checks and fixed with failing-first tests:

- A note report could answer `completed` with a null result when the job finished during the request.
- Concurrent role replacements failed with unique violations.
- Passwords below the minimum length were accepted by the service.
- Several initialization residue and marker issues were found in fresh initializations.

Open items, not failures:

- **Hosted CI:** the GitHub Actions workflow has not been run.
- **Advisory override:** the `effect` override is removed when Prisma ships a fixed release.

### Phase 3 independent review remediation

The review of NestJS `4b0be57` returned **NO-GO** with one HIGH, four MEDIUM and four LOW
findings. The remediation uses a PostgreSQL lock order of user, session family, then token.
Session creation rechecks the verified credential. Password changes and deactivation commit
with family revocation. Deterministic PostgreSQL regressions cover sign-in paused after
verification and a rollback when family revocation fails.

[ADR-0016](docs/adr/0016-shared-auth-password-minimum.md) synchronizes reference auth 2.0 across
the three starters. Registration and password changes require 12 characters. The clients
translate server-side validation while preserving existing-account sign-in.

The remediation also covers cache invalidation, queue outage recovery and report ownership,
initialization safety, Compose defaults, JWT claims and OpenAPI responses. See
`nestjs-starter/docs/verification.md` for current results and the earlier full and minimal
evidence. The owner retained Prisma 7.10.1, the scoped `effect` override, Vitest/SWC, the
documented moderate advisory exceptions, and the custom session module (O3).

Current validation passed 48 NestJS unit tests, 26 script tests, 109 service-backed coverage
tests and five E2E tests. The React Native and Next.js auth suites passed 77 and 84 tests.
Compose rendering verified the safe defaults and explicit overrides. Fresh minimal-profile
evidence is recorded separately in the starter.

**Phase 4 readiness** is confirmed for local integration. Phase 4 has not started. The public
release gates remain open.

## Phase 4 milestones

Owner's Phase 4 brief, executed 2026-12-11. [Specification and evidence](docs/phases/phase-4-integration-and-quality.md); procedure: [cross-starter integration](docs/process/cross-starter-integration.md).

| #   | Milestone                  | Status                  | Evidence summary                                                                                                                                                                                                                                          |
| --- | -------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1 | Cross-starter integration  | PASS                    | `scripts/integration/auth-integration.mjs`: Next.js live journeys 6/6 + 1/1, React Native live client 8/8 against NestJS in Compose; one product defect found and fixed                                                                                   |
| 4.2 | Contract compatibility     | PASS                    | Contract 2.0.0 byte-identical in the three starters (SHA-256 `dd61b46c…`); NestJS drift gate; generated types re-evaluated and not adopted ([ADR-0013](docs/adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md) note) |
| 4.3 | Backlog B4-1 to B4-8       | Closed                  | See the closure matrix below                                                                                                                                                                                                                              |
| 4.4 | NestJS image (B4-7)        | PASS                    | Runtime 1,047.7 → 713.0 MB (−32%), `migrate` 1,619.8 → 1,120.0 MB (−31%); migrations, runtime hardening and OTLP export verified                                                                                                                          |
| 4.5 | Consistency audit          | PASS after one fix      | TypeScript range aligned to `~6.0.3`; NestJS `.nvmrc` variance accepted; actionlint clean on five workflows                                                                                                                                               |
| 4.6 | Feature-extension exercise | PASS after one docs fix | One small feature per starter in disposable clones, all gates green; the React Native typed-translation step was undocumented, now in `AGENTS.md`; not a cold-start agent evaluation                                                                      |
| 4.7 | Validation                 | PASS locally            | React Native 150 + 94; Next.js 204 + 60, e2e 58/58; NestJS 48 + 26, coverage 110, e2e 5; Gitleaks clean                                                                                                                                                   |

### Backlog closure

| ID   | Item                                                             | Status                                                                                    |
| ---- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| B4-1 | Next.js stale credentials and selector                           | Closed: HMAC-authenticated selector; inactive cookies expired (`nextjs-starter` ADR-0009) |
| B4-2 | Lost winning refresh response                                    | Closed: documented in the Next.js auth module                                             |
| B4-3 | Concurrent-tab retry timing                                      | Closed: one extra follow-up for a tab lagging behind this process's rotation              |
| B4-4 | `nextjs-starter` ADR-0003 status                                 | Closed: superseded by ADR-0008                                                            |
| B4-5 | Clients against the real NestJS API                              | Closed (4.1)                                                                              |
| B4-6 | Initializer HEAD and working-tree safety (React Native, Next.js) | Closed: verified HEAD staged and re-verified before applying                              |
| B4-7 | NestJS runtime image footprint                                   | Closed (4.4)                                                                              |
| B4-8 | PostgreSQL in-transaction sign-in race probe                     | Closed: regression test, fails without the row lock                                       |
| new  | Global API rate limits behind Next.js                            | Closed: opt-in `AUTH_FORWARD_CLIENT_ADDRESS` plus NestJS `TRUST_PROXY` guidance           |

O3 remains resolved: the custom NestJS auth module and the 15-minute access-token lifetime are retained.

### Delta-review closure

- Production address forwarding requires an overwriting edge, private Next.js access and exact API
  trusted peers. It remains off by default. The proxy-backed regression exercised the real rate limit.
- Both live outage suites pass executable and argument arrays to `execFileSync`. The targeted web
  and mobile outage checks passed with spaces, a dollar sign and shell metacharacters in the Compose path.
- The records distinguish live refresh outcomes, stub-backed single-flight assertions and fresh
  web sign-in after restart. [Targeted evidence](docs/phases/phase-4-integration-and-quality.md#delta-review-checks).

### Release gates (open)

- **G-NX1:** open until the announced 2026-12-15 Next.js security release is available, adopted and verified. `latest` is still 16.5.1 on 2026-12-12.
- **React Native (P4, P7):** since 2026-12-12, hosted CI builds Android debug and iOS simulator apps for both profiles and runs the four Maestro flows, including the deep link, on an Android emulator with a disposable-key E2E APK. The Android E2E job is flaky on hosted runners. Store APK and AAB signing with a real upload key, iOS archive and signing, iOS Maestro flows and device visual checks remain open. No local Android SDK or Maestro was installed.
- **Hosted CI:** passed on 2026-12-12 in all six code repositories ([v0.1.0 release preparation](#v010-release-preparation-2026-12-12)).

**Phase 5 readiness at Phase 4 exit:** the local exit criteria were met. The owner subsequently authorized private release preparation.

## Phase 5 private release preparation (2026-12-11)

- GitHub confirmed all four repositories were empty and private with `main` configured as the
  default branch under `ufuktamson`. The four existing histories now track `origin/main`.
  Descriptions and topics are set. Template mode is enabled on the three starters.
- Each default branch contains `.github/FUNDING.yml` with `github: ufuktamson`. GitHub reports that
  `ufuktamson` has no Sponsors listing. The owner must complete Sponsors onboarding to receive
  sponsorships.
- Hosted checks exposed a formatting issue in the standards integration runner, stale cached
  Node 26.13.1 in React Native and Next.js jobs that require 26.15.0 or newer, and a generated
  Gitleaks report picked up by NestJS formatting. The runner was formatted, affected jobs now
  check for the current Node 26 patch, and starter scans remove their local report after scanning.
- Hosted reruns passed for engineering-standards (run `48764189824`), Next.js checks, both E2E
  profiles and Docker (run `48764189476`), and NestJS checks, both test profiles and Docker
  (run `48764187136`). React Native checks and native drift passed in run `48764190591`.
- React Native hosted jobs reached Android debug builds for both profiles and iOS simulator
  builds for both profiles. The initial Android E2E job stopped on the Node version mismatch
  before signing or Maestro. The corrected mobile run `48764190493` was queued behind that run.
  Its E2E signing check uses a disposable key. The store APK/AAB signing regression, native
  deep links and device visual checks remain separate release gates.
- All repositories remain private. G-NX1 remains open until the published December 15 Next.js
  patch is adopted and verified. Native verification, hosted CI, and the public release criteria
  still apply. The Phase 0–10 roadmap is unchanged.

## Phase 6 milestones (2026-12-11)

Owner's Phase 6 brief. [Specification and evidence](docs/phases/phase-6-create-tamson-app.md). The new local repository `create-tamson-app` has no remote and is not published.

| #   | Milestone                        | Status                          | Evidence summary                                                                                                                        |
| --- | -------------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 6.1 | CLI implementation               | Done                            | TypeScript, no runtime dependencies; each starter's own `npm run init` does the work (ADR-0011); create-tamson-app ADR-0001             |
| 6.2 | Tests, CI and documentation      | Done; hosted CI pending         | `npm run validate`: 78 tests, 98.54% of lines and 91% of branches; actionlint clean; README, AGENTS.md, architecture, verification      |
| 6.3 | Real generation on macOS         | PASS                            | Six starter and profile combinations; GitHub over HTTPS; interactive; dry run; invalid input with cleanup                               |
| 6.4 | Real generation on Linux         | PASS (local container)          | Six combinations in `node:26.15.0-bookworm-slim` (aarch64), same commits as macOS                                                       |
| 6.5 | Starter defects found by the CLI | Fixed                           | Next.js `d9ed193`, `7c10885`, `a7e8c18`; NestJS `538fc39`, `ec5073e`; each with a script test that failed first                         |
| 6.6 | Module selection matrix (B6-1)   | PASS                            | NestJS 24/24, Next.js 64/64, React Native 2/2; affected custom selections generated through the CLI                                     |
| 6.7 | Developer experience             | Done locally; hosted CI pending | Guided init with profiles and derived identifiers; `npm run setup` and pre-run checks; five fresh CLI generations and their Quick Start |

### Open after Phase 6

- **B6-1 (closed 2026-12-11):** each starter has a setup-only `npm run check:modules` that stages every selection satisfying `dependsOn` and runs the static gates, script tests and residue check. NestJS: 24 of 24 (7 before). Next.js: 64 of 64 with and without Turkish, also with Vitest. React Native: 2 of 2. Fixes: NestJS `1ec5024` and `fe948df`, Next.js `ae5bb53`, React Native `1b51b0b`. They are module markers only; no Knip configuration changed. Invalid selections are rejected at step 1 with the fix. Six affected custom selections and an invalid one were generated end to end through the CLI. Evidence: create-tamson-app `docs/verification.md`.

- **Developer experience (2026-12-11):** interactive init in every starter uses arrow-key menus with immediate validation and Recommended, Full, Minimal and Custom profiles; package names, database names, cookie prefixes, slugs, schemes and app IDs (from the organization's domain) are derived, also for config files, while the copyright holder is never suggested. `npm run setup` creates the local env file with generated secrets and free ports (NestJS on 4000 beside Next.js on 3000), and `prestart:dev`, `predev`, `preios` and `preandroid` check Node.js, ports, the JWT secret, Xcode, CocoaPods, JDK 17 and the Android SDK, naming each fix. Commits: NestJS `55a6efa`, `c84e717`; Next.js `352c7f5`, `ab31059`; React Native `1480653`, `cc38801`; CLI `014697e`, `6099c9e`. Matrices 24/24, 64/64, 2/2; five fresh CLI generations and their Quick Start passed (evidence: create-tamson-app `docs/verification.md`). No workflow file changed.
- **Codex CI changes (local, not run on GitHub):** React Native `4b09d7e` (Maestro scrolling and failure reports) and `36ddf1f` (no repeated full Android validation); CLI `b90fb41` (shared setup across generation profiles). Their hosted verification is pending.
- **Final review remediation (local):** the CLI Quick Start selects `--ref main` for the private preview. Setup rejects credential-bearing URLs and invalid ports, Android emulators use the development host alias, and preflight checks the Node engine floor and Android SDK components. LICENSE text is copied literally and the clients document using the API port NestJS reports. Next.js development overlay styles work in Chrome with the production CSP directives preserved. The React warning from the `next-themes` inline script on client render remains, with the nonce-bearing theme bootstrap retained. Targeted results are recorded in create-tamson-app `docs/verification.md`.
- **Hosted CI** for the CLI and the starters' `check:modules` steps is unverified; the account's Actions minutes were used up (owner, 2026-12-11). The starters are public since 2026-12-12, so its generation matrix checks them out with the workflow's read-only token and needs no secret.
- **Release tags:** none exist yet. The default version (the latest `vX.Y.Z` tag) is verified with fixture repositories only.
- **Starter fixes are local:** the starter fixes above are not pushed.
- **Release gates:** G-NX1, React Native P4/P7 (Android builds, signing, Maestro, deep links, device visuals) and the hosted CI gates remain open.

## Phase 7 npm publication preparation

- `create-tamson-app@0.1.0` keeps `private: true`. Its allowlist contains 14 built JavaScript files plus npm's standard manifest, README and MIT license. A local tarball installed offline, and the installed executable resolved and passed help and version checks. See `create-tamson-app/docs/verification.md`.
- The public npm registry returned HTTP 404 for `create-tamson-app` on 2026-12-11. O4 remains open until the owner confirms the name can be claimed at release time. `create-tamson-app/docs/release.md` records the first-release 2FA and provenance procedure and the subsequent trusted-publishing setup.
- Before publication, close the existing release gates, authorize public source repositories and compatible stable tags for all three starters, and verify default generation from the packaged CLI without credentials. GitHub Sponsors onboarding for `ufuktamson` remains an owner action to activate sponsorships.

## Phase 8 full-stack starter (2026-12-11)

Repository `fullstack-starter` (private GitHub remote since 2026-12-11, MIT, `FUNDING.yml`, AGENTS.md, CI). [ADR-0017](docs/adr/0017-fullstack-starter-composes-pinned-starters.md) records the composition decision. Evidence: `fullstack-starter/docs/verification.md`.

| #   | Milestone                        | Status | Evidence summary                                                                                                                                |
| --- | -------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 8.1 | Composition and initialization   | Done   | One question set; each pinned initializer runs in private staging; conflicts preserve user files and cancellation waits for the active process  |
| 8.2 | Modules and profiles             | Done   | Recommended, Full, Minimal, Custom; sign-in is one stack module; 144 selections map to valid starter selections (`npm run check:modules`)       |
| 8.3 | Environment and services         | Done   | `npm run setup` and `npm run dev` coordinate the API port, client URLs, generated secrets, PostgreSQL and Redis; free ports chosen and reported |
| 8.4 | create-tamson-app integration    | Done   | `fullstack` registry entry (CLI `eb4acf4`), 80 tests                                                                                            |
| 8.5 | Generations and Quick Start      | PASS   | Recommended, Minimal and Custom historical evidence; fresh Full generation from exact pins; web preflight and startup at 3001 with 3000 taken   |
| 8.6 | Cross-app sign-in                | PASS   | Fresh Full generation and production build: web journeys 6/6, mobile auth client 8/8, and web with the mobile account 1/1 against the same API  |
| 8.7 | Hosted CI and independent review | Open   | Independent findings remediated locally. Template CI covers Recommended, Full and Minimal. Hosted execution remains pending.                    |

Commits: fullstack-starter `caec7ed`…`fbdfc47`; nextjs-starter `6f8c071` (build root when nested, failing-first test; validate 205 Vitest and 82 script tests, coverage 95.39%/90%); create-tamson-app `eb4acf4`. Three defects found by the generations were fixed with failing-first tests (see the verification record).

Final remediation: fullstack-starter `3c0be9f` and create-tamson-app `8853c1d`. All 27 targeted tests passed. The full-stack composition still maps all 144 valid selections. The original integration rerun used a manual Next.js config copy. The final Full-profile run used the exact three pins with no config patch. The current npm release procedure includes the full-stack source and its pinned app commits.

Open:

- **Not verified:** iOS simulator and Android emulator builds of the composed mobile app, and mobile sign-in through the app UI. The local Android SDK lacks platform 37; no SDK packages or Maestro were installed.
- **Default sources:** generation with the default GitHub URLs remains unverified. The Next.js pin `6f8c071` needs to be made reachable. The private preview uses `TAMSON_STARTERS_SOURCE` with local clones.
- **Release gates unchanged:** G-NX1, hosted CI, native builds, Maestro, signing and device verification apply to the full stack too.
- **Dependabot (engineering-standards):** the low-severity alert is the KaTeX advisory already accepted as R-0-8. It was re-checked on 2026-12-11; see [Dependency security update](#dependency-security-update-2026-12-11).

## Final acceptance polish (2026-12-11)

The owner generated an acceptance project from the private repositories, ran the full services, built iOS and
verified shared sign-in, logout, language and theme switching. That device evidence predates
the presentation changes. The acceptance project stayed untouched during remediation.

- The CLI and initializers now share beginner-oriented setup language, numbered plain-text mode,
  optional diagnostics, feature explanations and starter-owned startup commands. Normal setup
  uses development defaults. The legal owner is always supplied explicitly.
- The web and mobile starters have refreshed home examples and reusable sign-in and registration
  layouts. Next.js keeps the theme provider across account changes and loads a fresh document
  for language changes. Production CSP and account-scoped state reset remain in effect.
- A fresh Full generation using NestJS `9f7639b`, Next.js `110df3b` and React Native `6c8abb3`
  passed the staged app gates and shared contract
  check. A separate direct Minimal Next.js generation passed. With port 3000 taken, the
  Full stack reported ready on 3001 and shut both apps down on SIGTERM. Verification details
  are in `fullstack-starter/docs/verification.md`.
- The independent review follow-up fixed SIGHUP shutdown and listener cleanup, narrow menu
  wrapping, Android release verification for temporary IDs, grouping of startup commands,
  duplicate mobile auth titles and web port guidance. Targeted checks passed in the CLI,
  all three standalone starters and the full-stack scripts. The updated full-stack pins are
  NestJS `f7f0e7c`, Next.js `3c7b6f2` and React Native `badaf91`. The starter module
  manifests stayed byte-identical. Native release builds remain unverified.
- G-NX1, hosted CI, native release checks, stable starter tags and npm publication approval
  remain open. The GitHub Pages documentation site stays a separate task.

## Documentation website (2026-12-11)

A seventh local repository, `tamson-starter-kits` (MIT, `main`, no remote), holds the official
website and documentation. It is plain HTML, CSS and JavaScript with no dependencies or build
step, and it is intended for <https://ufuktamson.github.io/tamson-starter-kits/>. It is not deployed.

- **Content:** a home page and 18 documentation pages. They cover Why Tamson, Getting Started,
  the CLI, the four starters, technology guides, architecture, the AI-assisted development
  guide with reusable prompts, engineering standards, security, testing and CI/CD, deployment,
  troubleshooting, FAQ, and community with the release status and roadmap. Commands, prompts
  and versions come from the repositories. The site has no testimonials, invented statistics, analytics
  or cookies.
- **Features:** light and dark themes, client-side search, sticky navigation, a table of
  contents, copyable and highlighted code, a replay of the real CLI prompts, keyboard support
  and reduced-motion support.
- **Validation (local):** a static check of the 19 pages found no broken tags, duplicate IDs,
  internal links or anchors. A Playwright and axe run in Chrome passed 48 of 48 checks, both
  under the GitHub Pages subpath and from a server at the repository root. It used the copies
  already installed in `nextjs-starter` and covered both themes, desktop, tablet and mobile
  widths, search, keyboard navigation, deep links and reduced motion. External links and the
  hosted site are unchecked.
- **READMEs:** a flagship README for `tamson-starter-kits`. The `create-tamson-app` README now
  presents the product for npm and keeps the private-preview and future npm instructions
  separate. The starter READMEs link to the site inside their setup-only blocks, so generated
  projects are unchanged.
- **Open:** creating the public repository, deploying GitHub Pages and checking the hosted site
  remain launch tasks for the owner. Application code, dependencies and the full-stack pins are
  unchanged.

## Dependency security update (2026-12-11)

Open Dependabot alerts on the seven repositories were read with the GitHub CLI. Four
repositories had none: `tamson-starter-kits`, `nextjs-starter`, `fullstack-starter` and
`create-tamson-app`.

| Repository              | Alerts                                                                              | Result                                                                                                                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nestjs-starter`        | `glob` ×2 and `minimatch` ×2, moderate, production graph                            | **Fixed** (`2c28ff4`). `gaxios` 7.1.3 → 7.1.4 for `gcp-metadata` only removes an unused `rimraf` → `glob` 10 → `minimatch` 9 chain. `npm audit --omit=dev`: 0                                                              |
| `nestjs-starter`        | `minimatch` GHSA-3924-r96c-gp9w, low, development                                   | **Fixed** (`2c28ff4`). `@nestjs/cli`'s exact `minimatch` 11.0.9 → 11.0.12                                                                                                                                                  |
| `nestjs-starter`        | `minimatch` 9.0.9 under `@swc/cli`, moderate, development                           | **Accepted.** The two advisories are fixed only in `minimatch` 11, a rewritten matcher. `@swc/cli` uses `minimatch` only for `--only`/`--ignore`, which the project does not pass                                          |
| `react-native-starter`  | `css-what` ×3, `minimatch` ×2 (production graph); `glob` ×3 (development), moderate | **Accepted, re-checked.** No upstream release allows the fixes; each needs a major-version override. The CSS parser loads only through `react-native-svg/css`, which the starter does not import. The rest is Node tooling |
| `engineering-standards` | `katex` GHSA-238p-pmpm-9mq7, low, development                                       | **Accepted** (R-0-8). `micromark-extension-math` still requires `^0.16.0`, and markdownlint does not invoke the renderer                                                                                                   |

The two NestJS overrides follow the `effect` precedent: same major line, scoped to one parent,
with removal conditions in `nestjs-starter/docs/dependencies.md`. The full-stack NestJS pin moved
from `d27c922` to `2c28ff4` (fullstack-starter `bf73406`). The module manifest and initializer are
unchanged, and all 144 selections still map. Targeted checks: 48 NestJS unit tests, `nest build`,
OpenTelemetry and `gcp-metadata` loading through `gaxios` 7.1.4, and a fresh `npm ci` at the new
pin. The GitHub alerts close only after the commits are pushed. The React Native, `@swc/cli` and
KaTeX alerts stay open until upstream releases allow the fixes.

## Owner decisions (2026-12-11)

- **Final acceptance project:** the owner reported successful manual acceptance on web and iOS. The
  follow-up changed only terminal UX, including technology labels, license-owner guidance,
  vertical feature review, installation progress and a shorter service-readiness summary.
  Android and release verification remain open, including native release signing, Maestro,
  hosted CI, G-NX1, release tags and npm publication approval.
- **Terminal UX verification:** 18 standalone prompt tests and eight targeted full-stack
  tests passed. Local command fixtures exercised both successful and failed operations.
  The full-stack pins now reference NestJS `d27c922`, Next.js `5cf49b0` and React Native
  `37b6764`. Only feature titles changed in the module manifests. These pins are local.

- **Phase 8:** the local implementation and the review remediation are complete.
- **Phase 9 is cancelled.** Tamson stays agnostic of AI providers, IDEs and project-management tools; no private agent platform was accessed.
- **Before public launch:** an official documentation website on GitHub Pages. It is a project site that leaves the owner's existing portfolio unchanged. It must be beginner-friendly, educational and comprehensive, explaining every meaningful technology and feature, why it exists, its benefits and its practical use. It is planned only; no site work has started.
- **Acceptance roadmap:** the standalone CRUD implementation test was removed as a launch requirement. The AI-assisted development guide and Phase 10 remain on the [roadmap](ROADMAP.md#before-public-launch).

## v0.1.0 release preparation (2026-12-12)

The owner made the seven repositories public and enabled GitHub Actions. The documentation
website is live at <https://ufuktamson.github.io/tamson-starter-kits/> (GitHub Pages, legacy build
from `main`).

| Repository              | Push run                                                                                                    | Commit    | Result                                                                                      |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- | --------- | ------------------------------------------------------------------------------------------- |
| `engineering-standards` | [ci 48885256438](https://github.com/ufuktamson/engineering-standards/actions/runs/48885256438)              | `64fd3ae` | PASS                                                                                        |
| `react-native-starter`  | [ci 48885241293](https://github.com/ufuktamson/react-native-starter/actions/runs/48885241293)               | `cfbe7ac` | PASS (checks, Android debug builds of both profiles, native drift)                          |
| `react-native-starter`  | [mobile 48920441001](https://github.com/ufuktamson/react-native-starter/actions/runs/48920441001) (nightly) | `cfbe7ac` | PASS (iOS simulator builds of both profiles, Android E2E APK and four Maestro flows)        |
| `react-native-starter`  | [mobile 48885241229](https://github.com/ufuktamson/react-native-starter/actions/runs/48885241229) (push)    | `cfbe7ac` | iOS PASS; `android-e2e` failed on attempts 1 (APK build) and 2 (Maestro); attempt 3 running |
| `nextjs-starter`        | [ci 48885245828](https://github.com/ufuktamson/nextjs-starter/actions/runs/48885245828)                     | `6c28513` | PASS (checks, e2e of both profiles, Docker)                                                 |
| `nestjs-starter`        | [ci 48885250335](https://github.com/ufuktamson/nestjs-starter/actions/runs/48885250335)                     | `dda4dba` | PASS (checks, tests of both profiles, Docker)                                               |
| `fullstack-starter`     | [ci 48885276059](https://github.com/ufuktamson/fullstack-starter/actions/runs/48885276059)                  | `f4788f3` | PASS (checks, composition of three profiles from the pins)                                  |
| `create-tamson-app`     | [ci 48885268892](https://github.com/ufuktamson/create-tamson-app/actions/runs/48885268892)                  | `b945189` | PASS (checks, generation of three starters on Ubuntu and macOS)                             |

- **Versioning:** per [ADR-0012](docs/adr/0012-release-strategy.md), starter manifests stay
  `0.0.0-development` and the Git tag is the release version. `fullstack-starter` (`0.1.0`) and
  `create-tamson-app` (`0.1.0`) carry their version in `package.json`. The first stable tag in
  every repository is `v0.1.0`, an annotated tag on the release commit listed under
  [Final hosted CI](#final-hosted-ci-of-the-release-commits-2026-12-12). The tags exist since
  2026-12-12 ([v0.1.0 release](#v010-release-2026-12-12)). The
  full-stack pins are NestJS `2c28ff4`, Next.js `5cf49b0` and React Native `6a04ea3`. The React
  Native pin equals its release commit. The other two are ancestors of their release commits,
  which changed only documentation, workflows and (Next.js) end-to-end test synchronization.
- **npm package:** [`create-tamson-app@0.1.0`](https://www.npmjs.com/package/create-tamson-app) is published
  ([v0.1.0 release](#v010-release-2026-12-12)).
- **Repository settings (owner-approved, 2026-12-12):** private vulnerability reporting, secret
  scanning and push protection are enabled in all seven repositories. Each has a "Protect main"
  ruleset prepared to the [CI/CD and release](docs/standards/ci-cd-and-release.md#branch-protection-phase-5)
  standard: no deletion or force push, linear history, pull requests with squash merges and
  resolved threads, and the CI jobs of its `ci` workflow as required checks, with no bypass. The
  rulesets stayed **disabled** until the release was published, so that the release status
  follow-up could be pushed directly; they were activated afterwards
  ([v0.1.0 release](#v010-release-2026-12-12)). Template mode is on for the three app starters, off
  for `fullstack-starter`. Semantic Release, the commitlint PR-title job, `CHANGELOG.md`,
  `CONTRIBUTING.md`, and issue and pull request templates
  ([open-source release criteria](ROADMAP.md#open-source-release-criteria)) are not implemented.
- **npm release workflow:** `create-tamson-app/.github/workflows/release.yml` runs manually on a
  `v*` tag in the protected `npm` environment (owner approval, tags only). It verifies the tag,
  runs the CI gates, packs, and stages the tarball with
  `npm stage publish --access public --provenance`. The owner approves the staged version with
  2FA. npm supports trusted publishing (OIDC) only for packages that already exist, so `0.1.0`
  used a one-day granular token without 2FA bypass, stored as an environment secret and revoked
  afterwards. Later releases use OIDC (create-tamson-app `docs/release.md`).
- **Android E2E stability:** push attempts 2 and 3 lost the Maestro driver and then the
  emulator's ADB connection mid-run, while the nightly run passed. React Native `3d3083e` stops
  the Gradle daemons after the APK build, gives the emulator 4 GB, starts ADB first, allows the
  Maestro driver 120 seconds, pins the emulator serial, and saves device and host diagnostics before
  teardown. The four flows and their assertions are unchanged.
- **Release-blocking CI failures (2026-12-12):** the push runs of those changes failed three
  jobs, for unrelated reasons. Each fix is recorded in its repository's `docs/verification.md`.
  - React Native `android-e2e` (infrastructure): Gradle received HTTP 429 from Maven Central for
    the Hermes release AAR before the emulator started. The job restored the Gradle cache that
    the debug builds save under the same key, without release-only artifacts. `6a04ea3` gives
    the job its own cache key and lets Gradle wait 10 to 80 seconds between attempts on
    transient repository errors (HTTP 429, 408, 5xx) instead of 1 and 2 seconds.
  - create-tamson-app `generate (react-native, ubuntu-24.04)` (starter configuration defect):
    `expo prebuild` failed intermittently while compositing the splash image. The dark splash
    image was the light image, and `expo-splash-screen` generates both concurrently through one
    non-atomic image cache. `20d1403` removes the duplicate dark image (dark mode keeps its
    background colour); the full-stack mobile pin moved to `6a04ea3` (fullstack `79b02af`).
  - Next.js `e2e (full)` (test synchronization defect): axe reported `document-title` right
    after a client-side navigation, before the streamed title arrived. `ec10131` asserts the
    expected title before the two scans that follow a client-side navigation.
- **Accepted dependency risk:** unchanged from the
  [dependency security update](#dependency-security-update-2026-12-11): React Native `css-what`,
  `minimatch` and `glob`; NestJS `minimatch` under `@swc/cli`; standards `katex`.
- **Still open:** G-NX1 (the Next.js security release, checked on 2026-12-15 before the launch
  announcement); store release signing with real keys, iOS end-to-end flows and device checks;
  the npm trusted publisher, before the next release; the contributor files above. The owner
  accepted these v0.1.0 limitations and the recorded dependency risks on 2026-12-12.

### Final hosted CI of the release commits (2026-12-12)

Every job of every workflow passed on the commit to be tagged `v0.1.0`.

| Repository              | Release commit | Push run                                                                                                                                                                                         | Jobs                                                                                                                                      |
| ----------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `react-native-starter`  | `6a04ea3`      | [ci 48956153757](https://github.com/ufuktamson/react-native-starter/actions/runs/48956153757), [mobile 48956153805](https://github.com/ufuktamson/react-native-starter/actions/runs/48956153805) | checks, native drift, Android debug builds (both profiles); iOS simulator builds (both profiles), Android E2E with all four Maestro flows |
| `nextjs-starter`        | `ec10131`      | [ci 48956155637](https://github.com/ufuktamson/nextjs-starter/actions/runs/48956155637)                                                                                                          | checks, e2e of both profiles, Docker                                                                                                      |
| `nestjs-starter`        | `e9e0ddf`      | [ci 48953536432](https://github.com/ufuktamson/nestjs-starter/actions/runs/48953536432)                                                                                                          | checks, tests of both profiles, Docker                                                                                                    |
| `fullstack-starter`     | `79b02af`      | [ci 48956244272](https://github.com/ufuktamson/fullstack-starter/actions/runs/48956244272)                                                                                                       | checks, composition of the recommended, full and minimal profiles from the pins                                                           |
| `create-tamson-app`     | `2b5e38e`      | [ci 48953540836](https://github.com/ufuktamson/create-tamson-app/actions/runs/48953540836)                                                                                                       | checks, generation of three starters on Ubuntu and macOS (see below)                                                                      |
| `engineering-standards` | `04023be`      | [ci 48960927922](https://github.com/ufuktamson/engineering-standards/actions/runs/48960927922)                                                                                                   | validate                                                                                                                                  |
| `tamson-starter-kits`   | `56f7ba6`      | [pages-build-deployment 48961076193](https://github.com/ufuktamson/tamson-starter-kits/actions/runs/48961076193)                                                                                 | GitHub Pages build and deployment; updates the full-stack page to the React Native pin `6a04ea3`                                          |

- **Android E2E:** the APK built on a cold cache in 25 minutes 38 seconds. The four flows passed
  (`Launch`, `Deep link to settings`, `Settings persist across restart`, and
  `Sign in and sign out against the stub`), and the job saved its own Gradle cache key.
- **CLI generation:** attempt 2 reran only the failed job.
  `generate (react-native, ubuntu-24.04)` checked out React Native `6a04ea3` and passed both
  profiles. The other five
  generation jobs passed in attempt 1 against the starter `main` commits of that time: React
  Native `3d3083e` and Next.js `7aba3a3`. Their initializers, manifests and CI configs are the
  same as in the release commits.
- **Records:** the release commits' own verification records end at the fixes, so that the
  verified commits did not move before tagging. The documentation commits after the release add
  the hosted results to each repository's records.

### v0.1.0 release (2026-12-12)

- **Tags:** annotated `v0.1.0` tags on the release commits above, pushed on 2026-12-12; the website
  tag is on `56f7ba6`. Tag pushes start no workflows, because every push trigger is limited to
  `main`.
- **Default generation:** `create-tamson-app` built and packed from its public `v0.1.0` tag
  (17 files) ran dry runs of all four starters' minimal configs with no `--ref` or `--source`, an
  empty home directory, no Git configuration, credential helper or token, and Git prompts
  disabled. Each resolved `v0.1.0` (React Native `6a04ea3`, Next.js `ec10131`, NestJS `e9e0ddf`,
  full stack `79b02af` with its three pins) and passed; nothing was created.
- **npm:** the owner stored a one-day granular token without 2FA bypass in the `npm`
  environment, ran `release.yml` on `v0.1.0` and approved the environment.
  [Run 48962366465](https://github.com/ufuktamson/create-tamson-app/actions/runs/48962366465)
  staged the tarball with provenance, and the owner approved the stage with 2FA.
  [`create-tamson-app@0.1.0`](https://www.npmjs.com/package/create-tamson-app) has been published since 10:24 UTC: `latest` is `0.1.0`, 17 files, MIT, no
  dependencies. Its integrity equals the local pack of the tag. The SLSA provenance names
  `release.yml`, `refs/tags/v0.1.0`, commit `2b5e38e` and a GitHub-hosted runner, and
  `npm audit signatures` verified the registry signature and the attestation. Staging the new
  name also created npm's placeholder version `0.0.0-stage`.
- **Credentials:** the owner deleted `NPM_BOOTSTRAP_TOKEN` from GitHub, revoked it on npm and set
  publishing access to require 2FA and disallow tokens. The trusted publisher (OIDC) is deferred
  to the next release, which needs it because tokens are now refused.
- **Owner checks:** `npm view create-tamson-app version` printed `0.1.0`; installation and the
  CLI worked from a clean directory, and `npm create tamson-app` opened the interactive menu.
- **Release status follow-up:** the website, READMEs and records now describe the published
  release and link the npm package. The documentation commits in the five code repositories
  carry `[skip ci]`, so they started no workflow; the website and this repository ran their
  usual Pages build and `validate`. The seven "Protect main" rulesets were then set to
  `active`.
