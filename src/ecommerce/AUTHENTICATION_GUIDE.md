# Ecommerce Authentication & Authorization Guide

## Overview

Ecommerce authentication is separate from the existing employee/user service. Ecommerce customers and admins are stored in `ecommercedb.accounts`, use ecommerce-specific JWT claims, and are verified by `src/ecommerce/middlewares/ecommerce-auth.middleware.js`.

Existing root user-service tokens are not valid for ecommerce protected routes.

## Authentication Flow

### 1. Customer Registration

- Endpoint: `POST /api/ecommerce/auth/register`
- Access: Public
- Role created: `CUSTOMER`
- Response: Ecommerce JWT token and account data

```http
POST /api/ecommerce/auth/register
Content-Type: application/json

{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "email": "aarav@example.com",
  "phone": "+919999999999",
  "password": "secret123"
}
```

Public registration never creates admin accounts.

### 2. Customer Or Admin Login

- Endpoint: `POST /api/ecommerce/auth/login`
- Access: Public
- Response: Ecommerce JWT token and account data
- Checks: credentials, account existence, and `isActive`

```http
POST /api/ecommerce/auth/login
Content-Type: application/json

{
  "email": "aarav@example.com",
  "password": "secret123"
}
```

Successful response:

```json
{
  "status": "success",
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "account": {
      "id": "507f1f77bcf86cd799439011",
      "firstName": "Aarav",
      "lastName": "Sharma",
      "fullName": "Aarav Sharma",
      "email": "aarav@example.com",
      "phone": "+919999999999",
      "role": "CUSTOMER",
      "isActive": true
    }
  }
}
```

### 3. Accessing Protected Routes

Send the ecommerce JWT in the Authorization header:

```http
Authorization: Bearer <ecommerce-token>
```

Examples:

```http
GET /api/ecommerce/profile
GET /api/ecommerce/cart
POST /api/ecommerce/checkout/place-order
```

### 4. Change Password

- Endpoint: `POST /api/ecommerce/auth/change-password`
- Access: Authenticated ecommerce accounts
- Requires current password

```http
POST /api/ecommerce/auth/change-password
Authorization: Bearer <ecommerce-token>
Content-Type: application/json

{
  "currentPassword": "secret123",
  "newPassword": "newsecret123"
}
```

## Role-Based Access Control

| Role | Purpose |
| --- | --- |
| `CUSTOMER` | Normal shopper account. Can manage profile, addresses, cart, checkout, orders, wishlist, and own reviews. |
| `ADMIN` | Store admin account. Can manage ecommerce catalog, accounts, and orders. |

### Customer Access

Customers can:

- Register and log in
- View/update own profile
- Manage own addresses
- Manage own cart
- Place checkout orders
- View own orders
- Manage own wishlist
- Create/update/delete own reviews

Customers cannot access `/api/ecommerce/admin/*`.

### Admin Access

Admins can:

- Log in through the same ecommerce login route
- Manage products and categories
- Manage ecommerce accounts
- Manage orders
- Update order status, payment status, tracking number, and admin notes

Admins are created through:

- `node scripts/seed-ecommerce-admin.js`
- Admin account management APIs, after an admin already exists

## Route Protection

| Route group | Required auth |
| --- | --- |
| `/api/ecommerce/profile` | Ecommerce JWT |
| `/api/ecommerce/addresses` | Ecommerce JWT |
| `/api/ecommerce/cart` | Ecommerce JWT |
| `/api/ecommerce/checkout` | Ecommerce JWT |
| `/api/ecommerce/orders` | Ecommerce JWT |
| `/api/ecommerce/wishlist` | Ecommerce JWT |
| Review write routes | Ecommerce JWT |
| `/api/ecommerce/admin/*` | Ecommerce JWT with `ADMIN` role |

Public ecommerce routes:

