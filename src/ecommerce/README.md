# Ecommerce Service

Simple merchandise ecommerce service inside the existing Big Brains server.

The ecommerce service is intentionally separated from the existing employee/user service. It has its own MongoDB connection, customer/admin accounts, profile routes, catalog modules, addresses, cart, checkout, orders, wishlist, and reviews.

## Current Scope

- Ecommerce customer/admin auth
- Ecommerce profile
- Addresses
- Product discovery and PDP data
- Categories
- Cart
- Checkout flow
- Orders
- Wishlist
- Reviews and ratings
- Admin catalog, account, and order management

## Database

```env
ECOMMERCE_MONGODB_URI=mongodb://127.0.0.1:27017/ecommercedb
```

The root service still uses `MONGODB_URI`; ecommerce models use `ECOMMERCE_MONGODB_URI`.

Environment variables are loaded from the repository root `.env` file. `.env.example` is only a template; changing it does not change runtime behavior until you copy/update `.env`. Values in `.env` override defaults in `src/config/env.js`.

## CORS

The server enables CORS for common local frontend origins by default, including:

- `http://localhost:3000`
- `http://localhost:3001`
- `http://localhost:4200`
- `http://localhost:5173`
- `http://localhost:8080`

To configure allowed origins explicitly from the repository root `.env`:

```env
CORS_ORIGINS=http://localhost:4200,http://localhost:5173,http://localhost:3000
```

Use comma-separated origins. For temporary open local testing, you can use:

```env
CORS_ORIGINS=*
```

## Route Mount

All ecommerce routes are mounted under:

```http
/api/ecommerce
```

Health check:

```http
GET /api/ecommerce
```

## Running Locally

From the repository root, run the full server in development mode:

```bash
npm run dev
```

This uses `nodemon` to restart `src/server.js` automatically when files change.

Stop the development server with `Ctrl + C` in the terminal where it is running.

Production-style start:

```bash
npm start
```

Stop the production server with `Ctrl + C` in the terminal where it is running. If you need to stop a process listening on port `3000`:

```bash
lsof -ti :3000
kill <PID>
```

## MongoDB Check

To check whether local MongoDB is already running:

```bash
lsof -i :27017
```

Or check for the MongoDB process:

```bash
ps aux | grep mongod
```

You can also test a direct shell connection:

```bash
mongosh
```

If MongoDB was installed with Homebrew on macOS:

```bash
brew services list
brew services start mongodb-community
```

To stop MongoDB when it was started with Homebrew:

```bash
brew services stop mongodb-community
```

If MongoDB was started manually with `mongod`, stop it with `Ctrl + C` in that terminal. If you need to stop a process listening on port `27017`:

```bash
lsof -ti :27017
kill <PID>
```

## Documentation

- [QUICK_START.md](./QUICK_START.md) - setup, first admin, first category/product
- [AUTHENTICATION_GUIDE.md](./AUTHENTICATION_GUIDE.md) - ecommerce auth, roles, protected route groups
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) - endpoint reference
- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md) - folder layout and architecture

## First Admin

Create the first ecommerce admin with:

```bash
node scripts/seed-ecommerce-admin.js
```

Public registration creates customers only.

## Next Feature Ideas

- Payment gateway adapter
- Coupons and promotions
