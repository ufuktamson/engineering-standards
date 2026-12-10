# ADR-0006: React Native bare workflow with reproducible native directories

- Status: Accepted
- Date: 2026-12-10 (revised after Phase 0 review finding R-0-1)
- Scope: react-native-starter

## Context

The approved decisions require the Expo bare workflow with committed `ios/` and `android/`. Every new project needs a new identity in those directories (bundle identifier, application ID, namespace and Kotlin package path, iOS target, scheme and project name, display name, URL scheme). String-replacement rename scripts over `project.pbxproj` and Gradle files are fragile across React Native releases. `npx expo prebuild --clean` regenerates native directories from `app.config.ts` and config plugins using Expo's template for the installed SDK, but it **deletes and recreates** `ios/` and `android/`, so running it on a developer's working tree can destroy custom native work.

## Decision

### In the starter repository (template maintenance)

1. Committed native directories must equal the prebuild output for the committed configuration. All native customization in the starter is a config plugin (`plugins/`) or an app config setting, never a hand edit.
2. The **native drift check** (`npm run check:native`) never regenerates in the working tree. It:
   - requires a committed baseline (`HEAD`), creates a disposable Git worktree of `HEAD` in the OS temporary directory, installs dependencies there with `npm ci`, and runs `npx expo prebuild --clean --no-install` inside it;
   - reports every **added, deleted, modified and untracked** path under `ios/` and `android/` (`git status --porcelain --untracked-files=all` in the disposable worktree), excluding only a documented list of files prebuild cannot produce without installing pods (for example `ios/Podfile.lock`);
   - warns, read-only, when the developer's own working tree has uncommitted or untracked native changes, because those are not part of `HEAD` and are not checked;
   - removes the disposable worktree on exit (success or failure). It never modifies the developer's working tree, index or branches.
3. CI runs the drift check on every change to the starter.

### During project initialization

1. Initialization regenerates native directories **only in a staging workspace**, and only after proving that nothing custom can be lost: the working tree must be clean including untracked files, and the drift check against `HEAD` must pass. If either fails, initialization stops and lists the offending paths. It never offers to discard them.
2. Staged native directories replace the project's directories only after the staged project passes validation. Ignored local-only files that prebuild does not create (`android/local.properties`, `ios/.xcode.env.local`) are carried over. Build caches (`ios/Pods`, `android/build`, `.gradle`) are not.
3. Lifecycle details: [project-initialization.md](../process/project-initialization.md#lifecycle).

### After initialization

1. The native directories are **project-owned**. Initialization removes the drift check script and its CI job. Generated projects contain no script, CI job or documented routine that runs `expo prebuild --clean`. Native changes are made directly in `ios/` and `android/` (true bare workflow) and reviewed as normal diffs. Adding a native library follows that library's bare-workflow instructions.

## Alternatives considered

- **Continuous Native Generation (native directories not committed):** contradicts the approved decision.
- **String-replacement rename script:** fragile across React Native and Xcode releases.
- **Drift check by regenerating in the working tree and running `git diff`:** destroys untracked native files and uncommitted edits. Rejected (finding R-0-1).

## Consequences

- The starter cannot contain hand-written native changes; every customization is a documented config plugin.
- Deterministic prebuild output is an assumption (A-RN2) verified in Phase 1. If it does not hold, the drift check is narrowed to identity and key settings, recorded in a new ADR.
- Phase 1 acceptance includes tests proving custom native work is preserved ([Phase 1, milestone 1.3](../phases/phase-1-react-native-starter.md#13-app-identity-and-initialization-safety)).
- Starter SDK upgrades: `npx expo install expo@^NN --fix`, regenerate in the starter, review the native diff, commit.
