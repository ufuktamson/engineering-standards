# Compatibility baseline: 2026-12

Verified on **2026-12-10**. Every row says how it was verified. Versions drift: re-verify at the start of each phase ([ROADMAP.md](../../ROADMAP.md)), and do not copy these numbers into starters without re-checking.

Legend:

- **V-npm**: verified from npm registry metadata (`npm view <pkg> version|dist-tags|peerDependencies|engines`).
- **V-pkg**: verified by unpacking the published package (`npm pack`) and reading its files.
- **V-doc**: verified from an official release note or documentation page (URL given).
- **V-local**: verified on the development machine.
- **A**: assumption, not yet verified. Each one names the phase that must verify it.

## Runtime

| Item                 | Value                                                                                                                     | Evidence                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Node.js Active LTS   | **26.x "Lithium"**, LTS since 2026-10-28, end of life 2029-04-30; latest **26.15.0, a security release dated 2026-12-07** | V-doc: `nodejs.org/dist/index.json`, `github.com/nodejs/Release/schedule.json` |
| Node.js 24 "Krypton" | Maintenance LTS since 2026-10-20, end of life 2028-04-30; latest 24.24.0 (security release 2026-12-07)                    | V-doc: same sources                                                            |
| Node.js 22 "Jod"     | Maintenance LTS, end of life 2027-04-30                                                                                   | V-doc: same sources                                                            |
| npm                  | 11.19.0 locally                                                                                                           | V-local                                                                        |

Decision: Node 26 is the baseline ([ADR-0003](../adr/0003-node-26-lts-baseline.md)).

## TypeScript

| Item                        | Value                                                    | Evidence                             |
| --------------------------- | -------------------------------------------------------- | ------------------------------------ |
| `typescript` `latest`       | 7.0.2 (published 2026-07-08)                             | V-npm                                |
| Last 6.x                    | 6.0.3 (published 2026-04-16)                             | V-npm                                |
| `typescript-eslint` 8.75.0  | peer `typescript >=4.8.4 <6.1.0`; no 9.x prerelease line | V-npm                                |
| `eslint-config-next` 16.5.1 | peer `typescript >=4.8.4 <6.1.0`                         | V-npm                                |
| `@nestjs/swagger` 12.1.3    | peer `typescript ^5.5.0 \|\| ^6.0.0`                     | V-npm                                |
| `ts-jest` latest            | peer `typescript >=4.3 <7`                               | V-npm                                |
| NestJS 12 official scaffold | uses `typescript ^6.0.2`                                 | V-pkg (`@nestjs/schematics` 12.0.17) |

Decision: pin TypeScript 6.0.x ([ADR-0004](../adr/0004-typescript-6-0-until-ecosystem-supports-7.md)).

## Shared tooling

| Package                              | Latest  | Notes                                                                                               | Evidence |
| ------------------------------------ | ------- | --------------------------------------------------------------------------------------------------- | -------- |
| eslint                               | 10.16.0 | engines `^20.19.0 \|\| ^22.13.0 \|\| >=24`                                                          | V-npm    |
| typescript-eslint                    | 8.75.0  | supports ESLint `^8.57 \|\| ^9 \|\| ^10`                                                            | V-npm    |
| prettier                             | 3.10.2  |                                                                                                     | V-npm    |
| semantic-release                     | 26.0.2  | **engines `node >=26.13`**; adopted in Phase 5                                                      | V-npm    |
| @commitlint/cli, config-conventional | 21.3.0  | engines `node >=22.12.0`; adopted in Phase 5                                                        | V-npm    |
| husky                                | 9.1.7   | Not adopted: no local commit hooks before Phase 5 (R-0-10)                                          | V-npm    |
| lint-staged                          | 17.7.0  | Not adopted (R-0-10); engines `node >=22.22.1`                                                      | V-npm    |
| renovate (CLI)                       | 45.27.0 | Not installed; used through the free GitHub app or self-hosted action                               | V-npm    |
| openapi-typescript                   | 7.13.0  | TypeScript peer `^5.x`. Both clients follow ADR-0013 until a compatible stable release is verified. | V-npm    |

