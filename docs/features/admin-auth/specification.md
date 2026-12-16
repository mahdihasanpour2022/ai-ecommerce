# Admin Authentication Specification

**Status:** Approved implementation contract

This document owns observable Admin Authentication behavior. Architectural mechanisms are canonical in the security and ADR documents below.

## Required Context

- [Authentication architecture](../../security/authentication.md)
- [Authorization](../../security/authorization.md)
- [Security baseline](../../security/baseline.md)
- [Authentication ADR](../../architecture/adr/0010-authentication-strategy.md)
- [Frontend architecture](../../architecture/frontend-architecture.md)
- [Database architecture](../../architecture/database.md)
- [Frontend standards](../../standards/frontend.md)
- [Backend standards](../../standards/backend.md)
- [Testing standards](../../standards/testing.md)
- [API conventions](../../api/conventions.md)

## Problem

Administrative capabilities need a secure identity boundary that recovers silently from normal access expiry without refresh storms, while immediately denying invalid, disabled, unauthenticated, or insufficiently authorized access.

## Goals

- Authenticate eligible Admin Users independently from future Customers.
- Protect Persian RTL Admin pages and API operations with Backend authority.
- Recover eligible `ACCESS_TOKEN_EXPIRED` and `AUTHENTICATION_REQUIRED` requests through one refresh operation per execution context.
- Rotate and revoke current-session refresh capability safely.
- Provide accessible Persian user feedback for actionable failures without leaking sensitive information.

## Non-Goals

Customer authentication, MFA, SSO/social login, `logout-all`, a general Role/Permission editor, creating or promoting `SUPER_ADMIN` through UI/API, final enterprise session management, or Redis without a concrete approved requirement. The existing Customer OTP domain remains independent; Admin authentication must not reuse its challenges, flow cookie, sessions, throttles, or cryptographic keys.

## Actors

- **Eligible Admin User:** active staff identity with required Admin access.
- **Disabled/ineligible identity:** an identity that must not establish or continue Admin access.
- **Admin browser session:** one authenticated browser/device session; tabs in the same browser profile share cookies.
- **Backend API:** credential, session, Admin-status, and authorization authority.

## Functional Requirements

1. Admin login uses a mobile number canonicalized to `+989xxxxxxxxx` and a six-digit OTP; Persian/Arabic digits and accepted `09`, `+98`, or `0098` forms normalize to the same identity.
2. Before creating a challenge or calling the SMS provider, the Backend requires an active `AdminUser` with effective `admin.access`. An ineligible mobile receives `403 ADMIN_ACCESS_REQUIRED` and the Persian message `دسترسی لازم برای ورود به پنل را ندارید.`
3. A valid, unexpired, single-use OTP rechecks current Admin status and `admin.access`, then establishes the existing Access, Refresh, and CSRF session credentials and returns the safe current Admin/authorization snapshot.
4. A protected page without a recoverable session proceeds to login using an allowlisted return destination and without flashing protected content.
5. Normal logout revokes and clears only the current browser/device session; other device sessions remain active.
6. Every protected Backend operation checks current Admin/session status and required permission.
7. OTP verification does not start a periodic refresh timer.
8. A trusted administrative command provisions or transfers one or at most two mobile `SUPER_ADMIN` identities from protected environment values, uses no committed mobile or default credential, and fails atomically on ambiguous or conflicting state.
9. `SUPER_ADMIN` can list, create/re-enable, and revoke `ADMIN` access through operations protected by `admin.access.manage`; `ADMIN` retains all accepted panel permissions except access management.

## Security Requirements

Authentication cookies, opaque refresh hashing, CSRF, CORS, rotation, the configurable ten-second grace model, status enforcement, credential redaction, and first-Super-Admin constraints must follow the [authentication architecture](../../security/authentication.md). The Backend is default-deny. Frontend visibility is never authorization.

## API Requirements

Under `/api/v1`:

