# Phase 1 specification: react-native-starter

Blueprint: [react-native-starter.md](../architecture/react-native-starter.md). Versions and local prerequisites: [compatibility baseline](../compatibility/2026-12-baseline.md#react-native-starter-expo-sdk-58). Status: [PROGRESS.md](../../PROGRESS.md).

## Goal

A GitHub template repository that a developer can clone, initialize with their own app identity, and run on an iOS simulator and an Android emulator within minutes. It must be backed by real builds, honest tests and concise agent documentation. **The core app runs without an API server, EAS account, paid service or production signing credentials.**

## Decisions already made

All architectural choices are settled; implementation needs no further planning. Owner-confirmed points: English default and Turkish example locale; optional `auth` ships in v1.0; one app identity per platform with no per-environment IDs; AsyncStorage for preferences, with MMKV only on demonstrated need; Jest; stable releases only ([ADR-0002](../adr/0002-approved-technology-baseline.md)).

[ADR-0013](../adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md)
allows hand-written OpenAPI types with drift tests until the generator supports TypeScript 6.
The [React Native blueprint](../architecture/react-native-starter.md#core-integrations) lists the
approved core additions. Fresh minimal-profile verification must prove that the local Home form
works with auth removed and that the form packages remain installed.

## Prerequisites

Reported separately; owner actions are not performed by agents.

| ID  | Prerequisite                                                                                                                                    | Needed by | Status on 2026-12-10                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------------------------------- |
| P1  | Phase 0 committed locally                                                                                                                       | 1.1       | Done when PROGRESS.md says so           |
| P2  | **Node.js** 26 LTS, at least 26.15.0                                                                                                            | 1.1       | Missing (24.21.0 installed)             |
| P3  | **npm cache** writable (`~/.npm` ownership fixed by the owner), or every npm command run with `npm_config_cache=<disposable dir>`               | 1.1       | Broken (`EACCES`); workaround available |
| P4  | **Android SDK** Platform android-37 and Build-Tools 37.0.0 (Android Studio SDK Manager)                                                         | 1.2       | Missing                                 |
| P5  | **Android NDK** 27.1.12297006                                                                                                                   | 1.2       | Installed                               |
| P6  | Xcode 26.4+ with an iOS 16.4+ simulator runtime                                                                                                 | 1.2       | Installed (Xcode 27.2, iOS 27.0)        |
| P7  | **Maestro CLI**                                                                                                                                 | 1.9       | Missing                                 |
| P8  | Versions re-verified (`npm view expo dist-tags`, SDK bundled modules, Expo changelog); baseline updated if anything moved, stable releases only | 1.1       | At phase start                          |

Gradle may offer to download missing SDK packages automatically. Do not rely on that: missing SDK packages are an owner action, and the build log is recorded either way.

## Working rules for this phase

- Local checkpoint commits at the end of every milestone (Conventional Commits), so clean-clone, drift and initialization checks have a committed baseline ([development workflow](../process/development-workflow.md#git-checkpoints-and-review-gates)).
- Every acceptance check records the command, the environment (simulator/emulator, versions) and the real result in `docs/verification.md` in the starter. A check that was not run is recorded as not run.
- No Android or iOS readiness is claimed before the corresponding build succeeds.

## Milestones

### 1.1 Pinned scaffold and repository bootstrap

- Create `~/starter-kit-ecosystem/react-native-starter` with `npx create-expo-app@5.0.0 --template expo-template-bare-minimum@58.0.38` (verify flag syntax, A-RN3); `git init -b main`.
- TypeScript `~6.0.3` strict (`index.ts`, `src/app/App.tsx`, `tsconfig.json` extending `expo/tsconfig.base`); ESLint flat config (see [ADR-0014](../adr/0014-react-native-eslint-config-without-eslint-config-expo.md)); Prettier; `.editorconfig`; `.nvmrc` `26`; `.npmrc` `engine-strict=true`; `engines` per [ADR-0003](../adr/0003-node-26-lts-baseline.md); `.gitignore` per [security.md](../standards/security.md#secrets).
- Install `expo-dev-client` with `npx expo install`.
- Scripts: `start`, `ios`, `android`, `lint`, `format`, `format:check`, `typecheck`, `test`, `test:watch`, `test:coverage`, `test:e2e`, `validate`.
- `README.md`, `AGENTS.md` and `CLAUDE.md` from the [templates](../../templates/AGENTS.md), `LICENSE`, `docs/architecture.md`, `docs/dependencies.md`, `docs/verification.md`, `docs/adr/`.

Acceptance: `npm ci && npm run validate` passes; first checkpoint commit.

### 1.2 iOS and Android debug development builds

- `npx expo run:ios` on an iOS 27 simulator and `npx expo run:android` on the API 36.1 emulator, both with the development client.

Acceptance: both apps install and launch, and Metro reload works. `docs/verification.md` records the Xcode, Gradle, AGP, compileSdk, build-tools and NDK versions reported by the builds, confirming or correcting the baseline (compileSdk 37, targetSdk 36, build-tools 37.0.0, NDK 27.1.12297006).

### 1.3 App identity and initialization safety

- `app.identity.json` plus `app.config.ts` reading it ([identity](../process/project-initialization.md#react-native-app-identity)); default identity `ReactNativeStarter` / `com.example.reactnativestarter`, scheme `reactnativestarter`; EAS fields `null`. Regenerate native directories once in the starter and commit; resolve A-RN6.
- `scripts/check-native-drift.mjs` (`npm run check:native`) as specified in [ADR-0006](../adr/0006-react-native-bare-with-reproducible-native-directories.md): disposable worktree of `HEAD`, never touches the working tree, reports added, deleted, modified and untracked paths.

Acceptance (each check records `git status` and SHA-256 checksums of `ios/` and `android/` before and after; they must be identical):

1. On a clean committed tree the check passes twice in a row (A-RN2).
2. An **untracked** custom file (for example `android/app/src/main/java/<package path>/CustomModule.kt`) and an **uncommitted edit** to `ios/<name>/AppDelegate.swift`: the check warns with both paths, and both files are byte-identical afterwards.
3. A **committed** hand edit, a committed extra native file and a committed deletion of a generated file: the check fails and names each path as modified, deleted-by-regeneration or added-by-regeneration. The working tree is unchanged.
4. The disposable worktree is gone after a passing run and after a failing run (`git worktree list` shows only the main tree).

### 1.4 Core infrastructure

Implement `src/core` per the blueprint, with tests for each part:

- `config`: Yup schema over static references (`process.env.EXPO_PUBLIC_APP_ENV`); ESLint forbids other `process.env` access ([environment configuration](../standards/environment-configuration.md#react-native-specifics)).
- `http`: Axios factory, timeout, `x-request-id`, `AppError` normalization, a request hook point used by `auth` without core importing it.
- `query`: QueryClient factory (no retries on 4xx; focus manager wired to `AppState`).
- `storage`: typed key-value wrapper over AsyncStorage 2.2.0 (`npx expo install`); Zustand `persist` adapter; splash screen held until rehydration.
- `i18n`: i18next, react-i18next, expo-localization; English default and Turkish; per-feature namespaces.
- `theme`: tokens, light, dark and follow-system.
- `errors`: root error boundary with recovery screen, `reportError`, `logger`.
- `ui`: `Screen`, `Text`, `Button`, `TextField` with accessibility roles and labels.
- Navigation: React Navigation 7 static API, typed routes, linking with the identity scheme.

Acceptance: `npm run validate` passes; the app launches to `home` on both platforms with no API server running and no `.env` file.

### 1.5 Settings feature

Language (follow system, English, Turkish) and theme (follow system, light, dark) preferences in a Zustand store persisted with AsyncStorage; one real Reanimated interaction (for example the theme selector indicator); reachable by deep link `<scheme>://settings`.

Acceptance: RNTL tests prove that switching language re-renders translated text, that theme changes apply, and that preferences survive store rehydration. Verified manually on both platforms that preferences survive an app restart.

### 1.6 Optional authentication against a local stub

- Vendor `contracts/openapi.json` for the [reference auth API](../standards/api-contracts.md#reference-auth-api). Hand-write the request, response and error-code types and check them against the vendored contract in Jest, as required by [ADR-0013](../adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md).
- `scripts/auth-stub-server.mjs`: Node.js `http` only, no dependencies; implements the contract, including rotation, the superseded grace window, reuse revocation and `revokeSession`. Development and test use only; never bundled.
- `auth` feature: sign-in (React Hook Form plus Yup), registration hidden on `404`, session (access token in memory, refresh token in SecureStore, A-RN8), single-flight refresh, one retry boundary, sign-out via `POST /v1/auth/sessions/revoke`, signed-in and signed-out navigation groups. `EXPO_PUBLIC_API_URL` is validated only by this module.
- `starter.modules.json` entry and `docs/modules/auth.md`.

Acceptance: tests cover sign-in success, invalid credentials, concurrent `401 ACCESS_TOKEN_INVALID` responses causing exactly one refresh, the original request retried once, `REFRESH_TOKEN_SUPERSEDED` and `REFRESH_TOKEN_REUSED` handling, refresh timeout not retried blindly, and sign-out revoking. Manual sign-in and sign-out against the stub on both platforms.

### 1.7 Initialization script and minimal profile

`scripts/init-project.mjs` implementing the [lifecycle](../process/project-initialization.md#lifecycle), with unit tests for every [identity rule](../process/project-initialization.md#identity-validation-rules). Unit tests must include rejected values: `com.example.app`, `com.acme.my_app`, `com.acme.my-app`, `com.acme.new`, `acme`, `com.1acme`.

Acceptance, on a fresh clone of the latest checkpoint commit, initializing with `name` `AcmeField`, `displayName` `Açık Saha` (non-ASCII), `com.acme.field` on both platforms, scheme `acmefield`, `auth` removed:

1. `npm run validate` passes. iOS and Android debug builds succeed and show "Açık Saha" on the home screen.
2. The native projects contain the new identity: `PRODUCT_BUNDLE_IDENTIFIER`, `applicationId` and `namespace`, Kotlin `package` declarations, directory path `com/acme/field/`, iOS target, project and scheme `AcmeField`, URL scheme in `Info.plist` and `AndroidManifest.xml`, display name in `Info.plist` and `strings.xml`. No `reactnativestarter` or `com.example` strings remain outside Git history.
3. `acmefield://settings` opens settings on both platforms (`xcrun simctl openurl`, `adb shell am start -a android.intent.action.VIEW -d`).
4. No residue from `auth`: its directories, `contracts/`, `expo-secure-store`, the stub server, `EXPO_PUBLIC_API_URL` and its docs are absent from files, `package.json` and `package-lock.json`.
5. `.starter-kit.json` records profile `minimal`. The init script, the drift check and its CI job are absent, and nothing in the project runs `prebuild --clean`.
6. Recovery: on another fresh clone, commit a deliberate lint error and run init. It fails at step 6 and `git status` is clean afterwards. Revert the commit, re-run, and it succeeds.
7. Safety: init refuses on a tree with an untracked native file, and the file is unchanged.

### 1.8 Android release signing verification

- A config plugin replaces the template's debug signing of release builds: the keystore path, alias and passwords come from Gradle properties or environment variables, and a check fails any release build whose signing configuration resolves to the debug keystore.

Acceptance (both the full and minimal profiles):

1. Without credentials, `./gradlew assembleRelease` and `./gradlew bundleRelease` both fail with a message naming the missing properties.
2. Generate a disposable test keystore with `keytool -genkeypair` in a temporary directory outside the repository and pass it through environment variables. Both tasks then succeed.
3. Inspect the certificates: `apksigner verify --print-certs` on the APK and `keytool -printcert -jarfile` on the AAB. The SHA-256 fingerprint equals the disposable key's and differs from the debug keystore's (`keytool -list -v -keystore android/app/debug.keystore`).
4. Delete the disposable keystore. `git status` shows no keystore or credential file.

EAS fields stay `null`. iOS release signing is out of scope (requires an Apple account); iOS is verified with simulator debug builds.

### 1.9 Tests and Maestro smoke flows

- Coverage thresholds per [testing.md](../standards/testing.md#coverage).
- Maestro flows in `e2e/`: launch smoke; settings change that persists across an app restart; deep link to settings; sign-in and sign-out against the stub (full profile only).

Acceptance: `npm run test:coverage` passes; `npm run test:e2e` passes on an iOS simulator and the Android emulator, with outputs recorded.

### 1.10 CI and Renovate

`ci.yml` and `mobile.yml` as defined in [ci-cd-and-release.md](../standards/ci-cd-and-release.md#workflows); `renovate.json` per the [dependency policy](../standards/dependency-policy.md#upgrades), with Expo-managed packages disabled.

Acceptance: `actionlint` passes; `renovate-config-validator` passes; every job's commands have been run locally where possible. Workflows are recorded as not yet run on GitHub (no remote until Phase 5).

### 1.11 Documentation, optional EAS recipe and independent review

- Concise README with a quick start (time from clone to running app measured on the review machine); `AGENTS.md` commands verified; `docs/architecture.md`, `docs/dependencies.md`, `docs/modules/auth.md`; ADRs for repository-specific choices (navigation static API, AsyncStorage, the stub server).
- `docs/modules/eas.md`: EAS Build, Submit and Update as **optional, unverified recipes** (`eas.json` example, ownership guidance, `runtimeVersion` policy). No EAS package in core; no `eas.json` committed until verified.
- Independent final review with the [checklist](../process/independent-review-checklist.md) and its Phase 1 additions.

## Phase 1 Definition of Done

- Every milestone acceptance check has passed, with evidence in `docs/verification.md`.
- The [Definition of Done](../process/development-workflow.md#definition-of-done) holds.
- Independent review approved, with findings closed or deferred with an owner. No public release (that is Phase 5).

## Risks

| Risk                                              | Mitigation                                                                                                            |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Prebuild output not deterministic (A-RN2)         | Narrow the drift check to identity and key settings; record in an ADR                                                 |
| AsyncStorage rehydration delay visible at startup | Splash screen held until rehydration; if measurably slow, evaluate MMKV under the dependency policy and record an ADR |
| Android SDK 37 packages missing locally (P4)      | Owner installs before 1.2; Android build evidence is recorded only after a successful build                           |
| macOS CI cost and flakiness                       | iOS and mobile end-to-end jobs run nightly, manually and on `main` only                                               |
| Expo SDK 59 released during Phase 1               | Finish on SDK 58; upgrade as a separate change after review                                                           |