## React Native starter (Expo SDK 58)

Source of truth for Expo-managed versions is `expo/bundledNativeModules.json` in `expo@58.1.2` (V-pkg). npm `latest` versions that differ from the SDK's pinned versions **must not** be used.

| Package                        | Version for SDK 58 | npm `latest`                                                  | Evidence |
| ------------------------------ | ------------------ | ------------------------------------------------------------- | -------- |
| expo                           | 58.1.2             | 58.1.2                                                        | V-npm    |
| react-native                   | **0.88.2**         | 0.89.0                                                        | V-pkg    |
| react                          | **19.3.0**         | 19.3.1                                                        | V-pkg    |
| react-native-reanimated        | 4.7.1              | 4.8.1                                                         | V-pkg    |
| react-native-worklets          | 0.13.0             | 0.14.1                                                        | V-pkg    |
| react-native-screens           | ~4.31.0            |                                                               | V-pkg    |
| react-native-safe-area-context | ~5.11.1            |                                                               | V-pkg    |
| react-native-gesture-handler   | ~3.3.0             |                                                               | V-pkg    |
| expo-dev-client                | ~58.0.22           |                                                               | V-pkg    |
| expo-secure-store              | ~58.0.4            |                                                               | V-pkg    |
| expo-updates (optional)        | ~58.0.23           |                                                               | V-pkg    |
| expo-localization              | ~58.0.5            |                                                               | V-pkg    |
| jest-expo                      | ~58.0.16           | peer `jest ^29 \|\| ^30`, `@react-native/jest-preset ^0.88.1` | V-npm    |
| eas-cli (optional, via npx)    | 28.2.0             |                                                               | V-npm    |

Not Expo-managed (compatibility from peer ranges):

| Package                              | Latest           | Peer evidence (V-npm)                                                                                            |
| ------------------------------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| @react-navigation/native             | 7.5.3            | `react >=18.2.0`; 8.x is alpha only (`next` tag)                                                                 |
| @react-navigation/native-stack       | 7.21.2           | needs `react-native-screens >=4`, `safe-area-context >=4`                                                        |
| @react-navigation/bottom-tabs        | 7.22.1           |                                                                                                                  |
| zustand                              | 5.1.0            | `react >=18`                                                                                                     |
| @tanstack/react-query                | 5.108.7          | `react ^18 \|\| ^19`                                                                                             |
| axios                                | 1.22.0           |                                                                                                                  |
| react-hook-form                      | 7.93.0           |                                                                                                                  |
| @hookform/resolvers                  | 7.0.13           | `yup ^1.0.0`, `react-hook-form ^7.55.0`                                                                          |
| yup                                  | 1.7.1            |                                                                                                                  |
| i18next / react-i18next              | 27.2.11 / 18.0.3 | react-i18next: `i18next >=27.0.1`, `typescript ^5 \|\| ^6 \|\| ^7`                                               |
| react-native-mmkv (conditional only) | 4.3.2            | requires `react-native-nitro-modules` (0.37.2); not Expo-managed; adopted only with a demonstrated requirement   |
| jest                                 | 30.5.2           |                                                                                                                  |
| @testing-library/react-native        | 14.1.1           | `jest >=29`, `react >=19`, `react-native >=0.78`, `test-renderer ^1.0.0` (jest-expo ships `test-renderer` 1.3.0) |

Native toolchain facts from the SDK 58 bare template (`expo-template-bare-minimum@58.0.38`, V-pkg):

