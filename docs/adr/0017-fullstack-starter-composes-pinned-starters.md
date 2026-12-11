# ADR-0017: The full-stack starter composes pinned starter commits

- Status: Accepted
- Date: 2026-12-11
- Scope: ecosystem

## Context

The roadmap left open whether Phase 8 delivers a composition guide over the three starters or one
repository. The owner's Phase 8 brief asks for a sixth repository, `fullstack-starter`. It must
reuse the starters and their initializers without duplicating them. Generation must be
reproducible and transactional, and independent starter use must stay unchanged.
[ADR-0001](0001-polyrepo-and-standards-as-reference.md) rules out shared runtime packages, and
[ADR-0011](0011-project-generation-and-initialization.md) makes each starter own its
initialization.

## Decision

1. `fullstack-starter` is a template repository without app code. Its `stack.json` pins one full
   commit SHA of each starter. Its `npm run init` fetches exactly those commits into `apps/api`,
   `apps/web` and `apps/mobile`, then runs each starter's own initializer with inputs derived from
   one set of questions. Validation uses the fetched starters' own input rules.
2. Stack modules map to starter modules; sign-in is one stack module, so the three apps always
   agree on it. Every valid stack selection maps to a selection each starter's module matrix
   covers.
3. The generated project is one repository with three independent app folders, not npm
   workspaces. Each app's lockfile, engine check, native toolchain and gates stay as verified.
   Root scripts use Node.js built-ins only. They coordinate the API's port and the clients'
   API URLs, the Docker services and the processes.
4. Initialization is transactional at the stack level: root files change only after all three
   apps are initialized, and any failure removes `apps/` and restores the root files.
5. `create-tamson-app` gains a registry entry (`fullstack`) and no code path.

Details: `fullstack-starter` `docs/adr/0001-compose-pinned-starters-into-app-folders.md`.

## Alternatives considered

- **A composition guide only:** leaves ports, secrets and client URLs to each developer.
- **Vendored starter copies or Git submodules:** duplication and drift, or a lasting upstream
  link after generation (against ADR-0011 independence).
- **npm workspaces or a monorepo tool:** changes verified dependency trees and adds tooling.

## Consequences

The three starters remain usable on their own and unchanged. A starter fix reaches the
full-stack starter only when its pin moves, which requires a recorded generation. While the
starters are private and their latest commits are not pushed, generation needs local clones
(`TAMSON_STARTERS_SOURCE`), and the release gates of all three starters apply to the full stack.
