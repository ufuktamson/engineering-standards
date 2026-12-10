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