- `POST /auth/otp/request`: accept `{ mobile }`; when eligible, create or rotate an Admin-only challenge, send the OTP, set the HttpOnly Admin flow cookie, and return `OTP_PENDING`, masked mobile, `expiresAt`, and `resendAvailableAt`. Ineligible access returns `403 ADMIN_ACCESS_REQUIRED` without challenge/provider activity.
- `POST /auth/otp/verify`: accept `{ code }` with the Admin flow cookie; validate the challenge transactionally and issue the accepted Admin session cookies plus current authentication snapshot.
- `GET /auth/otp/flow`: recover `MOBILE_REQUIRED` or `OTP_PENDING` after login-page reload without exposing a challenge identifier.
- `POST /auth/bootstrap`: before protected rendering, validate Access plus current Refresh/session/Admin/permission state or atomically refresh missing/unusable Access, return the safe current snapshot, and restore the readable CSRF cookie.
- `GET /auth/csrf`: retain the compatibility recovery read, validate Refresh/session without rotation, and restore the existing session-bound CSRF cookie with a no-store response; normal Admin page entry uses `POST /auth/bootstrap` instead.
- `POST /auth/refresh`: validate the refresh cookie/session/CSRF as approved, rotate atomically, and issue replacement credentials.
- `POST /auth/logout`: revoke the current session refresh capability and expire its authentication cookies; repeated logout behavior must be safely defined.
- `GET /auth/me`: return `{ admin: { id, mobile, displayName? }, authorization: { roles, permissions } }`, with canonical mobile, sorted/deduplicated effective strings, and no token/session secret. Both `SUPER_ADMIN` and `ADMIN` require `admin.access`; only `SUPER_ADMIN` receives `admin.access.manage`.
- `GET /admin-access`: return active `ADMIN` and `SUPER_ADMIN` identities with canonical mobile, optional `displayName`, Role, creation time, and nullable latest session activity as `lastVisitedAt`.
- `POST /admin-access`: accept exact `{ mobile, firstName, lastName }`; require normalized Persian-only names, persist their combined value as `displayName`, and create or re-enable only the fixed `ADMIN` Role.

The final runtime and OpenAPI contract contains no email/username/password login endpoint or fallback. Temporary coexistence during the staged switch is not a supported final behavior.

Errors follow [API conventions](../../api/conventions.md): stable English `code`, Persian `message` when user-display text is appropriate, and no sensitive internals.

Each endpoint's implementation task has Swagger/OpenAPI impact. Its generated contract must reflect the implemented method and path, request and response DTOs, relevant status codes and stable error codes, cookie/CSRF authentication requirements, and useful authorization requirements without exposing credentials, tokens, or sensitive internals. These updates are part of the endpoint task's Definition of Done, not a later documentation task.

## Frontend Behavior

The browser sends eligible cookies to the same-origin Admin BFF; JavaScript does not read either authentication token or construct a Bearer header. The default timeout is 20 seconds and may be overridden for a justified endpoint. Server responses store the session-bound CSRF token in a readable host-only `SameSite=Strict` cookie; the frontend sends it in `X-CSRF-Token` on every unsafe request and never stores it in Web Storage. `proxy.ts` resolves protected entry before rendering and seeds the safe current snapshot without browser `/auth/csrf` plus `/auth/me` bootstrap calls.

The existing `/login` route is a two-stage mobile-to-OTP flow and recovers its authoritative stage through `/auth/otp/flow` on reload. It displays `403 ADMIN_ACCESS_REQUIRED` using the Backend Persian message without a frontend translation map. The authenticated header displays `displayName ?? mobile`; mobile text uses an explicit left-to-right bidi boundary. The `/access-management` navigation and route content are visible only with the `admin.access.manage` snapshot, while the Backend guard remains authoritative. Its create form requires first name, last name, and mobile before enabling submission; both names accept Persian letters only. The responsive list shows the combined name and the latest visit for both Admin Roles, with an explicit never-visited state.

