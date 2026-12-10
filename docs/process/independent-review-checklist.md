# Independent review checklist

Used by an independent reviewer (a Codex session or any agent or human that did not author the work) at the end of every phase, and for any change touching security or architecture. The reviewer verifies claims instead of trusting them.

## Reviewer setup

- Work from a fresh session with no memory of the authoring session.
- Read: the phase's scope (prompt or specification), [ROADMAP.md](../../ROADMAP.md) exit criteria, [PROGRESS.md](../../PROGRESS.md), the repository's `AGENTS.md`.
- Same boundaries as the author: no pushes, commits, publishing, global installs, credential access or destructive commands.

## Output format

One findings list. Each finding has:

| Field          | Values                                                                                                                                          |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| ID             | `R-<phase>-<n>`, for example `R-0-3`                                                                                                            |
| Severity       | `blocker` (must fix before the phase closes and before any publication), `major` (fix in this phase), `minor` (fix or defer with owner), `note` |
| Location       | File and section or line                                                                                                                        |
| Finding        | What is wrong, with evidence (command output, quote, link)                                                                                      |
| Recommendation | Concrete fix                                                                                                                                    |

Finish with a verdict: **approve**, **approve with follow-ups** (no blockers), or **changes required**.

## A. Scope compliance

- [ ] Every requested deliverable exists in the repository (not only described).
- [ ] Nothing outside the phase scope was implemented (no implementation of later phases, no remotes, no pushes or publication; local checkpoint commits are allowed).
- [ ] Workspace boundaries were respected (only the project workspace was touched).

## B. Evidence verification

- [ ] Re-run a sample of at least 10 version and compatibility claims from the [compatibility baseline](../compatibility/2026-12-baseline.md) with `npm view` (including every claim that drives an ADR: TypeScript peer ranges, Prisma dist-tags, Expo SDK pinned versions, NestJS module type, semantic-release engines). Report any mismatch.
- [ ] Every "verified" statement names its method; every unverified statement is labeled as an assumption with the phase that will verify it.
- [ ] Reported validation results reproduce: run the documented validation command(s) and compare.
- [ ] No production-readiness or compliance claims without a verifiable check.

## C. Approved decisions

- [ ] Every row of [ADR-0002](../adr/0002-approved-technology-baseline.md) matches the original approved list, with no silent omissions or substitutions.
- [ ] Every deviation or tension is reported as a finding or a `Proposed` ADR with evidence, not silently resolved.
- [ ] Interpretations of "where justified" items (MMKV, Zustand and TanStack Query in Next.js, Axios versus fetch) have a written justification.

## D. Architecture quality

- [ ] Core versus optional placement follows the rule in [ADR-0005](../adr/0005-feature-oriented-architecture-and-module-boundaries.md); nothing in core requires credentials or paid services.
- [ ] No over-engineering: each abstraction, script and dependency has a stated purpose; flag anything speculative.
- [ ] No premature microservices or distributed patterns.
- [ ] Starters remain independent of each other and of this repository at runtime and build time.
- [ ] React Native identity and initialization concerns are complete: bundle identifier, application ID, namespace and package path, iOS target and scheme, display name, URL scheme, signing, EAS ownership.

## E. Security

- [ ] No secrets, tokens or credentials in any file (`git grep -nIiE "secret|token|password|api[_-]?key"` and inspect matches).
- [ ] Authentication design: refresh rotation with reuse detection, hashed refresh tokens, secure client storage, no tokens in browser JavaScript.
- [ ] CI design: least-privilege permissions, SHA-pinned actions, no `pull_request_target` with PR checkout, no untrusted input interpolation.

## F. Documentation quality

- [ ] `npm run validate` passes (formatting, Markdown lint, links).
- [ ] No topic is owned by two documents; no contradictions between documents (check especially Node version, TypeScript version, test runners, module lists).
- [ ] `AGENTS.md` is short, accurate, and its commands exist in `package.json`; `CLAUDE.md` only imports it.
- [ ] Documents are understandable without the authoring conversation.

## G. Next-phase readiness

- [ ] The next phase's specification is actionable: ordered milestones, concrete acceptance criteria with commands, and explicit preconditions and blockers.
- [ ] Open decisions are listed with the information a human needs to decide.

## Phase-specific additions

Add a section here when a phase needs extra checks. For Phase 1 the reviewer additionally re-runs, from a fresh clone of the latest checkpoint commit: the native drift safety checks (milestone 1.3), initialization into the minimal profile with a non-default identity and the recovery check (1.7), iOS and Android debug builds, Android release signing verification with certificate inspection (1.8), and the Maestro smoke flows (1.9), comparing results with `docs/verification.md`.
