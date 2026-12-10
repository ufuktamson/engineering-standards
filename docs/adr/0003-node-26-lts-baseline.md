# ADR-0003: Node.js 26 LTS as the runtime baseline

- Status: Accepted
- Date: 2026-12-10
- Scope: ecosystem

## Context

Verified 2026-12-10 ([compatibility baseline](../compatibility/2026-12-baseline.md#runtime)):

- Node 26 "Lithium" is Active LTS (since 2026-10-28, end of life 2029-04-30). Its latest release is 26.15.0, a security release dated 2026-12-07.
- Node 24 "Krypton" is Maintenance LTS (end of life 2028-04-30).
- `semantic-release` 26 requires Node `>=26.13`.
- Expo 58, React Native 0.88, Next.js 16.5, NestJS 12, Prisma 7.10, Vitest 5 and ESLint 10 declare engines that include Node 26.

The owner confirmed "Node.js 26 LTS, compatible security-patched release".

## Decision

- Starters target Node 26 LTS. `.nvmrc` contains `26`; CI uses `node-version-file: .nvmrc` (which resolves to the latest 26.x); Docker images use the `node:26` family.
- `package.json` `engines.node` is `>=X <27`, where X is the latest 26.x security release when the phase starts (26.15.0 as of 2026-12-10). `.npmrc` sets `engine-strict=true`. The floor is raised when a later security release fixes a vulnerability relevant to the starter.
- Only versions that CI tests are declared as supported. Node 24 is not declared.
- Move to the next LTS line within three months of it entering Active LTS (October 2027 for Node 28).

## Alternatives considered

- **Node 24:** in maintenance and unable to run current semantic-release.
- **An engines range covering 24 and 26:** claims support that CI does not verify.

## Consequences

- Developers need Node 26 locally. The development machine had 24.21.0 on 2026-12-10, so upgrading is a Phase 1 prerequisite (owner action).
- The `engineering-standards` documentation toolchain is lenient (`>=24.11`) because it only runs Prettier and markdownlint.
- Optional EAS Build images set their Node version in `eas.json`; checked when the EAS recipe is verified.
