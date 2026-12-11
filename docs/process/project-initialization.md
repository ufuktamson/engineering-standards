# Project initialization

How a new project is generated from a starter, given its identity, configured, and then maintained independently. Decisions: [ADR-0011](../adr/0011-project-generation-and-initialization.md) (stage, verify, apply) and [ADR-0006](../adr/0006-react-native-bare-with-reproducible-native-directories.md) (native directories).

## Lifecycle

`scripts/init-project.mjs`, run as `npm run init`, uses Node.js built-ins only and supports interactive prompts, `--config <file>` (non-interactive, used by CI and `create-tamson-app`) and `--dry-run` (steps 1–2 plus the printed plan; nothing is written).

Ask for the project name, code owner and feature choices in plain language. Use development
defaults for production addresses and mobile identifiers, and expose explicit overrides in
Advanced settings and config files. Describe each feature's purpose, technology and optional
dependencies. Offer `--plain` for numbered, unstyled menus and `--verbose` for diagnostics.
The initializer supplies the startup commands, and the CLI presents them after saving the project.

| Step                                 | What happens                                                                                                                                                                                                                                                                                                                                                                       | Where                                              | On failure                                                                           |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1. Validate inputs and prerequisites | Node.js version; required tools; every input checked against the [identity rules](#identity-validation-rules); selected modules' declared dependencies satisfied; the plan is printed and, interactively, confirmed                                                                                                                                                                | Read-only                                          | Nothing changed; fix and re-run                                                      |
| 2. Verify workspace safety           | Inside a Git repository with a commit (`HEAD`); working tree clean **including untracked files** (`git status --porcelain --untracked-files=all` empty); `.starter-kit.json` absent; React Native: the [native drift check](../adr/0006-react-native-bare-with-reproducible-native-directories.md) passes against `HEAD`, proving that regeneration cannot lose custom native work | Read-only (drift check uses a disposable worktree) | Lists offending paths; nothing changed                                               |
| 3. Stage and remove modules          | Create a staging copy of `HEAD` in the OS temporary directory; write identity values; remove unselected modules using `starter.modules.json` (directories, registration lines, packages, environment variables, docs, owned artifacts)                                                                                                                                             | Staging                                            | Staging deleted; working tree untouched                                              |
| 4. Reconcile dependencies            | `npm install` updates `package.json` and `package-lock.json`; then `npm ci` proves the lockfile installs reproducibly                                                                                                                                                                                                                                                              | Staging                                            | As above                                                                             |
| 5. Regenerate artifacts              | React Native: `npx expo prebuild --clean --no-install` (staging only). NestJS: Prisma client, baseline migration, seed index, `openapi.json`. All: generated API types if the contract changed                                                                                                                                                                                     | Staging                                            | As above                                                                             |
| 6. Validate                          | `npm run validate` on the staged project; React Native also checks the generated identifiers in the native projects                                                                                                                                                                                                                                                                | Staging                                            | As above; the report includes the failing command and output                         |
| 7. Apply and mark complete           | Replace the project's tracked files with the staged result, carry over ignored local-only files (for example `android/local.properties`, `ios/.xcode.env.local`, `.env`), run `npm ci`, then write `.starter-kit.json` as the completion marker                                                                                                                                    | Working tree                                       | See [recovery](#recovery-and-retry)                                                  |
| 8. Remove setup-only files           | Delete the init script and its tests, the native drift check script and CI job, template-only README sections and the `init` npm script; run `npm run lint` and `npm run typecheck` as a final check; print next steps                                                                                                                                                             | Working tree                                       | Completion is already recorded; the report names any leftover file to delete by hand |

After a successful initialization, the starter creates its ignored local environment file if absent. Next.js and NestJS generate local development secrets with owner-only file permissions. The script never adds secrets to tracked files, commits, pushes, or runs `git reset`, `git clean` or `git checkout` on the user's files.

### Recovery and retry

- **Failure in steps 1–6:** the working tree is untouched. Fix the reported cause and run `npm run init` again.
- **Failure in step 7** (for example, disk full): the working tree was clean and committed before step 7, so every change is visible with `git status`. The script prints the exact commands that restore `HEAD` and leaves running them to the human. After restoring, `npm run init` can run again because `.starter-kit.json` is written only at the end of step 7.
- **Re-running after completion** is refused (`.starter-kit.json` exists).
- A project obtained from a release archive (no Git history) must be committed once (`git init`, `git add -A`, `git commit`) before initialization. The script detects this case and prints the commands.

### Profiles

- **Full profile:** starter as shipped, all optional modules kept.
- **Minimal profile:** every optional module removed.

Each starter's CI runs initialization into the minimal profile with a non-default identity and runs quality gates and builds on the result, and runs the same gates on the full profile ([ADR-0005](../adr/0005-feature-oriented-architecture-and-module-boundaries.md)).

## Common inputs

| Input             | Rule                                                                               | Used for                                                      |
| ----------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `packageName`     | Valid npm name, lowercase kebab-case, at most 214 characters                       | `package.json` `name`, Docker image and Compose project names |
| `displayName`     | 1–30 characters, Unicode allowed, no control characters or leading/trailing spaces | README title, user-visible app name, OpenAPI title            |
| `description`     | One sentence                                                                       | README, `package.json`                                        |
| `copyrightHolder` | Free text                                                                          | `LICENSE`                                                     |
| `modules`         | Keys from `starter.modules.json`, dependencies satisfied                           | Modules to keep                                               |

## React Native: app identity

All identity values live in `app.identity.json`, read by `app.config.ts`. One identity per platform; there are no per-environment application IDs in core ([environment configuration](../standards/environment-configuration.md#react-native-specifics)).

```json
{
  "name": "AcmeField",
  "displayName": "Acme Saha",
  "slug": "acme-field",
  "scheme": "acmefield",
  "iosBundleIdentifier": "com.acme.field",
  "androidApplicationId": "com.acme.field",
  "easProjectId": null,
  "easOwner": null
}
```

| Concern                                | Field                               | Where it ends up                                                                           | Notes                                                                               |
| -------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| iOS target, scheme, Xcode project name | `name`                              | `ios/<name>/`, `ios/<name>.xcodeproj`, scheme `<name>`, Podfile target                     | Exact prebuild mapping verified in Phase 1 (A-RN6)                                  |
| User-visible app name                  | `displayName`                       | iOS `CFBundleDisplayName`, Android `app_name` string                                       | May contain spaces and non-ASCII letters                                            |
| iOS bundle identifier                  | `iosBundleIdentifier`               | `PRODUCT_BUNDLE_IDENTIFIER`                                                                | Permanent after App Store Connect registration                                      |
| Android application ID                 | `androidApplicationId`              | `applicationId`                                                                            | Permanent after first Play Console upload                                           |
| Android namespace and Kotlin package   | derived from `androidApplicationId` | `namespace`, `MainActivity.kt` / `MainApplication.kt` package and path (`com/acme/field/`) | Kotlin keywords forbidden as segments                                               |
| URL scheme                             | `scheme`                            | iOS `CFBundleURLSchemes`, Android intent filter                                            | Deep links and auth redirects                                                       |
| Expo slug                              | `slug`                              | `app.config.ts` `slug`                                                                     | Expo tooling                                                                        |
| EAS project and owner                  | `easProjectId`, `easOwner`          | `extra.eas.projectId`, `owner`                                                             | **`null` in the template.** Set only when a project enables the optional EAS recipe |

### Identity validation rules

Platform rules (official documentation, checked 2026-12-10):

- **Android application ID** ([Configure the app module](https://developer.android.com/build/configure-app-module)): at least two segments separated by dots; each segment starts with a letter; only `[a-zA-Z0-9_]`.
- **iOS bundle identifier** ([Apple: bundle ID](https://developer.apple.com/help/glossary/bundle-id), `CFBundleIdentifier`): only letters, digits, hyphens and periods; reverse-DNS style recommended. Apple's pages disagree on case sensitivity, so lowercase is used.

The init script enforces a **common subset valid on both platforms**:

| Field                                         | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `iosBundleIdentifier`, `androidApplicationId` | `^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*)+$` (lowercase ASCII letters and digits; no `_`, which iOS rejects; no `-`, which Android rejects); at most 150 characters; no segment that is a Java or Kotlin keyword (for example `new`, `class`, `package`, `object`, `fun`, `in`, `is`, `when`, `val`, `var`, `interface`, `int`, `true`, `null`); must not start with `com.example` (Google Play rejects it). Identical values on both platforms are recommended; different values require explicit confirmation |
| `name`                                        | `^[A-Z][A-Za-z0-9]{1,29}$`                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `slug`                                        | `^[a-z0-9]+(-[a-z0-9]+)*$`, at most 40 characters                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `scheme`                                      | `^[a-z][a-z0-9+.-]*$` (RFC 3986 scheme syntax); not `http`, `https`, `mailto`, `tel`, `sms`, `file`, `content`, `intent`, `javascript`, `data`, `expo`, `exp`                                                                                                                                                                                                                                                                                                                                            |

The template's default identity is `ReactNativeStarter` / `com.example.reactnativestarter` with scheme `reactnativestarter`. It is deliberately unpublishable on Google Play.

### Signing and accounts

Never committed and never automated by the init script.

| Concern                   | Approach                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android release signing   | Release builds (`assembleRelease` and `bundleRelease`) read keystore path, alias and passwords from Gradle properties or environment variables outside the repository, and **fail** when they are missing. A Gradle check fails any release build whose signing config resolves to the debug keystore. Verification steps: [Phase 1, milestone 1.8](../phases/phase-1-react-native-starter.md#18-android-release-signing-verification) |
| Android debug keystore    | The public, well-known debug keystore from the template is used for debug builds only                                                                                                                                                                                                                                                                                                                                                  |
| Android upload key        | Created per project with `keytool`, stored outside the repository (password manager or CI secret). Google Play App Signing recommended                                                                                                                                                                                                                                                                                                 |
| Apple team and signing    | Each developer selects the team in Xcode for device builds. A project may commit its Team ID through app config (`ios.appleTeamId`, verify A-RN7). Release signing through Xcode or another tool chosen per project                                                                                                                                                                                                                    |
| EAS Build, Submit, Update | **Optional recipes, not verified** until a project runs them. EAS ownership stays unset in the template. Use an Expo organization account for commercial projects so ownership can be transferred. Enable with `npx eas-cli@latest init`, then record `easProjectId` and `easOwner` in `app.identity.json`                                                                                                                             |

### React Native specifics in the lifecycle

- Step 2 runs the native drift check in a disposable worktree; uncommitted or untracked native files make initialization stop.
- Step 5 regenerates `ios/` and `android/` from the new identity in staging only.
- Step 6 additionally verifies, by reading the staged files: bundle identifier in `project.pbxproj`, `applicationId` and `namespace` in `android/app/build.gradle`, Kotlin package declarations and directory path, scheme in `Info.plist` and `AndroidManifest.xml`, display name in `Info.plist` and `strings.xml`.
- Step 8 removes the drift check. Generated projects never regenerate native directories with `--clean` ([ADR-0006](../adr/0006-react-native-bare-with-reproducible-native-directories.md)).
- Next steps printed: `cd ios && pod install`, `npm run ios`, `npm run android`, signing configuration, optional EAS recipe.

## Next.js and NestJS

| Starter | Additional inputs                                                                                               | Effect                                                                      |
| ------- | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Next.js | `siteUrl` (placeholder allowed), enabled locales (English default, Turkish example), session cookie name prefix | Metadata, next-intl routing config, cookie names                            |
| NestJS  | API title, database name, `problemTypeBaseUrl`                                                                  | OpenAPI info, Compose database name, `.env.example`, Problem Details `type` |

NestJS module removal also removes the module's Prisma schema file, seed file and OpenAPI tags, regenerates the baseline migration from the remaining schema, and regenerates `openapi.json` ([NestJS blueprint](../architecture/nestjs-starter.md#optional-module-ownership)).

## Independent maintenance after generation

- No Git link to the starter. `.starter-kit.json` records the starter release, standards version and profile.
- Later starter improvements are adopted by reading GitHub Release notes from the recorded version onward and porting relevant changes by hand.
- The project's own Renovate configuration keeps dependencies current.
- The project may diverge freely, including editing native code directly.
