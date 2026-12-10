# ADR-0015: Next.js ESLint configuration without `eslint-config-next`

- Status: Accepted (owner approval, 2026-12-11)
- Date: 2026-12-10
- Scope: nextjs-starter

## Context

[engineering-conventions.md](../standards/engineering-conventions.md) uses the framework's official
ESLint config, and the approved baseline uses ESLint 10. On 2026-12-10 (`npm view <package>
peerDependencies dependencies`):

- `eslint-config-next@16.5.1` accepts `eslint >=9.0.0`. It depends on `eslint-plugin-react@^7.37.0`,
  `eslint-plugin-import@^2.32.0` and `eslint-plugin-jsx-a11y@^6.10.0`.
- The latest stable releases of those three plugins (7.37.5, 2.32.0, 6.10.2) declare `eslint`
  peers that stop at `^9.7` or `^9`.
- `@next/eslint-plugin-next@16.5.1` (the Next.js rules themselves) has no `eslint` peer.
- `eslint-plugin-react-hooks@7.1.1` accepts `^10.0.0`.

The owner's Phase 2 instruction is to resolve the conflict the way
[ADR-0014](0014-react-native-eslint-config-without-eslint-config-expo.md) did for React Native.

## Decision

`nextjs-starter` composes:

- `@eslint/js` recommended.
- `typescript-eslint` `strictTypeChecked` and `stylisticTypeChecked`.
- `@next/eslint-plugin-next` `recommended` and `core-web-vitals`, used directly.
- `eslint-plugin-react-hooks` recommended (including React Compiler checks).
- `eslint-config-prettier`.
- Repository rules for layer boundaries and environment access.

The Playwright suite uses axe (`@axe-core/playwright`) on every rendered example page. The
starter records the decision and its static coverage limits in its own ADR.

## Alternatives considered

- ESLint 9: contradicts the approved baseline.
- `--legacy-peer-deps` or npm `overrides` of peer ranges: forbidden by the dependency policy.
- `eslint-config-next` with peer warnings: installs plugins outside their declared support.

## Consequences

The wrapper's static React (including JSX keys), import (ordering and resolution), and JSX
accessibility checks are absent. The direct plugin preserves the Next.js recommended and Core
Web Vitals rules. React Hooks, strict TypeScript, the production build and the project boundary
rule cover their respective correctness and import checks. Axe checks rendered accessibility.
The independent review reproduced the peer conflict with a strict npm dry run and found 22 active
Next.js rules. Revisit the wrapper after its dependency tree supports ESLint 10.
