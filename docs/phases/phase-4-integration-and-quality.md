# Phase 4 specification: integration and quality

Roadmap: [Phase 4](../../ROADMAP.md#phase-4-integration-and-quality). Status: [PROGRESS.md](../../PROGRESS.md). Procedure: [cross-starter integration](../process/cross-starter-integration.md).

## Scope

The scope comes from the owner's Phase 4 brief. It does not expand the product: no new features, no
full-stack distribution (Phase 8) and no publication (Phase 5).

1. Run the React Native and Next.js clients against the real NestJS API and PostgreSQL. Local stubs
   and independent starter use stay as they are.
2. Check that the auth contract 2.0.0 is byte-identical in all three starters, and how the actual
   NestJS API behaves against it. Re-evaluate generated API types.
3. Close the Phase 4 backlog (B4-1 to B4-7), plus B4-8: keep the PostgreSQL in-transaction sign-in
   race probe as a regression test. O3 stays resolved: the custom NestJS auth module and the 15-minute
   access-token lifetime are retained.
4. Audit cross-starter consistency, and run a feature-extension exercise in disposable workspaces.
5. Keep the release gates: G-NX1, the deferred React Native native checks and hosted CI.

## 4.1 Cross-starter integration (2026-12-11)

Ran `scripts/integration/auth-integration.mjs` with Node 26.15.0, Docker 29.8.2, Chrome and
macOS arm64. NestJS ran in Docker Compose (PostgreSQL 18.7, Redis 8.8.6), built from the optimized
Dockerfile, with 60-second access tokens.

| Run | Next.js live journeys                          | React Native live client              | Cause and action                                                                                                                                                               |
| --- | ---------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | FAIL at journey 1                              | 5 failed: the web account was missing | Test defects: the locale cookie redirected `/register`; sign-in sent `displayName`, which the API rejects as an unknown field                                                  |
| 2   | 2 passed, then FAIL at journey 3               | 8 of 8 PASS                           | Product defect: the sixth web registration within a minute was refused. All visitors share the API's per-client limits because they reach it from the Next.js server's address |
| 3   | 6 of 6 PASS, then 1 of 1 with mobile's account | 8 of 8 PASS                           | After the forwarding fix (last row of [4.3](#43-backlog-closure)); the Compose project was removed                                                                             |

Run 3 covered the following:

- **Registration and cross-client sign-in:** web → mobile and mobile → web, plus the current user.
- **Expiry and refresh:** after real access-token expiry, all three web tabs loaded the account and
  the browser credential changed. Three concurrent mobile calls succeeded, and the old refresh token
  answered `REFRESH_TOKEN_SUPERSEDED`. The Next.js stub-backed auth tests count refresh requests
  for single-flight.
- **Isolation:** account switching in one browser, isolated browsers, and isolated devices.
- **Sign-out:** refresh afterwards answered `REFRESH_TOKEN_INVALID`.
- **Password policy:** `passwordCommon` and `passwordTooShort` from the server, shown in English and
  Turkish.
- **Problem Details:** `INVALID_CREDENTIALS` with a request ID, `ACCESS_TOKEN_INVALID`,
  `EMAIL_TAKEN` and `RATE_LIMITED`.
- **Rate limits:** per visitor (11 attempts limited one visitor, not another).
- **Outage:** while the API was down, the web showed `unavailable` and the mobile session state was
  `unavailable`. After restart the web signed in again and mobile restored its stored session.

## 4.2 Contract compatibility

- **Byte identity:** `contracts/openapi.json` in `nextjs-starter` and `react-native-starter`, and
  `contracts/reference-auth-api.json` in `nestjs-starter`, have the same SHA-256
  `dd61b46ccf332900c979b8979c2ceafa7fb69cbaa27405c99fbb1e5036092a7e` (`shasum -a 256`, `cmp`).
- **Actual NestJS behavior:**
  - The NestJS contract test checks the generated `openapi.json` against the reference.
  - `npm run openapi:check` fails on drift (exit 1, verified by omitting a regeneration).
  - The clients' contract tests check their hand-written types.
  - In 4.1, both clients' real HTTP code ran against the API: operations, status codes, Problem
    Details codes and field errors.
- **Generated types (re-evaluated 2026-12-11, `npm view`):** handwritten types and drift checks are
  retained. See the [ADR-0013 Phase 4 note](../adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md#phase-4-note-2026-12-11).
  - `openapi-typescript` 7.13.0 still requires `typescript ^5.x`.
  - `@hey-api/openapi-ts` 0.99.0 accepts TypeScript 6 but is pre-1.0.
  - `orval` 8.52.0 generates complete clients, which would replace the starters' HTTP layers.

## 4.3 Backlog closure

Every fix has a test that failed before the change (or a mutation that the test detects).

| ID   | Item                                      | Resolution                                                                                                                                                                          | Evidence                                                               |
| ---- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| B4-1 | Stale credentials and selector (Next.js)  | Selector is `<generation>.<HMAC>`; the session and refresh handlers expire inactive cookies the request carried, never the selector or a concurrent sign-in's cookies (ADR-0009)    | 2 new and 2 extended integration tests fail on the old code; e2e 58/58 |
| B4-2 | Lost winning refresh response             | Documented in the Next.js auth module: within 10 s the remembered pair is not written; later the API answers `SUPERSEDED` or `REUSED`; the user signs in again, no token exposed    | `nextjs-starter/docs/modules/auth.md`                                  |
| B4-3 | Concurrent-tab retry timing               | Reviewed: a lagging follow-up still carrying a token rotated by this process gets one more follow-up (`retried=2`), with no rotation or cookie write                                | Integration test fails when the branch is disabled                     |
| B4-4 | ADR-0003 status                           | Marked "Superseded by ADR-0008"                                                                                                                                                     | `nextjs-starter` ADR-0003                                              |
| B4-5 | Clients against the real API              | Done (4.1)                                                                                                                                                                          | Run 3 all PASS                                                         |
| B4-6 | Initializer HEAD and working-tree changes | React Native and Next.js stage the HEAD verified in step 2 and re-verify HEAD, clean tree and marker before applying (as NestJS does)                                               | New script tests fail against the old initializers; 21/21 pass in each |
| B4-7 | NestJS image footprint                    | See 4.4                                                                                                                                                                             | Measured before and after                                              |
| B4-8 | In-transaction sign-in race probe         | PostgreSQL regression test: a sign-in paused inside its transaction blocks a password change, which then revokes the late session                                                   | Fails when `FOR NO KEY UPDATE` is removed                              |
| new  | Global rate limits behind Next.js         | Opt-in `AUTH_FORWARD_CLIENT_ADDRESS` forwards `X-Forwarded-For`; off by default because a directly exposed server would forward client-chosen values; NestJS `TRUST_PROXY` guidance | Unit tests fail on the old code; integration run 2 fails, run 3 passes |

## 4.4 NestJS Docker image (B4-7)

npm marks `@prisma/client`'s optional peers (the Prisma CLI, TypeScript and their trees) `devOptional`,
so `npm ci --omit=dev` kept them. The changes:

- The runtime stage installs with `--omit=dev --omit=optional` and removes npm and corepack.
- The `migrate` target has its own dependency stage with the CLI.

The only runtime optional packages also omitted have fallbacks or are unused: `msgpackr-extract`,
`pg-cloudflare` and `@pkgjs/parseargs`.

| Image (uncompressed, `docker image inspect`) | Before        | After         | Change |
| -------------------------------------------- | ------------- | ------------- | ------ |
| `runtime`                                    | 1,047,742,842 | 712,963,369   | −32%   |
| `migrate`                                    | 1,619,767,357 | 1,119,971,571 | −31%   |

Runtime `node_modules` shrank from 532 MB to 272 MB. The behavior was verified with the new images:

- **Migration:** `migrate` exited 0.
- **Runtime:** the API was healthy and served the 4.1 journeys, as user `node` (uid 1000) on a
  read-only root file system.
- **Telemetry:** a local OTLP receiver got HTTP, Express and Prisma spans and logs.

## 4.5 Consistency audit

| Area                         | Finding                                                                                                                           | Action                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| TypeScript range             | React Native and NestJS declared `^6.0.3`; [ADR-0004](../adr/0004-typescript-6-0-until-ecosystem-supports-7.md) requires `~6.0.3` | Fixed; lockfiles changed only in the declared range                                         |
| `.nvmrc`                     | NestJS has `26.15.0` where ADR-0003 says `26`; it matches the digest-pinned Docker image and is documented in its ledger          | Accepted variance                                                                           |
| Engines, `.npmrc`, toolchain | Same `engines` (`>=26.15.0 <27`), `engine-strict`, ESLint 10, Prettier 3.10, Knip 6.55 in all three                               | None                                                                                        |
| `AGENTS.md`                  | Same sections and boundaries in all three, matching the template                                                                  | The new live-test commands were added; React Native gained the typed translation step (4.6) |
| README                       | NestJS uses different headings but has the required content (requirements, quick start, commands, docs)                           | None                                                                                        |
| Module boundaries and init   | All three enforce boundaries with ESLint and verify HEAD and a clean tree before applying                                         | B4-6                                                                                        |
| Workflows                    | actionlint 1.7.12 (Docker image): no findings in the five workflows                                                               | Hosted runs remain a release gate                                                           |
| Environment                  | New variables are documented in `.env.example` and module docs, and removed with their module                                     | None                                                                                        |

## 4.6 Feature-extension exercise

The implementing agent ran this exercise in this session, in disposable clones of the committed
starters, following only each repository's `AGENTS.md` workflow. It measures whether the
instructions and gates support a change end to end. It is **not** an evaluation of a cold-start
agent, and claims no productivity effect. The clones and their demo features were deleted.

| Starter      | Change                                                                                           | Result                                                                                                                                                                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NestJS       | `GET /v1/notes/statistics` with an operationId, documented responses and a PostgreSQL test       | `npm run validate` and the notes integration tests passed (the new test failed without the endpoint). The OpenAPI transform added the guard's 401. `openapi:check` failed (exit 1) without regeneration. A missing `.env` produced a clear message |
| Next.js      | A greeting feature with messages in both locales, registered in the composition root, with tests | `npm run validate` passed (212 tests). The translation-key test caught a key added to one locale only, and the boundary rule caught an import from `app`                                                                                           |
| React Native | A greeting home section with translations and tests                                              | `npm run validate` passed (157 tests) after fixing a floating promise reported by lint. **Gap found:** a new namespace also needs its type in `src/app/i18next.d.ts`, which no document named; `AGENTS.md` was fixed                               |

## 4.7 Validation (2026-12-11)

| Repository             | Checks                                                                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `react-native-starter` | `npm run validate`: Jest 150/150, scripts 94/94; typecheck after the TypeScript change; live client 8/8                                                    |
| `nextjs-starter`       | `npm run validate`: Vitest 204/204 (statements 95.39%, branches 90%), scripts 60/60; `npm run build`; `npm run test:e2e` 58/58 (Chrome); live journeys 7/7 |
| `nestjs-starter`       | `npm run validate`: unit 48/48, scripts 26/26, OpenAPI drift; `test:coverage` 110/110 (lines 94.71%, branches 88.94%); `test:e2e` 5/5                      |
| All                    | Gitleaks 8.30.1 over each starter's history: no leaks; actionlint: no findings                                                                             |

Not run: fresh initialization of the starters (the initializer changes are covered by script tests;
earlier fresh-init evidence stands), native iOS or Android builds, and hosted CI.

### Delta-review checks

The targeted rerun reused the Next.js production build and the cached NestJS images. Two live
Playwright tests passed (proxy-backed rate limiting and web fresh sign-in after restart). The live
React Native outage test passed (stored session restoration). Both outage tests used a Compose path
containing spaces, a dollar sign and shell metacharacters. The web rate-limit assertion failed when
the test edge preserved the forged header. The Next.js forwarding and stub-backed auth suites
passed 40 tests. A separate runner probe confirmed that all three suite invocations preserved the
exact Compose path across the command handoff. See the
[integration procedure](../process/cross-starter-integration.md) for the coverage boundaries.

## 4.8 Release gates

| Gate                       | Status                                                                                                                  |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| G-NX1                      | **Open.** `next` `latest` is 16.5.1 (`npm view`, 2026-12-11); the announced 2026-12-15 security release has not shipped |
| React Native native checks | **Deferred** (P4, P7): Android builds, APK and AAB signing, Maestro, native deep links and device visual checks         |
| Hosted GitHub Actions      | **Unverified.** Workflows pass actionlint locally; no repository is published                                           |
| Phase 4 exit               | Integration evidence recorded; all three starters pass their local gates after the fixes                                |