Return destinations are allowlisted application-relative paths only. Absolute/protocol-relative URLs, backslashes, control characters, and unknown routes fall back to the protected Admin home.

Authentication recovery, stable error-code routing, and user feedback are centralized rather than implemented independently by pages or feature components. Specific `401`, `403`, disabled-account, refresh, and network outcomes are canonical in **Failure Scenarios** below.

## Concurrency Behavior

When multiple eligible requests return `401 ACCESS_TOKEN_EXPIRED` or `401 AUTHENTICATION_REQUIRED`, exactly one refresh operation is active within that frontend execution context. Other eligible requests wait. After success, all retry once. After a definitive Backend authentication failure, every waiter fails consistently and auth state transitions accordingly. OTP request, OTP verification, Bootstrap, logout, refresh, non-eligible or other-code `401`, every `403`, network errors, and already retried requests cannot recursively trigger refresh.

Tabs share cookies but may have separate JavaScript execution contexts. Rotation must tolerate legitimate same-session races using the architecture's configuration-driven grace model. Separate browsers/devices are independent sessions and each requires login.

## Failure Scenarios

| Scenario                                | Required outcome                                                                                                                                                                                                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Successful OTP verification             | Consume the valid Admin OTP once, establish one browser/device session, and enter protected Admin after safe bootstrap.                                                                                                                                                                    |
| Ineligible mobile                       | Return `403 ADMIN_ACCESS_REQUIRED` and `دسترسی لازم برای ورود به پنل را ندارید.` without creating a challenge, calling the SMS provider, or creating a session.                                                                                                                             |
| Invalid/expired/consumed OTP             | Return the stable OTP error with safe Persian text; create no session and never reuse a consumed code.                                                                                                                                                                                      |
| Admin disabled after authentication     | Protected/current-session behavior returns `ACCOUNT_DISABLED`; no refresh; clear state and require login.                                                                                                                                                                                  |
| Authentication throttled                | Return generic `429 AUTH_RATE_LIMITED` with `Retry-After`; create no session/credential and do not reveal the limiting bucket.                                                                                                                                                             |
| CSRF bootstrap                          | With a valid Refresh cookie and active session, return the existing token without rotation and with no-store handling; otherwise fail without exposing credential details.                                                                                                                 |
| Missing/invalid CSRF                    | Reject unsafe authenticated requests with `403 CSRF_VALIDATION_FAILED`; issue no credentials and record a safe security event where appropriate.                                                                                                                                           |
| Expired access token                    | Silent single-flight refresh and one retry.                                                                                                                                                                                                                                                |
| Invalid or missing access token         | A missing Access credential reported as `AUTHENTICATION_REQUIRED` on an eligible ordinary request joins reactive refresh; pre-render Bootstrap may also recover missing/unusable Access from a valid current Refresh credential. `INVALID_ACCESS_TOKEN` remains non-refreshable; definitive recovery failure cleans up and requires login.                 |
| Successful refresh                      | Rotate credentials atomically, release waiters, and retry once.                                                                                                                                                                                                                            |
| Concurrent expired responses            | One active refresh per execution context; all waiters settle without a storm.                                                                                                                                                                                                              |
| Expired/revoked refresh credential      | Definitive failure, clear current auth state, and require login.                                                                                                                                                                                                                           |
| Reuse within approved grace behavior    | With the same active session and valid CSRF token, decrypt and return the exact latest current credential from the bounded recovery envelope without another rotation.                                                                                                                     |
| Suspicious reuse outside grace behavior | Return `REFRESH_TOKEN_REUSED`, issue no credentials, record a security event, revoke only the affected current session/token family, stop refreshing, and require login; other Admin sessions remain valid.                                                                                |
| Current-session logout                  | Revoke that session and clear its cookies/state; other devices remain active.                                                                                                                                                                                                              |
| AdminUser disabled                      | Reject protected calls from all of that Admin's sessions with `ACCOUNT_DISABLED`; do not refresh.                                                                                                                                                                                          |
| Protected page unauthenticated          | Proceed to login without protected-content flash.                                                                                                                                                                                                                                          |
| `403`                                   | No refresh; display appropriate Persian error behavior.                                                                                                                                                                                                                                    |
| Network failure during refresh          | Retry exactly once for transport failure without a valid Backend auth response. If it also fails, stop, keep auth temporarily unresolved/recoverable, do not clear credentials or infer logout, and keep the login entry on its accessible loading state without exposing a failure panel. |
| Lost refresh response                   | Do not assume whether the Backend rotated; tolerate the ambiguity through the approved recovery/grace design.                                                                                                                                                                              |

