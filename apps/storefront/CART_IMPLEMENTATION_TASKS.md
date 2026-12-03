# Cart implementation tasks

## Approved scope and fixed decisions

- The Cart belongs only to an authenticated Customer. A guest who tries to add an item sees the dedicated guest Cart login modal and can return to the same Product page after login; the item is not added automatically after login.
- A Cart line identifies a `ProductVariant`, because the Variant is the sellable size/color/SKU unit. The client never supplies `customerId`, price, discount totals, or currency calculations.
- Backend values and validation are authoritative for Product/Variant visibility, current price, discount, inventory, quantity, ownership, totals, and eligibility.
- Canonical Cart currency is `IRR`. Monetary property names do not contain a `Rial` suffix; every monetary value in one response uses the root `currency` value.
- The full Cart response uses one flat `singleResult`: item data and aggregate values are siblings; there is no nested `summary` object.
- TanStack Query owns Cart server state. Zustand must not duplicate Cart items, totals, badge count, request status, or mutation state.
- The Header badge displays `totalQuantity`, is hidden when the value is zero, and the Cart control navigates to `/checkout/cart`.
- The `/checkout/cart` page UI is explicitly outside this task list because the owner will implement it.
- Existing in-progress Storefront files under the Product Cart modal and Product seller area must be preserved and completed rather than replaced or reverted.

## Target HTTP contracts

### Full Cart result

`GET /cart` and successful Cart mutations return the repository-standard success envelope whose `singleResult` has this shape:

```ts
interface CartResult {
  readonly items: readonly CartItemResult[];
  readonly distinctItemsCount: number;
  readonly totalQuantity: number;
  readonly originalItemsTotal: number;
  readonly payableItemsTotal: number;
  readonly totalDiscount: number;
  readonly currency: 'IRR';
  readonly isCheckoutEligible: boolean;
  readonly updatedAt: string;
}

interface CartItemResult {
  readonly cartItemId: string;
  readonly productId: string;
  readonly variantId: string;
  readonly name: string;
  readonly description: string | null;
  readonly mainImage: ProductMainImageResult | null;
  readonly sku: string;
  readonly color: string | null;
  readonly size: string | null;
  readonly specifications: Readonly<Record<string, unknown>>;
  readonly quantity: number;
  readonly originalUnitPrice: number;
  readonly payableUnitPrice: number;
  readonly unitDiscount: number;
  readonly originalLineTotal: number;
  readonly payableLineTotal: number;
  readonly lineDiscount: number;
  readonly availabilityStatus: 'AVAILABLE' | 'OUT_OF_STOCK' | 'INACTIVE';
}
```

`ProductMainImageResult` must reuse the established public Product image contract instead of introducing a second image shape.

### Indicator result

`GET /cart/indicator` returns the standard success envelope with:

```ts
interface CartIndicatorResult {
  readonly totalQuantity: number;
}
```

The indicator endpoint is used for the initial authenticated Header load. A successful Cart mutation supplies the new `totalQuantity`, so the Storefront updates the indicator cache without making an immediate second indicator request.

### Mutation inputs

- `POST /cart/items`: `{ variantId: string; quantity: number }`; adds the requested positive quantity to the existing Variant line or creates it.
- `PATCH /cart/items/:itemId`: `{ quantity: number }`; replaces the line quantity with a positive absolute quantity.
- `DELETE /cart/items/:itemId`: no body; removes exactly one line owned by the current Customer.
- `DELETE /cart/items`: no body; atomically and idempotently removes all lines from the current Customer Cart.
- Quantity zero is not an update shortcut; callers use the applicable DELETE endpoint.

## Prioritized implementation tasks

### P0 — Backend persistence and authoritative behavior

1. **Record the Cart feature contract before schema work.**
   - Add the approved authenticated-only persistence strategy, Variant ownership, endpoints, flat `singleResult`, `IRR` currency, total definitions, availability states, and explicit non-goals to the focused Cart feature specification.
   - State that Checkout, reservation, inventory decrement, shipping, tax, payment, guest Cart, Cart merging, and `/checkout/cart` UI are not part of this slice.
   - Declare Backend HTTP-contract and Swagger/OpenAPI impact.

