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

## Phase 3 note (2026-12-11)

- **Selected:** Prisma **7.10.1**, the newest stable release. Prisma 8.0 final has not shipped; the `prisma` `latest` dist-tag still points to `8.0.0-rc.42`. `prisma`, `@prisma/client`, `@prisma/adapter-pg` and `@prisma/instrumentation` are pinned to exactly 7.10.1 in `nestjs-starter`.
- **Database:** PostgreSQL 18 (18.7). PostgreSQL 19 shipped on 2026-11-19, but Prisma ORM 7's supported-database list ends at 18. Renovate holds the `postgres` image below 19 and Prisma packages below 8.
- **Client:** the ESM `prisma-client` generator with the `@prisma/adapter-pg` driver adapter. The schema is split per owning module (`prisma/schema/*.prisma`), so initialization can remove a module's models and regenerate one baseline migration.
- **Advisory override:** `@prisma/config` 7.10.1 pins `effect` 3.20.0, which is affected by GHSA-7589-6fvf-x4pw (high). The starter overrides it to 3.22.6, the patched release on the same major line, for `@prisma/config` only. The CLI commands the starter uses and the Docker `migrate` image were verified with the override. The override is removed when a stable Prisma release depends on a fixed `effect`.
- Evidence: `nestjs-starter/docs/verification.md` and the [compatibility baseline](../compatibility/2026-12-baseline.md#phase-3-verification-2026-12-11).

## Phase 3 review decision

Retain Prisma 7.10.1 and the narrowly scoped `@prisma/config` override to `effect@3.22.6`.
Remove the override when a compatible stable Prisma version fixes its dependency. The accepted
moderate advisory exceptions remain recorded in the NestJS dependency ledger.