| Route group | Purpose |
| --- | --- |
| `/api/ecommerce/products` | Product discovery and product detail pages |
| `/api/ecommerce/categories` | Category browsing |
| `GET /api/ecommerce/reviews/products/:productIdOrSlug` | Product reviews |
| `POST /api/ecommerce/auth/register` | Customer registration |
| `POST /api/ecommerce/auth/login` | Customer/admin login |

## Token Boundary

Ecommerce tokens include ecommerce-specific claims:

```json
{
  "ecommerceAccountId": "507f1f77bcf86cd799439011",
  "tokenType": "ECOMMERCE"
}
```

The ecommerce middleware rejects JWTs that do not include `tokenType: "ECOMMERCE"` and `ecommerceAccountId`.

If a root employee/user-service JWT is used on ecommerce routes, the response uses:

```json
{
  "status": "fail",
  "message": "Invalid ecommerce token. Please log in again.",
  "errorCode": "INVALID_ECOMMERCE_TOKEN"
}
```

## Security Features

### Account Status Checks

- Login checks `isActive`
- Protected routes check `isActive` on every request
- Disabled accounts receive `ACCOUNT_DISABLED`

```json
{
  "status": "fail",
  "message": "Your account has been disabled. Please contact administrator.",
  "errorCode": "ACCOUNT_DISABLED"
}
```

### Password Security

- Passwords are hashed with bcrypt cost factor `12`
- Minimum password length is `6`
- Passwords are never returned in API responses
- Password field uses `select: false`
- Password hashing happens automatically before save
- Password changes require current password

### JWT Security

- Tokens are signed with `JWT_SECRET`
- Token expiry uses `JWT_EXPIRES_IN`
- Tokens are verified on every protected route request
- Account existence and active status are checked on every protected request

### Field-Level Security

Profile update allows only:

- `firstName`
- `lastName`
- `email`
- `phone`

Clients cannot update `role`, `isActive`, or `password` through profile routes.

Admin account update allows:

- `firstName`
- `lastName`
- `phone`
- `role`
- `isActive`

Admins cannot deactivate their own admin account.

## Environment Variables

Ecommerce auth uses the project-level JWT configuration:

```env
JWT_SECRET=your-super-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d
```

Ecommerce accounts are stored in the ecommerce database:

```env
ECOMMERCE_MONGODB_URI=mongodb://127.0.0.1:27017/ecommercedb
```

Important:

- Do not commit `.env`
- Use a strong `JWT_SECRET` in production
- Use different secrets per environment
- If `JWT_SECRET` changes, existing tokens become invalid

## File Structure

```text
src/ecommerce/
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
│   └── admin/
│       ├── admin.account.controller.js
│       ├── admin.account.routes.js
│       ├── admin.account.service.js
│       └── admin.account.validation.js
```

## First Admin

Seed the first ecommerce admin from the repository root:

```bash
node scripts/seed-ecommerce-admin.js
```

Demo seed also creates an admin:

```bash
node scripts/seed-ecommerce-demo.js
```

Demo admin credentials:

```text
store-admin@example.com / password123
```

## Common Error Responses

Invalid credentials:

```json
{
  "status": "fail",
  "message": "Invalid email or password",
  "errorCode": "INVALID_CREDENTIALS"
}
```

Missing token:

```json
{
  "status": "fail",
  "message": "You are not logged in! Please log in to get access.",
  "errorCode": "UNAUTHORIZED"
}
```

Customer accessing admin route:

```json
{
  "status": "fail",
  "message": "FORBIDDEN",
  "errorCode": "FORBIDDEN"
}
```

Duplicate account email:

```json
{
  "status": "fail",
  "message": "Account with this email already exists",
  "errorCode": "CONFLICT"
}
```

## Current Limitations

This dummy ecommerce service does not currently include:

- Refresh tokens
- Forgot-password or reset-password email flow
- Email/phone verification
- MFA
- Session/device management
- Rate limiting on auth endpoints

Those can be added later without changing the ecommerce account boundary.