2. **Preflight the disposable PostgreSQL/Prisma environment.**
   - Confirm the approved database container/environment is reachable before editing the Prisma schema or generating a migration.
   - Stop at this gate if the database or required migration tooling is unavailable; do not install host software as part of this task.

3. **Add the minimum persistent Cart schema.**
   - Add `Cart` with UUID `id`, unique UUID `customerId`, `createdAt`, and `updatedAt`.
   - Add `CartItem` with UUID `id`, UUID `cartId`, UUID `variantId`, positive integer `quantity`, `createdAt`, and `updatedAt`.
   - Add a unique constraint on `(cartId, variantId)` so one Variant has only one line per Cart.
   - Add indexes needed to resolve the current Customer Cart and its items without unbounded scans.
   - Relate Cart to `Customer`, and CartItem to `Cart` and `ProductVariant`; use deletion rules that cannot remove catalog history accidentally.
   - Add a database-level positive-quantity constraint in the migration in addition to DTO/domain validation.

4. **Create and review the Cart migration.**
   - Generate only the Cart tables, relations, indexes, unique constraint, and quantity check required by task 3.
   - Inspect the SQL before applying it to the disposable environment.
   - Verify forward application from the current schema and do not edit unrelated schema or migration history.

5. **Define Cart DTO parsing and public response DTOs.**
   - Validate UUID route/body identifiers and reject unknown or malformed payload shapes consistently with existing API conventions.
   - Enforce a documented positive maximum quantity per line; use the same boundary for add and update.
   - Define Swagger DTOs for `CartResult`, `CartItemResult`, `CartIndicatorResult`, and mutation bodies.
   - Reuse the public Product image, specifications, price, discount, and currency conventions already present in catalog responses.
   - Define stable English error codes and safe Persian messages for invalid quantity, missing line, invisible/inactive Variant, insufficient inventory, authentication, CSRF, and safe internal failure.

6. **Implement one Cart projection/calculation path.**
   - Load Cart lines with only the Product, Variant, image, price/discount, and inventory fields needed by the approved response.
   - Calculate unit values, line values, aggregate totals, and discount values on the Backend from current authoritative catalog data.
   - Guarantee `unitDiscount = originalUnitPrice - payableUnitPrice`, line totals equal unit values multiplied by quantity, and `totalDiscount = originalItemsTotal - payableItemsTotal`.
   - Return exact integer monetary values with `currency: 'IRR'`; never accept or reuse client-calculated money.
   - Return stale/unavailable lines with their explicit `availabilityStatus` and set `isCheckoutEligible` to false when any line is invalid for purchase.
   - Use this same projection after reads and mutations so response math cannot diverge by endpoint.

7. **Implement authenticated Cart retrieval.**
   - Implement `GET /cart` for the Customer identity from the authenticated session only.
   - Return an empty `CartResult` with zero totals when no Cart/items exist; absence of a Cart row is not a 404.
   - Do not expose another Customer identifier or allow Customer selection through query/path/body input.

8. **Implement the lightweight Header indicator.**
   - Implement `GET /cart/indicator` for the authenticated Customer.
   - Return only `totalQuantity`; return zero when the Customer has no Cart/items.
   - Calculate from persisted Cart items without loading images, descriptions, specifications, or full Product projections.

9. **Implement add-to-Cart transactionally.**
   - Implement `POST /cart/items` with `{ variantId, quantity }`.
   - Within one transaction, resolve/create the Customer Cart, validate public Product and active Variant state, validate inventory for the resulting quantity, and create or increment the unique Variant line.
   - Prevent concurrent requests from creating duplicate `(cartId, variantId)` rows or producing an invalid quantity.
   - Return the complete current `CartResult`, including the authoritative new `totalQuantity`.

