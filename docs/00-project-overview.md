# Project Overview

## Vision

Build a production-quality clothing-commerce platform that helps customers discover apparel and authorized staff manage nested categories, products, images, pricing, and inventory data.

## Users and applications

- Customers browse the **Storefront** at the planned `example.com` domain.
- Authorized staff use the separate **Admin Panel** at planned `admin.example.com`.
- Both clients use the **Backend API** at planned `api.example.com`.

These are placeholder production domains; final names, environments, and DNS are open decisions.

## Intended repository model

The accepted target is a Yarn Workspaces/Turborepo monorepo containing `apps/storefront`, `apps/admin`, `apps/api`, and only justified shared packages. It should enable atomic contract changes, consistent tooling, and selective builds without coupling application deployment.

## Current stage and repository reality

The Admin identity boundary now uses required unique canonical Iranian mobile identity and an independent six-digit OTP flow. Active `ADMIN` and `SUPER_ADMIN` identities with effective `admin.access` can authenticate; only `SUPER_ADMIN` receives `admin.access.manage` and can use the `/access-management` route and guarded list/create/re-enable/revoke API. A trusted one-shot provisioner creates or transfers at most two mobile Super Admin identities without exposing an HTTP provisioning surface, and the final migration removes the former email/username/password credential and password-login throttle persistence.

The engineering foundation, independent Admin and Customer authentication boundaries, catalog persistence plus protected/public Backend contracts, the minimum internal Order purchase-eligibility prerequisite, and Product Rating are implemented. The Order slice persists constrained `Order`/`OrderItem` facts and exposes one boolean service consumed by Rating and reserved for future Review, but intentionally has no public endpoint or production Checkout/Payment/fulfillment writer. Product Rating persists one score per Customer/Product, exposes authenticated eligibility and create/update contracts, and adds the same public/protected aggregate shape to Product responses. Final Customer-auth regression gates, owner usability review, and UI-team visual design remain pending. The former Admin catalog frontend routes and their route-specific UI, hooks, and tests have been removed so future frontend work can proceed one owner-selected route at a time from a supplied UI reference and an explicitly approved bounded plan. The product direction is clothing commerce, and Workspaces/runtime identifiers use the approved `e-commerce` naming with SQL-safe `e_commerce` PostgreSQL identifiers. The repository uses Yarn Classic 1.22.22 Workspaces with Turborepo orchestration. The Next.js 16.3.2 Storefront includes a Persian RTL three-route OTP login/registration slice, same-origin BFF, Customer session provider, TanStack Query hooks, and Product rating interaction; `apps/admin` contains the protected Persian RTL login and authenticated root, first-render-safe user-selectable light/dark theming, independent exact Tailwind 4 utilities, application-local shared UI primitives alongside Ant Design, TanStack Query-backed authentication mutations over the existing Axios/BFF security path, Product rating aggregates in its Product table, JSDOM interaction tests, and Chromium Playwright foundations; `apps/api` contains the strict-TypeScript NestJS Modular Monolith/OpenAPI foundation, independent Admin and Customer identity/session/authentication boundaries, catalog module, Product Rating module, and internal Order eligibility module; and the root owns repository orchestration.

Persian (`fa-IR`) and right-to-left layout are the accepted frontend language and direction. Admin uses a same-origin Next.js BFF and pre-render Proxy authentication gate. Storefront browsing remains public, and its optional Customer authentication uses a separate same-origin BFF, cookies, session state, and Backend namespace.

The Backend implements the Admin `/api/v1/auth/**` boundary and the Customer `/api/v1/customer-auth/**` OTP request, verification, registration, flow, bootstrap, refresh, and logout contracts, plus protected Category management, bounded protected Product reads, atomic Draft Product/Variant/Inventory creation, Product lifecycle/update, retained Variant update/reactivation, optimistic-version absolute Inventory update, secure Product Image upload/order/replacement/removal and controlled protected/public image content, protected/public singleton rial/toman display-setting routes, minimum public Category tree plus Active Product summary/detail routes, and authenticated Product Rating eligibility/write routes. Customer OTP delivery is isolated behind a server-only Ghasedak adapter; opaque flow authority, Access, and Refresh stay in Customer-specific HttpOnly cookies, while browser JavaScript reads only the session CSRF cookie. The Admin currently provides its protected authentication experience and Product catalog table. Storefront exposes temporary minimal `/auth`, `/auth/verify`, and `/auth/register` forms; final visual design remains deferred pending UI-team input. Storefront Product detail URLs use the immutable Product UUID plus the percent-encoded current full Product name; ID-only and stale-name URLs permanently redirect to that canonical route without persisting a slug. Generated Swagger/OpenAPI remains available at `/api/docs` only in development and test; production documentation is disabled.

Local development uses non-conflicting ports: Storefront `3000`, Admin `3001`, and API `3002`. Application-owned environment values, safe examples, validation behavior, and browser-exposure rules are defined in the [environment strategy](environment.md). The accepted local database contract uses pinned PostgreSQL 18.6 through Docker Compose with isolated development and test databases. The API owns Prisma 7.10 tooling, the implemented Admin, Customer-auth, and catalog persistence boundaries with additive migrations, and the documented [first-Super-Admin provisioner](development/admin-provisioning.md).

GitHub Actions provides the minimal repository quality gate for pull requests and pushes to `main`. It reproduces the frozen Yarn installation and runs Prisma validation/generation, formatting, typecheck, lint, build, all real workspace tests, and the focused Admin production-build Chromium smoke without deployment or database infrastructure. See [continuous integration](development/ci.md).

## Out of scope now

Further schemas/migrations, catalog behavior beyond approved active tasks, infrastructure, deployment, and unapproved dependency changes require separately approved tasks. Microservices, event-driven architecture, Kafka, Kubernetes, Elasticsearch, Redis, recommendation engines, advanced analytics, and speculative shared packages are not initial requirements.

See [product requirements](product/requirements.md), [MVP](product/mvp.md), [system architecture](architecture/system-architecture.md), and [task execution/context-efficiency standards](standards/execution.md).
