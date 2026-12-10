# ADR-0001: Polyrepo with self-contained starters; standards as reference only

- Status: Accepted
- Date: 2026-12-10
- Scope: ecosystem

## Context

The ecosystem has three starters with different toolchains (Metro and native builds, Next.js, NestJS). Projects generated from them must be maintainable for years without the ecosystem. At the same time, the requirement "no duplication of authoritative documentation" pulls toward a single shared source.

## Decision

1. Each starter is an independent Git repository and GitHub template. It has no runtime, build-time or install-time dependency on any other repository, including this one. No shared npm packages, shared ESLint configs, or remote Renovate presets in the core.
2. `engineering-standards` is the authoritative **reference**: policy, rationale, blueprints and ecosystem ADRs.
3. Each starter's `AGENTS.md` and `docs/` contain only what is needed to work in that repository: concrete commands, structure, constraints and quality gates. They do not copy rationale. For "why", they link to this repository at a pinned tag (for example `engineering-standards@v0.1.0`).
4. Enforceable rules are enforced by tooling in the starter (ESLint, TypeScript, tests, CI) rather than duplicated in prose.
5. Each starter declares the standards version it follows in its `AGENTS.md` header. Standards updates are adopted by a deliberate change in each starter.

## Alternatives considered

- **Monorepo for all starters:** simplifies cross-cutting changes but couples release cycles and toolchains, and makes "use this template" produce an unwanted monorepo.
- **Shared config packages (`@scope/eslint-config` and similar):** removes duplication of config but makes every generated project depend on a published package whose maintenance is not guaranteed.
- **Copying the standards into each starter:** guarantees offline availability but violates the no-duplication rule and drifts.

## Consequences

- Small, deliberate duplication of tool configuration (ESLint, Prettier, Renovate, CI) across starters is accepted. It is configuration, not documentation, and each copy is owned by its repository.
- A link to this repository from a generated project is informational only. If the link breaks, the project still builds and its own `AGENTS.md` still applies.
