# ADR-0007: OpenAPI contract flow: server-generated document, types-only clients

- Status: Accepted
- Date: 2026-12-10
- Scope: ecosystem

## Context

API contracts must be OpenAPI-based. The repositories are independent ([ADR-0001](0001-polyrepo-and-standards-as-reference.md)), so a client cannot import a server package. NestJS generates OpenAPI from decorators through `@nestjs/swagger`. Client generators range from types-only (`openapi-typescript`) to full runtime clients and hooks (`orval`).

## Decision

1. **Server:** `nestjs-starter` generates `openapi.json` from code and commits it. CI regenerates it and fails if the committed file differs, so the contract is reviewed in every PR that changes the API.
2. **Clients:** `react-native-starter` and `nextjs-starter` keep a vendored copy at `contracts/openapi.json` and generate TypeScript types with `openapi-typescript` (dev dependency only) into a generated, committed file. API functions and TanStack Query hooks are written by hand inside each feature, typed by the generated types.
3. **Refreshing the contract** is an explicit script (`npm run contract:update -- <path-or-url>`) followed by `npm run contract:types`. Breaking changes surface as type errors.
4. **Before the NestJS starter exists**, Phase 1 vendors a hand-written contract for the [reference auth API](../standards/api-contracts.md#reference-auth-api). Phase 3 must produce a compatible document; Phase 4 adds an automated compatibility check.

## Alternatives considered

- **orval or another runtime client generator:** generates a large amount of code and couples the data-fetching style to the generator; harder to review and remove.
- **Contract-first (hand-written OpenAPI as source of truth for NestJS):** duplicates what decorators already express and drifts from the implementation.
- **Shared contract package:** contradicts [ADR-0001](0001-polyrepo-and-standards-as-reference.md).

## Consequences

- Zero runtime dependencies are added for contracts.
- Hand-written API functions are small, but they must be kept consistent with the generated types. The type checker enforces this.
