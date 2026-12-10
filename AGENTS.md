# AGENTS.md — engineering-standards

Primary contract for AI coding agents and humans in this repository. `CLAUDE.md` imports it.

## What this repository is

The reference for Tamson Starter Kits: standards, architecture blueprints, ADRs, compatibility evidence, roadmap and progress. Documentation plus a small validation toolchain. It is never a runtime or build-time dependency of a starter ([ADR-0001](docs/adr/0001-polyrepo-and-standards-as-reference.md)).

## Discovery order

1. This file, then [PROGRESS.md](PROGRESS.md) for the current phase and blockers.
2. [docs/README.md](docs/README.md): which document owns which topic.
3. The owning document for the task, then the ADRs it links to.

Do not scan `node_modules/` or `.git/`.

## Commands

| Command               | Purpose                                                      |
| --------------------- | ------------------------------------------------------------ |
| `npm ci`              | Install the pinned validation toolchain locally              |
| `npm run validate`    | All gates: formatting, Markdown lint, internal links/anchors |
| `npm run format`      | Apply Prettier formatting                                    |
| `npm run lint:md`     | Markdown lint only                                           |
| `npm run check:links` | Relative links and anchors only                              |

## Rules

- **Approved decisions** are listed in [ADR-0002](docs/adr/0002-approved-technology-baseline.md). Never change one silently: write a `Proposed` ADR with evidence and stop for human review.
- **One owner per topic.** Check [docs/README.md](docs/README.md) before adding content; link instead of restating.
- **Evidence over assertion.** Versions and compatibility claims cite the command or official source and the date. Unverified statements are labeled as assumptions. No production-readiness, security-guarantee, performance or productivity claims without verifiable evidence.
- **Never select prerelease packages** because an npm `latest` tag points to them.
- **ADRs:** once committed, append-only; supersede with a new ADR.
- Keep [PROGRESS.md](PROGRESS.md) current. English only. Relative links.

## Commits, boundaries and done

- Workflow, Git checkpoint policy, stop-and-ask rules, agent boundaries and the Definition of Done: [docs/process/development-workflow.md](docs/process/development-workflow.md).
- Local checkpoint commits are allowed when the human's task asks for them. Never push, create remotes, tag, publish, install global tools, change home-directory permissions, or read credentials.
- Done means the Definition of Done holds and `npm run validate` passes.
