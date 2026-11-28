# Product Rating

## Scope

Product Rating lets an authenticated Customer who retains an eligible fulfilled purchase assign one integer score from 1 through 5 to a Product. A later eligible submission atomically replaces that Customer's existing score. Review persistence and submission are owned by the separate Product Review contract; comments, moderation, and purchase lifecycle writers are outside this feature.

## Persistence and aggregate contract

- `ProductRating` stores the Customer, Product, integer score, and timestamps.
- `(customerId, productId)` is unique, `score` has a database check constraint from 1 through 5, and Product-scoped aggregate reads use the Product index.
- Customer or Product deletion cascades to its ratings; updates to either referenced identifier use `NO ACTION`.
- Product summaries and details expose `rate: { rateScore, rateCount }` in both public and protected contracts. Empty aggregates are `{ rateScore: 0, rateCount: 0 }`; non-empty averages are rounded to one decimal and count persisted rating rows.
- Detail reads use one Product-scoped aggregate query and list reads use one grouped batch query rather than one query per Product.

## Eligibility and security

- The authenticated `customerId` comes only from `CustomerAccessGuard` and `CurrentCustomerContext`; request data and public Product cache never supply identity or purchase evidence.
- `PurchaseEligibilityService` owns the retained-purchase decision from persisted Order facts. Rating uses that service for the private eligibility read and rechecks it immediately before every write.
- `GET /api/v1/rating/{productId}/eligibility` is the shared private eligibility read. It returns `canRate`, `myRate`, `canReview`, and `myReview`, is `no-store`, and remains separate from the public aggregate.
- `PUT /api/v1/rating/{productId}` requires the Customer Access cookie and the session-bound `X-CSRF-Token` header, accepts only `{ "score": 1..5 }`, and atomically creates or updates the unique rating.
- Stable Rating errors are `VALIDATION_FAILED` (400), `PRODUCT_NOT_PURCHASED` (403), and `PRODUCT_NOT_FOUND` (404). Authentication and CSRF failures retain the Customer-authentication error codes and safe Persian messages.

## Frontend behavior

- Storefront reads the aggregate from Product detail, reads private eligibility only for authenticated Customers, and submits through its same-origin BFF and shared request adapters.
- Rating controls stay unavailable while authentication or eligibility is unresolved and are disabled with a visible reason for a verified non-purchaser. Guests retain the sign-in flow.
- A successful mutation updates private eligibility, awaits invalidation/refetch of the Product detail query, and then reports success. Failure reports the normalized Backend message and does not invalidate Product detail.
- Admin renders the score and count from the existing Product list response without a per-row request.

## Verification impact

- Persistence coverage owns score constraints, uniqueness/upsert, and referential actions.
- Backend HTTP coverage owns authentication, CSRF, validation, missing Product, non-purchaser rejection, eligible create/update, aggregate zero/average/count behavior, and batched list aggregation.
- Frontend coverage owns the Product `rate` contract, non-purchaser state, mutation outcomes, and Admin aggregate cell.
- Swagger documents both authenticated Rating routes, the shared Review eligibility fields, cookies, CSRF header, request/response DTOs, status/error codes, and representative examples. No database or API change exists beyond the implemented Rating contracts recorded above.
