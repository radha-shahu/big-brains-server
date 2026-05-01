# Ecommerce API Documentation

## Base Information

- Base URL: `http://localhost:3000/api/ecommerce`
- Content-Type: `application/json`
- Database: `ECOMMERCE_MONGODB_URI`

## Authentication

Protected ecommerce endpoints require an ecommerce JWT:

```http
Authorization: Bearer <token>
```

Existing employee/user-service tokens are not valid for ecommerce protected routes.

## Success Responses

All successful responses include `status: "success"`. List endpoints usually include `results`, and paginated endpoints include a `pagination` object.

Generic single-resource shape:

```json
{
  "status": "success",
  "data": {
    "resource": {}
  }
}
```

Generic list shape:

```json
{
  "status": "success",
  "results": 10,
  "data": {
    "resources": []
  }
}
```

### Success HTTP Status Codes

| HTTP Status | Meaning | Common Scenarios |
| --- | --- | --- |
| `200 OK` | Request succeeded | Health check, login, reads, updates, deletes, cart/wishlist mutations, checkout preview |
| `201 Created` | Resource was created | Register customer, create address, create review, create category, create product, place order |

### Success Status By Endpoint Group

| Endpoint Group | Success Status |
| --- | --- |
| `GET /api/ecommerce` | `200 OK` |
| `POST /api/ecommerce/auth/register` | `201 Created` |
| `POST /api/ecommerce/auth/login` | `200 OK` |
| `POST /api/ecommerce/auth/change-password` | `200 OK` |
| Profile reads/updates | `200 OK` |
| Category/product reads | `200 OK` |
| Cart operations | `200 OK` |
| Wishlist operations | `200 OK` |
| Address create | `201 Created` |
| Address reads/updates/deletes/default changes | `200 OK` |
| Checkout preview | `200 OK` |
| Checkout place order | `201 Created` |
| Order reads | `200 OK` |
| Review create | `201 Created` |
| Review reads/updates/deletes | `200 OK` |
| Admin category/product create | `201 Created` |
| Admin category/product reads/updates/deletes | `200 OK` |
| Admin account/order reads/updates | `200 OK` |

## Error Responses

All error responses include an `errorCode` field for programmatic handling.

Generic shape:

```json
{
  "status": "fail",
  "message": "Human-readable error message",
  "errorCode": "VALIDATION_ERROR"
}
```

### Error Codes And HTTP Status Codes

Error codes are mapped to HTTP status codes through the shared error classes in `src/utils/errors.js`. Some ecommerce-specific codes use the same HTTP status because they are more precise variants of a broader class of client error.

| HTTP Status | Error Code | Meaning | Common Scenarios |
| --- | --- | --- | --- |
| `400 Bad Request` | `BAD_REQUEST` | Request is valid JSON but cannot be processed | Invalid state transition or malformed business request |
| `400 Bad Request` | `INSUFFICIENT_STOCK` | Requested quantity exceeds stock | Cart update or checkout placement |
| `400 Bad Request` | `CART_EMPTY` | Checkout attempted with empty cart | Checkout preview/place order |
| `400 Bad Request` | `PAYMENT_FAILED` | Dummy payment failure was requested | `paymentMethod=DUMMY_FAILED` |
| `400 Bad Request` | `ORDER_ALREADY_CANCELLED` | Cancelled order cannot become active again | Admin order update |
| `400 Bad Request` | `SELF_DEACTIVATION_NOT_ALLOWED` | Admin tried to disable own account | Admin account update |
| `401 Unauthorized` | `INVALID_CREDENTIALS` | Wrong email/password or current password | Ecommerce login or password change failure |
| `401 Unauthorized` | `ACCOUNT_DISABLED` | Ecommerce account is disabled | Disabled customer/admin tries to log in or use protected routes |
| `401 Unauthorized` | `INVALID_ECOMMERCE_TOKEN` | Token is valid JWT but not an ecommerce token | Existing employee/user-service token used on ecommerce routes |
| `401 Unauthorized` | `UNAUTHORIZED` | Missing, invalid, or expired token | Protected ecommerce route without valid token |
| `403 Forbidden` | `FORBIDDEN` | Authenticated account lacks permission | Customer accessing `/api/ecommerce/admin/*` |
| `404 Not Found` | `RESOURCE_NOT_FOUND` | Requested resource does not exist | Product/address/order/review/account not found |
| `409 Conflict` | `CONFLICT` | Resource already exists | Duplicate account email, duplicate slug, duplicate wishlist item, duplicate active review |
| `422 Unprocessable Entity` | `VALIDATION_ERROR` | Invalid request input | Unknown fields, invalid query params, invalid ObjectIds, invalid enum values |
| `500 Internal Server Error` | `INTERNAL_SERVER_ERROR` | Unexpected server error | Programming or infrastructure issue |

