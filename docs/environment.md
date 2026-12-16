# Environment Strategy

Environment configuration is application-owned, validated at its consumption boundary, and secret by default. Real `.env*` files are ignored. Each application tracks only a safe `.env.example` containing non-sensitive reference values or an explicit statement that it currently has no variables.

## Local applications

| Application | Workspace                | Local port | Development origin      | Environment values                                                       |
| ----------- | ------------------------ | ---------: | ----------------------- | ------------------------------------------------------------------------ |
| Storefront  | `@e-commerce/storefront` |       3000 | `http://localhost:3000` | Server-only Backend location below                                       |
| Admin       | `@e-commerce/admin`      |       3001 | `http://localhost:3001` | Public API base URL below                                                |
| API         | `@e-commerce/api`        |       3002 | `http://localhost:3002` | Runtime/database, authentication, and Product Image storage values below |

The REST base URL is `http://localhost:3002/api/v1`. Swagger UI is available at `http://localhost:3002/api/docs` in development and test only. The authentication backend accepts only exact configured origins; the tracked local example allows Storefront `http://localhost:3000` and Admin `http://localhost:3001`.

Run an application with its Workspace command:

```text
yarn workspace @e-commerce/storefront dev
yarn workspace @e-commerce/admin dev
yarn workspace @e-commerce/api dev
```

The Storefront and Admin scripts pin their development and production-server ports. The API uses its validated `PORT` default, so no local file is required. The API reads its process environment directly; its `.env.example` documents safe values but is not loaded automatically. Supply an API override through the invoking shell or process manager. Next.js owns each frontend application's `.env*` loading.

## Current value contract

| Name                                | Owner                                      | Type and allowed values                                                     | Requirement/default                                                          | Exposure                                         |
| ----------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------ |
| `NODE_ENV`                          | API                                        | `development`, `test`, or `production`                                      | Optional; defaults to `development`                                          | Server-only, non-secret                          |
| `PORT`                              | API                                        | Base-10 integer from 1 through 65535                                        | Optional; defaults to `3002`                                                 | Server-only, non-secret                          |
| `DATABASE_URL`                      | API Prisma CLI / trusted Admin provisioner | PostgreSQL connection URL for the explicitly selected target                | Required for Prisma configuration and provisioning; no implicit file loading | Server-only; credential-bearing                  |
| `TEST_DATABASE_URL`                 | API persistence integration tests          | PostgreSQL connection URL for `e_commerce_test`                             | Optional outside database integration validation                             | Server-only; credential-bearing                  |
| `PRODUCT_IMAGE_STORAGE_ROOT`        | API Product/Category Image storage         | Non-root filesystem path resolved by the API                                | Required in development/test; disabled and ignored in production             | Server-only, non-secret                          |
| `ADMIN_SUPER_ADMIN_MOBILE_1`        | Trusted Admin provisioner                  | Iranian mobile in local, `0098`, or canonical `+989xxxxxxxxx` form           | Required only for the one-shot provisioning process                          | Server-only, identity data                       |
| `ADMIN_SUPER_ADMIN_MOBILE_2`        | Trusted Admin provisioner                  | Optional second distinct Iranian mobile                                     | Optional; accepted only by the one-shot provisioning process                 | Server-only, identity data                       |

The API parses configuration before creating the NestJS application. Invalid values stop startup with an actionable error that describes the accepted shape without echoing the supplied value.

The `ADMIN_SUPER_ADMIN_MOBILE_*` variables are intentionally absent from `.env.example` values and are not runtime application configuration. Supply them only to the trusted one-shot command documented in [First Super Admin Provisioning](development/admin-provisioning.md); compile before identity injection.

Next.js also assigns its own standard `NODE_ENV`; it is framework-owned rather than an application setting and must not be overridden with a nonstandard value. The Storefront and Admin servers independently consume the non-public Backend location below.

| Name           | Owner                               | Type and allowed values                                                | Requirement/default                                  | Exposure                                         |
| -------------- | ----------------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------ |
| `API_BASE_URL` | Storefront and Admin, independently | Absolute HTTP(S) REST base URL without credentials, query, or fragment | Optional; defaults to `http://localhost:3002/api/v1` | Server-only BFF/Proxy destination; never bundled |

Set `API_BASE_URL` in each frontend server runtime when NestJS is not at the accepted local default. Browser code always calls that application's same-origin `/api/v1` BFF and never receives this value.

## Accepted authentication configuration contract

The implemented authentication backend consumes and validates access/refresh lifetimes, JWT, CORS, OTP/provider secrets, refresh throttles, the CSRF keyring, and refresh-recovery values before application creation. `.env.example` contains only non-secret defaults and intentionally unusable secret placeholders.

