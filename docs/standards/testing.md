# Testing standards

## Test levels

| Level                   | Purpose                                                                                                  | React Native                  | Next.js                               | NestJS                                                                                                    |
| ----------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Unit                    | Pure logic: schemas, reducers, mappers, utilities, services with collaborators replaced                  | Jest (`jest-expo`)            | Vitest                                | Jest preferred; Vitest if the [ADR-0009](../adr/0009-nestjs-12-esm-and-test-runner.md) spike justifies it |
| Component / integration | A screen, component or module working with its real collaborators; only the network boundary is replaced | React Native Testing Library  | React Testing Library (jsdom)         | Nest testing module with real providers; Supertest against the HTTP layer                                 |
| End-to-end              | A few critical user journeys on a real build                                                             | Maestro on simulator/emulator | Playwright against a production build | Supertest against the running app with a real PostgreSQL                                                  |

Prefer integration-style tests that exercise behavior through public interfaces. Keep end-to-end tests few and focused on critical journeys (start-up, sign-in, one core flow).

## What must be tested

- Every feature or module: its main success path and its main failure path (validation error, network or API error).
- Every schema (Yup, class-validator DTO): at least one valid and one invalid case per rule that has business meaning.
- Every bug fix: a test that fails without the fix.
- Security-relevant logic (token rotation, reuse detection, permission guards, input validation, redaction): explicit tests for the negative cases.
- Initialization scripts: input validation rules (unit tests), the workspace safety refusals (dirty tree, untracked files, native drift), and the [minimal and full profiles](../process/project-initialization.md#profiles) in CI.

## Test integrity rules

These rules exist because a passing test suite is only evidence if the tests are honest.

- **No fake tests.** A test must fail when the behavior it describes breaks. Tests that only assert a mock was called with the arguments the test itself supplied, or that only render without asserting, are not accepted.
- **No snapshot-only tests.** Snapshots may supplement behavioral assertions for small, stable output. They never replace them.
- **Mock at the boundary only.** Mock the network (HTTP layer), native modules unavailable in Jest, time, and randomness. Do not mock the unit under test or its in-process collaborators.
- **Real database for API e2e tests.** No SQLite or in-memory substitutes for PostgreSQL.
- **No committed `.only`, and no `.skip` without an issue link** (`it.skip('…') // #123`). ESLint enforces `.only`.
- **Deterministic.** No dependence on test order, wall-clock time, real network or shared mutable state. Flaky tests are fixed or quarantined with an issue within one working day.
- **Reported results are real.** Agents and humans report the actual command and its actual output. A test that was not run is reported as not run.

## Test data

- Factories or builders per feature, kept next to the tests. No large shared fixture files.
- Test credentials are obviously fake (`test-only-secret-…`) and live in `.env.test` or test setup only.

## Coverage

- Coverage is collected in CI and reported. The starters set a global threshold of **80% lines and branches for `src/core` and `src/features` (or `src/modules`)**, excluding generated code, type-only files, and composition roots that end-to-end tests cover.
- Coverage thresholds never justify writing low-value tests. If a threshold blocks a legitimate change, lower it in the same PR with a reason, and the reviewer decides.

## Commands (every starter)

| Script                  | Meaning                                                                        |
| ----------------------- | ------------------------------------------------------------------------------ |
| `npm test`              | Unit and component tests, once, no watch                                       |
| `npm run test:watch`    | Watch mode for development                                                     |
| `npm run test:coverage` | With coverage thresholds enforced                                              |
| `npm run test:e2e`      | End-to-end suite (requires a running app, simulator or database as documented) |