### Validation Error Examples

Invalid or unsupported field:

```json
{
  "status": "fail",
  "message": "Unsupported field(s): role",
  "errorCode": "VALIDATION_ERROR"
}
```

Invalid ObjectId:

```json
{
  "status": "fail",
  "message": "Invalid Product ID: \"abc\". Must be a valid MongoDB ObjectId",
  "errorCode": "VALIDATION_ERROR"
}
```

Invalid enum value:

```json
{
  "status": "fail",
  "message": "paymentMethod must be one of: COD, DUMMY_CARD, DUMMY_UPI, DUMMY_FAILED",
  "errorCode": "VALIDATION_ERROR"
}
```

Duplicate unique value:

```json
{
  "status": "fail",
  "message": "Email already exists",
  "errorCode": "CONFLICT"
}
```

Insufficient stock:

```json
{
  "status": "fail",
  "message": "Requested quantity exceeds available stock",
  "errorCode": "INSUFFICIENT_STOCK"
}
```

## Health

### Ecommerce Health Check

```http
GET /api/ecommerce
```

## Auth And Profile

### Register Customer

```http
POST /api/ecommerce/auth/register
```

```json
{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "email": "aarav@example.com",
  "phone": "+919999999999",
  "password": "secret123"
}
```

### Login Customer Or Admin

```http
POST /api/ecommerce/auth/login
```

```json
{
  "email": "aarav@example.com",
  "password": "secret123"
}
```

### Change Password

```http
POST /api/ecommerce/auth/change-password
```

```json
{
  "currentPassword": "secret123",
  "newPassword": "newsecret123"
}
```

### Get Profile

```http
GET /api/ecommerce/profile
```

### Update Profile

```http
PATCH /api/ecommerce/profile
```

```json
{
  "firstName": "Aarav",
  "lastName": "Mehta",
  "phone": "+918888888888"
}
```

Allowed fields: `firstName`, `lastName`, `email`, `phone`.

## Categories

### List Categories

```http
GET /api/ecommerce/categories
```

Query parameters:

| Parameter | Description |
| --- | --- |
| `search` | Search category name or description |

### Get Category

```http
GET /api/ecommerce/categories/:categoryIdOrSlug
```

## Products

### List Products

```http
GET /api/ecommerce/products
```

Query parameters:

| Parameter | Description |
| --- | --- |
| `search` | Search product name, description, or category |
| `category` | Filter by category slug |
| `size` | Filter by `S`, `M`, `L`, or `XL` |
| `color` | Filter by variant color |
| `stockStatus` | `IN_STOCK`, `LOW_STOCK`, or `OUT_OF_STOCK` |
| `sort` | `price_asc`, `price_desc`, `newest`, or `popularity` |
| `page` | Page number |
| `limit` | Page size, capped at 50 |

### Get Product Detail

```http
GET /api/ecommerce/products/:productIdOrSlug
```

## Cart

Cart routes require ecommerce JWT authentication.

### Get Cart

```http
GET /api/ecommerce/cart
```

### Add Item

```http
POST /api/ecommerce/cart/items
```

Using size and color:

```json
{
  "productId": "665f4a5f3f4c9d7a6c000001",
  "size": "M",
  "color": "Black",
  "quantity": 2
}
```

Using SKU:

```json
{
  "productId": "665f4a5f3f4c9d7a6c000001",
  "sku": "BB-HOODIE-BLK-M",
  "quantity": 2
}
```

### Update Item Quantity

```http
PATCH /api/ecommerce/cart/items/:itemId
```

```json
{
  "quantity": 3
}
```

### Remove Item

```http
DELETE /api/ecommerce/cart/items/:itemId
```

### Clear Cart

```http
DELETE /api/ecommerce/cart
```

## Wishlist

Wishlist routes require ecommerce JWT authentication.

### Get Wishlist

```http
GET /api/ecommerce/wishlist
```

### Add Product

```http
POST /api/ecommerce/wishlist/items
```

```json
{
  "productId": "665f4a5f3f4c9d7a6c000001"
}
```

### Remove Wishlist Item

```http
DELETE /api/ecommerce/wishlist/items/:itemId
```

### Remove Product From Wishlist

```http
DELETE /api/ecommerce/wishlist/products/:productId
```

### Clear Wishlist

```http
DELETE /api/ecommerce/wishlist
```

## Addresses

Address routes require ecommerce JWT authentication.

### List Addresses

```http
GET /api/ecommerce/addresses
```

### Get Address

```http
GET /api/ecommerce/addresses/:addressId
```

