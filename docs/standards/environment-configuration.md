# Environment configuration

## Principles

1. **Validate at startup, fail fast.** Every starter parses its environment through a schema in `core/config` before anything else runs. Invalid or missing required values stop the process (server) or show a fatal configuration screen in development (mobile).
2. **One typed access point.** Code reads configuration from the exported config object in `core/config`, never from `process.env` directly. An ESLint `no-restricted-syntax` rule forbids `process.env` outside `core/config` (and `app.config.ts` in React Native).
3. **Twelve-factor for servers.** Configuration comes from environment variables at runtime. No environment-specific code branches beyond what the schema expresses.
4. **Optional modules own their variables.** A module's variables are validated only when the module is present, and are listed in the module manifest so that removal deletes them from `.env.example` too.
5. **Safe defaults for development only.** Defaults that make local development convenient (for example `localhost` URLs) must not be silently used in production. Production-only requirements are enforced by the schema based on `NODE_ENV` (servers) or `EXPO_PUBLIC_APP_ENV` (React Native).

## Per starter

| Starter      | Mechanism                                                                                            | Schema library                                                              | Public vs secret                                                       |
| ------------ | ---------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| React Native | `.env` files loaded by Expo CLI at build time; `EXPO_PUBLIC_*` variables are inlined into the bundle | Yup                                                                         | Everything in the bundle is public                                     |
| Next.js      | `.env*` loaded by Next.js; runtime environment in Docker                                             | Yup, split into `env.server.ts` (imports `server-only`) and `env.client.ts` | Only `NEXT_PUBLIC_*` reaches the browser, and is inlined at build time |
| NestJS       | Environment variables at runtime; `.env` for local development only                                  | class-validator (`@nestjs/config` `validate` function)                      | All server-side                                                        |

### React Native specifics

- **Static references only.** Expo inlines `EXPO_PUBLIC_*` variables at bundle time only when they are written as static member expressions. `core/config` reads each variable explicitly, for example `process.env.EXPO_PUBLIC_API_URL`, and then validates the collected object with Yup. Destructuring (`const { EXPO_PUBLIC_API_URL } = process.env`), computed access (`process.env[name]`) and spreading `process.env` are forbidden, because they are not inlined and silently yield `undefined` in the app.
- **Variables:** `EXPO_PUBLIC_APP_ENV` (`development` | `preview` | `production`) selects logging level and environment-specific behavior. `EXPO_PUBLIC_API_URL` is owned by the optional `auth` module and validated only when that module is present, so the core app runs without an API server.
- **Explicit app configuration:** build-time values that are not `EXPO_PUBLIC_*` may be read in `app.config.ts` (which runs in Node.js at build time) and exposed through `extra`, read in the app with `expo-constants`. Use this only when a value must come from app configuration; how `extra` is embedded in bare builds is verified in Phase 1 (A-RN9).
- **Public by definition:** both `EXPO_PUBLIC_*` values and `extra` are embedded in the binary. Never put secrets, private API keys or signing material in either.
- Changing an environment value requires a new build (or an EAS Update when that optional recipe is enabled).
- App identity (name, bundle identifier, application ID, scheme) is not an environment variable; it lives in `app.identity.json` ([project-initialization.md](../process/project-initialization.md#react-native-app-identity)).
- One app identity per platform. Separate per-environment application IDs (side-by-side dev and production installs) need Android product flavors and iOS build configurations; they are not in core and are not required.

### Next.js specifics

- `NEXT_PUBLIC_*` values are frozen at build time, so a Docker image built once cannot change them per environment. Public runtime configuration that must vary per deployment is served by the server (for example passed from a Server Component), not through `NEXT_PUBLIC_*`.

### NestJS specifics

- `DATABASE_URL`, `PORT`, `NODE_ENV`, `LOG_LEVEL`, `CORS_ORIGINS` are core. Auth, Redis, queue and telemetry variables belong to their modules.
- Docker Compose reads a local `.env` for development only. Production deployment injects variables through the platform.

## Files

| File                  | Committed                           | Purpose                                           |
| --------------------- | ----------------------------------- | ------------------------------------------------- |
| `.env.example`        | Yes                                 | Documentation of every variable with placeholders |
| `.env` / `.env.local` | No                                  | Developer's local values                          |
| `.env.test`           | Yes, only if it contains no secrets | Deterministic values for tests                    |
