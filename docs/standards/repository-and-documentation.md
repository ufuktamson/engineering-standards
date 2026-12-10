# Repository structure and documentation requirements

## Required files in every starter

From the first implementation milestone:

| File                                                                                     | Purpose                                                                                                                            |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                                                                              | What it is, prerequisites, quick start (clone to running app in under 10 commands), scripts table, link to `docs/`                 |
| `AGENTS.md`                                                                              | Operational agent contract ([template](../../templates/AGENTS.md), [ADR-0010](../adr/0010-agents-md-as-primary-agent-contract.md)) |
| `CLAUDE.md`                                                                              | `@AGENTS.md` import only ([template](../../templates/CLAUDE.md))                                                                   |
| `LICENSE`                                                                                | MIT, © Niyazi Ufuk Tamson (generated projects: the holder given at initialization)                                                 |
| `.nvmrc`, `.npmrc`, `.editorconfig`, `.gitignore`, `.prettierrc.json`, `.prettierignore` | Tooling configuration                                                                                                              |
| `.env.example`                                                                           | Every environment variable, placeholders only                                                                                      |
| `renovate.json`                                                                          | Self-contained Renovate configuration ([dependency-policy.md](dependency-policy.md#upgrades))                                      |
| `starter.modules.json`                                                                   | Optional module manifest ([ADR-0005](../adr/0005-feature-oriented-architecture-and-module-boundaries.md))                          |
| `.github/workflows/`                                                                     | At most two workflows ([ci-cd-and-release.md](ci-cd-and-release.md#workflows))                                                     |
| `docs/architecture.md`                                                                   | The repository's concrete architecture: directories, dependency rules, data flow, module list; links here for rationale            |
| `docs/dependencies.md`                                                                   | One row per direct dependency with its purpose                                                                                     |
| `docs/adr/`                                                                              | Repository-specific ADRs                                                                                                           |
| `docs/modules/<name>.md`                                                                 | One page per optional module: purpose, packages, environment variables, setup, removal                                             |
| `scripts/init-project.mjs`                                                               | Initialization ([project-initialization.md](../process/project-initialization.md)); setup-only, removed from generated projects    |

Added before public release (Phase 5), per the [open-source release criteria](../../ROADMAP.md#open-source-release-criteria):

| File                               | Purpose                                                                                                                                    |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `CONTRIBUTING.md`                  | How to propose changes, run the gates, add a dependency or ADR                                                                             |
| `SECURITY.md`                      | Private vulnerability reporting (GitHub private vulnerability reporting); supported version: latest release                                |
| `.github/ISSUE_TEMPLATE/`          | Bug report and feature request forms                                                                                                       |
| `.github/pull_request_template.md` | Three lines: summary, evidence (commands and results), and a link to the Definition of Done in `AGENTS.md`. It does not copy the checklist |
| `CHANGELOG.md`                     | One paragraph pointing to GitHub Releases                                                                                                  |

Starter-specific additions are defined in each blueprint (for example `contracts/`, `e2e/`, `plugins/`).

## Documentation rules

- **Ownership:** each topic has one owning document; others link to it. In starters, rationale lives in this repository and concrete instructions live in the starter.
- **Executable accuracy:** every command in a README or `AGENTS.md` exists and works; the independent review runs them.
- **Evidence:** version and compatibility claims cite their source and date. "Production-ready", security guarantees, performance figures and AI-productivity claims are not used without recorded, reproducible evidence. Specific verified properties are stated instead (for example "release APK and AAB signed with the configured upload key, verified with `apksigner`").
- **Freshness:** a change to behavior, commands, structure or configuration updates the affected documentation in the same commit.
- **Concision:** short sections, tables for reference material, relative links, no screenshots of text. Prefer extending an existing document over creating a new one.
- **Generated projects:** initialization rewrites the README for the new project and removes template-only documentation.
