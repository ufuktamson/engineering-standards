# Architecture Decision Records

ADRs record decisions that are expensive to reverse or that someone will later ask "why?" about. Minor implementation details do not need an ADR.

## Rules

- File name `NNNN-kebab-case-title.md`, numbered sequentially, from [template.md](template.md).
- Statuses: `Proposed`, `Accepted`, `Superseded by ADR-NNNN`, `Deprecated`.
- Once committed, ADRs are append-only: change a decision with a new ADR and update only the old one's status line. (The Phase 0 ADRs were revised in place before the first commit to close review findings.)
- Ecosystem ADRs live here. Each starter keeps its own `docs/adr/` for repository-specific decisions.
- An ADR that changes an [approved decision](0002-approved-technology-baseline.md) stays `Proposed` until the owner accepts it.

## Index

ADR-0013 supersedes the client-generation steps in ADR-0007 while the TypeScript compatibility
exception applies. Keep following ADR-0007 for server generation and the vendored contract flow.

| ADR                                                                                        | Title                                                                        | Status                       |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- | ---------------------------- |
| [0001](0001-polyrepo-and-standards-as-reference.md)                                        | Polyrepo with self-contained starters; standards as reference only           | Accepted                     |
| [0002](0002-approved-technology-baseline.md)                                               | Approved technology baseline (including owner confirmations)                 | Accepted                     |
| [0003](0003-node-26-lts-baseline.md)                                                       | Node.js 26 LTS as the runtime baseline                                       | Accepted                     |
| [0004](0004-typescript-6-0-until-ecosystem-supports-7.md)                                  | TypeScript 6.0.x until the toolchain supports 7.x                            | Accepted                     |
| [0005](0005-feature-oriented-architecture-and-module-boundaries.md)                        | Feature-oriented architecture, core and optional modules, profiles           | Accepted                     |
| [0006](0006-react-native-bare-with-reproducible-native-directories.md)                     | React Native bare workflow with reproducible native directories              | Accepted                     |
| [0007](0007-openapi-contract-flow.md)                                                      | OpenAPI contract flow: server-generated document, types-only clients         | Accepted                     |
| [0008](0008-prisma-stable-releases-only.md)                                                | Prisma stable releases only                                                  | Accepted; version at Phase 3 |
| [0009](0009-nestjs-12-esm-and-test-runner.md)                                              | NestJS 12 ESM and the test runner                                            | Accepted; runner at Phase 3  |
| [0010](0010-agents-md-as-primary-agent-contract.md)                                        | AGENTS.md as the primary agent contract                                      | Accepted                     |
| [0011](0011-project-generation-and-initialization.md)                                      | Project generation via templates plus staged in-repo initialization          | Accepted                     |
| [0012](0012-release-strategy.md)                                                           | Release strategy; release tooling deferred to Phase 5                        | Accepted                     |
| [0013](0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md) | Hand-written contract types until `openapi-typescript` supports TypeScript 6 | Accepted                     |
| [0014](0014-react-native-eslint-config-without-eslint-config-expo.md)                      | React Native ESLint configuration without `eslint-config-expo`               | Accepted                     |
| [0015](0015-nextjs-eslint-config-without-eslint-config-next.md)                            | Next.js ESLint configuration without `eslint-config-next`                    | Proposed                     |
| [0016](0016-shared-auth-password-minimum.md)                                               | Shared minimum for new passwords                                             | Accepted                     |
| [0017](0017-fullstack-starter-composes-pinned-starters.md)                                 | The full-stack starter composes pinned starter commits                       | Accepted                     |
