# Ecommerce Quick Start

Get the ecommerce service running with separate customer/admin auth and ecommerce database.

## 1. Configure Environment

From the repository root, create `.env` from the template if it does not exist:

```bash
cp .env.example .env
```

`.env.example` is only a template and is not loaded by the app. Runtime values come from `.env`, and those values override defaults in `src/config/env.js`.

Add or verify ecommerce database config in `.env`:

```env
ECOMMERCE_MONGODB_URI=mongodb://127.0.0.1:27017/ecommercedb
```

The ecommerce service also uses the project-level JWT settings:

```env
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRES_IN=7d
```

## 2. Start MongoDB

```bash
mongod
```

## 3. Create First Ecommerce Admin

Public ecommerce registration creates `CUSTOMER` accounts only. Seed the first ecommerce admin:

```bash
node scripts/seed-ecommerce-admin.js
```

Optional seed configuration:

```env
ECOMMERCE_ADMIN_FIRST_NAME=Store
ECOMMERCE_ADMIN_LAST_NAME=Admin
ECOMMERCE_ADMIN_EMAIL=store-admin@example.com
ECOMMERCE_ADMIN_PHONE=+10000000000
ECOMMERCE_ADMIN_PASSWORD=temporary123
```

For a fuller demo dataset with customers, catalog, addresses, cart, wishlist, and reviews, run:

```bash
node scripts/seed-ecommerce-demo.js
```

Demo credentials:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `store-admin@example.com` | `password123` |
| Customer | `aarav@example.com` | `password123` |
| Customer | `mira@example.com` | `password123` |
| Customer | `kabir@example.com` | `password123` |

## 4. Start Server

```bash
npm run dev
```

Health check:

```http
GET /api/ecommerce
```

## 5. Login As Ecommerce Admin

```bash
curl -X POST http://localhost:3000/api/ecommerce/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "store-admin@example.com",
    "password": "temporary123"
  }'
```

Use the returned token for ecommerce admin routes:

```http
Authorization: Bearer <token>
```

## 6. Create A Category

```bash
curl -X POST http://localhost:3000/api/ecommerce/admin/categories \
  -H "Authorization: Bearer YOUR_ECOMMERCE_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Apparel",
    "description": "Wearable merchandise including hoodies, shirts, and caps.",
    "displayOrder": 1
  }'
```

## 7. Create A Product

```bash
curl -X POST http://localhost:3000/api/ecommerce/admin/products \
  -H "Authorization: Bearer YOUR_ECOMMERCE_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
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
  }'
```

## 8. Register A Customer

```bash
curl -X POST http://localhost:3000/api/ecommerce/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Aarav",
    "lastName": "Sharma",
    "email": "aarav@example.com",
    "phone": "+919999999999",
    "password": "secret123"
  }'
```

## Next Steps

- Use [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for endpoint details.
- Use [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) for ecommerce auth behavior.
- Use [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) for module layout.
