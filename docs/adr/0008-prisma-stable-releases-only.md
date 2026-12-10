# ADR-0008: Prisma stable releases only

- Status: Accepted (owner confirmation 2026-12-10); version selected at Phase 3 start
- Date: 2026-12-10
- Scope: nestjs-starter

## Context

Verified 2026-12-10 ([compatibility baseline](../compatibility/2026-12-baseline.md#nestjs-starter)):

- The npm `latest` dist-tag of the `prisma` CLI points to `8.0.0-rc.42` (2026-12-08), while `@prisma/client` `latest` is `7.10.1`. A plain `npm install prisma @prisma/client` installs a mismatched release-candidate CLI and stable client.
- The official [release status page](https://www.prisma.io/docs/orm/release-status) states that Prisma ORM 8.0 final has not shipped and that release candidates contain breaking changes between versions. Prisma 7 receives maintenance after 8.0 final.
- Prisma 7.10.1 supports Node `^20.19 || ^22.12 || >=24.0` and uses driver adapters (`@prisma/adapter-pg` 7.10.1 for PostgreSQL).

The owner confirmed: stable Prisma releases only, no release candidates.

## Decision

- Install Prisma packages with explicit versions, never via a dist-tag. `prisma`, `@prisma/client` and `@prisma/adapter-pg` use the same exact version.
- At Phase 3 start, select the newest **stable** major. As of 2026-12-10 that is 7.10.x. If Prisma 8.0 is generally available by then with PostgreSQL support marked GA, prefer 8.x to avoid starting the template on the previous major; record the choice and evidence in this ADR's Phase 3 note.
- Renovate groups all Prisma packages and constrains them to the selected major.

## Consequences

The Phase 3 specification depends on this selection.
