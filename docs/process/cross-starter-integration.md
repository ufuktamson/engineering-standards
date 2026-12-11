# Cross-starter integration

The starters stay independent: each runs and tests against its own local auth stub, and none
depends on another starter or on this repository. This procedure runs the mobile and web clients
against the real NestJS `auth` module, which implements the
[reference auth API](../standards/api-contracts.md#reference-auth-api). It does not build a full-stack
distribution; that is Phase 8.

## Run it

Requirements: the three starters checked out side by side with `npm ci` done, Docker, and Chrome or
Playwright's Chromium.

```sh
node scripts/integration/auth-integration.mjs --workspace ..   # add --keep to leave the API running
```

The script uses Node.js built-ins only. It:

1. Writes a temporary environment file with random `POSTGRES_PASSWORD` and `JWT_ACCESS_SECRET` values
   (mode 600, deleted at the end), then starts the NestJS Compose stack as project
   `tamson-integration`. The API runs on `127.0.0.1:3300`, with 60-second access tokens, Redis, and
   `TRUST_PROXY=uniquelocal` to trust the Docker host gateway in this disposable stack. For
   production use exact trusted peer addresses and a private web listener, as described in the
   starters' deployment guides.
2. Builds the Next.js app and runs `npm run test:e2e:live`. The app runs with
   `AUTH_FORWARD_CLIENT_ADDRESS=true`. The rate-limit journey sends requests through a local edge
   that overwrites `X-Forwarded-For` with the visitor address assigned by the test. Other journeys
   use fixture addresses directly. The first journey registers a shared account on the web.
3. Runs the React Native client's `npm run test:live` (Node.js, real Axios client and session
   manager). It signs in with the web account and registers a mobile account.
4. Signs in on the web with the mobile account.
5. Stops the stack and removes its volumes, then prints PASS or FAIL per step.

The outage checks stop and restart only the `api` service of the integration project. The runner
passes each command as a JSON array containing the executable and its arguments. Both suites run
these arrays directly using `execFileSync`.

## What it covers

| Area                         | Web (Playwright, production build)                                                                  | Mobile (Jest, Node.js)                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Registration and sign-in     | Registers the shared account; signs in with mobile's                                                | Signs in with the web account; registers mobile's                                    |
| Current user                 | Account page                                                                                        | `GET /v1/users/me` through the authenticated client                                  |
| Password policy and messages | `passwordCommon` in English and Turkish                                                             | `passwordCommon`, `passwordTooShort`, both languages                                 |
| Problem Details              | `emailTaken`, `invalidCredentials`, `rateLimited`                                                   | `INVALID_CREDENTIALS` with request ID, `EMAIL_TAKEN`                                 |
| Expiry and refresh           | Three tabs load the account after real expiry; the credential changes                               | Three concurrent calls succeed after real expiry; the old token returns `SUPERSEDED` |
| Isolation and switching      | Account switch in one browser, isolated contexts                                                    | Two devices with different accounts                                                  |
| Sign-out                     | Protected page redirects to sign-in afterwards                                                      | Refresh after sign-out is `REFRESH_TOKEN_INVALID`                                    |
| Rate limits                  | Forged headers cannot change the visitor's bucket behind the test edge; another visitor can sign in | Fixture address per device                                                           |
| Failure and recovery         | `unavailable` while the API is down, then fresh sign-in after restart                               | Stored session enters `unavailable`, then is restored                                |

The web single-flight assertion counts refresh requests in the Next.js stub-backed auth tests.
The live three-tab journey checks account access and a changed credential.

Results are recorded in the [Phase 4 specification](../phases/phase-4-integration-and-quality.md).
