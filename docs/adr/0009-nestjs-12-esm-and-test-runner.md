# ADR-0009: NestJS 12 ESM and the test runner

- Status: Accepted (policy confirmed by the owner 2026-12-10); runner chosen by the Phase 3 spike
- Date: 2026-12-10
- Scope: nestjs-starter

## Context

Verified 2026-12-10 ([compatibility baseline](../compatibility/2026-12-baseline.md#nestjs-starter)):

- `@nestjs/core` 12.6.3 is ESM only (`"type": "module"`).
- The official CommonJS scaffold (`@nestjs/schematics` 12.0.17) loads Nest through Node's `require(esm)` and runs Jest 30 with `ts-jest` under `node --experimental-vm-modules`. The official ESM scaffold uses Vitest.
- `@nestjs/cli` 12.0.15 declares peers `@swc/cli ^0.8.0` and `@swc/core ^1.15.18`, which current SWC releases satisfy.

The owner confirmed: Jest is preferred for NestJS; Vitest is acceptable if compatibility evidence justifies it.

## Decision

Phase 3 begins with a time-boxed spike (one working session) on a minimal app with one unit test and one Supertest e2e test, recording commands and outputs here:

1. CommonJS project, SWC build, Jest 30 with `@swc/jest`, no experimental flags.
2. As 1, with `--experimental-vm-modules` (the official scaffold's approach).
3. CommonJS project with `ts-jest` (official scaffold).
4. ESM project with Vitest (official ESM scaffold).

Selection: the first of options 1–3 that passes reliably without experimental flags. If only a flag-based Jest option works, choose between it and option 4 on reliability and maintenance evidence, preferring Jest when they are equivalent. Record the choice and evidence; no further approval is needed for Vitest under this policy.

## Consequences

The NestJS blueprint describes test layout independently of the runner.

## Phase 3 note (2026-12-11)

- **Spike result:** A-NS1 is false. Without an experimental flag, no Jest option loads ESM-only Nest packages (`Must use import to load ES Module`). Jest passes only under `--experimental-vm-modules`, and `@swc/jest` falls outside the 12-month maintenance rule. Commands and results: [Phase 3 specification](../phases/phase-3-nestjs-starter.md#test-runner-spike-adr-0009).
- **Selected:** an ESM project with **Vitest 5.1.2** and `unplugin-swc` 2.0.0 (SWC 1.16.30) for decorator metadata. The application builds with `nest build` (SWC). Type checking is a separate `tsc --noEmit` step.
- **Implementation notes:**
  - Vitest projects separate unit (`*.spec.ts`), integration (`*.int-spec.ts`, real PostgreSQL and Redis) and end-to-end (`test/e2e`) tests. Integration and end-to-end files run one at a time.
  - `unplugin-swc` honours `.swcrc` `exclude` patterns and refuses excluded spec files, so the test transform passes its SWC options inline (`swcrc: false`).
- Evidence: `nestjs-starter/docs/verification.md`.