### Create Address

```http
POST /api/ecommerce/addresses
```

```json
{
  "fullName": "Aarav Sharma",
  "phone": "+919999999999",
  "line1": "221B MG Road",
  "line2": "Near Metro Station",
  "city": "Bengaluru",
  "state": "Karnataka",
  "postalCode": "560001",
  "country": "India",
  "type": "HOME",
  "isDefaultShipping": true,
  "isDefaultBilling": true
}
```

Allowed `type` values: `HOME`, `WORK`, `OTHER`.

The first address for a user becomes both default shipping and default billing unless specified otherwise.

### Update Address

```http
PATCH /api/ecommerce/addresses/:addressId
```

```json
{
  "line2": "Apartment 402",
  "phone": "+918888888888"
}
```

### Set Default Address

```http
PATCH /api/ecommerce/addresses/:addressId/default
```

```json
{
  "defaultType": "both"
}
```

Allowed `defaultType` values: `shipping`, `billing`, `both`.

### Delete Address

```http
DELETE /api/ecommerce/addresses/:addressId
```

## Checkout

Checkout routes require ecommerce JWT authentication.

The dummy checkout flow is:

```text
Cart -> Address selection -> Checkout preview -> Place order -> Cart cleared -> Order visible in orders
```

### Preview Checkout

```http
POST /api/ecommerce/checkout/preview
```

```json
{
  "shippingAddressId": "665f4a5f3f4c9d7a6c000010",
  "billingAddressId": "665f4a5f3f4c9d7a6c000010"
}
```

Preview validates the cart, selected addresses, active products, current prices, and stock. It does not create an order.

### Place Order

```http
POST /api/ecommerce/checkout/place-order
```

```json
{
  "shippingAddressId": "665f4a5f3f4c9d7a6c000010",
  "billingAddressId": "665f4a5f3f4c9d7a6c000010",
  "paymentMethod": "DUMMY_UPI",
  "notes": "Please call before delivery."
}
```

Allowed `paymentMethod` values:

- `COD` - creates order with payment status `PENDING`
- `DUMMY_CARD` - simulates successful card payment with payment status `PAID`
- `DUMMY_UPI` - simulates successful UPI payment with payment status `PAID`
- `DUMMY_FAILED` - simulates failed payment and does not place an order

When an order is placed successfully, the backend:

- revalidates cart, addresses, product activity, prices, and stock
- snapshots customer, address, product, and variant details
- decrements product variant stock
- creates the order
- clears the cart

## Orders

Order routes require ecommerce JWT authentication.

### List Orders

```http
GET /api/ecommerce/orders
```

Query parameters:

| Parameter | Description |
| --- | --- |
| `page` | Page number |
| `limit` | Page size, capped at 50 |

### Get Order Detail

```http
GET /api/ecommerce/orders/:orderIdOrOrderNumber
```

## Reviews

### List Product Reviews

```http
GET /api/ecommerce/reviews/products/:productIdOrSlug
```

Query parameters:

| Parameter | Description |
| --- | --- |
| `rating` | Filter by rating from 1 to 5 |
| `sort` | `newest`, `highest`, or `lowest` |
| `page` | Page number |
| `limit` | Page size, capped at 50 |

### Create Review

Requires ecommerce JWT authentication.

```http
POST /api/ecommerce/reviews
```

```json
{
  "productId": "665f4a5f3f4c9d7a6c000001",
  "rating": 5,
  "title": "Excellent quality",
  "comment": "The hoodie feels premium and the fit is exactly right."
}
```

### Update Own Review

```http
PATCH /api/ecommerce/reviews/:reviewId
```

```json
{
  "rating": 4,
  "comment": "Still great after washing, but the fit is slightly relaxed."
}
```

### Delete Own Review

```http
DELETE /api/ecommerce/reviews/:reviewId
```

## Admin Categories

Admin routes require ecommerce JWT authentication and `ADMIN` role.

### Create Category

```http
POST /api/ecommerce/admin/categories
```

```json
{
  "name": "Apparel",
  "description": "Wearable merchandise including hoodies, shirts, and caps.",
  "imageUrl": "https://example.com/images/categories/apparel.jpg",
  "displayOrder": 1
}
```

### List Categories For Admin

```http
GET /api/ecommerce/admin/categories
```

Query parameters: `search`, `isActive`.

### Get Category For Admin

```http
GET /api/ecommerce/admin/categories/:categoryIdOrSlug
```

### Update Category

```http
PATCH /api/ecommerce/admin/categories/:categoryId
```

```json
{
  "displayOrder": 2,
  "isActive": true
}
```

### Delete Category

Soft-deletes a category by setting `isActive` to `false`.

