# Customer Address Specification

**Status:** Implemented; executable validation and owner usability review pending

This document records the observable Customer address and location behavior currently implemented by the Storefront and Backend. Generated Swagger/OpenAPI remains the executable HTTP contract.

## Scope

The feature lets an authenticated Customer list, create, update, and delete up to three owned addresses at `/profile/addresses`. Address records contain a title, province, city, full address, plaque, postal code, an optional unit, and an explicit default state. Recipient identity and mobile continue to come from the Customer profile and are not duplicated in the address contract.

Order address snapshots, manual ordering, maps, coordinates, autocomplete, and third-party runtime location lookups are out of scope. Checkout currently displays the account default address as the delivery address; changing it remains owned by the profile address list.

## HTTP contract

All routes use the `/api/v1` prefix and the canonical `ApiResponse` envelope. Customer-address routes require the `customerAccess` cookie. Unsafe address routes also require `X-CSRF-Token`; the Storefront sends them only through its same-origin BFF.

| Method and path | Access | Success status, code, and payload |
| --- | --- | --- |
| `GET /locations/provinces` | Public | `200 PROVINCES_FETCHED`; collection of `{ id, name }` |
| `GET /locations/cities?provinceId=<uuid>` | Public | `200 CITIES_FETCHED`; collection of `{ id, name }` belonging to the province |
| `GET /customer-addresses` | Authenticated Customer | `200 CUSTOMER_ADDRESSES_FETCHED`; owned addresses ordered by creation time then ID |
| `POST /customer-addresses` | Authenticated Customer + CSRF | `201 CUSTOMER_ADDRESS_CREATED`; created address |
| `PATCH /customer-addresses/:addressId/default` | Authenticated Customer + CSRF | `200 CUSTOMER_ADDRESS_DEFAULT_UPDATED`; selected address |
| `PATCH /customer-addresses/:addressId` | Authenticated Customer + CSRF | `200 CUSTOMER_ADDRESS_UPDATED`; updated address |
| `DELETE /customer-addresses/:addressId` | Authenticated Customer + CSRF | `200 CUSTOMER_ADDRESS_DELETED`; no data payload |

An address response is exactly `{ id, title, provinceId, provinceName, cityId, cityName, isDefault, fullAddress, addressLine, plaque, postalCode, unit, createdAt, updatedAt }`. `fullAddress` is a derived Persian-comma-separated display value from province through postal code; `unit` is `null` when omitted; timestamps are ISO date-time strings.

## Request validation

Create accepts only `title`, `provinceId`, `cityId`, `addressLine`, `plaque`, `postalCode`, and `unit`. Every field except `unit` is required. Update accepts the same allowlist as a non-empty partial payload. Unknown keys, including any Customer identifier, are rejected.

| Field | Implemented contract |
| --- | --- |
| `title` | Persian letters, Persian/Arabic/ASCII digits, and internal spaces only, trimmed/normalized, 1–80 code points |
| `provinceId` | Stable canonical UUID v5 from the versioned location dataset |
| `cityId` | Stable canonical UUID v5 whose city belongs to the effective province |
| `addressLine` | Plain text, 1–500 code points |
| `plaque` | Digits only, 1–20 digits after Persian/Arabic digits are normalized to ASCII |
| `postalCode` | Exactly 10 digits after Persian/Arabic digits are normalized to ASCII; format validation does not prove that the code is assigned |
| `unit` | Optional digits only, 1–20 digits after Persian/Arabic digits are normalized to ASCII |

Update cannot clear `unit` with `null` or an empty string. If only one of `provinceId` or `cityId` changes, the Backend validates it against the other value already stored on the owned address.

## Errors and ownership

Errors use the canonical error envelope and safe Persian messages. The directly feature-owned errors are:

| Status | Code | Meaning |
| --- | --- | --- |
| `400` | `BAD_REQUEST` | A `provinceId` query or `addressId` path value is not a valid UUID |
| `400` | `VALIDATION_FAILED` | Address body, field, or allowlist validation failed |
| `400` | `LOCATION_MISMATCH` | The selected city does not belong to the effective province |
| `404` | `ADDRESS_NOT_FOUND` | The address is absent or belongs to another Customer |
| `409` | `ADDRESS_LIMIT_REACHED` | The Customer already has three addresses |
| `409` | `DEFAULT_ADDRESS_CANNOT_BE_DELETED` | The selected address is the Customer default and another address must be selected first |

Authentication/session failures return `401`; CSRF or untrusted unsafe requests return `403`; unexpected failures return the safe standard `500` envelope. Update and delete intentionally return the same `ADDRESS_NOT_FOUND` result for missing and foreign-owned identifiers so ownership is not disclosed.

## Three-address limit and persistence

The Backend is authoritative for the maximum of three addresses per Customer. Creation takes a PostgreSQL transaction-scoped advisory lock derived from the authenticated Customer ID, counts owned addresses, inserts only while the count is below three, and marks the first address as default. Selecting a new default and deleting an address use the same per-Customer lock. A partial unique index permits at most one default per Customer, and deletion rejects the current default. Deleting a non-default address immediately frees one slot.

Each address has required foreign keys to its Customer and City, an index on `customerId`, and a unique `(id, customerId)` ownership key. Province is resolved and validated through City rather than duplicated on the address row. Location and address deletion behavior follows the migration's restrictive foreign-key policy.

## Location dataset

The versioned seed file is `apps/api/prisma/data/iran-locations-1404.json`. It is derived from `sajaddp/list-of-cities-in-Iran` version `3.1.2`, using the Iran administrative divisions workbook `offical/list.xlsx` for year `1404`, retrieved on `2026-12-05`.

- Dataset: `https://github.com/sajaddp/list-of-cities-in-Iran/tree/v3.1.2`
- Official workbook: `https://github.com/sajaddp/list-of-cities-in-Iran/blob/v3.1.2/offical/list.xlsx`
- Workbook SHA-256: `e58107e6d478366f98042c3f25b2f27032363976f0ce25dab91fc55ea03ad1df`
- Projection: provinces plus filtered real cities; urban zones are excluded

Stable UUIDs and upserts make the seed repeatable: rerunning it updates names and province relationships without creating duplicate rows. The runtime reads only the local database and has no third-party service dependency.

## Storefront behavior

The Persian RTL page implements loading, failure, empty, and populated states; create/edit and delete confirmation modals; awaited list invalidation after successful mutations; and safe Toast messages. Clicking a non-default profile card selects it through the CSRF-protected endpoint; the default card has a `nice-green` border and no delete action. Checkout reuses the list response and gives the default delivery address the same visual distinction. Creation is disabled after three loaded addresses. The form keeps persistent labels and linked errors, resets City when Province changes, prevents duplicate pending submissions, and preserves entered values after an ordinary failed mutation. On submit, the shared plain-text security validator rejects common executable/XSS signatures in the address line before any request, clears the form, reports a Persian error, and focuses the address field; Backend validation remains authoritative.

The page uses the existing Tailwind light/dark tokens and responsive address cards. Final owner usability approval remains separate from automated validation and this contract review.

## OpenAPI coverage

Swagger documents both location responses, the create/update request DTOs, default-selection operation, address response DTO, cookie and CSRF requirements, real success statuses, and the `400`, `401`, `403`, `404`, `409`, and `500` paths applicable to each operation. The controller still parses request bodies from `unknown`; the request DTO annotations describe the same allowlist, limits, optionality, UUID formats, and postal-code pattern enforced by the runtime parser.
