# Engineering conventions

Applies to all starters and to projects generated from them. Rules that tooling can enforce are enforced by tooling; this document states the rule once and names the enforcing tool.

## TypeScript

| Rule                                                                                                                                                                                                                   | Enforcement                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `strict: true`, plus `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, `exactOptionalPropertyTypes` where the framework's types allow it (document exceptions in the starter's tsconfig) | `tsc --noEmit` in CI                            |
| No `any`. Use `unknown` and narrow. A justified exception needs an inline `// eslint-disable-next-line` with a reason                                                                                                  | `@typescript-eslint/no-explicit-any`            |
| No non-null assertions (`!`) except in tests                                                                                                                                                                           | `@typescript-eslint/no-non-null-assertion`      |
| No floating promises                                                                                                                                                                                                   | `@typescript-eslint/no-floating-promises`       |
| Type-only imports use `import type`                                                                                                                                                                                    | `@typescript-eslint/consistent-type-imports`    |
| Validate all external input at the boundary (HTTP, env, storage, deep links, route params) and derive types from the schema                                                                                            | Review                                          |
| No enums; use `as const` objects and union types. NestJS DTO decorators that require enums for Swagger are the exception                                                                                               | Review                                          |
| Prefer named exports. Default exports only where a framework requires them (Next.js pages and layouts, Expo entry)                                                                                                     | `import/no-default-export` is not added; review |

ESLint uses flat config with the `typescript-eslint` `strictTypeChecked` and `stylisticTypeChecked`
presets. React Native uses the custom configuration approved in
[ADR-0014](../adr/0014-react-native-eslint-config-without-eslint-config-expo.md). Next.js uses
the direct Next.js and React Hooks plugins under
[ADR-0015](../adr/0015-nextjs-eslint-config-without-eslint-config-next.md).
Prettier owns formatting, with overlapping ESLint rules disabled by
`eslint-config-prettier`.

Prettier settings (identical in every repository): defaults plus `"singleQuote": true`.

## Naming

| Element                           | Convention                                                                                            | Example                                   |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Files and directories             | kebab-case; React components in PascalCase files only where the framework expects it                  | `secure-storage.ts`, `SettingsScreen.tsx` |
| React components, classes, types  | PascalCase                                                                                            | `SignInForm`, `AppError`                  |
| Functions, variables              | camelCase                                                                                             | `refreshSession`                          |
| Constants that are truly constant | UPPER_SNAKE_CASE                                                                                      | `MAX_RETRY_COUNT`                         |
| Hooks                             | `use` prefix                                                                                          | `useSession`                              |
| Zustand stores                    | `use<Name>Store`                                                                                      | `usePreferencesStore`                     |
| Tests                             | `<subject>.test.ts(x)` for Jest/Vitest clients, `<subject>.spec.ts` for NestJS (framework convention) |                                           |
| Environment variables             | UPPER_SNAKE_CASE with framework prefix where needed                                                   | `EXPO_PUBLIC_API_URL`                     |
| Translation keys                  | `feature.screen.element` in the feature's namespace                                                   | `auth.signIn.submit`                      |

## Code organization

- Feature-oriented layout and dependency direction: [ADR-0005](../adr/0005-feature-oriented-architecture-and-module-boundaries.md).
- Co-locate tests, schemas, translations and styles with the code they belong to.
- A file exports one main thing. Split files that exceed roughly 300 lines or mix responsibilities.
- Comments explain _why_, not _what_. Every `TODO` references an issue (`TODO(#123): …`).
- No dead code, commented-out code, or unused exports in the starters.

## Error handling in code

- Throw `Error` subclasses, never strings or plain objects.
- Catch only where you can handle, translate or add context; otherwise let errors propagate to the boundary that reports them. Details: [logging-and-error-handling.md](logging-and-error-handling.md).

## Git

- Default branch `main`. Commit messages (and, from Phase 5, squash-merged PR titles) follow Conventional Commits: `type(scope): summary`. Types: `feat`, `fix`, `perf`, `refactor`, `docs`, `test`, `build`, `ci`, `chore`, `revert`. Breaking changes use `!` or a `BREAKING CHANGE:` footer. Release impact: [ADR-0012](../adr/0012-release-strategy.md).
- Local checkpoint commits during implementation: [development workflow](../process/development-workflow.md#git-checkpoints-and-review-gates).
- From Phase 5: `main` protected, branch names `<type>/<short-description>`, one logical change per PR.
- Generated files (lockfile, OpenAPI document and types, native directories in the starter) are committed together with the change that caused them.
- Never commit secrets, `.env` files, keystores, provisioning profiles or build output. Each starter's `.gitignore` covers these.

## Editor settings

Every repository has `.editorconfig` (UTF-8, LF, two-space indent, final newline) and `.nvmrc`.
