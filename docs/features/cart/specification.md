# Cart Feature Specification

## Scope and implementation status

This specification records the implemented contract for the authenticated Customer Cart. The
database schema and migration, all six Backend endpoints, Swagger/OpenAPI descriptions, and the
Storefront Cart query/mutation integration now exist. The Storefront also exposes the authenticated
Header indicator, optimistic Product add/quantity controls, and guest login handoff. The authenticated
`/checkout/cart` page displays its complete item projection, availability, empty/error/loading states,
and Backend-calculated totals; item mutations and Checkout actions on that page remain unimplemented.

A Cart belongs only to the Customer identified by the authenticated session. The Backend never
accepts `customerId`, prices, discounts, totals, or currency calculations from the Client. Guest
Cart persistence and automatic item addition or Cart merging after login are not supported.

## Persistent ownership

Each Customer has at most one persistent Cart. The Cart owns its Cart items, and every Cart item
identifies one `ProductVariant`, because the Variant is the sellable size/color/SKU unit. A Cart
cannot contain two lines for the same Variant; adding that Variant increases its existing positive
quantity instead of creating another line.

The Backend resolves current Product and Variant visibility, active state, inventory, price, and
discount from authoritative catalog data whenever it reads or mutates a Cart. Cart persistence does
not snapshot or accept those values from the Client. Referencing a Product Variant must not grant a
Cart operation authority to delete catalog history.

## HTTP contract

Every endpoint is authenticated as a Customer and derives ownership exclusively from the session:

- `GET /cart` returns the complete current Cart and returns an empty result rather than `404` when
  no Cart or items exist.
- `GET /cart/indicator` returns only `{ totalQuantity }` for the authenticated Header indicator.
- `POST /cart/items` accepts `{ variantId: string; quantity: number }` and creates a Variant line or
  adds the positive quantity to its existing line.
- `PATCH /cart/items/:itemId` accepts `{ quantity: number }` and replaces that owned line's quantity
  with the supplied positive absolute quantity.
- `DELETE /cart/items/:itemId` removes exactly one line owned by the authenticated Customer.
- `DELETE /cart/items` atomically and idempotently removes all lines owned by the authenticated
  Customer.

Quantity zero is never an update shortcut; callers use the applicable `DELETE` endpoint. Every
successful mutation returns the complete current Cart so the Client can reconcile both the full
Cart and indicator caches without an immediate indicator request.

## Public result contract

`GET /cart` and successful Cart mutations use the repository-standard success envelope. Its
`singleResult` is flat: `items` and every aggregate field are siblings, with no nested `summary`.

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
  readonly maxQuantity: number;
  readonly originalUnitPrice: number;
  readonly payableUnitPrice: number;
  readonly unitDiscount: number;
  readonly originalLineTotal: number;
  readonly payableLineTotal: number;
  readonly lineDiscount: number;
  readonly currency: 'IRR';
  readonly availabilityStatus: 'AVAILABLE' | 'OUT_OF_STOCK' | 'INACTIVE';
}

interface CartIndicatorResult {
  readonly totalQuantity: number;
}
```

`mainImage` reuses the established public `ProductMainImageResult`; Cart does not introduce a
second Product image shape. `GET /cart/indicator` uses the standard success envelope with a
`CartIndicatorResult` `singleResult` and does not load the full Cart projection.

## Authoritative calculations and availability

All monetary values are exact integer amounts in `IRR`; the currency is exposed both at the Cart
root and on every item. `unitDiscount` and `lineDiscount` are integer percentages from 0 through
100 rather than monetary values. Monetary property names therefore do not include a `Rial` suffix.
The Backend owns the following calculations from current catalog data:

```text
unitDiscount = current Product discountPercent
originalLineTotal = originalUnitPrice * quantity
payableLineTotal = payableUnitPrice * quantity
lineDiscount = current Product discountPercent
originalItemsTotal = sum(originalLineTotal)
payableItemsTotal = sum(payableLineTotal)
totalDiscount = originalItemsTotal - payableItemsTotal
distinctItemsCount = items.length
totalQuantity = sum(quantity)
maxQuantity = active Product/Variant ? min(current on-hand inventory, 99) : 0
```

`AVAILABLE` means the Product and Variant remain purchasable and current inventory satisfies the
line quantity. `OUT_OF_STOCK` means current inventory cannot satisfy that quantity. `INACTIVE`
means the Product is no longer publicly eligible or the Variant is inactive. Existing stale lines
remain visible with their status; any unavailable line makes `isCheckoutEligible` false. This flag
is Backend-derived Cart information and is not authorization for a future Checkout operation.
`maxQuantity` is a current display/control ceiling only; the Backend revalidates inventory and the
Cart quantity limit for every mutation.

The Product detail quantity control uses the selected Variant's public `quantity` for its optimistic
upper bound and disables increment when the Cart line reaches that exact value. Mutation-time
Backend inventory validation remains authoritative if stock changes after the Product detail read.

## Authentication, security, and response conventions

The existing Customer access guard protects every endpoint. Existing CSRF policy protects `POST`,
`PATCH`, and `DELETE`; safe `GET` reads remain subject to the established authentication contract.
Item lookup, update, and deletion are scoped to the current Customer Cart so a foreign item ID is
not observable. The global success/error envelope and safe exception mapping remain authoritative;
Cart does not add another envelope or expose internal catalog, inventory, or ownership details.

## Backend HTTP-contract and Swagger/OpenAPI impact

This slice adds six authenticated Cart operations to the Backend HTTP contract. Swagger/OpenAPI
must document their authentication cookie, CSRF header on unsafe methods, UUID path/body fields,
positive quantity bodies, standard success envelopes, flat `CartResult`, lightweight
`CartIndicatorResult`, and applicable safe error responses. The documented schemas must reuse the
public Product image contract and show that every monetary field shares the root `IRR` currency.

## Explicit non-goals

This slice does not implement Checkout, inventory reservation or decrement, stock release,
shipping, tax, discount codes, Order creation, Payment, guest Cart persistence, guest-to-Customer
Cart merging, or automatic addition after login. It also does not implement `/checkout/cart` item
controls or Checkout actions, a mini-Cart/drawer, saved-for-later behavior, or Cart persistence in
Zustand, Local Storage, or Session Storage.
