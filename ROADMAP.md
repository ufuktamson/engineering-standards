# Roadmap

Master plan for Tamson Starter Kits, approved by the project owner on 2026-12-10. Status lives in [PROGRESS.md](PROGRESS.md), not here. This file changes only when scope, order or exit criteria change. Later phases never widen the scope of the phase in progress.

## Ordering principles

1. Standards first, so every starter is built against the same written rules.
2. One starter at a time; each is independently usable and reviewed before the next starts.
3. Nothing is public until the starters have passed integration and quality checks.
4. Tooling (CLI) and integration (full-stack) build on released, stable starters.
5. Every phase ends with an independent review ([checklist](docs/process/independent-review-checklist.md)). Local checkpoint commits are allowed throughout; the review gates publication ([development workflow](docs/process/development-workflow.md#git-checkpoints-and-review-gates)).
6. Each implementation phase starts by re-verifying the [compatibility baseline](docs/compatibility/2026-12-baseline.md). Stable releases only.

## Phases

### Phase 0: Engineering standards and independent review

Scope: this repository. Exit: documents complete, `npm run validate` passes, independent review findings closed, local initial commit.

### Phase 1: React Native starter

Scope: [phase-1-react-native-starter.md](docs/phases/phase-1-react-native-starter.md). Exit (summary): the core app runs on an iOS simulator and an Android emulator without an API server, EAS account, paid service or production credentials; a minimal project with a non-default identity and `auth` removed initializes and builds; release signing is verified; real tests and Maestro smoke flows pass; independent review complete.

### Phase 2: Next.js starter

Scope: [nextjs-starter.md](docs/architecture/nextjs-starter.md). A detailed specification is written at phase start. Exit: production build and Docker image run locally; Vitest and Playwright pass; locale routing (English default, Turkish example) works; minimal and full profiles pass; independent review complete.

### Phase 3: NestJS starter

Scope: [nestjs-starter.md](docs/architecture/nestjs-starter.md). Opens with the Prisma version selection ([ADR-0008](docs/adr/0008-prisma-stable-releases-only.md)) and the test runner spike ([ADR-0009](docs/adr/0009-nestjs-12-esm-and-test-runner.md)). Exit: API runs via Docker Compose with PostgreSQL; `openapi.json` generated and drift-checked; e2e tests against a real database; minimal and full profiles pass, including module-owned Prisma schema, migrations, seeds and OpenAPI output; independent review complete.

### Phase 4: Integration and quality

Scope: prove the three starters work together without coupling them: the mobile and web `auth` modules against the real NestJS `auth` module using the [reference auth API](docs/standards/api-contracts.md#reference-auth-api); a contract compatibility check between the NestJS `openapi.json` and the clients' vendored copies; a cross-starter consistency audit (commands, `AGENTS.md`, quality gates); fixes found by integration. Exit: integration evidence recorded; all three starters pass their gates after fixes.

### Phase 5: GitHub public release of the three starters

Scope: create the public repositories under `ufuktamson`, enable template mode, branch protection and security features, add release automation ([ADR-0012](docs/adr/0012-release-strategy.md)), publish `engineering-standards` and the three starters. Exit: each repository meets the [open-source release criteria](#open-source-release-criteria) and has a first tagged release.

### Phase 6: `create-tamson-app` CLI development

Scope: a CLI that downloads a tagged starter release and runs that starter's own initialization non-interactively ([ADR-0011](docs/adr/0011-project-generation-and-initialization.md)). No starter-specific logic in the CLI. Exit: generates each starter (minimal and full profiles) on macOS and Linux, with tests.

### Phase 7: npm publication

Scope: verify that the npm package name `create-tamson-app` can be claimed at release time, publish with provenance, document `npm create tamson-app`. Exit: published package installs and generates projects from a clean machine.

### Phase 8: Full-stack starter

Scope: `fullstack-starter`, composing mobile, web and API with the shared contract flow. Whether it is a composition guide over the three repositories or one repository is decided by an ADR at phase start. Exit: one command sequence brings up the full stack locally; independent review complete.

### Phase 9: Agent platform integration (cancelled)

Cancelled by the owner on 2026-12-11. Tamson Starter Kits stay agnostic of AI providers, IDEs and project-management tools: agent guidance remains plain `AGENTS.md` files ([ADR-0010](docs/adr/0010-agents-md-as-primary-agent-contract.md)), and no repository integrates or references a private agent product.

### Before public launch

These deliverables gate Phase 10. They are planned only; nothing has been built yet.

- **Official documentation website on GitHub Pages.** It is a project site served from a Tamson repository. The owner's user site (`ufuktamson.github.io`, the existing portfolio) and its custom domain stay unchanged. The documentation is beginner-friendly, educational and comprehensive. It explains every meaningful technology and feature: what it is, why it exists, its benefits and practical usage. Claims follow the evidence rules in the release criteria below. Exit: the site is published from a reviewed source, covers all six repositories, and its links and examples are checked. Status (2026-12-11): built locally in `tamson-starter-kits`, not deployed ([PROGRESS](PROGRESS.md#documentation-website-2026-12-11)).
- **AI-assisted development guide.** Include a provider-neutral walkthrough on the documentation website. Show how to use the starter instructions, scope a feature, review proposed changes and verify them with the project's existing checks. Status: written as a page of the local site.

### Phase 10: Open-source launch

Scope: public announcement, the documentation website above, contribution onboarding and an issue triage process. Exit: launch materials make only claims supported by recorded evidence.

## Open-source release criteria

Every public repository must meet these before its first public release (Phase 5 and later). Kept deliberately lightweight:

- MIT license; clear English README with a quick start; real usage examples.
- GitHub template repository enabled (starters).
- `CONTRIBUTING.md`, `SECURITY.md`, issue templates and a pull request template.
- Reproducible installation with `npm ci` from the committed lockfile.
- Automated quality checks in CI; build and test results verified on GitHub-hosted runners.
- Release notes per release (GitHub Releases) and a `CHANGELOG.md` that points to them.
- No mandatory paid accounts, no proprietary code, no embedded credentials.

## Recurring work

- Re-verify the compatibility baseline at the start of every implementation phase and on framework major releases.
- Tag `engineering-standards` when a standard changes; starters record the standards version they follow.
