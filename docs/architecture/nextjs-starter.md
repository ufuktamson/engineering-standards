# Blueprint: nextjs-starter

Versions: [compatibility baseline](../compatibility/2026-12-baseline.md#nextjs-starter). A detailed Phase 2 specification is written at the start of Phase 2.

Use TypeScript 6.0.x and the shared flat ESLint conventions. The accepted
[ADR-0015](../adr/0015-nextjs-eslint-config-without-eslint-config-next.md) records the
ESLint 10 peer conflict and the direct Next.js plugin configuration.
[ADR-0013](../adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md)
applies to this client. Vendor the OpenAPI contract, hand-write its client types and test for
drift until a stable compatible generator is verified and the ADR is superseded.
[ADR-0014](../adr/0014-react-native-eslint-config-without-eslint-config-expo.md) is scoped to React Native.

## Platform decisions

- Next.js 16.5 App Router, React 19, Node.js runtime by default (no Edge runtime unless a route has a documented reason).
- Self-hosted: `output: 'standalone'` and a multi-stage Dockerfile. No Vercel-specific APIs or services in core. Remote caching features are not used.
- Server-first: pages are Server Components by default. A file gets `'use client'` only when it needs state, effects, browser APIs or event handlers, and client boundaries are pushed as far down the tree as possible.
- Server-only modules import `server-only` so that accidental client imports fail at build time.

## Core UI packages

Use `next-themes` for light and dark preferences, `clsx` and `tailwind-merge` for the shadcn
`cn` helper, `class-variance-authority` for component variants, and `lucide-react` for icons.
Keep the dependencies added by the selected shadcn components and add any missing ones once.
Import `server-only` in server-only modules. Next.js handles that marker internally, so add the
package only if the tooling requires an explicit dependency.

## Data fetching rules

| Execution context                                                          | Tool                                                                                                                                                                                                      |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server Components, Route Handlers, Server Actions                          | Native `fetch` through `core/http/server-fetch.ts` (base URL, timeout, error normalization, auth header from the server session). Native fetch is required for Next.js caching and revalidation semantics |
| Mutations from the browser                                                 | Server Actions by default                                                                                                                                                                                 |
| Client-side reads that need polling, infinite scroll or optimistic updates | TanStack Query, only where justified, calling Route Handlers or Server Actions                                                                                                                            |
| Client-side HTTP                                                           | Native `fetch`. Axios is not in core; it is added only for a documented need (for example, upload progress)                                                                                               |

Zustand is not in core. It is added inside a feature only when client state is shared across distant components and URL state or React context is insufficient.

## Directory structure

```text
nextjs-starter/
├── src/
│   ├── app/                       # routes only: layouts, pages, route handlers (thin)
│   │   └── [locale]/              # next-intl locale segment
│   ├── core/
│   │   ├── config/                # env.server.ts (server-only), env.client.ts (NEXT_PUBLIC_*)
│   │   ├── http/                  # server-fetch.ts, error mapping
│   │   ├── i18n/                  # next-intl routing, request config, messages loader
│   │   ├── ui/                    # shadcn/ui components (components.json points here)
│   │   ├── errors/                # error types, error.tsx helpers
│   │   └── api/                   # OpenAPI client types and contract drift tests
│   ├── features/<name>/
│   │   ├── components/            # Server Components by default
│   │   ├── client/                # 'use client' components and hooks
│   │   ├── server/                # data access and Server Actions (server-only)
│   │   ├── schemas.ts             # Yup schemas shared by form and Server Action
│   │   ├── messages/en.json       # feature-owned translations
│   │   └── index.ts
│   └── proxy.ts                   # locale negotiation (A-NX1: file name to verify in Phase 2)
├── messages/                      # base translations
├── e2e/                           # Playwright tests
├── contracts/openapi.json
├── Dockerfile  compose.yaml       # compose runs only the web app in core
├── starter.modules.json
└── AGENTS.md  CLAUDE.md  README.md  LICENSE  docs/
```

Route files stay thin: they read params, call feature server functions, and render feature components.

## Forms

React Hook Form plus Yup on the client for instant feedback. The same Yup schema validates again inside the Server Action, because client validation is never trusted.

## Core versus optional matrix

| Capability                                                                                                                                                                                                    | Core | Optional | Notes                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--: | :------: | -------------------------------------------------- |
| App Router layout, error, not-found, loading states                                                                                                                                                           |  ✓   |          |                                                    |
| Typed env config (server and public, Yup-validated)                                                                                                                                                           |  ✓   |          |                                                    |
| Tailwind CSS 4, shadcn/ui primitives                                                                                                                                                                          |  ✓   |          | Only the components actually used are added        |
| next-intl locale routing and messages                                                                                                                                                                         |  ✓   |          | English default, Turkish example                   |
| Server fetch wrapper                                                                                                                                                                                          |  ✓   |          |                                                    |
| Forms (RHF, Yup) and a Server Action example                                                                                                                                                                  |  ✓   |          |                                                    |
| Security headers (CSP, HSTS, frame-ancestors)                                                                                                                                                                 |  ✓   |          | [security.md](../standards/security.md#web)        |
| Health endpoint (`/api/health`)                                                                                                                                                                               |  ✓   |          | For container orchestration                        |
| Dockerfile (standalone output)                                                                                                                                                                                |  ✓   |          |                                                    |
| `auth` (encrypted HttpOnly credentials scoped to a browser session generation against the NestJS auth API; refresh only in Route Handlers or Server Actions, see [security.md](../standards/security.md#web)) |      |    ✓     |                                                    |
| TanStack Query provider                                                                                                                                                                                       |      |    ✓     | Added with the first feature that justifies it     |
| Zustand                                                                                                                                                                                                       |      |    ✓     | Per-feature, when justified                        |
| OpenTelemetry                                                                                                                                                                                                 |      |    ✓     | Uses Next.js instrumentation hook; exporter by env |

## Testing

Vitest with React Testing Library (jsdom) for units and Client Components; async Server Components are covered by Playwright, because unit-test support for them is limited. Rules: [testing.md](../standards/testing.md).