```http
DELETE /api/ecommerce/admin/categories/:categoryId
```

## Admin Products

Admin routes require ecommerce JWT authentication and `ADMIN` role.

### List Products For Admin

```http
GET /api/ecommerce/admin/products
```

Query parameters:

| Parameter | Description |
| --- | --- |
| `search` | Search name, description, or category |
| `category` | Filter by category slug |
| `size` | Filter by size |
| `color` | Filter by color |
| `stockStatus` | Filter by stock status |
| `isActive` | Filter active/inactive products |
| `sort` | `price_asc`, `price_desc`, `newest`, or `popularity` |
| `page` | Page number |
| `limit` | Page size, capped at 50 |

### Get Product For Admin

```http
GET /api/ecommerce/admin/products/:productIdOrSlug
```

### Create Product

```http
POST /api/ecommerce/admin/products
```

```json
{
  "name": "Classic Black Hoodie",
  "category": "apparel",
  "description": "A soft everyday hoodie with the Big Brains mark.",
  "price": 2499,
  "images": [
    {
      "url": "https://example.com/images/classic-black-hoodie.jpg",
      "altText": "Classic black hoodie",
      "isPrimary": true
    }
  ],
  "variants": [
    {
      "sku": "BB-HOODIE-BLK-M",
      "size": "M",
      "color": "Black",
      "stock": 12
    }
  ],
  "popularityScore": 25
}
```

### Update Product

```http
PATCH /api/ecommerce/admin/products/:productId
```

```json
{
  "price": 2299,
  "popularityScore": 40
}
```

### Delete Product

Soft-deletes a product by setting `isActive` to `false`.

```http
DELETE /api/ecommerce/admin/products/:productId
```

## Admin Orders

Admin routes require ecommerce JWT authentication and `ADMIN` role.

### List Orders For Admin

```http
GET /api/ecommerce/admin/orders
```

Query parameters:

| Parameter | Description |
| --- | --- |
| `orderStatus` | `PLACED`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED` |
| `paymentStatus` | `PENDING`, `PAID`, `FAILED`, `REFUNDED` |
| `search` | Search order number, customer name, email, or phone |
| `page` | Page number |
| `limit` | Page size, capped at 50 |

### Get Order For Admin

```http
GET /api/ecommerce/admin/orders/:orderIdOrOrderNumber
```

### Update Order

```http
PATCH /api/ecommerce/admin/orders/:orderId
```

```json
{
  "orderStatus": "SHIPPED",
  "paymentStatus": "PAID",
  "trackingNumber": "TRK123456789",
  "adminNotes": "Packed and handed to courier."
}
```

Notes:

- Updating `orderStatus` to `CANCELLED` restores item stock.
- If a paid order is cancelled, `paymentStatus` becomes `REFUNDED`.
- Cancelled orders cannot be moved back to an active status.

## Admin Accounts

Admin routes require ecommerce JWT authentication and `ADMIN` role.

### List Accounts

```http
GET /api/ecommerce/admin/accounts
```

Query parameters:

| Parameter | Description |
| --- | --- |
| `role` | `CUSTOMER` or `ADMIN` |
| `isActive` | `true` or `false` |
| `search` | Search first name, last name, email, or phone |
| `page` | Page number |
| `limit` | Page size, capped at 50 |

### Get Account

```http
GET /api/ecommerce/admin/accounts/:accountId
```

### Update Account

```http
PATCH /api/ecommerce/admin/accounts/:accountId
```

```json
{
  "isActive": false
}
```

Allowed fields: `firstName`, `lastName`, `phone`, `role`, `isActive`.

## Data Rules

### Stock Status

| Total stock | Status |
| --- | --- |
| `0` | `OUT_OF_STOCK` |
| `1` to `5` | `LOW_STOCK` |
| `6+` | `IN_STOCK` |

### Reviews

- Rating must be an integer from `1` to `5`.
- One active review per user per product.
- Product `averageRating` and `reviewCount` are recalculated after review changes.

### Wishlist

- One wishlist per ecommerce account.
- A product can appear only once in a wishlist.

### Cart

- One cart per ecommerce account.
- Cart item quantity cannot exceed variant stock.
- Totals are calculated server-side.

### Addresses

- Addresses are owned by one ecommerce account.
- Defaults are unique per account for shipping and billing.
- If a default address is deleted, the newest remaining address becomes the replacement default.

### Checkout And Orders

- Checkout totals are calculated from live product data.
- Tax is currently a dummy 18% calculation.
- Shipping is free at `999` or above; otherwise shipping is `99`.
- Orders store snapshots so later product/address changes do not alter order history.
- Successful order placement clears the cart.
