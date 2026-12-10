# Blueprint: nestjs-starter

Versions: [compatibility baseline](../compatibility/2026-12-baseline.md#nestjs-starter). Open decisions that gate Phase 3: [ADR-0008](../adr/0008-prisma-stable-releases-only.md) (stable Prisma version) and [ADR-0009](../adr/0009-nestjs-12-esm-and-test-runner.md) (ESM and test runner).

## Platform decisions

- NestJS 12 with the Express adapter, REST, modular monolith.
- PostgreSQL through Prisma with the PostgreSQL driver adapter.
- Build with the Nest CLI using SWC (subject to compatibility verification). Type-checking runs separately with `tsc --noEmit`, because SWC does not type-check.
- Docker multi-stage image plus Docker Compose. Core Compose services: `api`, `postgres`. Optional modules add their own services (for example `redis`) in Compose profiles.

Core uses `@nestjs/config` for validated environment configuration, `@nestjs/terminus` for
health checks, `@nestjs/throttler` for rate limiting, `nestjs-pino` for logging and `helmet`
for HTTP headers. Declare each direct dependency once in the package manifest. Reuse the
framework integration and add a separate adapter only if application code uses it directly.

## Directory structure

```text
nestjs-starter/
├── src/
│   ├── main.ts                    # bootstrap: helmet, validation pipe, swagger, shutdown hooks
│   ├── app.module.ts              # composition root; imports core and modules
│   ├── core/
│   │   ├── config/                # @nestjs/config with class-validator env schema
│   │   ├── database/              # PrismaService (lifecycle only, no repository layer)
│   │   ├── logging/               # nestjs-pino setup, redaction, request id
│   │   ├── http/                  # problem-details exception filter, request id middleware
│   │   ├── security/              # throttler config, CORS policy
│   │   └── health/                # @nestjs/terminus liveness and readiness
│   └── modules/
│       ├── auth/                  # optional: JWT access tokens, refresh rotation
│       ├── users/                 # optional, required by auth
│       ├── rbac/                  # optional, requires auth: roles, permissions, guards
│       └── <domain>/              # <name>.module.ts, controller, service, dto/, *.spec.ts
├── src/integrations/              # optional: redis/, queue/ (BullMQ), telemetry/ (OpenTelemetry)
├── prisma/                        # schema/ (one file per owner), migrations/, seed/ (one file per owner)
├── prisma.config.ts
├── test/                          # e2e tests (Supertest, real PostgreSQL)
├── openapi.json                   # generated, committed, checked in CI
├── Dockerfile  compose.yaml
├── starter.modules.json
└── AGENTS.md  CLAUDE.md  README.md  LICENSE  docs/
```

## Modular monolith rules

- Each module owns its Prisma models (documented in the module's README section). Other modules never query those tables directly. They call the owning module's exported service.
- A module's public API is what its `@Module({ exports })` exposes. ESLint forbids deep imports into another module's directory.
- Controllers are thin: validate input (DTOs with class-validator), call one service method, map the result to a response DTO. Business rules live in services.
- Cross-module communication is synchronous method calls. In-process domain events (`@nestjs/event-emitter`) are added only when a real decoupling need appears.
- No generic repository or unit-of-work abstraction over Prisma. Transactions use `prisma.$transaction` inside the owning service.

## Optional module ownership

Removing an optional module must leave no schema, data or contract residue. Each module owns, and lists in `starter.modules.json`:

| Artifact                                | Ownership rule                                                                                                                                                                                                                                                                                   | On removal (initialization step 3 and 5)                                          |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| Prisma schema                           | Prisma multi-file schema: `prisma/schema/<module>.prisma` per module; core models in `prisma/schema/core.prisma`. Cross-module relations only toward modules the manifest declares as dependencies                                                                                               | File deleted; `prisma validate` and `prisma generate` run on the remaining schema |
| Migrations                              | The starter's migration history covers the full profile. A generated project has no deployed database yet, so initialization may safely replace the history with one baseline migration generated from the remaining schema (`prisma migrate diff` from empty to the schema; no database needed) | `prisma/migrations/` replaced by a single regenerated baseline migration          |
| Seed data                               | `prisma/seed/<module>.ts`, registered in `prisma/seed/index.ts`                                                                                                                                                                                                                                  | File and registration line removed                                                |
| OpenAPI                                 | Controllers tagged with the module name                                                                                                                                                                                                                                                          | `openapi.json` regenerated without the module's tags; the drift check passes      |
| Environment variables, Compose services | Listed per module (for example `redis` service and profile)                                                                                                                                                                                                                                      | Removed from `.env.example` and `compose.yaml`                                    |

Exact Prisma commands are verified in Phase 3 against the selected stable Prisma version ([ADR-0008](../adr/0008-prisma-stable-releases-only.md)).

## Request pipeline

```text
request → request-id middleware → helmet → CORS → throttler guard → auth guard (if module) →
RBAC guard (if module) → ValidationPipe (whitelist, forbidNonWhitelisted, transform) →
controller → service → response serialization → problem-details exception filter on error
```

## Core versus optional matrix

| Capability                                                                       | Core | Optional | Notes                                                                       |
| -------------------------------------------------------------------------------- | :--: | :------: | --------------------------------------------------------------------------- |
| Config with validated env                                                        |  ✓   |          | Fails fast on invalid config                                                |
| Prisma and PostgreSQL                                                            |  ✓   |          |                                                                             |
| Pino structured logging, request id                                              |  ✓   |          |                                                                             |
| Problem Details error envelope                                                   |  ✓   |          | [logging-and-error-handling.md](../standards/logging-and-error-handling.md) |
| Helmet, CORS allowlist                                                           |  ✓   |          |                                                                             |
| Rate limiting (`@nestjs/throttler`, in-memory store)                             |  ✓   |          | Redis store when the Redis integration is present                           |
| Swagger UI and `openapi.json` generation                                         |  ✓   |          | Swagger UI disabled in production by default                                |
| Health checks (liveness, readiness with DB ping)                                 |  ✓   |          |                                                                             |
| Graceful shutdown                                                                |  ✓   |          | `enableShutdownHooks`                                                       |
| Docker, Docker Compose (api, postgres)                                           |  ✓   |          |                                                                             |
| `users`                                                                          |      |    ✓     |                                                                             |
| `auth`: JWT access tokens, refresh token rotation with reuse detection, argon2id |      |    ✓     | Requires `users`                                                            |
| `rbac`: roles and permissions guards                                             |      |    ✓     | Requires `auth`                                                             |
| Redis integration                                                                |      |    ✓     | Compose profile `redis`                                                     |
| BullMQ queues and an example worker                                              |      |    ✓     | Requires Redis                                                              |
| OpenTelemetry (traces, OTLP exporter)                                            |      |    ✓     | Exporter endpoint from env; no vendor                                       |

## Testing

Unit tests co-located (`*.spec.ts`); e2e tests in `test/` with Supertest against a real PostgreSQL started by Docker Compose locally and a service container in CI. No in-memory database substitutes. Rules: [testing.md](../standards/testing.md).
