# AFRO VILLAGE MARKET

Production-ready starter for a Jumia/Konga/AliExpress-inspired African e-commerce marketplace.

## Stack

- React with hooks and functional components
- PHP OOP with PDO, no framework
- MySQL
- Paystack transaction initialize and verify flow

## Structure

```text
database/schema.sql        MySQL schema, relationships, indexes, seed data
backend/config             Database and app configuration
backend/controllers        API controllers
backend/models             PDO models
backend/routes/api.php     API endpoint map
backend/utils              Request, response, auth, JWT helpers
backend/public/index.php   Front controller for Apache/XAMPP
frontend/src               React storefront and admin app
images/afromarket.jpeg     Original logo
```

## Setup

1. Import `database/schema.sql` into MySQL.
   If you imported the earlier schema before password reset support was added, run `database/password_resets_migration.sql` once.
   If you imported before header promo support was added, run `database/promo_banners_migration.sql` once.
   If you imported before system settings support was added, run `database/system_settings_migration.sql` once.
2. Copy `backend/.env.example` to `backend/.env` and keep real credentials there. `backend/config/config.php` only reads environment values and should not contain secrets.
3. Set real Paystack test keys before testing payments:
   - `PAYSTACK_PUBLIC_KEY`
   - `PAYSTACK_SECRET_KEY`
4. Install frontend dependencies:

```bash
cd frontend
npm install
npm run dev
```

The default API URL is `http://localhost/afrovillage_market/backend/public`.
The frontend is pinned to `http://localhost:5173`. If that port is already in use, stop the other process before running `npm run dev`.

## Demo Accounts

- Customer: `ada@example.com`
- Admin: `admin@afrovillage.test`
- Password: `12345678`

## API Highlights

- `POST /auth/register`
- `POST /auth/login`
- `POST /admin/login`
- `GET /categories`
- `GET /products?q=&category=&min_price=&max_price=&rating=`
- `GET /products/{slug}`
- `POST /orders`
- `POST /payments/initialize`
- `GET /payments/verify?reference=...`
- `GET /admin/stats`
- `GET /admin/orders`
- `PUT /admin/orders/{id}/status`
- `POST /admin/products`
- `GET /promos/active`
- `GET /admin/promos`
- `POST /admin/promos`
- `PUT /admin/promos/{id}`
- `DELETE /admin/promos/{id}`

## Paystack Flow

Checkout creates an order, initializes a Paystack transaction from PHP, redirects the shopper to Paystack, verifies the callback reference from PHP, then updates the payment and order records.
