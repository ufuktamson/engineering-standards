# Security standards

Baseline for all starters. It is a minimum, not a certification: the starters do not claim compliance with any external standard. References to OWASP guidance indicate the source of a rule, not an audit.

## Secrets

- No secret is ever committed: not in code, config, tests, fixtures, docs or Git history. Each repository's `.gitignore` excludes `.env*` (except `.env.example`), keystores (`*.jks`, `*.keystore` except the public Android debug keystore), `*.p8`, `*.p12`, `*.mobileprovision`, `google-services.json`, `GoogleService-Info.plist`.
- `.env.example` lists every variable with a safe placeholder and a comment. It never contains a working value.
- Server secrets are injected through the environment at runtime. Client bundles (React Native `EXPO_PUBLIC_*`, Next.js `NEXT_PUBLIC_*`) are **public by definition**: never put a secret, private API key or signing key in them.
- Enable GitHub secret scanning and push protection (free for public repositories).
- Generated projects start with no credentials. Anything requiring a credential is an optional module that documents how to obtain and inject it.

## Authentication and authorization

Applies when the optional `auth` modules are present. Issuer: NestJS. Consumers: React Native, Next.js.

### Tokens

| Item                           | Rule                                                                                                                                                                                                    |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Access token                   | JWT, lifetime 15 minutes, claims limited to `sub`, `roles` (or permission version), `iat`, `exp`, `iss`, `aud`, `jti`. No personal data                                                                 |
| Signing                        | HS256 with a secret of at least 256 bits from the environment (single issuer, single verifier). Asymmetric keys (EdDSA or RS256) are the documented upgrade path when other services must verify tokens |
| Refresh token                  | Opaque random value (at least 256 bits from a CSPRNG), stored **hashed** (SHA-256) server-side, bound to a device session and a token family                                                            |
| Rotation, reuse, grace         | Atomic rotation, a short grace window that rejects superseded tokens without revoking, and family revocation on reuse, as specified in the [reference auth API](api-contracts.md#server-behavior)       |
| Lifetimes                      | Refresh: 30-day absolute lifetime and 7-day idle timeout (configurable)                                                                                                                                 |
| Invalidation                   | Sign-out, reuse, password change or reset, and account deactivation, as specified in the [reference auth API](api-contracts.md#server-behavior)                                                         |
| Client concurrency and retries | Single-flight refresh and a single retry boundary, as specified in the [reference auth API](api-contracts.md#client-behavior)                                                                           |

No authentication framework is added to the client starters. Each has one small session module inside its optional `auth` feature.

### Passwords

- Hash with argon2id. Minimum parameters: memory 19 MiB, iterations 2, parallelism 1 (OWASP Password Storage Cheat Sheet); tune upward against the deployment's hardware.
- Minimum length 12, maximum length 128, no composition rules, check against a small built-in list of common passwords.
- Sign-in errors do not reveal whether the account exists. Sign-in and refresh endpoints have stricter rate limits than the global default.

### Authorization (RBAC)

- Deny by default: every route requires authentication unless it is explicitly marked public with a decorator.
- Roles map to permissions in code. Guards check permissions, not role names, so roles can change without touching controllers.
- Resource ownership checks (for example "users may read their own profile") happen in the service layer, not only in guards.

## Mobile

- Refresh token in Expo SecureStore with `WHEN_UNLOCKED_THIS_DEVICE_ONLY`. Access token in memory only.
- SecureStore data is excluded from Android auto-backup (verify the expo-secure-store config plugin behavior in Phase 1, A-RN8).
- Release builds: no cleartext HTTP (Android `usesCleartextTraffic=false`, iOS App Transport Security defaults), Hermes bytecode, no development menu.
- Android smoke tests may use a dedicated release-mode APK variant with an explicit development-only opt-in. Keep the store variant’s cleartext setting false, disable the test APK variant on EAS, and refuse bundle and publication tasks for it.
- **Android release signing:** credentials come from Gradle properties or environment variables outside the repository; `assembleRelease` and `bundleRelease` fail when they are missing; a build check fails any release artifact signed with the debug keystore; the template's default "release uses debug signing" configuration is removed. Local validation uses a disposable test keystore created outside the repository and deleted afterwards, and the resulting APK and AAB certificates are inspected ([Phase 1, milestone 1.8](../phases/phase-1-react-native-starter.md#18-android-release-signing-verification)).
- Deep link parameters are validated with a schema before navigation. Deep links never trigger state-changing actions without user confirmation.
- No certificate pinning in core: it causes outages when certificates rotate and needs an operational process. It is a per-project decision.
- Release logs never contain tokens, personal data or full request bodies.
- `EXPO_PUBLIC_*` values and app config `extra` are embedded in the app binary and are public ([environment configuration](environment-configuration.md#react-native-specifics)).

## Web

- Tokens never reach browser JavaScript. Next.js stores them in an encrypted, `HttpOnly`, `Secure`, `SameSite=Lax` cookie scoped to the active browser session generation. Sign-in and sign-out own the active selector. A refresh response cannot select a generation or delete a newer credential.
- **Cookie mutation happens only in Route Handlers and Server Actions.** A Server Component redirects an expired session to `/api/auth/refresh?returnTo=<path>`. The refresh handler may rotate the credential and return to a validated same-origin relative path. Validate the final normalized path.
- Next.js supports one Node.js process with auth enabled. A losing refresh gets `REFRESH_TOKEN_SUPERSEDED` during the API grace period. The page flow takes one fresh browser request for the current cookie, without rotating the old credential again. The session endpoint reports a retryable conflict. A stale terminal response may retire only the exact credential it used. The API still applies its normal reuse and token-family revocation rules.
- Security headers in core: Content-Security-Policy (nonce-based scripts), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'` (through CSP), `Permissions-Policy` with unused features disabled.
- Server Actions and state-changing Route Handlers verify origin (Server Actions do by default; Route Handlers compare the complete configured public origin explicitly).
- Every Server Action input is validated on the server with the same Yup schema as the form.
- `NEXT_PUBLIC_*` values are public; never put secrets in them.

## API (NestJS)

- Helmet with defaults suitable for a JSON API. CORS with an explicit origin allowlist from the environment; never `*` with credentials.
- Global `ValidationPipe` with `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`. Response DTOs or serialization groups prevent leaking internal fields (password hashes, token hashes).
- Global rate limit plus stricter limits on authentication endpoints. Configure `trust proxy` explicitly for the deployment so that client IPs are correct.
- Request body size limits are set explicitly.
- Prisma parameterizes queries. Raw SQL is allowed only through tagged template APIs, never string concatenation.
- Swagger UI is disabled in production unless explicitly enabled by the environment.
- Error responses never include stack traces or internal messages in production ([logging-and-error-handling.md](logging-and-error-handling.md)).

## Supply chain and CI

- Dependency rules: [dependency-policy.md](dependency-policy.md).
- GitHub Actions: actions pinned to full commit SHA; default `permissions: contents: read` at workflow level, with elevated permissions granted per job; no `pull_request_target` workflows that check out PR code; untrusted input (PR titles, branch names) is passed to scripts through environment variables, never interpolated into `run:` blocks.
- Release jobs are the only jobs with write permissions.

## Reporting vulnerabilities

Every repository has `SECURITY.md` explaining how to report vulnerabilities privately (GitHub private vulnerability reporting) and which versions receive fixes (the latest release only).