## Acceptance Criteria

- Reactive client recovery remains limited to eligible ordinary requests returning `401 ACCESS_TOKEN_EXPIRED` or `401 AUTHENTICATION_REQUIRED`; pre-render Bootstrap may independently recover missing/unusable Access from a valid Refresh credential. Other `401` codes and every `403` remain non-refreshable.
- `N` concurrent eligible failures create one refresh operation per frontend execution context and at most one retry per original request; every queue branch settles.
- No periodic refresh timer exists.
- Both auth tokens remain inaccessible to JavaScript and are never logged; no Bearer header is constructed by the frontend.
- The CSRF token remains session-bound in a readable host-only `SameSite=Strict` cookie, is never an authentication signal, restores safely across reload/expired-access cases, and every unsafe authenticated request enforces it plus exact-origin controls.
- OTP request/verification and other unauthenticated authentication requests enforce the accepted exact-Origin/Fetch-Metadata boundary without pretending a pre-session CSRF token exists.
- Disabled Admin access is rejected before access-JWT expiry.
- Normal logout revokes only the current session; its refresh credential cannot obtain another access token.
- `AdminUser` disable makes every one of that Admin's sessions unusable before JWT expiry; this does not change normal current-session logout semantics.
- A refresh transport failure receives exactly one controlled retry; definitive Backend auth failures receive none. A second transport failure does not log out, clear authentication, or loop.
- Reuse outside valid grace behavior returns `REFRESH_TOKEN_REUSED` and revokes only the affected current session/token family.
- Runtime defaults are configuration-driven: access 15 minutes, refresh 7 days, and reuse grace 10 seconds.
- Access JWTs use the accepted Ed25519/EdDSA key ring and required header/claim validation; authorization data is not embedded.
- Admin OTP request/verification uses independent challenge, flow-cookie, keyed-digest, throttling, and cryptographic domains; plaintext OTP, submitted mobile, flow cookie, and tokens are never logged.
- Mobile/IP OTP and session/IP refresh throttles enforce their accepted configurable limits, generic `429` behavior where applicable, and no permanent lockout.
- `/auth/me` returns only `id`, canonical `mobile`, optional `displayName`, and sorted effective Role/Permission strings; Admin eligibility requires `admin.access`, and Backend state remains authoritative.
- The fixed Role/Permission matrix grants `admin.access.manage` only to `SUPER_ADMIN`; every access-management endpoint independently enforces it in the Backend.
- Trusted Super Admin provisioning uses one or two protected environment-supplied mobiles, no HTTP endpoint, and an atomic idempotent command that fails safely on ambiguous state.
- User-display messages are Persian and Admin UI is `fa-IR` RTL and accessible.
- Relevant contract, security, concurrency, integration, and critical-flow tests pass.
- Swagger/OpenAPI accurately documents all implemented authentication endpoints and their API-visible contracts, and no stale authentication contract remains.

## Accepted Persistence Contract

The implemented persistence contract uses canonical unique required Admin mobile identity, independent Admin OTP challenge and mobile-throttle persistence, fixed `ADMIN`/`SUPER_ADMIN` grants, and soft access revocation. The reviewed final migration rejects any active Admin without a canonical mobile before removing the legacy email, username, password-hash, and password-login throttle persistence; the final schema and runtime retain no legacy credential fallback.