| Item                            | Value                                                                                                                                                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| New Architecture                | `newArchEnabled=true` (gradle.properties)                                                                                                                                                                                |
| JS engine                       | Hermes (`hermesEnabled=true`, `expo.jsEngine: hermes`)                                                                                                                                                                   |
| Android Gradle wrapper          | Gradle 9.4.1                                                                                                                                                                                                             |
| Android Gradle Plugin           | 9.2.1, Kotlin 2.2.0 (from `@react-native/gradle-plugin` 0.88.2)                                                                                                                                                          |
| compileSdk / targetSdk / minSdk | **37 / 36 / 24** (`react-native@0.88.2` `gradle/libs.versions.toml`; Expo SDK reference lists compileSdk 37, targetSdk 36, Android 7+). Corrected 2026-12-10: an earlier draft said compileSdk 36 (review finding R-0-3) |
| Android build-tools / NDK       | 37.0.0 / 27.1.12297006 (`react-native@0.88.2` `gradle/libs.versions.toml`)                                                                                                                                               |
| iOS / Xcode minimum             | iOS 16.4+, Xcode 26.4+ (Expo SDK reference)                                                                                                                                                                              |
| iOS deployment target           | 16.4                                                                                                                                                                                                                     |
| iOS lifecycle                   | `AppDelegate.swift` plus `SceneDelegate.swift` (scene-based)                                                                                                                                                             |
| Template identifiers            | Android `com.helloworld`, iOS `org.name.HelloWorld`, target `HelloWorld`                                                                                                                                                 |
| Release signing                 | Template release build type uses the **debug** signing config (must be replaced, see [Phase 1](../phases/phase-1-react-native-starter.md))                                                                               |
| Node engines                    | expo `^22.13.0 \|\| ^24.3.0 \|\| ^26.0.0 \|\| >=27`; react-native `^22.13.0 \|\| ^24.3.0 \|\| >=26`                                                                                                                      |

