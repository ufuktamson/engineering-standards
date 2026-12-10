# Logging, error handling and observability

## Error model

- **Expected errors** (validation failures, not found, conflict, unauthorized) are part of the domain. They are represented by typed error classes or results and mapped to user-facing messages or HTTP status codes.
- **Unexpected errors** (bugs, infrastructure failures) propagate to a single boundary per runtime, which logs them with context and returns a generic response or screen.
- Errors are never swallowed. A `catch` block either handles the error (recovers, retries, translates) or rethrows it with added context using `cause`.

## API error envelope (NestJS)

All error responses use RFC 9457 Problem Details with `Content-Type: application/problem+json`:

```json
{
  "type": "https://example.com/problems/validation-error",
  "title": "Validation failed",
  "status": 422,
  "detail": "The request body contains invalid fields.",
  "instance": "/v1/users",
  "code": "VALIDATION_ERROR",
  "requestId": "01J…",
  "errors": [
    { "field": "email", "code": "isEmail", "message": "email must be an email" }
  ]
}
```

- `code` is a stable, machine-readable identifier that clients switch on. `title` and `detail` are for humans and may change.
- `errors` appears only for validation errors.
- 5xx responses in production contain only `type`, `title`, `status`, `code: "INTERNAL_ERROR"` and `requestId`. No stack traces or internal messages.
- The `type` base URL is configured per project; the starter uses a placeholder documented in `.env.example`.
- Clients normalize HTTP failures into a single `AppError` type (`code`, `status`, `message`, `requestId`, `cause`) in `core/http`, so features never inspect Axios or fetch errors directly.

## Client error boundaries

| Starter      | Boundary                                                                                                                                                              |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React Native | Root error boundary in `src/app` showing a recovery screen; TanStack Query errors surfaced per screen; global handler for unhandled promise rejections in development |
| Next.js      | `error.tsx` per route segment where recovery makes sense, `global-error.tsx` at the root, `not-found.tsx`                                                             |

Error reporting to an external service is an optional module. Core exposes a single `reportError(error, context)` hook point that logs locally by default.

## Logging

| Starter      | Logger                                                        | Format                                                                                             |
| ------------ | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| NestJS       | Pino through `nestjs-pino`                                    | JSON to stdout in all environments; `pino-pretty` as a dev dependency for local readability only   |
| Next.js      | Thin wrapper over `console` emitting JSON lines on the server | JSON to stdout; Pino added only if a project needs log levels or transports beyond this            |
| React Native | Thin `logger` in `core`                                       | Console in development; in release builds only `warn` and `error` are kept, with no sensitive data |

Rules:

- Log levels: `fatal`, `error`, `warn`, `info`, `debug`, `trace`. Production default `info`.
- Every server log line carries `requestId` (from `x-request-id` if present and well-formed, otherwise generated) and, when available, `userId` (an opaque identifier, never email).
- **Redaction** is configured centrally, not left to call sites: `authorization`, `cookie`, `set-cookie`, `password`, `refreshToken`, `accessToken`, `token`, `secret` paths.
- Do not log full request or response bodies. Do not log personal data unless a project explicitly documents a lawful need.
- One log line per event, with structured fields instead of string interpolation.

## Observability (optional)

- OpenTelemetry is an optional module in NestJS (Node SDK with auto-instrumentations for HTTP, Express, Prisma where supported, PostgreSQL, ioredis) and in Next.js (instrumentation hook).
- Export via OTLP to an endpoint configured by environment variables. No vendor SDKs in core. The module is inert when the endpoint is not configured.
- Logs include the active `traceId` and `spanId` when the module is present.
- Health endpoints: liveness (process is up) and readiness (dependencies reachable) are core in NestJS; `/api/health` is core in Next.js.
