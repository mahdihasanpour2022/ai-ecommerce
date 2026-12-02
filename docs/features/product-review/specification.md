# Product Review

## Scope and lifecycle

Product Review lets an authenticated Customer with retained eligible purchase history submit one plain-text review for a Product and lets Storefront visitors read a bounded public page of published reviews. The accepted lifecycle is create-only: one immutable submission per Customer/Product, published immediately after persistence. Editing, deletion, moderation, status transitions, configurable sorting, reactions, replies, media, and rating changes are not part of this contract.

## Persistence contract

- `ProductReview` stores an opaque UUID, `customerId`, `productId`, trimmed plain text, and creation/update timestamps.
- `(customerId, productId)` is unique and the database constrains text length to 1 through 200 characters; executable markup and control characters are rejected at the Backend boundary before persistence.
- Customer or Product deletion cascades to its reviews; updates to either referenced identifier use `NO ACTION`.
- `(productId, createdAt DESC, id DESC)` supports the deterministic newest-first public Product review read.
- Cancellation, refund, and return capabilities do not currently exist. Their introduction must revisit both purchase eligibility and the retained review lifecycle.

## API and security contract

- `GET /api/v1/rating/{productId}/eligibility` is the shared authenticated, `no-store` eligibility read and returns `canReview` plus the current Customer's `myReview` alongside Rating state. Public Product data never carries Customer-specific eligibility.
- `GET /api/v1/catalog/products/{productId}` embeds the first five reviews and the same page metadata in its Product detail payload so initial rendering does not require a second Review request.
- `GET /api/v1/review/{productId}` is public and `no-store` for an Active Product, accepts strict positive `page` and `pageSize` query fields (default 10, maximum 50), and returns newest-first reviews with deterministic `id` tie-breaking in the canonical paginated envelope. Each item exposes only the review UUID, Customer first and last name, plain text, ISO 8601 creation time, and that Customer's optional rating for the same Product.
- `POST /api/v1/review/{productId}` requires the Customer Access cookie and session-bound `X-CSRF-Token`, accepts exactly `{ "text": string }`, and returns the persisted review UUID with `isPublished: true` in the canonical success envelope.
- `customerId` comes only from `CustomerAccessGuard` and `CurrentCustomerContext`. `PurchaseEligibilityService` derives eligibility from retained Order facts, and the Review service rechecks it immediately before persistence.
- Stable Review errors are `VALIDATION_FAILED` (400), `PRODUCT_NOT_PURCHASED` (403), `PRODUCT_NOT_FOUND` (404), and `REVIEW_ALREADY_EXISTS` (409). Customer authentication, CSRF, and safe internal failures retain their shared stable codes and Persian messages.
- Responses and logs expose no Customer identifier or mobile, Order facts, credentials, raw persistence errors, or database constraint names.

## Storefront and publication impact

- Guests retain the authentication path. An authenticated non-purchaser sees a disabled action with a visible reason; unresolved eligibility fails closed.
- Eligible submission uses the same-origin BFF and shared request adapter. Pending submission is single-flight; success is reported only after persistence, while failure preserves the entered text and displays the normalized safe Backend message.
- Storefront Product detail renders the embedded first five reviews without a second request. When more reviews exist, an explicit «نمایش همه دیدگاه‌ها» action enables the Review infinite query starting at page 2; an in-panel scroll sentinel then appends later pages five at a time. The review panel is height-bounded by the adjacent rating panel on desktop and owns its vertical overflow. Loading, failure, empty, rating, and date states remain explicit, and successful submission invalidates both Product detail and Review caches. Review still has no Admin moderation surface.

## Verification impact

- Persistence coverage owns uniqueness, text length, referential actions, and the Product-scoped index.
- Backend HTTP coverage owns the embedded initial page, public list pagination/order/rating/privacy, authentication, CSRF, UUID/body/plain-text validation, missing Product, non-purchaser rejection, eligible creation, duplicate conflict, and response/log redaction.
- Storefront coverage owns embedded-first-page ordering, infinite-page append/deduplication, public list states, purchaser/non-purchaser interaction, visible denial reason, pending single-flight behavior, success close/reset, and failure text preservation.
- Swagger documents the embedded initial page, public paginated read, shared eligibility fields, the Review mutation, cookie and CSRF requirements, query/body/response DTOs, status/error codes, cache behavior, and representative examples.
