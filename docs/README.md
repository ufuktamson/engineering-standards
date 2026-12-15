# Documentation index

Each topic has exactly one owning document. Link to the owner instead of restating its content.

## Architecture

| Document                                                        | Owns                                                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [ecosystem.md](architecture/ecosystem.md)                       | Repository topology, shared layering model, cross-cutting ownership             |
| [react-native-starter.md](architecture/react-native-starter.md) | React Native blueprint, structure, state rules, core/optional matrix            |
| [nextjs-starter.md](architecture/nextjs-starter.md)             | Next.js blueprint, data fetching rules, core/optional matrix                    |
| [nestjs-starter.md](architecture/nestjs-starter.md)             | NestJS blueprint, module rules, optional module ownership, core/optional matrix |

## Standards

| Document                                                                     | Owns                                                                             |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [developer-experience.md](standards/developer-experience.md)                 | First run, feature discovery, progressive disclosure and release synchronization |
| [engineering-conventions.md](standards/engineering-conventions.md)           | TypeScript, naming, code organization, Git conventions                           |
| [dependency-policy.md](standards/dependency-policy.md)                       | Dependency selection, stable-only rule, upgrades, Renovate, advisories           |
| [security.md](standards/security.md)                                         | Secrets, token policy, mobile, web and API security, supply chain                |
| [environment-configuration.md](standards/environment-configuration.md)       | Environment variables, validation, Expo static access                            |
| [logging-and-error-handling.md](standards/logging-and-error-handling.md)     | Error model, Problem Details envelope, logging, observability                    |
| [testing.md](standards/testing.md)                                           | Test levels, test integrity rules, coverage                                      |
| [ci-cd-and-release.md](standards/ci-cd-and-release.md)                       | Quality gates, workflows, mobile versioning                                      |
| [api-contracts.md](standards/api-contracts.md)                               | REST conventions, OpenAPI, the reference auth API and its concurrency rules      |
| [repository-and-documentation.md](standards/repository-and-documentation.md) | Required files per repository, documentation rules                               |

## Process

| Document                                                                   | Owns                                                                                             |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [development-workflow.md](process/development-workflow.md)                 | Discovery, feature workflow, Git checkpoints, stop-and-ask, agent boundaries, Definition of Done |
| [project-initialization.md](process/project-initialization.md)             | Initialization lifecycle, recovery, profiles, app identity rules, signing and accounts           |
| [independent-review-checklist.md](process/independent-review-checklist.md) | Independent review procedure and checklist                                                       |
| [cross-starter-integration.md](process/cross-starter-integration.md)       | Running the client starters against the real NestJS API                                          |

## Decisions, evidence and plans

- [adr/](adr/README.md): Architecture Decision Records, including the [approved technology baseline](adr/0002-approved-technology-baseline.md).
- [compatibility/2026-12-baseline.md](compatibility/2026-12-baseline.md): verified versions, local environment and advisories.
- [phases/phase-1-react-native-starter.md](phases/phase-1-react-native-starter.md): Phase 1 implementation specification.
- [phases/phase-4-integration-and-quality.md](phases/phase-4-integration-and-quality.md): Phase 4 scope, integration results and backlog closure.
- [phases/phase-6-create-tamson-app.md](phases/phase-6-create-tamson-app.md): Phase 6 CLI scope, generation evidence and open items.
- [ROADMAP.md](../ROADMAP.md) and [PROGRESS.md](../PROGRESS.md): plan and status.

## Templates

- [templates/AGENTS.md](../templates/AGENTS.md) and [templates/CLAUDE.md](../templates/CLAUDE.md): agent contract templates for starters.
- [adr/template.md](adr/template.md): ADR template.
