# Ecommerce Project Structure

The ecommerce service lives under `src/ecommerce` and is intentionally separate from the existing employee/user service.

## Directory Structure

```text
src/ecommerce/
├── config/
│   └── db.js
├── middlewares/
│   └── ecommerce-auth.middleware.js
├── modules/
│   ├── accounts/
│   │   ├── account.controller.js
│   │   ├── account.dto.js
│   │   ├── account.model.js
│   │   ├── account.routes.js
│   │   ├── account.service.js
│   │   └── account.validation.js
│   ├── admin/
│   │   ├── admin.account.controller.js
│   │   ├── admin.account.routes.js
│   │   ├── admin.account.service.js
│   │   ├── admin.account.validation.js
│   │   ├── admin.category.controller.js
│   │   ├── admin.category.routes.js
│   │   ├── admin.order.controller.js
│   │   ├── admin.order.routes.js
│   │   ├── admin.order.service.js
│   │   ├── admin.order.validation.js
│   │   ├── admin.product.controller.js
│   │   └── admin.product.routes.js
│   ├── addresses/
│   │   ├── address.controller.js
│   │   ├── address.dto.js
│   │   ├── address.model.js
│   │   ├── address.routes.js
│   │   ├── address.service.js
│   │   └── address.validation.js
│   ├── cart/
│   │   ├── cart.controller.js
│   │   ├── cart.dto.js
│   │   ├── cart.model.js
│   │   ├── cart.routes.js
│   │   ├── cart.service.js
│   │   └── cart.validation.js
│   ├── categories/
│   │   ├── category.controller.js
│   │   ├── category.dto.js
│   │   ├── category.model.js
│   │   ├── category.routes.js
│   │   ├── category.service.js
│   │   └── category.validation.js
│   ├── checkout/
│   │   ├── checkout.controller.js
│   │   ├── checkout.routes.js
│   │   ├── checkout.service.js
│   │   └── checkout.validation.js
│   ├── orders/
│   │   ├── order.controller.js
│   │   ├── order.dto.js
│   │   ├── order.model.js
│   │   ├── order.routes.js
│   │   ├── order.service.js
│   │   └── order.validation.js
│   ├── products/
│   │   ├── product.controller.js
│   │   ├── product.dto.js
│   │   ├── product.model.js
│   │   ├── product.routes.js
│   │   ├── product.service.js
│   │   └── product.validation.js
│   ├── reviews/
│   │   ├── review.controller.js
│   │   ├── review.dto.js
│   │   ├── review.model.js
│   │   ├── review.routes.js
│   │   ├── review.service.js
│   │   └── review.validation.js
│   └── wishlist/
│       ├── wishlist.controller.js
│       ├── wishlist.dto.js
│       ├── wishlist.model.js
│       ├── wishlist.routes.js
│       ├── wishlist.service.js
│       └── wishlist.validation.js
├── routes/
│   └── ecommerce.routes.js
├── API_DOCUMENTATION.md
├── AUTHENTICATION_GUIDE.md
├── PROJECT_STRUCTURE.md
├── QUICK_START.md
└── README.md
```

## Architecture Layers

| Layer | Responsibility |
| --- | --- |
| Routes | Define endpoints and apply middleware |
| Controllers | Validate request shape and return HTTP responses |
| Services | Own business logic and database interactions |
| Models | Define MongoDB schemas through Mongoose |
| DTOs | Shape response payloads |
| Validation | Validate input and query parameters |

## Database Boundary

Ecommerce models use `ecommerceConnection` from `src/ecommerce/config/db.js`, which connects to `ECOMMERCE_MONGODB_URI`.

Existing employee/user-service models continue to use the root MongoDB connection.

## Module Responsibilities

| Module | Responsibility |
| --- | --- |
| `accounts` | Ecommerce customer/admin auth and profile |
| `addresses` | Authenticated shopper address book |
| `products` | Public product discovery and PDP data |
| `categories` | Public category browsing |
| `admin` | Admin-only account, catalog, and order management |
| `cart` | Authenticated shopper cart |
| `checkout` | Checkout preview and order placement |
| `orders` | Authenticated shopper order history |
| `wishlist` | Authenticated shopper wishlist |
| `reviews` | Product reviews and rating aggregation |

## Route Mount

All ecommerce routes are mounted from:

```javascript
app.use("/api/ecommerce", ecommerceRoutes);
```

## Adding A New Ecommerce Module

1. Create `src/ecommerce/modules/<module-name>/`.
2. Add model, routes, controller, service, validation, and DTO files as needed.
3. Mount public or protected routes in `src/ecommerce/routes/ecommerce.routes.js`.
4. Use `protectEcommerce` for customer/admin authentication.
5. Use `requireEcommerceAdmin` for admin-only actions.
