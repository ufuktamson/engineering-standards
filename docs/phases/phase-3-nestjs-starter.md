# Phase 3 specification: nestjs-starter

Blueprint: [nestjs-starter.md](../architecture/nestjs-starter.md). Versions: [compatibility baseline](../compatibility/2026-12-baseline.md#nestjs-starter). Status: [PROGRESS.md](../../PROGRESS.md).

## Goal

A GitHub template repository for a NestJS REST API on PostgreSQL. A developer can clone it, initialize it with their own identity, and run it with Docker Compose or `npm run start:dev` within minutes. The optional `auth` module implements the [reference auth API](../standards/api-contracts.md#reference-auth-api) used by the mobile and web starters. **The core API needs only Node.js and PostgreSQL: no hosted service, paid account or credential.**

## Decisions already made

The [blueprint](../architecture/nestjs-starter.md) and [ADR-0002](../adr/0002-approved-technology-baseline.md) settle the architecture: Express adapter, modular monolith, REST with URI versioning, PostgreSQL through Prisma, class-validator DTOs, Swagger/OpenAPI, Pino, Helmet, rate limiting, optional Redis, BullMQ and OpenTelemetry, a custom JWT `auth` module with refresh rotation, RBAC, Supertest, Docker Compose.

## Kickoff verification (2026-12-11)

| Check                    | Result                                                                                                                                                                                                                                                        | Evidence                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| NestJS                   | `@nestjs/core` 12.6.3 is `latest` (ESM only, engines `>= 20`). `@nestjs/cli` 12.0.15, `@nestjs/swagger` 12.1.3 (peer `typescript ^5.5 \|\| ^6`, `setOpenAPIVersion` available)                                                                                | `npm view`                                                                                                |
| Node.js                  | 26.15.0 (2026-12-07) is the newest 26.x and an LTS security release                                                                                                                                                                                           | `https://nodejs.org/dist/index.json`                                                                      |
| TypeScript               | 6.0.3 ([ADR-0004](../adr/0004-typescript-6-0-until-ecosystem-supports-7.md)); `latest` is 7.0.2 and stays excluded                                                                                                                                            | `npm view`                                                                                                |
| Prisma (O1)              | `prisma` `latest` still points to `8.0.0-rc.42`; Prisma's release status page says 8.0 final has not shipped. Newest stable: **7.10.1** for `prisma`, `@prisma/client` and `@prisma/adapter-pg` ([ADR-0008](../adr/0008-prisma-stable-releases-only.md) note) | `npm view prisma versions`, [release status](https://www.prisma.io/docs/orm/release-status)               |
| PostgreSQL               | 19.0 shipped 2026-11-19, but Prisma ORM 7's supported-database list ends at **18**. The starter uses PostgreSQL 18 (18.7, supported until 2030-11-14)                                                                                                         | [PostgreSQL versioning](https://www.postgresql.org/support/versioning/), Prisma ORM 7 supported databases |
| Test runner (O2, A-NS1)  | A-NS1 is **false**: Jest without flags cannot load ESM-only Nest packages. **Vitest with an ESM project** is selected ([ADR-0009](../adr/0009-nestjs-12-esm-and-test-runner.md) note)                                                                         | Spike below                                                                                               |
| SWC                      | `nest build` with the SWC builder compiles CommonJS and ESM output that starts the app; `@swc/core` 1.16.30 and `@swc/cli` 0.8.2 satisfy the CLI peers. Type-checking runs separately with `tsc --noEmit`                                                     | Spike below                                                                                               |
| `@nestjs/authentication` | 1.0.0 (first published 2026-09-29): a general framework with in-memory stores by default. Its README does not document the contract's `SUPERSEDED` and `REUSED` outcomes or grace window. The owner accepted retaining the custom JWT module (O3)             | `npm pack` README                                                                                         |

### Test runner spike (ADR-0009)

Minimal app: one provider, one controller, one unit test with the Nest testing module and one Supertest test that needs constructor metadata. Node 26.15.0, TypeScript 6.0.3.

| Option                                             | Result                                                                                                                                                                 |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. CommonJS, Jest 30.5.2, `@swc/jest` 0.2.39       | **Fails**: both suites stop with `Must use import to load ES Module: …/@nestjs/testing/index.js` (`createRequireEsmError`); 3 of 3 runs                                |
| 2. As 1 with `--experimental-vm-modules`           | Passes 5 of 5 runs with `ExperimentalWarning: VM Modules is an experimental feature`. `@swc/jest` was last published 2025-09-02, outside the 12-month maintenance rule |
| 3. CommonJS, `ts-jest` 29.4.15 (official scaffold) | **Fails** without the flag with the same error; passes 3 of 3 with it                                                                                                  |
| 4. ESM, Vitest 5.1.2, `unplugin-swc` 2.0.0         | Passes 5 of 5 runs with no flag; `nest build` (SWC, ES modules) output starts and listens                                                                              |

Selection rule: no Jest option passes without an experimental flag. Option 2 depends on an experimental Node.js feature and an unmaintained transformer, while option 4 needs neither and matches Nest 12's ESM packaging, the official ESM scaffold and the Next.js starter. The options are not equivalent, so **Vitest** is selected.

## Core and optional ownership

Removable modules follow [ADR-0005](../adr/0005-feature-oriented-architecture-and-module-boundaries.md) and the [blueprint ownership table](../architecture/nestjs-starter.md#optional-module-ownership).

| Area                                                                                                                             | Kind                 | Requires | Owns                                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------- | ---------------------------------------------------------------------------------------------- |
| Config, database, logging, HTTP errors, security, OpenAPI, health                                                                | Core                 |          | `prisma/schema/core.prisma` (datasource and generator)                                         |
| `notes` example domain: Prisma model, migration, seed, DTO validation, cursor pagination, cache-aside reads, OpenAPI tag `notes` | Core example         |          | `prisma/schema/notes.prisma`, `prisma/seed/notes.ts`; replace it with the project's own domain |
| `users`: accounts, registration, current user                                                                                    | Optional             |          | `users.prisma`, `users.ts` seed, tag `users`, `argon2`                                         |
| `auth`: sessions, refresh rotation, access-token guard                                                                           | Optional             | `users`  | `auth.prisma`, tag `auth`, `@nestjs/jwt`                                                       |
| `rbac`: roles, permissions, admin endpoints                                                                                      | Optional             | `auth`   | `rbac.prisma`, `rbac.ts` seed, tag `rbac`                                                      |
| `redis`: client, readiness check, Redis cache and rate-limit stores                                                              | Optional integration |          | `ioredis`, Compose `redis` service and profile                                                 |
| `queue`: BullMQ queue, worker and an example job                                                                                 | Optional integration | `redis`  | `@nestjs/bullmq`, `bullmq`, tag `queue`                                                        |
| `telemetry`: OpenTelemetry traces over OTLP, inert without an endpoint                                                           | Optional integration |          | `@opentelemetry/*`, `@prisma/instrumentation`                                                  |

Core defines the extension points that optional modules fill without being imported by core: the request principal and `@Public()` metadata, a cache store and a rate-limit store (in-memory by default), a readiness registry, and a roles resolver.

## Working rules for this phase

- `npm run validate` runs every gate that needs no service: format, lint, typecheck, Knip, Prisma schema validation, the OpenAPI drift and contract checks, unit tests and script tests.
- `npm run test:coverage` (unit plus integration tests, with coverage thresholds) and `npm run test:e2e` need PostgreSQL, and Redis while `redis` is present. They use a separate `<database>_test` database and never an in-memory substitute. CI provides service containers; locally, Docker Compose.
- Local checkpoint commits per milestone; no remote, push or publication.

## Milestones

### 3.1 Kickoff verification and spike

Done above. ADR-0008 and ADR-0009 receive Phase 3 notes.

### 3.2 Repository bootstrap and toolchain

ESM package, strict TypeScript 6.0, SWC build through the Nest CLI, Vitest, ESLint flat config with `strictTypeChecked`, Prettier, Knip, `.nvmrc`, `.npmrc` (`engine-strict`), `.editorconfig`, `.env.example`, `SECURITY.md`, MIT `LICENSE`. Feature import boundaries enforced by ESLint. **Acceptance:** `npm ci` without peer warnings or forced flags; `npm run validate` passes.

### 3.3 Core platform

Typed configuration (`@nestjs/config`, class-validator schema, production requirements, fail fast); `nestjs-pino` with central redaction, request IDs and `userId`; RFC 9457 Problem Details for every error including validation (`422` with `errors`), unknown routes and rate limiting (`429` with `Retry-After`); Helmet, CORS allowlist, global throttler, explicit `trust proxy` and body limits; URI versioning (`/v1`); Swagger UI off in production unless enabled; liveness and readiness (database ping) with `@nestjs/terminus`; graceful shutdown. **Acceptance:** tests for each behavior; invalid configuration exits non-zero with a readable message.

### 3.4 Database, migrations and seeds

Prisma 7.10.1 with `@prisma/adapter-pg`, multi-file schema per owner, committed migration history for the full profile, idempotent seeds per owner registered in `prisma/seed/index.ts` and refused in production. **Acceptance:** `prisma migrate deploy` and `prisma db seed` run against PostgreSQL 18; seeding twice changes nothing.

### 3.5 Optional `users`

`POST /v1/users` (`registerUser`, disabled with `404` by configuration) and `GET /v1/users/me` (`getCurrentUser`). Case-insensitive unique email, argon2id (19 MiB, 2 iterations, parallelism 1), password length 12–128 with a common-password list. **Acceptance:** concurrent registrations of one email produce one `201` and `409 EMAIL_TAKEN` for the rest against PostgreSQL.

### 3.6 Optional `auth`

`createSession`, `refreshSession`, `revokeSession` exactly as specified. HS256 access tokens (15 minutes at most, claims `sub`, `roles`, `iat`, `exp`, `iss`, `aud`, `jti`) checked by a global deny-by-default guard; opaque 256-bit refresh tokens stored as SHA-256 hashes in token families with a 30-day absolute and 7-day idle lifetime; rotation by one conditional update inside a transaction; `SUPERSEDED` within `REFRESH_REUSE_GRACE_SECONDS` without changes; `REUSED` after it, revoking the family. Sign-out revokes the family. Password change updates the credential and revokes all of the user's families in one transaction. Session creation rechecks the verified credential under the account lock. Stricter rate limits on sign-in and refresh; sign-in errors do not reveal whether an account exists. **Acceptance:** real PostgreSQL tests for parallel refreshes of one token (exactly one success), grace and reuse, revocation, account isolation and password change; the generated document is compatible with the vendored reference contract.

### 3.7 Optional `rbac`

Roles in the database, role-to-permission map in code, permission guard, roles in the access token and `CurrentUser`, admin endpoints to list users, assign roles and deactivate an account (which revokes its families). **Acceptance:** permission denial (`403`), deny by default, and deactivation tests.

### 3.8 Optional integrations

`redis` (shared client, readiness check, Redis cache store and atomic rate-limit store), `queue` (BullMQ worker with an example report job: `202` plus status polling), `telemetry` (Node SDK preloaded with `--import`, OTLP HTTP exporter, HTTP, Express, PostgreSQL, ioredis and Prisma instrumentation; inert without `OTEL_EXPORTER_OTLP_ENDPOINT`). **Acceptance:** cache and rate-limit state shared through a real Redis; a job completes through a real Redis; a span reaches a local OTLP receiver.

### 3.9 Initialization and profiles

`npm run init` with the lifecycle in [project-initialization.md](../process/project-initialization.md): identity (`packageName`, `displayName` as API title, `databaseName`, `problemTypeBaseUrl`, `copyrightHolder`), module removal from `starter.modules.json` including Prisma schema files, seeds, OpenAPI tags, environment variables and Compose services, then a regenerated baseline migration and `openapi.json` in staging. **Acceptance:** a fresh checkout initialized to a non-default identity with every optional module removed passes validation, migrations, seeds, tests, build and Docker Compose, with no residue. Initialization pins the archived commit and rechecks HEAD and workspace cleanliness immediately before applying staged changes.

### 3.10 Tests

Unit, integration (real PostgreSQL and Redis) and Supertest end-to-end tests; 80% lines and branches for `src/core`, `src/modules` and `src/integrations`. **Acceptance:** thresholds met in both profiles; no mocked repositories for database behavior.

### 3.11 Docker and Compose

Multi-stage image (non-root, `HEALTHCHECK`, no build secrets), a `migrate` service that runs migrations before the API starts, Compose services `api`, `migrate`, `postgres` and the `redis` profile. **Acceptance:** `docker compose up` serves a healthy API with real PostgreSQL (and Redis in the full profile); journeys pass against it.

### 3.12 CI, Renovate, documentation and review

`ci.yml` (checks; `[full, minimal]` profiles with PostgreSQL and Redis service containers, e2e, OpenAPI drift and the Docker build), Gitleaks, audits, Renovate (Prisma grouped and held at 7.x, TypeScript `<6.1.0`, `@nestjs/*` grouped). README, `AGENTS.md`, `CLAUDE.md`, architecture, dependency ledger, module docs and starter ADRs. **Acceptance:** actionlint and `renovate-config-validator --strict` pass; hosted CI is reported as not run.

## Phase 3 Definition of Done

All acceptance checks above pass and are recorded with real output in the starter's `docs/verification.md`; PROGRESS.md and the compatibility baseline are updated; the independent review is complete.

## Risks

- OpenTelemetry instrumentation of an ESM application depends on loader hooks; verified against a local receiver, and recorded as a limitation where a library is not instrumented.
- The refresh grace window and rate limits are per database and per Redis respectively; with the in-memory rate-limit store, limits apply per process.