| Name                                     | Type/default                                                                       | Exposure and purpose                                                                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ACCESS_TOKEN_TTL`                       | Duration; default `15m`                                                            | Server-only, non-secret access lifetime                                                                                                          |
| `REFRESH_TOKEN_TTL`                      | Duration; default `7d`                                                             | Server-only, non-secret refresh/session lifetime                                                                                                 |
| `REFRESH_REUSE_GRACE_SECONDS`            | Integer; default `10`                                                              | Server-only, non-secret bounded recovery window                                                                                                  |
| `AUTH_JWT_PRIVATE_KEY`                   | Ed25519 private key; required                                                      | Secret active signing key; never tracked or logged                                                                                               |
| `AUTH_JWT_PUBLIC_KEYS`                   | Trusted Ed25519 verification key ring; required                                    | Server-only integrity-sensitive configuration containing active/retiring public keys keyed by `kid`                                              |
| `AUTH_JWT_ACTIVE_KID`                    | Non-empty key ID; required                                                         | Server-only, non-secret selector that must exist in the trusted key ring                                                                         |
| `AUTH_JWT_ISSUER`                        | Exact string; default `e-commerce-api`                                             | Server-only, non-secret required `iss` value                                                                                                     |
| `AUTH_JWT_AUDIENCE`                      | Exact string; default `e-commerce-admin`                                           | Server-only, non-secret required `aud` value                                                                                                     |
| `AUTH_REFRESH_RECOVERY_KEYRING`          | Exact JSON `{ "activeKid": "kid", "keys": { "kid": "base64" } }`; required         | Secret active/retiring exact 32-byte AES-256-GCM keys; separate from JWT, CSRF, OTP, and database material                                      |
| `CORS_ALLOWED_ORIGINS`                   | Exact origin list; environment-specific                                            | Server-only, non-secret; no wildcard, broad regex, or arbitrary reflection                                                                       |
| `AUTH_CSRF_HMAC_KEYS`                    | JSON object mapping safe key IDs to base64 256-bit-or-stronger HMAC keys; required | Independent secret active/retiring keyring that reproduces stable session-bound CSRF credentials without raw persistence                         |
| `AUTH_CSRF_ACTIVE_KID`                   | Non-empty key ID; required                                                         | Server-only selector that must exist in `AUTH_CSRF_HMAC_KEYS`; retiring keys remain through the maximum absolute session lifetime                |
| `AUTH_REFRESH_SESSION_LIMIT_PER_MINUTE`  | Integer; default `10`                                                              | Server-only, non-secret refresh requests per active session                                                                                      |
| `AUTH_REFRESH_IP_LIMIT_PER_MINUTE`       | Integer; default `30`                                                              | Server-only, non-secret refresh requests per IP                                                                                                  |
| `GHASEDAK_API_KEY`                       | Trimmed provider key; required                                                     | Secret server-only Ghasedak credential; never exposed to either frontend                                                                         |
| `GHASEDAK_OTP_TEMPLATE_NAME`             | 1–100 ASCII letters, digits, `_`, or `-`; required                                 | Server-only Ghasedak OTP template selector                                                                                                       |
| `CUSTOMER_AUTH_OTP_HMAC_KEY`             | Base64 encoding of at least 32 random bytes; required                              | Secret server-only key for challenge-bound OTP digests                                                                                           |
| `CUSTOMER_AUTH_MOBILE_THROTTLE_HMAC_KEY` | Base64 encoding of at least 32 random bytes; required                              | Independent secret server-only key for privacy-preserving mobile throttle rows                                                                   |
| `ADMIN_AUTH_OTP_HMAC_KEY`                | Base64 encoding of at least 32 random bytes; required                              | Independent secret server-only key for Admin challenge-bound OTP digests                                                                          |
| `ADMIN_AUTH_MOBILE_THROTTLE_HMAC_KEY`    | Base64 encoding of at least 32 random bytes; required                              | Independent secret server-only key for privacy-preserving Admin mobile throttle rows                                                              |

JWT verification accepts only configured keys and exact issuer/audience values; a token header cannot introduce trust material. The independent CSRF HMAC keyring derives the same 256-bit session credential at OTP verification/bootstrap while persistence retains only SHA-256; losing a still-required retiring key makes bootstrap fail closed. The refresh recovery JSON names exactly one active encryption key and may retain older keys needed to decrypt unexpired envelopes; keys must be exact 32-byte base64 values and unique/independent. Customer and Admin OTP/mobile-throttle keys are independent from one another and from session key material. Recovery keys decrypt only the at-most-ten-second authenticated envelope. Production secret injection, Ghasedak production key/template selection, and operational rotation runbooks remain release concerns; source-controlled secret defaults are prohibited.

## Adding configuration later

- Assign every new value to one application and document its name, type, requirement/default, and exposure.
- Validate server/runtime values before dependent services start. Errors may name the variable and accepted shape, but must not print its value.
- Treat every variable as server-only unless browser exposure is necessary and safe. A `NEXT_PUBLIC_` name is a deliberate public contract: Next.js inlines it into browser JavaScript at build time, so it must never contain credentials, tokens, private endpoints, or other secrets.
- Keep real credentials in ignored local files or an approved deployment secret mechanism. Examples contain safe placeholders only.
- If an environment value changes the output of a cacheable Turborepo task, add it to that task's `env` list (or `globalEnv` only when it truly affects every task). Do not use pass-through configuration for build-affecting values because it does not invalidate cached output.

`API_BASE_URL` is runtime-owned and does not enter frontend bundles or the build cache key.

The safe local PostgreSQL values, lifecycle commands, isolation, and guarded reset behavior are canonical in [Local PostgreSQL Development](development/local-postgresql.md). The tracked API example contains fixed loopback-only development credentials; they are public non-production values and must never be reused for a deployed environment.

Prisma CLI commands consume `DATABASE_URL` through `apps/api/prisma.config.ts`. Prisma 7 does not load the tracked example or ignored `.env` files automatically in this repository; supply the value through the invoking shell or process manager. See the [Prisma workflow](development/prisma.md).

`PRODUCT_IMAGE_STORAGE_ROOT` contains durable application data rather than disposable build output. The local default `apps/api/tmp/product-images/` is ignored by Git and must never be manually cleaned, renamed, or used by tests. Product/Category image replacement and owner deletion are the only supported removal paths: they commit a durable cleanup record before deleting bytes and retry failed cleanup. Tests provide a separate temporary storage root.
