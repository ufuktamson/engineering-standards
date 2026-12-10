# Dependency policy

## Selection rules

A new dependency is accepted only if all of the following hold. The answer is recorded in the starter's `docs/dependencies.md` (one row per direct dependency: package, purpose, core or optional module, link to ADR if any).

1. **Clear purpose:** it solves a problem the project has now, and the platform, framework or an existing dependency does not already solve it.
2. **Approved or justified:** it is in the [approved baseline](../adr/0002-approved-technology-baseline.md), or the PR explains why it is needed. A new _runtime_ dependency that shapes architecture (state, data, auth, storage, networking) needs an ADR.
3. **License:** MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD or BlueOak-1.0.0. Anything else (MPL, LGPL, GPL, custom, source-available) requires explicit human approval.
4. **Maintenance:** a release within the last 12 months, an active issue tracker, and either an organization or more than one maintainer behind it.
5. **Compatibility:** supports the baseline runtime ([ADR-0003](../adr/0003-node-26-lts-baseline.md)) and TypeScript line ([ADR-0004](../adr/0004-typescript-6-0-until-ecosystem-supports-7.md)) and ships its own types or has maintained `@types`. For React Native: supports the New Architecture and the current Expo SDK, and is installed with `npx expo install`.
6. **Cost:** acceptable install size and, for client bundles, acceptable bundle impact. No postinstall scripts that download binaries from non-registry hosts unless that is the package's documented purpose (for example Prisma engines, Playwright browsers).
7. **No vendor lock-in in core:** packages that require a paid account or hosted service belong in optional modules only.

Prefer, in order: platform or language built-ins, framework first-party packages, well-established community packages, new code.

## Version ranges and lockfiles

- `package-lock.json` is committed and is the source of reproducibility. CI uses `npm ci`.
- Ranges: use what the official tool writes (`npx expo install` writes `~` for Expo-managed packages; `npm install` writes `^`). Do not hand-edit ranges to `*` or `latest`.
- `.npmrc` in every starter: `engine-strict=true`.
- Never use `--force` or `--legacy-peer-deps` to resolve a conflict. A peer conflict is a compatibility finding; report it.
- **Stable releases only.** Install framework packages with explicit versions. Never accept a prerelease (`-alpha`, `-beta`, `-rc`, `-canary`, `-dev`) because a dist-tag such as `latest` points to it; check `npm view <pkg> dist-tags` when in doubt.

## Upgrades

Renovate manages updates. Each starter has a self-contained `renovate.json` (no remote presets; [ADR-0001](../adr/0001-polyrepo-and-standards-as-reference.md)) with this policy:

| Policy                | Setting                                                                                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Base preset           | `config:recommended`                                                                                                                                                                       |
| Supply-chain delay    | `minimumReleaseAge: "3 days"` for all updates (security updates exempt)                                                                                                                    |
| Schedule              | Weekly, outside working hours; lockfile maintenance monthly                                                                                                                                |
| Semantic commits      | `fix(deps)` for runtime dependencies, `chore(deps)` for dev dependencies, so releases reflect runtime changes                                                                              |
| Automerge             | Only dev dependency patch and minor updates with passing CI. Never runtime majors                                                                                                          |
| GitHub Actions        | Pinned to full commit SHA with version comment; Renovate updates digests                                                                                                                   |
| Grouping              | Framework families are grouped and move together: `@nestjs/*`; `next` with `eslint-config-next`; `prisma`, `@prisma/*`; `typescript-eslint` packages; `@react-navigation/*`; `@tanstack/*` |
| Expo-managed packages | **Disabled in Renovate.** Upgraded only through an Expo SDK upgrade (`npx expo install expo@^NN --fix`), because their versions are dictated by the SDK                                    |
| TypeScript            | `allowedVersions: "<6.1.0"` ([ADR-0004](../adr/0004-typescript-6-0-until-ecosystem-supports-7.md))                                                                                         |
| Prisma                | Grouped; constrained to the stable major selected at Phase 3 start ([ADR-0008](../adr/0008-prisma-stable-releases-only.md))                                                                |

Major upgrades of a framework (Expo SDK, Next.js, NestJS, Prisma) are planned work: read the official migration guide, re-verify the [compatibility baseline](../compatibility/2026-12-baseline.md), and update affected ADRs.

## Vulnerabilities

- CI runs `npm audit --omit=dev --audit-level=high` and `npm audit signatures`. A finding fails the build unless an issue documents why it does not apply and when it will be resolved.
- Dependabot alerts or Renovate vulnerability alerts are enabled on GitHub (both free).
- When an advisory has no patched version reachable through the dependency chain, do not force an out-of-range version with `overrides` or a downgrade. Record the advisory, the chain, whether the vulnerable code path is reachable, and the residual risk in the repository's compatibility or progress record, and re-check on every Renovate run.
- Dev-only advisories do not fail `npm audit --omit=dev` but are still recorded.

## Removal

Unused dependencies are removed in the same PR that removes their last use. The optional module manifest lists the packages each module owns so that module removal also removes its packages.
