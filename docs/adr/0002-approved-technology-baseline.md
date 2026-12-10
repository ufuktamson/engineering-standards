# ADR-0002: Approved technology baseline

- Status: Accepted
- Date: 2026-12-10 (human confirmation of open items recorded the same day)
- Scope: ecosystem

## Context

The project owner approved these decisions before Phase 0 and confirmed the open items after the Phase 0 independent review. This ADR is the single list referenced by "no silent changes to approved technical decisions". Each implementation phase re-checks compatibility at its start ([compatibility baseline](../compatibility/2026-12-baseline.md)).

## Decision

### Shared

| Decision                                                               | Notes                                                                                                                                                      |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript, `strict` mode                                              | Stable TypeScript 6.0.x baseline, subject to phase-specific verification ([ADR-0004](0004-typescript-6-0-until-ecosystem-supports-7.md))                   |
| npm exclusively                                                        | `package-lock.json` committed; `npm ci` in CI; no yarn, pnpm or bun                                                                                        |
| Node.js 26 LTS                                                         | Latest compatible security-patched 26.x release ([ADR-0003](0003-node-26-lts-baseline.md))                                                                 |
| Stable releases only                                                   | Never a prerelease, even when an npm `latest` tag points to one                                                                                            |
| Independent repositories (polyrepo)                                    | [ADR-0001](0001-polyrepo-and-standards-as-reference.md)                                                                                                    |
| Feature-oriented architecture; minimal core with optional integrations | [ADR-0005](0005-feature-oriented-architecture-and-module-boundaries.md)                                                                                    |
| ESLint and Prettier                                                    | Flat config with typescript-eslint; not replaced by oxlint or Biome even where a framework scaffold uses them                                              |
| GitHub Actions, Conventional Commits, Semantic Release, Renovate       | [ci-cd-and-release.md](../standards/ci-cd-and-release.md), [ADR-0012](0012-release-strategy.md), [dependency-policy.md](../standards/dependency-policy.md) |
| MIT License, copyright holder Niyazi Ufuk Tamson                       | All repositories                                                                                                                                           |
| English documentation                                                  | All repositories                                                                                                                                           |
| Application languages                                                  | English default; Turkish as the secondary example language in client starters                                                                              |
| OpenAPI-based API contracts                                            | [ADR-0007](0007-openapi-contract-flow.md)                                                                                                                  |
| Product name and owner                                                 | Tamson Starter Kits; future GitHub owner `ufuktamson`; CLI `create-tamson-app` (npm name not yet verified or reserved)                                     |

### React Native

Expo bare workflow; version-controlled `ios/` and `android/`; Expo Development Client; React Navigation (not Expo Router); Hermes and the New Architecture; Zustand; TanStack Query; Axios; React Hook Form; **Yup for client-side validation (not Zod)**; Expo SecureStore; MMKV only where a demonstrated persistence requirement justifies it; i18next; Reanimated; **Jest**; React Native Testing Library; Maestro; local native builds; optional EAS Build, Submit and Updates. **One default app identity per platform; no mandatory per-environment app IDs. Optional authentication ships in v1.0.**

### Next.js

App Router; server-first; Server and Client Components used appropriately; Node.js runtime by default; self-hosted and Docker compatible; no mandatory Vercel dependency; Tailwind CSS; shadcn/ui; Zustand where justified; TanStack Query where justified; Axios or native fetch according to execution context; React Hook Form; **Yup (not Zod)**; next-intl; **Vitest**; React Testing Library; **Playwright**.

### NestJS

Express HTTP adapter; modular monolith; REST; PostgreSQL; Prisma (stable releases only, [ADR-0008](0008-prisma-stable-releases-only.md)); Redis and BullMQ optional; JWT authentication as an optional module; refresh token rotation; RBAC; **class-validator and class-transformer for DTO validation**; Swagger/OpenAPI; Pino; Helmet; rate limiting; OpenTelemetry optional; **Jest preferred, Vitest acceptable if compatibility evidence justifies it** ([ADR-0009](0009-nestjs-12-esm-and-test-runner.md)); Supertest; Docker and Docker Compose; SWC subject to compatibility verification.

## Compatibility findings and how they are handled

| Area                  | Finding (2026-12-10)                                                                                             | Handling                                                                                                                                       |
| --------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript            | 7.0 (npm `latest`) is outside the peer ranges of typescript-eslint, eslint-config-next, @nestjs/swagger, ts-jest | 6.0.x ([ADR-0004](0004-typescript-6-0-until-ecosystem-supports-7.md))                                                                          |
| Prisma                | npm `latest` of the CLI is an 8.0 release candidate                                                              | Stable only ([ADR-0008](0008-prisma-stable-releases-only.md))                                                                                  |
| NestJS tests          | NestJS 12 is ESM-only                                                                                            | Spike at Phase 3 start; Jest preferred, Vitest allowed with evidence ([ADR-0009](0009-nestjs-12-esm-and-test-runner.md))                       |
| NestJS authentication | First-party `@nestjs/authentication` / `@nestjs/authorization` 1.0.0 exist (first published 2026-09-29)          | Evaluated in Phase 3; the approved custom JWT module stands unless the owner approves a change                                                 |
| MMKV                  | Requires a second native module (`react-native-nitro-modules`); Expo SDK 58 bundles AsyncStorage 2.2.0           | AsyncStorage by default; MMKV only with a demonstrated requirement ([blueprint](../architecture/react-native-starter.md#state-and-data-rules)) |

## Consequences

A change contradicting a row above needs an `Accepted` ADR that supersedes it, approved by the owner.
