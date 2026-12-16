# Backend Admin OTP Login

Admin authentication uses canonical Iranian mobile identity and a six-digit OTP. The runtime exposes `POST /api/v1/auth/otp/request`, `POST /api/v1/auth/otp/verify`, `GET /api/v1/auth/otp/flow`, Bootstrap, Refresh, Logout, CSRF, and current-identity endpoints. No email, username, password, or legacy `/auth/login` fallback remains.

## Admin frontend

The Admin serves the accessible Persian RTL flow at `/login`. The first step normalizes supported Iranian mobile forms; a successful request advances to OTP entry, and reload restores only the safe `MOBILE_REQUIRED` or `OTP_PENDING` flow state. `403 ADMIN_ACCESS_REQUIRED` displays the Backend Persian message without a frontend translation map. Successful verification creates the existing cookie session and navigates only to an allowlisted relative return destination.

`proxy.ts` gates current Admin routes before rendering, forwards credential cookies to Backend Bootstrap, and injects only the validated mobile identity and authorization snapshot. Authentication cookies remain HttpOnly; browser JavaScript reads only the host-only `SameSite=Strict` CSRF cookie for unsafe-request headers. No credential enters Web Storage, IndexedDB, URLs, logs, or rendered markup.

All browser requests use the same-origin `/api/v1/**` BFF. Only `401 ACCESS_TOKEN_EXPIRED` or `401 AUTHENTICATION_REQUIRED` joins the single-flight Refresh flow, and each affected request replays at most once. OTP request, OTP verification, flow recovery, Bootstrap, Logout, and Refresh are refresh-ineligible. Definitive authentication failures clear user-scoped query state; transport uncertainty remains recoverable.

## OTP contract

Before creating a challenge or calling the SMS provider, OTP request resolves an active `AdminUser` with effective `admin.access`. Ineligible mobiles receive `403 ADMIN_ACCESS_REQUIRED` and `دسترسی لازم برای ورود به پنل را ندارید.` without challenge or provider activity. Eligible requests persist only a keyed OTP digest and opaque flow-token hash in Admin-specific tables and set an independent HttpOnly flow cookie.

OTP verification transactionally checks flow authority, expiry, attempt count, single use, current Admin status, and current `admin.access`. Success creates the established Access, Refresh, and CSRF credentials; the JSON response exposes only `{ admin: { id, mobile, displayName? }, authorization: { roles, permissions } }`. Access tokens contain identity/session claims, not Role or Permission claims.

## Current-session endpoints

Bootstrap, `/auth/me`, Refresh, Logout, and CSRF preserve the existing fixed-lifetime session, atomic Refresh rotation/recovery, current-state authorization, exact Origin/Referer, Fetch Metadata, and CSRF policies. Revoked Admin access takes effect before Access-token expiry because every protected request reloads current session and RBAC state.

The three session cookies remain host-only: Access and Refresh are HttpOnly `SameSite=Lax`; CSRF is readable `SameSite=Strict`. Production adds `Secure`; none uses `Domain`. Logout revokes only the owning session and expires all three cookies.

## Required runtime configuration

The API validates database, JWT, CORS, CSRF, Refresh recovery/throttle, Ghasedak provider, Customer OTP, and independent Admin OTP/mobile-throttle configuration before application creation. Exact names and safe placeholders are documented in [Environment Strategy](../environment.md) and `apps/api/.env.example`. Real keys must be injected through the approved secret mechanism and never committed.

Generated OpenAPI is available at `/api/docs` and `/api/docs-json` in development/test only. The canonical detailed behavior and security invariants live in [Admin Authentication](../features/admin-auth/specification.md) and [Authentication](../security/authentication.md).
