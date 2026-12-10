# ADR-0011: Project generation via templates plus in-repo initialization

- Status: Accepted
- Date: 2026-12-10 (revised after Phase 0 review finding R-0-4)
- Scope: ecosystem

## Context

Projects must start within minutes and then be maintained independently. Starters are GitHub template repositories. The future `create-tamson-app` CLI must not become a second implementation of each starter's setup logic. Initialization changes many files at once, so a failure halfway must not leave a broken project.

## Decision

1. **Each starter owns its initialization** in `scripts/init-project.mjs` (`npm run init`): Node.js built-ins only; interactive or non-interactive (`--config <file>`); `--dry-run`.
2. **Stage, verify, then apply.** All changes (module removal, dependency reconciliation, artifact regeneration) are made and validated in a disposable staging copy of the committed project. The working tree changes only after the staged project passes validation. Completion is marked only after the applied project is in place, and setup-only files are removed last. Failures before the apply step leave the working tree untouched, so initialization is retryable. Full lifecycle: [project-initialization.md](../process/project-initialization.md#lifecycle).
3. **Generation paths:** today, GitHub "Use this template" or a tagged release archive, then `npm ci && npm run init`. Later, `create-tamson-app` downloads a tagged release and runs the same script non-interactively. The CLI contains no starter-specific file edits.
4. **Provenance:** `.starter-kit.json` records `{ "starter", "starterVersion", "standardsVersion", "profile" }`. It has no runtime role and doubles as the completion marker.
5. **Independence after generation:** no Git upstream link, no update mechanism, no shared packages. Improvements from later starter releases are adopted manually from release notes. Renovate keeps dependencies current.

## Alternatives considered

- **Logic in the CLI only:** templates become unusable without the CLI.
- **Yeoman, Plop or similar:** dependencies for what one script does.
- **In-place mutation with rollback by Git commands:** recovery depends on the user running destructive Git commands correctly.
- **Upstream-merge model:** painful merges once projects diverge, and an implied maintenance promise.

## Consequences

Each starter's CI initializes a fresh checkout into the **minimal profile** (non-default identity, all optional modules removed) and runs the full quality gates and builds on the result ([ADR-0005](0005-feature-oriented-architecture-and-module-boundaries.md)).
