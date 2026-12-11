# Ecosystem architecture: Tamson Starter Kits

## Repository topology

```text
engineering-standards   (reference: policy, blueprints, ADRs; no code dependency on it)
        │ links only (pinned tag)
        ▼
react-native-starter    nextjs-starter    nestjs-starter      (independent GitHub templates)
        │                     │                  │
        └──── consume OpenAPI contract ◄─────────┘ generates openapi.json
                              │
                  fullstack-starter (Phase 8)     create-tamson-app (Phases 6–7)
```

- Repositories are independent ([ADR-0001](../adr/0001-polyrepo-and-standards-as-reference.md)).
- The only data flow between starters is the OpenAPI document, copied explicitly ([ADR-0007](../adr/0007-openapi-contract-flow.md)).
- `fullstack-starter` pins one commit of each starter and runs their own initializers into `apps/` ([ADR-0017](../adr/0017-fullstack-starter-composes-pinned-starters.md)); it contains no app code.

The starters teach through working examples that can be replaced as a product grows. The CLI,
generated projects and engineering instructions work independently of any AI provider, IDE
or project-management tool.

## Shared architectural model

All three starters follow the same model ([ADR-0005](../adr/0005-feature-oriented-architecture-and-module-boundaries.md)):

| Concept                  | React Native                  | Next.js                                              | NestJS                      |
| ------------------------ | ----------------------------- | ---------------------------------------------------- | --------------------------- |
| Composition root         | `src/app/`                    | `src/app/` (App Router layouts and thin route files) | `src/app.module.ts`         |
| Vertical slices          | `src/features/<name>/`        | `src/features/<name>/`                               | `src/modules/<name>/`       |
| Infrastructure           | `src/core/`                   | `src/core/`                                          | `src/core/`                 |
| Optional module manifest | `starter.modules.json`        | `starter.modules.json`                               | `starter.modules.json`      |
| Validation library       | Yup                           | Yup                                                  | class-validator             |
| Contract types           | Hand-written with drift tests | Hand-written with drift tests                        | `@nestjs/swagger` generates |

Clients vendor the OpenAPI document. [ADR-0013](../adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md)
governs client types until a stable generator supports the TypeScript baseline. The NestJS schema
generation and contract flow still follow [ADR-0007](../adr/0007-openapi-contract-flow.md).

## Cross-cutting capabilities

| Capability                              | Owning standard                                                             |
| --------------------------------------- | --------------------------------------------------------------------------- |
| Configuration and environment variables | [environment-configuration.md](../standards/environment-configuration.md)   |
| Authentication and authorization        | [security.md](../standards/security.md#authentication-and-authorization)    |
| Logging, errors, observability          | [logging-and-error-handling.md](../standards/logging-and-error-handling.md) |
| Testing                                 | [testing.md](../standards/testing.md)                                       |
| CI/CD and release                       | [ci-cd-and-release.md](../standards/ci-cd-and-release.md)                   |
| API contracts                           | [api-contracts.md](../standards/api-contracts.md)                           |

## Authentication across the ecosystem

The NestJS optional `auth` module is the token issuer. Clients integrate as follows:

```text
Mobile app ──(access token in memory, refresh token in SecureStore)──► NestJS API
Browser ──(httpOnly session cookie)──► Next.js server ──(access/refresh tokens, server-side only)──► NestJS API
```

Browsers never receive tokens that JavaScript can read. Details: [security.md](../standards/security.md#authentication-and-authorization).

## What is deliberately absent

- No shared runtime packages, monorepo tooling, or code generation framework.
- No microservices, message bus or API gateway. NestJS is a modular monolith; BullMQ is an optional in-process job queue, not a service boundary.
- No mandatory hosted services: every starter runs fully on a developer machine and in self-hosted Docker. Hosted services (EAS, error trackers, observability backends) are optional modules.
