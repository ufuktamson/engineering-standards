# API contracts

Contract flow and tooling: [ADR-0007](../adr/0007-openapi-contract-flow.md). This document defines the conventions every API and client follows.

## REST conventions

- Base path `/v1`. URI versioning. A new major version is introduced only for breaking changes that cannot be made additive.
- Resources are plural nouns in kebab-case: `/v1/users`, `/v1/auth/sessions`.
- JSON bodies with camelCase properties. Timestamps in ISO 8601 UTC (`2026-12-10T12:00:00.000Z`). Identifiers are opaque strings (UUIDv7 recommended) and never sequential integers in public APIs.
- Status codes: `200` read and update, `201` create (with `Location`), `204` no content, `400` malformed request, `401` unauthenticated, `403` forbidden, `404` not found, `409` conflict, `422` validation error, `429` rate limited (with `Retry-After`), `5xx` server errors.
- Errors use Problem Details ([logging-and-error-handling.md](logging-and-error-handling.md#api-error-envelope-nestjs)).
- Pagination: cursor based. Request `?limit=20&cursor=…`; response `{ "data": [...], "nextCursor": "…" | null }`. `limit` has a documented maximum.
- Every operation has a unique `operationId` in camelCase (`listUsers`, `createSession`), a summary, documented responses including errors, and request/response schemas. CI fails if the generated document has operations without them (Phase 3 adds the check).

## OpenAPI document

- OpenAPI 3.1 where `@nestjs/swagger` supports it, otherwise 3.0.3 (verify in Phase 3).
- Generated from code, written to `openapi.json`, committed, and checked for drift in CI.
- Security schemes: `bearerAuth` (HTTP bearer, JWT).

## Reference auth API

The contract between the optional auth modules, revised after review finding R-0-7. Phase 1 vendors a hand-written OpenAPI document implementing exactly this section before any mobile authentication code is written. Phase 3 must generate a compatible document, and Phase 4 checks compatibility automatically. Any change here is breaking for both sides and needs an ADR.

### Operations

| Operation                  | Method and path                  | Request body                       | Success                                                           | Errors (`code`)                                                                                             |
| -------------------------- | -------------------------------- | ---------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `createSession` (sign in)  | `POST /v1/auth/sessions`         | `{ email, password, deviceName? }` | `201` `TokenPair`                                                 | `401 INVALID_CREDENTIALS`, `422 VALIDATION_ERROR`, `429 RATE_LIMITED`                                       |
| `refreshSession`           | `POST /v1/auth/sessions/refresh` | `{ refreshToken }`                 | `200` `TokenPair` (rotated)                                       | `401 REFRESH_TOKEN_INVALID`, `401 REFRESH_TOKEN_SUPERSEDED`, `401 REFRESH_TOKEN_REUSED`, `429 RATE_LIMITED` |
| `revokeSession` (sign out) | `POST /v1/auth/sessions/revoke`  | `{ refreshToken }`                 | `204`, also when the token is unknown, expired or already revoked | `422 VALIDATION_ERROR`                                                                                      |
| `getCurrentUser`           | `GET /v1/users/me`               | none (bearer)                      | `200` `CurrentUser`                                               | `401 ACCESS_TOKEN_INVALID`                                                                                  |
| `registerUser`             | `POST /v1/users`                 | `{ email, password, displayName }` | `201` `CurrentUser`                                               | `409 EMAIL_TAKEN`, `422 VALIDATION_ERROR`                                                                   |

Schemas:

- `TokenPair`: `{ accessToken: string, accessTokenExpiresAt: string (date-time), refreshToken: string, refreshTokenExpiresAt: string (date-time), tokenType: "Bearer" }`
- `CurrentUser`: `{ id: string, email: string, displayName: string, roles: string[] }`

Sign-out uses `POST` because it carries a refresh token in the body; `DELETE` with a request body is poorly supported by HTTP intermediaries and clients. `revokeSession` is idempotent and does not reveal whether a token was valid.

`registerUser` may be disabled per project (invite-only systems); clients hide registration when it returns `404`.

Reference contract 2.0 requires passwords of 12–128 characters for registration and new passwords,
including password changes. Existing-account sign-in accepts the existing 1–128 character input.
Password policy failures return `422 VALIDATION_ERROR` with structured field errors. Both clients
translate the known field and error codes. See [ADR-0016](../adr/0016-shared-auth-password-minimum.md).

### Server behavior

- **Atomic rotation:** refresh validates and rotates in one database transaction with a conditional update (token hash matches, not rotated, not revoked, not expired). Of several concurrent requests with the same token, exactly one succeeds.
- **Superseded versus reused:** a token rotated less than `REFRESH_REUSE_GRACE_SECONDS` ago (default 10) returns `401 REFRESH_TOKEN_SUPERSEDED` and changes nothing; no tokens are issued, so a racing attacker gains nothing. A rotated token presented after the grace period returns `401 REFRESH_TOKEN_REUSED` and **revokes the whole token family**.
- **Session invalidation:** sign-out revokes the token family; reuse revokes the family; password change or reset and account deactivation revoke all of the user's families. Access tokens stay valid until they expire (15 minutes at most). There is no access-token denylist in core; this trade-off is documented.
- **Access token failures** return `401 ACCESS_TOKEN_INVALID` from the authentication guard, which runs before any handler, so the rejected request had no effect.

### Client behavior

- **Single-flight refresh:** a client runs at most one refresh at a time per session; concurrent requests that fail with `ACCESS_TOKEN_INVALID` wait for that refresh.
- **Retry boundary:** the original request is retried **at most once**, only after a successful refresh, and only when it failed with `401 ACCESS_TOKEN_INVALID`. Network errors and timeouts on non-idempotent requests are never retried automatically.
- **Refresh outcomes:** success stores the new pair; `REFRESH_TOKEN_SUPERSEDED` re-reads the stored or cookie token once and retries if it changed, otherwise signs out; `REFRESH_TOKEN_INVALID` or `REFRESH_TOKEN_REUSED` clears the local session and shows the signed-out state.
- **Lost refresh response:** if a refresh times out without a response, the server may already have rotated the token. The client does not retry blindly; the next attempt receives `SUPERSEDED` or `REUSED`, and the user signs in again. This is the accepted safe failure.
- **Web:** the Next.js server calls these endpoints from contexts that can set cookies ([security.md](security.md#web)). A request's Cookie header is a snapshot. The web client uses a fresh browser request for a superseded refresh and scopes terminal outcomes to the presented credential. The current starter supports single-flight within one Node.js process. These rules do not change the API response codes, grace period or family revocation.
