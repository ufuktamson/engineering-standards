# Phase 2 specification: nextjs-starter

Blueprint: [nextjs-starter.md](../architecture/nextjs-starter.md). Versions: [compatibility baseline](../compatibility/2026-12-baseline.md#nextjs-starter). Status: [PROGRESS.md](../../PROGRESS.md).

## Goal

A GitHub template repository for a self-hosted Next.js App Router application. A developer can clone it, initialize it with their own identity and run it with `npm run dev`, as a production build, or as a Docker container within minutes. It must be backed by a real production build, honest tests and concise agent documentation. **The core app runs without an API server, hosted service, paid account or credential.**

## Decisions already made

The [blueprint](../architecture/nextjs-starter.md) and [ADR-0002](../adr/0002-approved-technology-baseline.md) settle the architecture. Owner-confirmed points: English default and Turkish example locale; Yup, not Zod; Vitest, React Testing Library and Playwright; self-hosted Node.js and Docker with no Vercel dependency; stable releases only.

- [ADR-0013](../adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md) applies: the OpenAPI contract is vendored, client types are hand-written, and a test detects drift.
- [ADR-0015](../adr/0015-nextjs-eslint-config-without-eslint-config-next.md) (Proposed) resolves the ESLint 10 peer conflict the same way [ADR-0014](../adr/0014-react-native-eslint-config-without-eslint-config-expo.md) did.

## Kickoff verification (2026-12-10)

| Check                               | Result                                                                                                                                                                                                                                                                                                      | Evidence                                                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Next.js stable                      | `next@16.5.1` is `latest`. `16.6.0-canary.11` is a prerelease and is not selected.                                                                                                                                                                                                                          | `npm view next dist-tags`                                                                                      |
| December 2026 security release      | **Not shipped.** It is announced for Tuesday 2026-12-15 on the 16.5.x line and addresses eight high-, one medium- and one low-severity vulnerabilities. No advisories or patched versions are published yet, and the announcement gives no interim mitigation.                                              | [Announcement](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026), GitHub advisories page |
| React, TypeScript, Node.js          | `react`/`react-dom` 19.3.1 (within the `next` peer range `^18.2 \|\| ^19`). TypeScript 6.0.3 ([ADR-0004](../adr/0004-typescript-6-0-until-ecosystem-supports-7.md)). Node.js 26.15 satisfies `next` engines `>=20.9.0` ([ADR-0003](../adr/0003-node-26-lts-baseline.md)).                                   | `npm view`                                                                                                     |
| `eslint-config-next` with ESLint 10 | The conflict persists. `eslint-config-next@16.5.1` depends on `eslint-plugin-react@7.37.5` (peer up to `^9.7`), `eslint-plugin-import@2.32.0` (up to `^9`) and `eslint-plugin-jsx-a11y@6.10.2` (up to `^9`). `@next/eslint-plugin-next@16.5.1` and `eslint-plugin-react-hooks@7.1.1` have no blocking peer. | `npm view <package> peerDependencies`                                                                          |
| `openapi-typescript`                | 7.13.0 still requires TypeScript 5, so ADR-0013 applies.                                                                                                                                                                                                                                                    | `npm view`                                                                                                     |

### Release gate G-NX1: Next.js security release

Development and the local quality gates proceed on `next@16.5.1`. **No build of this starter may be published, deployed or released until `next` and `@next/eslint-plugin-next` are upgraded to the patched 16.5.x release and the full validation is repeated.** After 2026-12-15, read the published advisories, upgrade, and record the result in PROGRESS.md and the compatibility baseline. This gate is in addition to Phase 5's release criteria.

### Implementation status (2026-12-10)

Implemented in the local repository `nextjs-starter` (no remote). Milestones 2.1–2.10 meet their
acceptance checks; evidence is in the starter's `docs/verification.md`. Open items:

- **G-NX1 is open:** the starter runs on `next@16.5.1`; nothing may be published or deployed until
  the patched release is adopted and the full validation is repeated.
- **ADR-0015 is Proposed** and awaits the owner's decision; the starter follows it.
- **2.11:** actionlint and the Renovate validator pass and every CI job command ran locally; the
  workflow has not run on GitHub, and the independent review has not taken place.
- **Deviation:** the refresh Route Handler is `/api/auth/refresh` instead of `/auth/refresh`, so
  that locale routing does not apply to it (starter ADR-0003). Behavior is as specified.

## Core and optional ownership

Removable modules follow [ADR-0005](../adr/0005-feature-oriented-architecture-and-module-boundaries.md). Every package listed has an integration that exercises it; none is installed "for later".

| Area                                                                                                                                | Ownership | Integration                                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `next`, `react`, `react-dom`, `next-intl`                                                                                           | Core      | App Router under `src/app/[locale]`; locale routing in `src/proxy.ts`                                                                                                                         |
| `tailwindcss`, shadcn/ui source, `radix-ui`, `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`, `tw-animate-css` | Core      | Only the shadcn components the example screens use, in `src/core/ui`                                                                                                                          |
| `next-themes`                                                                                                                       | Core      | Light, dark and system themes; nonce passed for the CSP                                                                                                                                       |
| `server-only`                                                                                                                       | Core      | Imported by server modules (environment, logger, server fetch) so that a client import fails the build                                                                                        |
| `react-hook-form`, `yup`, `@hookform/resolvers`                                                                                     | Core      | Feedback form: client validation, then the same schema in the Server Action                                                                                                                   |
| Native `fetch`                                                                                                                      | Core      | `core/http/server-fetch.ts` for server-to-API calls; browser calls to Route Handlers                                                                                                          |
| `auth` module                                                                                                                       | Optional  | Encrypted `httpOnly` session cookie, sign-in and sign-out Server Actions, refresh Route Handler, account page, auth stub, contract types and drift test                                       |
| `query` module: `@tanstack/react-query`                                                                                             | Optional  | Provider keyed by the account scope; a live service-status widget polling `/api/health`, which a Server Component cannot do                                                                   |
| `state` module: `zustand`                                                                                                           | Optional  | Client state shared across routes: dismissible tips on Home, restored from Settings, persisted in `localStorage`                                                                              |
| `uploads` module: `axios`                                                                                                           | Optional  | File upload with progress to an origin-checked Route Handler. Upload progress is the documented need that native `fetch` cannot meet (blueprint: "Axios is added only for a documented need") |
| `telemetry` module: `@opentelemetry/api`, `@opentelemetry/sdk-node`, `@opentelemetry/exporter-trace-otlp-http`                      | Optional  | `instrumentation.ts` hook exporting OTLP over HTTP; inert without `OTEL_EXPORTER_OTLP_ENDPOINT`; log lines carry `traceId` and `spanId`                                                       |

Profiles: **full** keeps all five modules; **minimal** removes all of them.

## Working rules for this phase

- Reuse the React Native starter's initialization lifecycle, manifest format, auth stub and CI layout instead of inventing new ones. The React Native starter is not modified.
- Run targeted tests during implementation, then one consolidated validation at the end. Do not rebuild after documentation-only changes. Commit locally at milestones; never push, tag, publish or create remotes.
- Coverage thresholds, security controls and acceptance criteria are not weakened to save time. Anything not run is reported as not run.

## Milestones

### 2.1 Repository bootstrap and toolchain

Independent Git repository `nextjs-starter` with Node.js 26.15 (`.nvmrc`, `engines`, `engine-strict`), TypeScript 6.0.x strict, ESLint 10 flat config ([ADR-0015](../adr/0015-nextjs-eslint-config-without-eslint-config-next.md)), Prettier, Knip, `.gitignore`, `.env.example`, `LICENSE`, `SECURITY.md`.

**Acceptance:** `npm ci` installs without `--force` or `--legacy-peer-deps` and without peer warnings from the starter's direct dependencies; `npm run lint` uses the ESLint CLI (A-NX2).

### 2.2 Core application shell

App Router with `[locale]` layouts, `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`; typed environment (`env.server.ts` with `server-only`, `env.client.ts` with static `NEXT_PUBLIC_*` references, both Yup); `AppError`, `reportError`, JSON-line server logger with central redaction and request IDs; `/api/health`; Home, Settings (language and theme) and an accessible header with a skip link.

**Acceptance:** an invalid environment fails at startup with a readable message; `process.env` is read only in `src/core/config` and module `config.ts` files (ESLint); every user-visible string exists in English and Turkish (parity test).

### 2.3 Locale routing

next-intl with English as the default without a prefix (`/`) and Turkish under `/tr`, detection from `Accept-Language` and the locale cookie, localized metadata and `<html lang>`.

**Acceptance:** Playwright verifies `/`, `/tr`, switching languages and the `lang` attribute.

### 2.4 Security headers and request interception

`src/proxy.ts` composes next-intl routing, a per-request CSP nonce and the request ID. Headers follow [security.md](../standards/security.md#web): nonce-based CSP with `frame-ancestors 'none'`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. State-changing Route Handlers check `Origin` explicitly.

**Acceptance:** A-NX1 is verified: `proxy.ts` runs on the Node.js runtime. Tests assert the CSP contains the nonce and not `unsafe-eval` in production. A cross-origin `POST` to a Route Handler is rejected with `403`.

### 2.5 Forms and Server Actions

Feedback form: React Hook Form and Yup on the client, then the same schema re-validated in the Server Action. The action returns field errors in the same shape the client uses, and logs no message body.

**Acceptance:** component tests cover valid, invalid and server-rejected submissions; the action test proves server-side validation runs without the client.

### 2.6 Optional authentication

`features/auth` against the [reference auth API](../standards/api-contracts.md#reference-auth-api): the session is an AES-256-GCM encrypted `__Host-` cookie (`httpOnly`, `Secure`, `SameSite=Lax`) holding the token pair. Sign-in and sign-out are Server Actions. Server Components never refresh: an expired access token redirects to `/auth/refresh?returnTo=…`. That Route Handler rotates the tokens, sets the cookie and redirects to a validated same-origin path. Refresh is single-flight per refresh token within the process, with a short result memo. `REFRESH_TOKEN_SUPERSEDED` re-reads the cookie once and otherwise redirects back once (marker parameter). Signing in as a different account revokes the previous family. Authenticated fetches use `cache: 'no-store'`. The query cache is keyed by an opaque account scope. The auth stub, vendored contract, hand-written types and drift test are included.

**Acceptance:**

- Unit tests cover the cookie codec, including tamper and wrong-key cases.
- Integration tests against the real stub over HTTP cover sign-in, current user, refresh, concurrent refresh, superseded, reused and invalid tokens, and sign-out.
- Playwright covers sign-in, the account page, transparent refresh after access-token expiry, sign-out and invalid credentials.

### 2.7 Optional query, state, uploads and telemetry modules

Each module is self-contained: its code, packages, environment variables, documentation and tests. Integration points are tagged `@module <name>`.

**Acceptance:**

- Each module has behavioral tests.
- The uploads Route Handler enforces origin, size and type limits.
- Telemetry exports a span to a local OTLP HTTP receiver in a test.

### 2.8 Initialization and profiles

`scripts/init-project.mjs` follows the [project initialization lifecycle](../process/project-initialization.md#lifecycle). Common inputs, plus `siteUrl`, locales and the session cookie prefix ([Next.js inputs](../process/project-initialization.md#nextjs-and-nestjs)). Locale removal deletes the Turkish messages and tests.

**Acceptance:**

- Unit tests cover input rules and the safety refusals (dirty tree, untracked files, re-run).
- A fresh minimal-profile initialization (all modules and Turkish removed, non-default identity) passes `npm run validate`, the production build and Playwright.

### 2.9 Tests

Vitest with two projects: `node` for server code and `jsdom` with React Testing Library for Client Components. Playwright against the production build (`next build` and `next start`), with axe checks on every example page (replacing `eslint-plugin-jsx-a11y`; see ADR-0015).

**Acceptance:** coverage is at least 80% of lines and branches for `src/core` and `src/features`. Route files and composition roots are covered by Playwright. Playwright passes on the full and minimal profiles.

### 2.10 Docker and self-hosting

`output: 'standalone'` (A-NX3), a multi-stage `Dockerfile` (non-root, no build secrets, `HEALTHCHECK` on `/api/health`), and `compose.yaml` for the web app only.

**Acceptance:** the image builds and runs locally; `/api/health` answers `200` from the container; the response carries the security headers.

### 2.11 CI, Renovate, documentation and review

CI covers:

- Gitleaks over full history; `validate`; `npm audit --omit=dev --audit-level=high`; `npm audit signatures`.
- Production build and Playwright for both profiles.
- A Docker build with a health check.

Actions are pinned to SHAs. Renovate keeps TypeScript below 6.1 and groups Next.js packages. Documentation: `AGENTS.md`, `CLAUDE.md`, `README.md`, `docs/architecture.md`, `docs/dependencies.md`, module documents, starter ADRs, `docs/verification.md`.

**Acceptance:** actionlint and `renovate-config-validator --strict` pass; an independent review is complete.

## Phase 2 Definition of Done

Every milestone's acceptance holds with recorded evidence. Release gate G-NX1 is either closed or explicitly recorded as open. The ROADMAP exit criteria are met: production build and Docker image run locally; Vitest and Playwright pass; locale routing works; minimal and full profiles pass; independent review complete.

## Risks

| Risk                                                         | Mitigation                                                                                                       |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| The security release changes APIs the starter uses           | Upgrade with the full validation; G-NX1 blocks release until done                                                |
| Nonce-based CSP makes every page dynamic                     | Accepted for security; documented in the starter architecture                                                    |
| `Secure` cookies over plain HTTP on `localhost`              | Chromium and Firefox treat `localhost` as a secure context; Playwright uses Chromium; documented                 |
| Missing `eslint-plugin-react`, `import` and `jsx-a11y` rules | TypeScript, React Hooks and Next.js rules, plus axe checks in Playwright; revisit when plugins support ESLint 10 |
