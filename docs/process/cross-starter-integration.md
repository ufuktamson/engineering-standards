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
   `TRUST_PROXY=uniquelocal`, so it trusts the Docker host gateway.
2. Builds the Next.js app and runs `npm run test:e2e:live`. The app runs with
   `AUTH_FORWARD_CLIENT_ADDRESS=true` and each test acts as a separate visitor. The first journey
   registers a shared account on the web.
3. Runs the React Native client's `npm run test:live` (Node.js, real Axios client and session
   manager). It signs in with the web account and registers a mobile account.
4. Signs in on the web with the mobile account.
5. Stops the stack and removes its volumes, then prints PASS or FAIL per step.

The outage checks stop and restart only the `api` service of the integration project.

## What it covers

| Area                         | Web (Playwright, production build)                   | Mobile (Jest, Node.js)                                |
| ---------------------------- | ---------------------------------------------------- | ----------------------------------------------------- |
| Registration and sign-in     | Registers the shared account; signs in with mobile's | Signs in with the web account; registers mobile's     |
| Current user                 | Account page                                         | `GET /v1/users/me` through the authenticated client   |
| Password policy and messages | `passwordCommon` in English and Turkish              | `passwordCommon`, `passwordTooShort`, both languages  |
| Problem Details              | `emailTaken`, `invalidCredentials`, `rateLimited`    | `INVALID_CREDENTIALS` with request ID, `EMAIL_TAKEN`  |
| Expiry and refresh           | Real 60-second expiry, three tabs, one rotation      | Real expiry, three concurrent calls, `SUPERSEDED` old |
| Isolation and switching      | Account switch in one browser, isolated contexts     | Two devices with different accounts                   |
| Sign-out                     | Protected page redirects to sign-in afterwards       | Refresh after sign-out is `REFRESH_TOKEN_INVALID`     |
| Rate limits                  | Per visitor: a limited visitor does not block others | Per device address                                    |
| Failure and recovery         | `unavailable` while the API is down, then sign-in    | Stored session `unavailable`, then restored           |

Results are recorded in the [Phase 4 specification](../phases/phase-4-integration-and-quality.md).
