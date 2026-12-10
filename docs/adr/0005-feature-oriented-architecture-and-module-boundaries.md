# ADR-0005: Feature-oriented architecture, core and optional module boundaries

- Status: Accepted
- Date: 2026-12-10
- Scope: ecosystem

## Context

The approved decisions require a feature-oriented architecture and a minimal core with optional integrations. Optional integrations must not impose dependencies, credentials, infrastructure or configuration on projects that do not use them. "Optional" therefore cannot mean "installed but switched off by a flag".

## Decision

### Layers (all starters)

```text
app (composition root)  →  features / modules  →  core
```

- **core:** infrastructure every project needs. Core never imports features, modules or the composition root.
- **features** (client starters) or **modules** (NestJS): vertical slices owning their UI or endpoints, state, API calls, validation, translations and tests. Each exposes a public API (`index.ts` or Nest module exports); others import only that.
- **composition root** (`src/app/` in client starters, `AppModule` in NestJS): the only place that knows which features exist.

Dependency direction is enforced with ESLint `no-restricted-imports` scoped by file globs. No architecture-linting plugin unless the built-in rule proves insufficient.

### Core versus optional

- A capability is **core** only if nearly every project of that type needs it and it requires no external account, credential or infrastructure beyond what the starter needs to run.
- Everything else is an **optional module**: its own directory, dependencies, environment variables, tests and documentation, registered in exactly one place in the composition root.
- Each starter keeps a manifest, `starter.modules.json`, listing for each module: directories and files, npm packages, environment variables, registration lines, documentation, declared dependencies on other modules, and stack-specific owned artifacts (for NestJS: Prisma schema files, seed files, and OpenAPI tags; see the [NestJS blueprint](../architecture/nestjs-starter.md#optional-module-ownership)).
- Removal is performed by the initialization script ([project-initialization.md](../process/project-initialization.md)) from the manifest. It is verified with two **profiles**, not a per-module matrix:
  - **full profile:** the starter as shipped, every optional module present;
  - **minimal profile:** a non-default identity with every optional module removed.
    Both profiles must pass the quality gates and builds in CI. A per-module job is added only if a defect shows that the two profiles miss a combination.

### No speculative abstraction

- No generic repository layer over Prisma, no service locator, no plugin framework, no dependency-injection container in client starters, no authentication framework in client starters.
- An abstraction is introduced only with two real call sites or to isolate a dependency likely to change.

## Alternatives considered

- **Top-level layered architecture:** scatters features and makes modules hard to remove.
- **Runtime feature flags:** keeps unused dependencies and configuration, which the requirements forbid.
- **Per-module CI matrix:** exhaustive but costly; the two profiles cover the realistic failure modes (missing registrations, dangling imports, stale lockfile, leftover variables).
- **Separate npm packages per module:** contradicts [ADR-0001](0001-polyrepo-and-standards-as-reference.md).

## Consequences

Concrete directories per starter: [React Native](../architecture/react-native-starter.md), [Next.js](../architecture/nextjs-starter.md), [NestJS](../architecture/nestjs-starter.md).