10. **Implement absolute quantity updates.**
    - Implement `PATCH /cart/items/:itemId` with `{ quantity }`.
    - Scope the lookup to the authenticated Customer Cart to prevent IDOR; an item belonging to another Customer must not be observable.
    - Revalidate Product/Variant state and inventory before committing the new quantity.
    - Return the complete current `CartResult`.

11. **Implement one-item removal.**
    - Implement `DELETE /cart/items/:itemId` with no body.
    - Scope deletion to the authenticated Customer Cart and use the approved not-found behavior without leaking foreign-item existence.
    - Return the complete current `CartResult` after deletion.

12. **Implement atomic Cart clearing.**
    - Implement `DELETE /cart/items` with no body in the same Cart controller/service; do not create a separate module or loop through item deletion endpoints.
    - Delete all current Customer Cart items in one transaction and keep the operation idempotent when the Cart is already empty.
    - Return `200` with the complete empty `CartResult`, including `totalQuantity: 0`.

13. **Apply authentication, CSRF, and response-envelope conventions.**
    - Require the existing Customer access guard for every Cart endpoint.
    - Require the established CSRF header/policy for POST, PATCH, and DELETE endpoints; GET endpoints remain safe reads.
    - Use the global canonical API success/error envelope and safe exception mapping; do not add a Cart-specific envelope.

14. **Document every Cart endpoint in Swagger/OpenAPI.**
    - Document request bodies, UUID parameters, success DTOs, authentication cookie, CSRF header, and relevant 400/401/403/404/409 responses.
    - Confirm the documented `singleResult` is flat and all monetary properties share the root `currency`.

15. **Add targeted Backend tests.**
    - Cover empty retrieval, indicator zero, first add, repeated Variant add, quantity replacement, one-item removal, clear-empty idempotency, and clear-nonempty behavior.
    - Cover totals/discount arithmetic, `IRR`, item projection, unavailable/inactive Variant reporting, insufficient inventory, maximum quantity, malformed UUID/body, authentication, CSRF, ownership isolation, and concurrent duplicate-add protection.
    - Assert mutation responses and subsequent GET/indicator reads agree on `totalQuantity` and persisted lines.

### P1 — Storefront data integration

16. **Define Storefront Cart types and query keys.**
    - Mirror the approved Backend DTOs without redefining monetary units or adding presentation-only fields to the transport contract.
    - Add one Cart key factory with distinct readonly keys for the full Cart and indicator.
    - Ensure every request variable is represented in its applicable key.

17. **Add Cart hooks through the established request adapters.**
    - Add a full Cart query hook and a lightweight indicator query hook.
    - Add mutation hooks for add, absolute quantity update, one-item removal, and clear-all.
    - Use the existing same-origin `/api/v1/**` BFF path, authentication cookies, CSRF behavior, normalized `Admin/Storefront` HTTP error conventions, and TanStack Query adapters; feature hooks must not call Axios directly.
    - Do not automatically retry Cart mutations or definitive 4xx/authentication failures.

18. **Reconcile full-Cart and indicator caches after mutations.**
    - After a successful mutation, write the returned complete `CartResult` to the full-Cart cache.
    - Write `{ totalQuantity: result.totalQuantity }` to the indicator cache with `setQueryData`; do not immediately call `/cart/indicator` again.
    - Invalidate only if a mutation response cannot authoritatively reconcile a cache; await required invalidations and never use timers.
    - Clear every Cart query on logout, terminal authentication loss, or Customer identity change.
    - Do not persist Cart Query data in Zustand, Local Storage, or Session Storage.

19. **Complete the dedicated guest Cart modal already in progress.**
    - Preserve its independent Reoverlay name/controller and Product modal registration.
    - Use the heading `ورود به حساب کاربری` and exact body text `برای افزودن به سبد خریدتان ابتدا باید وارد سایت شوید.`
    - Preserve safe current pathname/search/hash return handling, login navigation, initial focus, focus trap, focus restoration, close behavior, RTL layout, light/dark theme support, and accessible title/description IDs.
    - Correct copied favorite-specific text/comments and use consistent lowercase DOM IDs/naming where touched.

