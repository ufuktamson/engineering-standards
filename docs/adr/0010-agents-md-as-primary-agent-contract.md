# ADR-0010: AGENTS.md as the primary agent contract

- Status: Accepted
- Date: 2026-12-10
- Scope: ecosystem

## Context

Several AI coding agents work on these repositories. `AGENTS.md` is a vendor-neutral convention read by multiple agents. Claude Code reads `CLAUDE.md` and supports importing other files with `@path` syntax. Duplicating rules across the two files would let them drift.

## Decision

- `AGENTS.md` at the repository root is the single agent contract in every repository. It is the operational summary of [development-workflow.md](../process/development-workflow.md) and templated in [templates/AGENTS.md](../../templates/AGENTS.md).
- `CLAUDE.md` contains only `@AGENTS.md` plus, at most, Claude-specific operational notes that do not restate or contradict any rule.
- Deep detail lives in `docs/`. `AGENTS.md` links to it instead of inlining it, so the contract stays short enough to be read in full every session (target: under 200 lines).
- Agent-facing commands in `AGENTS.md` must exist in `package.json` and are verified by the independent review.

## Alternatives considered

- **Separate full contracts per agent vendor:** guaranteed drift.
- **Contract only in `docs/`:** agents do not reliably discover it.

## Consequences

When a vendor adds a new file convention, the new file imports or links to `AGENTS.md` instead of copying it.
