# ADR-0013: Hand-written contract types until `openapi-typescript` supports TypeScript 6

- Status: Accepted
- Date: 2026-12-10
- Scope: ecosystem

## Context

[ADR-0007](0007-openapi-contract-flow.md) has clients generate contract types with
`openapi-typescript`. On 2026-12-10, `openapi-typescript` 7.13.0, the latest stable release,
declared `peerDependencies: { typescript: "^5.x" }` (`npm view openapi-typescript@7.13.0
peerDependencies`). The approved baseline is TypeScript 6.0 ([ADR-0004](0004-typescript-6-0-until-ecosystem-supports-7.md)).
Installing it would need `--legacy-peer-deps`, which the [dependency policy](../standards/dependency-policy.md) forbids.

## Decision

Until a stable `openapi-typescript` release accepts TypeScript 6, client starters keep the vendored
`contracts/openapi.json` (unchanged from ADR-0007) and hand-write the request, response and
error-code types for the operations they use. A contract test reads `contracts/openapi.json` and
fails when an operation (method, path, success status), a required field, a property set or an
error code differs from the hand-written types and constants. `npm run contract:types` is not
added. `react-native-starter` implements this in its ADR-0005.

## Alternatives considered

- `--legacy-peer-deps`: forbidden; hides a real incompatibility.
- `orval` or another generator: a runtime client generator, rejected in ADR-0007, and its own
  TypeScript support would need the same check.
- TypeScript 5 in client starters: contradicts the approved baseline.

## Consequences

Contract changes require a manual edit to the types; the contract test turns a missed edit into a
failing test. Re-check `npm view openapi-typescript peerDependencies` on every Renovate run; when it
accepts TypeScript 6, supersede this ADR and switch back to generated types.

## Phase 4 note (2026-12-11)

Re-evaluated as the Phase 4 brief required (`npm view`, 2026-12-11). The decision stands:

- `openapi-typescript` 7.13.0 is still `latest` and still declares `typescript ^5.x`.
- `@hey-api/openapi-ts` 0.99.0 accepts TypeScript 6, but it is pre-1.0, so a minor release can
  break the output.
- `orval` 8.52.0 is stable, but it generates complete clients. Those would replace the starters'
  HTTP layers (the Next.js server fetch, React Native's Axios hooks), and the API would not be
  redesigned for it.

The contract is byte-identical in the three starters (SHA-256 `dd61b46c…092a7e`). The contract
tests and NestJS's `openapi:check` drift gate pass. Both clients ran against the real API
([Phase 4 specification](../phases/phase-4-integration-and-quality.md#42-contract-compatibility)).