20. **Connect Product Variant selection to add-to-Cart.**
    - Pass the currently selected `ProductVariant` from the Product detail composition to the seller/add button; do not add the Product root without its selected sellable Variant.
    - For `anonymous`, open the guest Cart modal and perform no mutation.
    - For `authenticated`, send the selected `variantId` and the approved initial quantity to the add mutation.
    - For `loading` or `unavailable` authentication status, missing/invalid Variant selection, unavailable Variant, or pending mutation, disable the action with accurate accessible state.
    - Enforce single-flight submission, show a pending state, and display the normalized Backend success/error outcome without duplicating error maps.

21. **Connect the Header Cart control and badge.**
    - Update the existing Header Cart control to navigate to `/checkout/cart` using the established Next.js navigation component/pattern.
    - Enable the indicator query only when authentication is confirmed; do not issue it for anonymous/loading/unavailable states.
    - Render a small white badge with the established Nice Red border and text tokens when `totalQuantity > 0`; hide it at zero rather than rendering a misleading badge.
    - Give the control an accessible name that includes the current quantity, keep keyboard/focus behavior intact, and prevent badge layout overlap at supported mobile/tablet/desktop widths.
    - Do not fetch the full Cart projection solely for the Header badge.

22. **Preserve the owner-owned `/checkout/cart` UI boundary.**
    - Do not implement Cart page layout, item cards, quantity controls, totals panel, empty state visuals, or checkout actions in this task.
    - Keep the agreed route target and Cart hooks/contracts ready for the owner-provided UI implementation.

23. **Add targeted Storefront tests.**
    - Guest Product add opens only the guest Cart modal and preserves safe return-to-login behavior.
    - Authenticated Product add uses the selected Variant, prevents duplicate pending submissions, and handles success/failure states.
    - Successful add/update/remove/clear mutations reconcile both full-Cart and indicator caches without an immediate extra indicator request.
    - Header indicator runs only for authenticated state, renders `totalQuantity`, hides zero, navigates to `/checkout/cart`, and remains accessible/responsive.
    - Logout or identity loss clears Cart data and removes the badge.

### P2 — Final scoped validation and handoff

24. **Validate the Backend Cart slice once after stabilization.**
    - Run only Cart-focused automated tests during iteration.
    - Run the affected API typecheck/lint/build and the required Cart contract/Swagger validation once after the implementation stabilizes.
    - Re-run a gate only if later changes invalidate its evidence.

25. **Validate the Storefront integration once after stabilization.**
    - Run only the Product add, guest Cart modal, Cart hooks/cache, and Header indicator tests directly affected by this slice.
    - Run the affected Storefront typecheck/lint/build once after stabilization.
    - Perform live review at approximately 360 px, 768 px, 1280 px, and the wider existing Header layout; verify light/dark themes, RTL, focus, pending/disabled behavior, and no badge overflow.

26. **Review scope and durable documentation.**
    - Confirm the diff contains no `/checkout/cart` UI, Zustand Cart store, guest Cart persistence, Checkout, Order, Payment, inventory reservation/decrement, shipping, tax, discount-code, or unrelated Product/Header redesign.
    - Update only durable Cart/API documentation changed by the implemented reality.
    - Report the exact validations run, their results, remaining owner-owned Cart page UI work, and any genuine blocker without starting another route or feature.

## Explicitly out of scope

- `/checkout/cart` page UI and its visual design.
- Guest Cart persistence, anonymous-to-customer Cart merge, or adding an item automatically after login.
- Checkout, address, shipping, tax, discount codes, Order creation, Payment, inventory reservation/decrement, or stock release.
- Cart drawer/mini-cart UI, multi-select deletion, saved-for-later, wish-list transfer, or cross-device/offline persistence.
- Zustand ownership of Cart data or persistence of Cart data in browser storage.
- Unrelated refactors of Product, Header, authentication, modal, query, catalog, or API infrastructure.
