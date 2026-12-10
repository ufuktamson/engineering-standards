# ADR-0014: React Native ESLint configuration without `eslint-config-expo`

- Status: Proposed
- Date: 2026-12-10
- Scope: react-native-starter

## Context

[engineering-conventions.md](../standards/engineering-conventions.md) uses the framework's official
ESLint config (`eslint-config-expo`). The approved baseline uses ESLint 10. On 2026-12-10,
`eslint-config-expo` 58.0.4 accepted `eslint >=8.10`, but depends on `eslint-plugin-react` 7.37.5
(peer `eslint` up to `^9.7`) and `eslint-plugin-import` 2.32.0 (peer `eslint` up to `^9`), the
latest stable releases of both (`npm view <package> peerDependencies`).

## Decision

`react-native-starter` composes `@eslint/js` recommended, `typescript-eslint` `strictTypeChecked`
and `stylisticTypeChecked`, `eslint-plugin-react-hooks` recommended (including React Compiler
checks) and `eslint-config-prettier`, plus repository rules for layer boundaries and
`EXPO_PUBLIC_*` access that replace `eslint-plugin-expo`'s environment-variable rules. Recorded in
the starter's ADR-0004.

## Alternatives considered

- ESLint 9: contradicts the approved baseline.
- `--legacy-peer-deps`: forbidden by the dependency policy.

## Consequences

React-specific rules from `eslint-plugin-react` (JSX key checks and similar) are not active;
TypeScript and React Hooks rules cover most of them. Revisit when both plugins support ESLint 10,
then supersede this ADR.
