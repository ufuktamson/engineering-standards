# ADR-0012: Release strategy: trunk-based, squash merge, Semantic Release without commit-back

- Status: Accepted (implementation deferred to Phase 5)
- Date: 2026-12-10 (revised after Phase 0 review findings R-0-2 and R-0-10)
- Scope: ecosystem

## Context

Conventional Commits and Semantic Release are approved. Starters are templates, not npm packages. Common Semantic Release setups commit `CHANGELOG.md` and versions back to the default branch, which needs a privileged token that bypasses branch protection. Until the repositories are public (Phase 5), there are no pull requests, tags or releases for release tooling to act on.

## Decision

- **Before Phase 5 (local development):** local checkpoint commits with Conventional Commit messages on `main`; no release tooling, commit hooks or commitlint dependencies. Policy: [development workflow](../process/development-workflow.md#git-checkpoints-and-review-gates).
- **From Phase 5 (public repositories):**
  - Trunk-based; `main` protected; pull requests only; squash merge; linear history.
  - The PR title must be a valid Conventional Commit; a CI job validates it with commitlint (title passed through an environment variable).
  - Semantic Release runs on `main` after CI passes and publishes **Git tags and GitHub Releases only** (`commit-analyzer`, `release-notes-generator`, `github` plugins). No npm publishing for starters, no `@semantic-release/git`, no commit-back. A static `CHANGELOG.md` points to the GitHub Releases page.
  - The release job alone gets `contents: write` (plus `issues: write` and `pull-requests: write` if release comments are enabled), uses `GITHUB_TOKEN`, and runs on Node 26.13 or newer.
- **Version meaning for starters:** major for breaking changes to the init interface, directory structure, minimum runtime or module removal; minor for new optional modules, capabilities or framework minor upgrades; patch for fixes and dependency patches.
- Starter `package.json` `version` stays `0.0.0-development`; the release version is the Git tag. Initialization resets the generated project's version to `0.1.0`.
- Mobile marketing versions and build numbers are managed separately ([mobile app versioning](../standards/ci-cd-and-release.md#mobile-app-versioning)).
- `create-tamson-app` (Phase 7) is an npm package and gets its own publishing setup with npm provenance, decided at that phase.

## Alternatives considered

- **Commit-back of changelog and versions:** a privileged token for little value.
- **Release tooling from Phase 1:** no caller until the repositories are public; deferred (R-0-10).

## Consequences

No release-related dependencies exist in the starters before Phase 5.
