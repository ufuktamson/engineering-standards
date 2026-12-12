# Tamson Starter Kits: engineering-standards

> **Built for developers. Engineered for AI agents.**
> Stop rebuilding foundations. Start building products.

Tamson Starter Kits is a set of independent, open-source GitHub template repositories for starting TypeScript projects on a consistent foundation. This repository holds their shared engineering standards, architecture blueprints and decision records.

## What makes the starters different

The starters are meant to be more than a list of packages an assistant could install. Each property below must be demonstrated by evidence in the starter repositories, not claimed:

- **Verified, reproducible foundations:** pinned versions with recorded compatibility evidence, lockfiles, and builds and tests that actually ran.
- **Practical patterns:** configuration, errors, logging, authentication and testing patterns that real applications need, kept minimal.
- **Agent-ready repositories:** `AGENTS.md`, architecture notes and ADRs that let AI agents work without repeated explanations, backed by executable quality gates.
- **Consistent architecture:** one feature-oriented model across mobile, web and API.
- **Independent and modular:** each starter stands alone; optional modules are removable without residue.
- **Safe, repeatable initialization:** a new app identity and module selection in one validated, recoverable step.
- **Vendor-independent:** no mandatory paid accounts or hosted services.
- **Small maintenance surface:** every dependency has a written purpose.

## Repositories

| Repository              | Purpose                                                  | Phase |
| ----------------------- | -------------------------------------------------------- | ----- |
| `engineering-standards` | This repository: standards, blueprints, ADRs             | 0     |
| `react-native-starter`  | Expo bare workflow mobile app template                   | 1     |
| `nextjs-starter`        | Next.js App Router web app template                      | 2     |
| `nestjs-starter`        | NestJS modular-monolith REST API template                | 3     |
| `create-tamson-app`     | CLI that generates projects from tagged starter releases | 6–7   |
| `fullstack-starter`     | Integrated mobile, web and API starter                   | 8     |
| `tamson-starter-kits`   | Official website and documentation (GitHub Pages)        | 10    |

All are public repositories under the `ufuktamson` GitHub account. The documentation website is live at <https://ufuktamson.github.io/tamson-starter-kits/>. v0.1.0 was released on 2026-12-12: every repository is tagged `v0.1.0`, and [`create-tamson-app`](https://www.npmjs.com/package/create-tamson-app) is published on npm with provenance. Status: [PROGRESS.md](PROGRESS.md). Plan: [ROADMAP.md](ROADMAP.md).

## How this repository relates to the starters

- Each starter is self-contained: it builds, tests and runs without this repository.
- This repository is the reference that explains why and defines policy. Starters contain only the concrete rules they need and link here for rationale ([ADR-0001](docs/adr/0001-polyrepo-and-standards-as-reference.md)).

## Document map

Start with [docs/README.md](docs/README.md). Key entry points:

- [Approved technology baseline](docs/adr/0002-approved-technology-baseline.md)
- [Verified compatibility baseline (2026-12)](docs/compatibility/2026-12-baseline.md)
- [Development workflow and Definition of Done](docs/process/development-workflow.md)
- [Project initialization](docs/process/project-initialization.md)
- [Phase 1 specification: React Native starter](docs/phases/phase-1-react-native-starter.md)

## Working on this repository

Requirements: Node.js 26 LTS (see `.nvmrc`; this documentation toolchain also runs on Node 24.11+), npm.

```sh
npm ci
npm run validate
```

AI agents: read [AGENTS.md](AGENTS.md) first.

## License

[MIT](LICENSE) © Niyazi Ufuk Tamson
