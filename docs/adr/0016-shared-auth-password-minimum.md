# ADR-0016 — Shared minimum length for new passwords

- Status: Accepted by the owner
- Date: 2026-12-11
- Scope: NestJS, React Native and Next.js authentication

Phase 3 review found that the version 1 reference and mobile registration allowed eight
characters, while the security standard and NestJS required twelve.

Reference auth contract 2.0 uses 12–128 characters when registering or changing a password.
Existing-account sign-in keeps its current password requirements. The wire operations and
their error codes continue to follow the [reference API](../standards/api-contracts.md#reference-auth-api).
Clients handle password policy failures from `422 VALIDATION_ERROR` using localized field
messages. All three starters vendor identical reference bytes, and regressions check the
registration boundary and short existing-account sign-in input.
