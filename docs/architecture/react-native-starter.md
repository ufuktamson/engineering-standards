# Blueprint: react-native-starter

Versions: [compatibility baseline](../compatibility/2026-12-baseline.md#react-native-starter-expo-sdk-58). Implementation plan: [Phase 1 specification](../phases/phase-1-react-native-starter.md).

## Platform decisions

- Expo SDK 58 bare workflow, React Native 0.88, New Architecture, Hermes. Native directories are committed; in the starter they are reproducible from configuration, and in generated projects they are project-owned ([ADR-0006](../adr/0006-react-native-bare-with-reproducible-native-directories.md)).
- Expo Development Client for development builds. Expo Go is not a supported target.
- Local native builds (`npx expo run:ios`, `npx expo run:android`, Gradle, Xcode) are the primary path. EAS Build, Submit and Update are optional recipes, labeled unverified until a project runs them.
- Expo-managed package versions always come from `npx expo install`, never from npm `latest`.
- **The core app runs on a supported simulator or emulator without an API server, EAS account, paid service or production signing credentials.**

## Directory structure

```text
react-native-starter/
├── android/ ios/                 # committed; reproducible from config in the starter only
├── plugins/                      # local Expo config plugins (all native customization in the starter)
├── src/
│   ├── app/                      # composition root
│   │   ├── App.tsx               # provider tree
│   │   ├── navigation/           # root navigator, linking config, route types
│   │   └── features.ts           # the single registry of enabled features
│   ├── core/                     # infrastructure; never imports features or app
│   │   ├── config/               # Yup-validated config from static EXPO_PUBLIC_* references
│   │   ├── http/                 # Axios factory, AppError normalization, request hook point
│   │   ├── query/                # QueryClient factory and defaults
│   │   ├── storage/              # persistent key-value storage for non-sensitive data
│   │   ├── i18n/                 # i18next init, device language detection
│   │   ├── theme/                # tokens, light/dark/system, useTheme
│   │   ├── errors/               # AppError, root error boundary, reportError, logger
│   │   └── ui/                   # Screen, Text, Button, TextField
│   └── features/
│       ├── home/                 # core: landing screen
│       ├── settings/             # core: language and theme preferences
│       └── auth/                 # optional: sign-in, session, refresh, sign-out
├── contracts/openapi.json        # vendored reference auth contract (owned by auth)
├── e2e/                          # Maestro flows
├── scripts/                      # init-project.mjs and check-native-drift.mjs (setup-only), app-version.mjs, auth stub server
├── docs/                         # architecture.md, dependencies.md, modules/, adr/
├── app.config.ts  app.identity.json  starter.modules.json
├── AGENTS.md  CLAUDE.md  README.md  LICENSE
└── package.json  package-lock.json  tsconfig.json  eslint.config.mjs  jest.config.js
```

Feature internals (only the folders a feature needs): `index.ts` (public API), `screens/`, `components/`, `api/` (request functions and TanStack Query hooks), `store.ts` (Zustand, only for shared client state), `schemas.ts` (Yup), `i18n/en.json` and `i18n/tr.json`, co-located tests.

## State and data rules

| Kind of state                               | Tool                                                                                                                 | Rule                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server state                                | TanStack Query                                                                                                       | Never copied into Zustand; query keys per feature                                                                                                                                                                                                                                                         |
| Shared client state                         | Zustand                                                                                                              | One store per feature; persist only what must survive restarts                                                                                                                                                                                                                                            |
| Form state                                  | React Hook Form plus Yup                                                                                             | Schemas in the feature's `schemas.ts`                                                                                                                                                                                                                                                                     |
| Local UI state                              | `useState`                                                                                                           | Default choice                                                                                                                                                                                                                                                                                            |
| Secrets (refresh token)                     | Expo SecureStore                                                                                                     | Owned by the optional `auth` module; `WHEN_UNLOCKED_THIS_DEVICE_ONLY`                                                                                                                                                                                                                                     |
| Non-sensitive persisted state (preferences) | AsyncStorage (`@react-native-async-storage/async-storage`, Expo-managed: 2.2.0 for SDK 58) through Zustand `persist` | The splash screen stays visible until preferences are rehydrated, so there is no flash of wrong language or theme. **MMKV** (with `react-native-nitro-modules`) is adopted only if a demonstrated requirement appears, such as measured startup cost or a need for synchronous access, recorded in an ADR |

## Navigation

- React Navigation 7, static configuration API for typed routes. Without `auth`, the root stack shows the app directly; with `auth`, it switches between signed-in and signed-out groups.
- Features export screens; only `src/app/navigation/` assembles them.
- Deep links use the identity `scheme` (for example `<scheme>://settings`). Parameters are validated before use ([security.md](../standards/security.md#mobile)).

## Core versus optional matrix

| Capability                                                   | Core | Optional | Notes                                                                                                                                 |
| ------------------------------------------------------------ | :--: | :------: | ------------------------------------------------------------------------------------------------------------------------------------- |
| App shell, providers, root error boundary                    |  ✓   |          |                                                                                                                                       |
| Navigation with typed routes and deep links                  |  ✓   |          | Native stack; tabs only if a feature needs them                                                                                       |
| Config from static `EXPO_PUBLIC_*` references, Yup-validated |  ✓   |          | [environment configuration](../standards/environment-configuration.md#react-native-specifics)                                         |
| HTTP client (Axios), `AppError` normalization                |  ✓   |          | No API is called by core features                                                                                                     |
| TanStack Query                                               |  ✓   |          |                                                                                                                                       |
| Zustand plus AsyncStorage persistence                        |  ✓   |          | Preferences                                                                                                                           |
| i18n (i18next, react-i18next, expo-localization)             |  ✓   |          | English default, Turkish example                                                                                                      |
| Theme (light, dark, follow system)                           |  ✓   |          | No UI kit dependency                                                                                                                  |
| Reanimated (with react-native-worklets)                      |  ✓   |          | Approved; used for one real interaction in `settings`                                                                                 |
| Forms (React Hook Form, Yup)                                 |  ✓   |          |                                                                                                                                       |
| `home` and `settings` features                               |  ✓   |          |                                                                                                                                       |
| `auth` feature with SecureStore session and refresh          |      |    ✓     | Ships in v1.0; runs against a local stub server built from the [reference auth API](../standards/api-contracts.md#reference-auth-api) |
| EAS Build, Submit, Update recipes                            |      |    ✓     | Documentation only until verified; EAS ownership unset                                                                                |
| Crash and error reporting                                    |      |  Later   | `reportError` hook point; no vendor                                                                                                   |

## Core integrations

NetInfo feeds Query connectivity and AppState feeds focus. Queries retry transient failures
within the configured limit and resume on reconnection. Mutations execute once. Optional auth
cancels and removes the previous account’s queries on session change.

Gesture Handler wraps the navigator. Keyboard Controller keeps form fields visible. Use Expo
Image for cached images, a bundled font loaded with Expo Font while the splash is visible,
and SVG with static JSX paths. Use React Error Boundary as the single recovery boundary.
The local Home form and React Hook Form, the Yup resolver and Yup are core.

## Testing

Jest with `jest-expo` and React Native Testing Library for unit and component tests; Maestro for smoke flows. Rules: [testing.md](../standards/testing.md).
