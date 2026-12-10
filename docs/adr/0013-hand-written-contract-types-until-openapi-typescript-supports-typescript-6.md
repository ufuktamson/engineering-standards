# ADR-0013: Hand-written contract types until `openapi-typescript` supports TypeScript 6

- Status: Proposed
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
