# Authorization

## Model

Use backend-enforced role-based access control (RBAC) for the independent Admin identity model. `AdminUser` has a conceptual many-to-many relationship with `Role`; `Role` has a conceptual many-to-many relationship with `Permission`. `SUPER_ADMIN` is a special Role, not an `isSuperAdmin` boolean. Protected endpoints evaluate the required action and, when necessary, resource context. Default-deny is required: no protected operation is allowed merely because a route or button exists.

The approved Admin access contract has two Roles: `SUPER_ADMIN` and `ADMIN`. An active Admin must hold effective `admin.access` to receive an Admin OTP, establish a session, or continue Admin application access. `/auth/me`, Bootstrap, and OTP verification return `id`, canonical `mobile`, and optional `displayName` as safe Admin identity plus sorted, deduplicated `roles` and effective `permissions` string arrays; they never return a wildcard or treat frontend state as authority.

The accepted permission registry is `admin.access`, `admin.access.manage`, `catalog.read`, `catalog.manage`, `customer.read`, `inventory.update`, `product.media.manage`, and `settings.price.display.unit.update`. The grants are fixed as follows:

| Role          | Effective permissions                                                                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SUPER_ADMIN` | Every registered permission, including `admin.access.manage` and `customer.read`, through explicit persisted grants                                                                    |
| `ADMIN`       | `admin.access`, `catalog.read`, `catalog.manage`, `customer.read`, `inventory.update`, `product.media.manage`, and `settings.price.display.unit.update`; never `admin.access.manage`    |

`admin.access.manage` is the Backend authority for listing, creating, re-enabling, and revoking Admin access. Its UI route and navigation visibility are usability controls for `SUPER_ADMIN`, not substitutes for the Backend guard. The access-management API can create or re-enable only `ADMIN`; it cannot create, promote, or revoke `SUPER_ADMIN`. Super Admin provisioning or transfer remains restricted to the trusted operational command and one or two environment-supplied canonical mobile numbers.

`customer.read` is the Backend authority for reading the registered-customer list and is granted only to `ADMIN` and `SUPER_ADMIN`. The customer-management guard resolves current effective permissions for every request, fails closed when the permission is absent, and the response contract must never expose Customer Session secrets or recovery data.

Revoking an `ADMIN` is a soft disable: set `disabledAt`, invalidate open Admin OTP challenges, and revoke all active sessions in one transaction. `SUPER_ADMIN` rows remain visible but cannot be revoked through the ordinary access-management operation. Public Active-catalog and display-setting reads continue to use explicit public DTOs and require no Admin permission.

## Enforcement rules

- UI visibility improves usability but is not authorization.
- Backend guards/policies enforce permissions for every protected operation; services also preserve invariants when invoked outside HTTP controllers.
- Authentication failures return stable `401` codes; an authenticated identity lacking permission returns `403 INSUFFICIENT_PERMISSION` without triggering refresh. User-display messages are Persian.
- An OTP request for a mobile that does not resolve to an active Admin with effective `admin.access` returns `403 ADMIN_ACCESS_REQUIRED` with `دسترسی لازم برای ورود به پنل را ندارید.`; it creates no challenge and calls no SMS provider. This deliberate product response is distinct from `403 INSUFFICIENT_PERMISSION` on an authenticated protected operation.
- Response filtering and resource scoping prevent data disclosure, not only writes.
- Role, permission, and Admin status changes must be enforceable without waiting for a long-lived JWT authorization snapshot to expire. Access tokens may identify the Admin/session, while the Backend remains capable of resolving current status and authorization. Caching is Deferred until measurement justifies it.
- Access JWTs contain no Role or Permission claims. The Backend resolves current effective authorization for `/auth/me` and each protected operation; UI permission data is a usability snapshot only.
- Disabling an `AdminUser` causes protected calls from all of that Admin's independent sessions to fail with `401 ACCOUNT_DISABLED` even if their access JWTs have not naturally expired. Normal logout still revokes only one current session.
- Privilege assignment, account changes, destructive catalog operations, inventory changes, and other sensitive actions should be auditable when audit scope is approved.
- Never trust client-supplied role, permission, ownership, price, or inventory claims.

## Accepted persistence boundary and deferred decisions

The implemented explicit join-model, constraint, reference-data, and bootstrap-lock design is canonical. The fixed `ADMIN` Role and `admin.access.manage` Permission preserve the existing Super Admin, reject missing or duplicate reference grants, and keep Admin OTP persistence independent from Customer OTP persistence. Broader role editors, resource scopes, arbitrary Role assignment, separation of duties, additional Super Admin safeguards, audit retention, and emergency access remain Deferred. Customer authorization remains separate.