Official Android and iOS requirements (V-doc): the [Expo SDK reference](https://docs.expo.dev/versions/latest/) table for SDK 58 lists Android 7+, compileSdk 37, targetSdk 36, iOS 16.4+ and Xcode 26.4+; the [BuildProperties reference](https://docs.expo.dev/versions/latest/sdk/build-properties/) example uses build-tools 37.0.0.

Official release note (V-doc): [Expo SDK 58 changelog](https://expo.dev/changelog/sdk-58) dated 2026-10-15: React Native 0.86 → 0.88, targets iOS 27, scene-based lifecycle, CocoaPods remains the default (SwiftPM opt-in), `InteractionManager` removed, `ImageBackground` deprecated.

Assumptions verified or still open after Phase 1 implementation (2026-12-10; evidence in `react-native-starter/docs/verification.md`):

- **A-RN1**: withdrawn 2026-12-10. MMKV is no longer the default preferences store; AsyncStorage 2.2.0 (Expo-managed) is.
- **A-RN2**: **partly false.** `expo prebuild --clean --no-install` output is deterministic for a fixed lockfile except one value: `expo-dev-launcher`'s "[Expo Dev Launcher] Strip Local Network Keys for Release" shell-script build phase gets a new random object ID in `project.pbxproj` on every run. The drift check replaces `PBXShellScriptBuildPhase` IDs by their names before comparing ([ADR-0006](../adr/0006-react-native-bare-with-reproducible-native-directories.md) still holds with that normalization). `pod install` output is not reproducible (random integration IDs), so the starter commits the pre-`pod install` state.
- **A-RN3**: **verified.** `npx --yes create-expo-app@5.0.0 react-native-starter --template expo-template-bare-minimum@58.0.38 --no-install --no-agents-md` scaffolded the SDK 58 bare template (initial commit "Generated by create-expo 5.1.10").
- **A-RN4**: **open.** JDK 17 with AGP 9.2.1: not yet exercised, because no Gradle build ran (P4).
- **A-RN5**: **open.** Maestro is not installed locally (P7); flows are written but not run.
- **A-RN6**: **resolved.** App config `name` sets the iOS project, target, scheme and Podfile target and Android `rootProject.name`; Expo also uses it for Android `app_name`. The user-visible name needs `ios.infoPlist.CFBundleDisplayName` and a config plugin that overrides Android `app_name` (verified with a non-ASCII display name, "Açık Saha", in `Info.plist` and `strings.xml`, and on the iOS simulator home screen).
- **A-RN7**: not exercised: iOS release signing is out of Phase 1 scope and no Team ID is committed.
- **A-RN8**: **verified in configuration.** The `expo-secure-store` config plugin sets `android:fullBackupContent` and `android:dataExtractionRules` to library resources that exclude the `SecureStore` shared preferences from backup. The merged release manifest is not yet inspected (P4).
- **A-RN9**: not exercised: the starter puts only the optional EAS project ID in `extra`.

### React Native advisory snapshots

The initial implementation audit on 2026-12-10 reported **22 moderate entries**, including **3**
with dev dependencies omitted. It covered the five advisories in `glob` and `minimatch`.
That snapshot predates the addition of `react-native-svg`.

At final review on 2026-12-10, `npm audit --json` on the current lockfile reports **25 moderate
entries**, including **6** with dev dependencies omitted. There are zero high or critical entries.
These are affected package entries. The report contains eight distinct advisories, five in the
production dependency graph.

| Chain in the current lockfile                                                                    | Advisory group                                                                                                                                                                                                                                                         | Reachability                                                                                               |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `react-native-svg@15.16.0 → css-select@5.2.2 → css-what@6.2.2`                                   | [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4), [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942), [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff)                                           | Runtime dependency graph. The starter renders a static JSX path and accepts no external SVG/XML/CSS input. |
| `expo@58.1.2 → @expo/fingerprint@0.22.0 → minimatch@10.2.6`                                      | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)                                                                                                                     | Counted in the production graph. Fingerprinting runs in Node-side tooling.                                 |
| Jest runner and coverage tooling, including `test-exclude@7.0.2 → glob@10.5.0 → minimatch@9.0.9` | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4), [GHSA-qxr8-q827-836c](https://github.com/advisories/GHSA-qxr8-q827-836c), [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), and the two `minimatch` advisories above | Node-side tests, coverage and file discovery.                                                              |

Track supported upstream fixes. Keep SDK-compatible pins and avoid forced overrides or downgrades.
Full lockfile evidence and risk discussion are recorded in `react-native-starter/docs/dependencies.md`.

## Next.js starter

| Package                            | Latest        | Notes                                                                 | Evidence |
| ---------------------------------- | ------------- | --------------------------------------------------------------------- | -------- |
| next                               | 16.5.2        | engines `node >=20.9.0`; peer `react ^18.2 \|\| ^19`                  | V-npm    |
| react / react-dom                  | 19.3.1        |                                                                       | V-npm    |
| eslint-config-next                 | 16.5.1        | peer `eslint >=9`, `typescript <6.1.0`                                | V-npm    |
| tailwindcss / @tailwindcss/postcss | 4.3.5         |                                                                       | V-npm    |
| shadcn (CLI)                       | 4.24.1        | Copies component source; not a runtime dependency                     | V-npm    |
| next-intl                          | 4.17.2        | peer `next ^12 … ^16`                                                 | V-npm    |
| vitest                             | 5.1.2         | engines `^22.12 \|\| ^24 \|\| >=26`; peer `vite ^6.4 \|\| ^7 \|\| ^8` | V-npm    |
| vite / @vitejs/plugin-react        | 8.4.2 / 6.3.1 | plugin-react needs `vite ^8`                                          | V-npm    |
| @testing-library/react             | 16.3.3        | peer `react ^18 \|\| ^19`, `@testing-library/dom ^10`                 | V-npm    |
| @playwright/test                   | 1.65.2        | engines `node >=20`                                                   | V-npm    |

The [official December release](https://nextjs.org/blog/december-2026-security-release) names 16.5.2 as the patched Active LTS version. The candidate locks 16.5.2 and the matching ESLint plugin. Its production build, 60 Playwright cases, Docker health and six security header checks passed.

Final review (2026-12-10, V-npm): `eslint-config-next@16.5.1` accepts ESLint 10 at its own peer
boundary, but depends on `eslint-plugin-react@^7.37.0` and `eslint-plugin-import@^2.32.0`.
Published releases in those ranges stop at ESLint 9 peers. Re-check at Phase 2 kickoff and resolve
the Next.js lint configuration if the conflict persists. ADR-0014 is specific to React Native.
`openapi-typescript@7.13.0` still requires TypeScript 5, so ADR-0013 remains the client contract
baseline for Phase 2.

Assumptions to verify in Phase 2: **A-NX1** the request interception file is `proxy.ts` (renamed from `middleware.ts` in Next 16) and runs on the Node.js runtime; **A-NX2** `next lint` is no longer available, so ESLint runs through its own CLI; **A-NX3** `output: 'standalone'` remains the supported self-hosting mode.

### Phase 2 verification (2026-12-10)

Evidence: `nextjs-starter` `docs/verification.md` (commit `8988f3f`, local only).

- **A-NX1 verified.** `src/proxy.ts` builds into `.next/server/functions-config-manifest.json` as
  `/_middleware` with `runtime: "nodejs"`; `middleware-manifest.json` lists no Edge middleware.
  The starter's CI checks this after every build.
- **A-NX2 verified.** `next` 16.5.1 has no `lint` command (`next lint` is parsed as a project
  directory). The starter runs `next typegen && eslint .`, composed without `eslint-config-next`
  ([ADR-0015](../adr/0015-nextjs-eslint-config-without-eslint-config-next.md), accepted 2026-12-11).
- **A-NX3 verified.** `output: 'standalone'` builds and runs locally and in a Docker image.
  Finding: with `HOSTNAME=127.0.0.1` the 16.5.1 standalone server turns locale rewrites into
  absolute URLs and answers `307` in a loop; unset or `0.0.0.0` works, so the image sets
  `HOSTNAME=0.0.0.0`.
- Installed and verified together (`npm ci`, 502 packages, no peer warnings, `npm audit` 0):
  next-themes 0.4.6, radix-ui 1.8.4, lucide-react 1.89.0, tailwind-merge 3.7.3, server-only 0.0.1,
  react-hook-form 7.93.0, @hookform/resolvers 7.0.13, yup 1.7.1, @tanstack/react-query 5.108.7,
  zustand 5.1.0, axios 1.22.0, @opentelemetry/api 1.10.0, @opentelemetry/sdk-node and
  @opentelemetry/exporter-trace-otlp-http 0.302.0, eslint 10.16.0, typescript-eslint 8.75.0,
  @next/eslint-plugin-next 16.5.1, eslint-plugin-react-hooks 7.1.1, knip 6.55.0, jsdom 31.1.0,
  @axe-core/playwright 4.14.1 (MPL-2.0, test-only, not distributed).
- **G-NX1 closed on 2026-12-16.** All eight advisories list 16.5.2 as the patched 16.x version: [GHSA-4f2j-f7g9-g3gf](https://github.com/vercel/next.js/security/advisories/GHSA-4f2j-f7g9-g3gf), [GHSA-rq6j-fh97-5944](https://github.com/vercel/next.js/security/advisories/GHSA-rq6j-fh97-5944), [GHSA-88fg-wmqf-r2vf](https://github.com/vercel/next.js/security/advisories/GHSA-88fg-wmqf-r2vf), [GHSA-v7pf-f7p7-pj9g](https://github.com/vercel/next.js/security/advisories/GHSA-v7pf-f7p7-pj9g), [GHSA-8887-pcm3-cj28](https://github.com/vercel/next.js/security/advisories/GHSA-8887-pcm3-cj28), [GHSA-7v27-pfr2-q832](https://github.com/vercel/next.js/security/advisories/GHSA-7v27-pfr2-q832), [GHSA-v3w4-h9c5-whmh](https://github.com/vercel/next.js/security/advisories/GHSA-v3w4-h9c5-whmh), [GHSA-ccxq-p9j9-rxm5](https://github.com/vercel/next.js/security/advisories/GHSA-ccxq-p9j9-rxm5).

## NestJS starter

| Package                                              | Latest                      | Notes                                                                  | Evidence     |
| ---------------------------------------------------- | --------------------------- | ---------------------------------------------------------------------- | ------------ |
| @nestjs/core, common, platform-express, testing      | 12.6.3                      | **ESM only** (`"type": "module"`); engines `node >=20`                 | V-npm, V-pkg |
| @nestjs/cli                                          | 12.0.15                     | peer `@swc/cli ^0.8.0`, `@swc/core ^1.15.18`                           | V-npm        |
| @swc/core / @swc/cli / @swc/jest                     | 1.16.30 / 0.8.2 / 0.2.39    | within the CLI's peer ranges                                           | V-npm        |
| @nestjs/swagger                                      | 12.1.3                      | peer `typescript ^5.5 \|\| ^6`                                         | V-npm        |
| @nestjs/config                                       | 12.1.1                      |                                                                        | V-npm        |
| @nestjs/throttler                                    | 6.8.0                       | peer includes `@nestjs/core ^12`                                       | V-npm        |
| @nestjs/jwt / @nestjs/passport                       | 12.0.5 / 12.0.2             |                                                                        | V-npm        |
| @nestjs/terminus                                     | 12.2.1                      |                                                                        | V-npm        |
| @nestjs/bullmq / bullmq                              | 12.0.2 / 6.7.13             | peer `bullmq ^3 … ^6`                                                  | V-npm        |
| nestjs-pino / pino / pino-http                       | 5.3.2 / 10.4.0 / 11.0.0     | peer `pino ^10`, `pino-http ^11`, `@nestjs/* ^12.0.2`                  | V-npm        |
| helmet                                               | 9.0.0                       |                                                                        | V-npm        |
| class-validator / class-transformer                  | 0.15.1 / 0.5.1              |                                                                        | V-npm        |
| argon2                                               | 0.45.2                      |                                                                        | V-npm        |
| supertest                                            | 7.3.2                       |                                                                        | V-npm        |
| @opentelemetry/sdk-node / auto-instrumentations-node | 0.302.0 / 0.84.1            |                                                                        | V-npm        |
| prisma (CLI)                                         | 7.10.1 (stable, 2026-10-15) | `latest` dist-tag points to **8.0.0-rc.42** (2026-12-08)               | V-npm        |
| @prisma/client / @prisma/adapter-pg                  | 7.10.1                      | `@prisma/client` `latest` is 7.10.1, **inconsistent with the CLI tag** | V-npm        |

Official notes (V-doc): the [Prisma release status page](https://www.prisma.io/docs/orm/release-status) states that 8.0 final has not shipped and that npm `latest` currently installs a release candidate; Prisma 7 receives maintenance after 8.0 final. Decision: [ADR-0008](../adr/0008-prisma-stable-releases-only.md).

Facts from the NestJS 12 official scaffold (`@nestjs/schematics` 12.0.17, V-pkg):

- Default TypeScript template is CommonJS, loads ESM Nest packages through Node's `require(esm)`, and runs Jest 30 with `ts-jest` under `node --experimental-vm-modules`.
- The ESM template switches the test runner to Vitest.
- The scaffold uses oxlint, not ESLint, and offers an optional link to a hosted telemetry service. Neither is adopted: ESLint is approved, and no mandatory third-party service is allowed.
- First-party `@nestjs/authentication` and `@nestjs/authorization` packages exist (1.0.0, first published 2026-09-29). They are newer than the approved custom JWT design; evaluated in Phase 3 without changing the approved decision silently.

Assumption to verify in Phase 3: **A-NS1** Jest plus `@swc/jest` can load ESM-only Nest packages in a CommonJS project ([ADR-0009](../adr/0009-nestjs-12-esm-and-test-runner.md)).

### Phase 3 verification (2026-12-11)

Evidence: `nestjs-starter` `docs/verification.md` (local only).

- **A-NS1 is false.** Without an experimental flag, Jest cannot load ESM-only Nest 12 packages. **Vitest 5.1.2** with `unplugin-swc` 2.0.0 is selected ([ADR-0009](../adr/0009-nestjs-12-esm-and-test-runner.md) Phase 3 note).
- **Installed:** `@nestjs/*` 12.6.3, `@nestjs/swagger` 12.1.3, `@nestjs/config` 12.1.1, `@nestjs/throttler` 6.8.0, `@nestjs/terminus` 12.2.1, `@nestjs/jwt` 12.0.5, `@nestjs/bullmq` 12.0.2, `bullmq` 6.7.13, `ioredis` 6.1.1, `nestjs-pino` 5.3.2, `helmet` 9.0.0, `class-validator` 0.15.1, `class-transformer` 0.5.1, `argon2` 0.45.2, `@opentelemetry/sdk-node` 0.302.0, `@opentelemetry/auto-instrumentations-node` 0.84.1. Prisma 7.10.1 (`prisma`, `@prisma/client`, `@prisma/adapter-pg`, `@prisma/instrumentation`). TypeScript 6.0.3, ESLint 10.16.0, Knip 6.55.0, `@swc/core` 1.16.30. `npm ci` runs without `--force`, `--legacy-peer-deps` or peer warnings. `@nestjs/passport` is not used.
- **Services:** PostgreSQL 18.7 and Redis 8.8.6 (Compose images pinned by digest). Prisma ORM 7 supports PostgreSQL up to 18; PostgreSQL 19 stays excluded.
- **Advisories:**
  - GHSA-7589-6fvf-x4pw (high, `effect` ≤3.22.0) comes through `@prisma/config` 7.10.1, which pins `effect` 3.20.0. It is overridden to 3.22.6 ([ADR-0008](../adr/0008-prisma-stable-releases-only.md) Phase 3 note). After the override, `npm audit --omit=dev --audit-level=high` passes.
  - Moderate `glob`/`minimatch` advisories have no in-range fix:
    - Runtime path: `@opentelemetry/resource-detector-gcp` → `gcp-metadata` 8.1.4 → `gaxios` 7.1.3 → `rimraf` 5.
    - Development tools: `@nestjs/cli` 12.0.15 pins `minimatch` 11.0.9; `@swc/cli` 0.8.2.
    - These are accepted and recorded in the starter's dependency ledger.
  - `npm audit signatures`: 884 packages verified.
- **Findings:**
  - Nest 12's Express adapter wraps body-parser errors in an `HttpException` whose `cause.type` is `entity.parse.failed`.
  - After shutdown hooks, Nest re-raises `SIGTERM`. Outside a container, the process therefore ends by signal; as PID 1 in the image, it exits with code 0.
  - npm installs `@prisma/client`'s optional peers (`prisma`, `typescript`) even with `--omit=dev` or `--omit=peer`, so the runtime image is about 1.05 GB.
  - The Prisma CLI must find OpenSSL and fetch its schema engine at image build time; a read-only container cannot download it later.

## Phase 4 re-check (2026-12-11)

| Item                     | Result                                                                                                                                                                                                                                           | Source         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| `next` (G-NX1)           | Closed. 16.5.2 covers all eight December Next.js advisories                                                                                                                                                                                      | V-doc, V-npm   |
| TypeScript               | All three starters now declare `~6.0.3`, as [ADR-0004](../adr/0004-typescript-6-0-until-ecosystem-supports-7.md) requires; 6.0.3 is installed                                                                                                    | V-npm, V-local |
| Contract type generators | `openapi-typescript` 7.13.0 (`typescript ^5.x`), `@hey-api/openapi-ts` 0.99.0, `orval` 8.52.0: none adopted ([ADR-0013 note](../adr/0013-hand-written-contract-types-until-openapi-typescript-supports-typescript-6.md#phase-4-note-2026-12-11)) | V-npm          |
| Integration runtime      | Docker 29.8.2, PostgreSQL 18.7, Redis 8.8.6, Chrome; NestJS runtime image 713.0 MB (was 1,047.7 MB)                                                                                                                                              | V-local        |

## Local development environment (V-local, 2026-12-10)

Initial workspace inventory before Phase 1. Later verification used Node 26.15.0 and npm
11.21.3 with a writable npm cache. The original Node and cache observations below are historical.
Android platform and build-tools installation and Maestro verification remain owner-deferred.

| Prerequisite               | Required                                             | Found                                                                                                                   | Status                                                                                                                                                                                           |
| -------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Node.js**                | 26.x LTS, at least 26.15.0 (latest security release) | 24.21.0 (also behind the 24.24.0 security release)                                                                      | **Missing: owner action**                                                                                                                                                                        |
| **npm cache**              | Writable `~/.npm`                                    | `EACCES` when renaming into `~/.npm/_cacache` (some entries likely owned by another user, for example after `sudo npm`) | **Broken: owner action** (fix ownership of `~/.npm`). Agents work around it per command with `npm_config_cache=<disposable dir>`, which slows installs but changes nothing in the home directory |
| npm                        | 11.x                                                 | 11.19.0                                                                                                                 | OK                                                                                                                                                                                               |
| **Android SDK Platform**   | android-37 (compileSdk 37)                           | platforms 34, 35, 36                                                                                                    | **Missing: owner action** (Android Studio SDK Manager)                                                                                                                                           |
| **Android build-tools**    | 37.0.0                                               | 35.0.0, 36.0.0, 36.1.0                                                                                                  | **Missing: owner action**                                                                                                                                                                        |
| **Android NDK**            | 27.1.12297006                                        | 27.0.12077973, 27.1.12297006                                                                                            | OK                                                                                                                                                                                               |
| Android command-line tools | Optional (`sdkmanager`)                              | Not installed                                                                                                           | Optional; SDK Manager in Android Studio suffices                                                                                                                                                 |
| Android emulator           | API 36 or newer image                                | AVDs `Medium_Phone_API_36.1`, `Pixel_6`; system images 36.1, 37.1                                                       | OK                                                                                                                                                                                               |
| JDK                        | 17 (A-RN4)                                           | OpenJDK 17.0.17                                                                                                         | OK pending A-RN4                                                                                                                                                                                 |
| Xcode                      | 26.4+                                                | 27.2 (27B52)                                                                                                            | OK                                                                                                                                                                                               |
| iOS simulator runtime      | 16.4+                                                | iOS 26.3, 26.4, 27.0                                                                                                    | OK                                                                                                                                                                                               |
| CocoaPods                  | Current                                              | 1.16.2 on system Ruby 2.6.10                                                                                            | OK; system Ruby is old, revisit if a Gemfile is needed                                                                                                                                           |
| **Maestro CLI**            | Current stable                                       | Not installed                                                                                                           | **Missing: owner action**, needed by Phase 1 milestone 1.9                                                                                                                                       |
| Watchman                   | Recommended                                          | Not installed                                                                                                           | Optional                                                                                                                                                                                         |
| Docker / Compose           | For Phases 2–3                                       | 29.8.2 / v5.5.1                                                                                                         | OK                                                                                                                                                                                               |
| Git                        | 2.x                                                  | 2.48.1                                                                                                                  | OK                                                                                                                                                                                               |

## Advisories in this repository's toolchain

| Advisory                                                                                                                                                       | Chain                                                                                                                                                | Fix available in range?                                                                                                                                                                                                                   | Reachability                                                                                                                                                                                      | Residual risk                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [GHSA-238p-pmpm-9mq7](https://github.com/advisories/GHSA-238p-pmpm-9mq7) (KaTeX prototype pollution can bypass trust restrictions; low; affects 0.11.0–0.18.1) | `markdownlint-cli2@0.24.2` → `markdownlint@0.42.2` → `micromark-extension-math@3.1.0` (pinned exactly by markdownlint) → `katex@0.16.47` (`^0.16.0`) | No. Patched KaTeX (0.18.2+, latest 0.19.1) is outside `micromark-extension-math`'s `^0.16.0` range, and all three packages are at their latest versions. `npm audit fix --force` would downgrade `markdownlint-cli2` to 0.16.0 (rejected) | markdownlint imports only the `math` syntax extension. The module that imports KaTeX is loaded but its rendering function (`mathHtml`) is never called. Inputs are this repository's own Markdown | Low and dev-only: `npm audit --omit=dev` reports 0 vulnerabilities. No `overrides` forced. Re-check when Renovate updates markdownlint |
