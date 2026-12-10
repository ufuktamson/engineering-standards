# ADR-0004: TypeScript 6.0.x until the toolchain supports 7.x

- Status: Accepted
- Date: 2026-12-10
- Scope: ecosystem

## Context

TypeScript 7.0.2 (the native-compiler major) is the npm `latest` release. Several approved tools exclude it through their peer dependency ranges (verified 2026-12-10, [compatibility baseline](../compatibility/2026-12-baseline.md)):

| Package                   | TypeScript peer range |
| ------------------------- | --------------------- |
| typescript-eslint 8.75.0  | `>=4.8.4 <6.1.0`      |
| eslint-config-next 16.5.1 | `>=4.8.4 <6.1.0`      |
| @nestjs/swagger 12.1.3    | `^5.5.0 \|\| ^6.0.0`  |
| ts-jest (latest)          | `>=4.3 <7`            |

The NestJS 12 official scaffold also uses `typescript ^6.0.2`.

## Decision

- Use **TypeScript `~6.0.3`** in every starter, with `strict: true`.
- Renovate is configured with `allowedVersions: "<6.1.0"` for `typescript` until all of the packages above declare support for 7.x.
- Re-verify at the start of each implementation phase (the owner confirmed 6.0.x as the baseline subject to phase-specific verification). Moving to 7.x requires a new ADR with updated peer evidence.

## Alternatives considered

- **TypeScript 7 with `--legacy-peer-deps`:** hides real incompatibilities (typescript-eslint uses the compiler API) and breaks `npm ci` reproducibility guarantees.
- **TypeScript 7 for type-checking and 6 for linting side by side:** two compilers with different behavior; more complexity than value.

## Consequences

The starters do not get the TypeScript 7 performance improvements yet. Type-check time is acceptable at starter scale.
