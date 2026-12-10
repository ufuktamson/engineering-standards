# CI/CD and release standards

## Quality gates

Every starter exposes the same top-level scripts:

| Script                  | Gate                                                                                                 |
| ----------------------- | ---------------------------------------------------------------------------------------------------- |
| `npm run format:check`  | Prettier                                                                                             |
| `npm run lint`          | ESLint, zero warnings (`--max-warnings 0`)                                                           |
| `npm run typecheck`     | `tsc --noEmit`                                                                                       |
| `npm run test:coverage` | Unit and component tests with thresholds                                                             |
| `npm run build`         | Production build where meaningful (Next.js, NestJS)                                                  |
| `npm run validate`      | All of the above that run without devices or services; the local gate before every checkpoint commit |

## Shared tooling

Use Knip with the starter’s framework and test plugins. Expose `npm run knip` and run it from
`npm run validate`. Document package-specific exceptions when a framework or optional recipe
loads a dependency indirectly. Retain the ESLint, Prettier, test, Gitleaks and Renovate gates.
Run Gitleaks in the existing `ci.yml` checks job with a full checkout and a SHA-pinned action.
Scan all fetched Git history and keep pull request comments and report uploads disabled.

Husky and lint-staged are approved local conveniences for formatting and linting staged files.
Add their local hook setup with the public contributor workflow in Phase 5. Commitlint checks
Conventional Commit pull request titles and Semantic Release publishes tags and GitHub Releases
in that same phase, per [ADR-0012](../adr/0012-release-strategy.md). Local validation works without
the hooks and without release credentials.

## Workflows

At most two workflows per starter. Jobs are combined inside a workflow; a separate workflow exists only when its trigger or runner cost differs.

All jobs: `actions/checkout` and `actions/setup-node` pinned to full commit SHAs with `node-version-file: .nvmrc` and npm caching; `npm ci`; workflow-level `permissions: contents: read`; `concurrency` per ref, cancelling in-progress runs for pull requests.

| Workflow                         | Trigger                                             | Jobs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ci.yml`                         | Pull requests and pushes to `main`                  | **checks:** quality gates, `npm audit --omit=dev --audit-level=high`, `npm audit signatures`. **profiles:** matrix `[full, minimal]`; `minimal` first runs initialization with a non-default identity and all optional modules removed ([project-initialization.md](../process/project-initialization.md#profiles)), then each profile runs the quality gates plus the stack's build: React Native Android debug build on Linux; Next.js production build, Playwright and Docker image build; NestJS e2e tests with a PostgreSQL service container, `openapi.json` drift check and Docker image build. **native-drift** (React Native starter only, removed by initialization) |
| `mobile.yml` (React Native only) | Nightly schedule, manual dispatch, pushes to `main` | iOS simulator debug build for both profiles on a macOS runner; Maestro smoke flows on an Android emulator (full profile)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

Added in Phase 5, when public repositories give them a caller: a PR-title job in `ci.yml` (commitlint) and `release.yml` (Semantic Release), per [ADR-0012](../adr/0012-release-strategy.md).

Runner cost: GitHub-hosted runners are free for public repositories; macOS minutes are expensive for private ones, which is why iOS and mobile end-to-end jobs are not on every pull request. Generated private projects may change the triggers.

Workflow files are linted with `actionlint` (through `npx` or a pinned dev dependency, never a global install). They are reported as **not yet run on GitHub** until a remote exists.

## Local checkpoints

Before Phase 5 there are no remotes. Local checkpoint commits follow the [development workflow](../process/development-workflow.md#git-checkpoints-and-review-gates). Checks that need a committed baseline (clean-clone tests, native drift check, initialization profiles) run against `HEAD`.

## Branch protection (Phase 5)

`main`: pull requests required; required status checks `ci`; linear history; squash merge only; no force pushes or deletions; administrators included.

## Release

[ADR-0012](../adr/0012-release-strategy.md): from Phase 5, Semantic Release on `main` creates Git tags and GitHub Releases. No npm publishing for starters, no commit-back. A static `CHANGELOG.md` points to the Releases page.

## Mobile app versioning

Applies to projects generated from `react-native-starter`:

- **Marketing version** (`CFBundleShortVersionString`, Android `versionName`): set deliberately at release time with `npm run app:version -- <x.y.z>`, which updates both native projects (implemented in Phase 1).
- **Build number** (`CFBundleVersion`, Android `versionCode`): a monotonically increasing integer set by the project's release pipeline. With the optional EAS recipe, EAS remote versioning may be used instead.
- Git tags of a generated mobile project are independent of store versions unless the project aligns them.

## Deployment

The starters do not deploy anywhere by default. They produce artifacts (Docker images, native builds) and document how to deploy them. No hosting provider is assumed.
