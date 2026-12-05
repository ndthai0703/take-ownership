# Design Document: Take Ownership Web Shop (Lean)

## Overview

A local web shop with a customer **Store** and an **Admin** area. React/Vite/TS frontend consumes a FastAPI JSON API backed by one SQLite file (SQLAlchemy Core, no raw SQL). The backend is the source of truth for prices, shipping and stock; the frontend only formats money.

## Architecture

```mermaid
flowchart LR
  FE[React Frontend - Vite, port 5173] -->|JSON /api| BE[FastAPI backend, port 8000]
  BE --> DB[(SQLite file via SQLAlchemy Core)]
  BE --> FS[seed/ images and seed-products.json]
```

- `npm run dev` starts backend (uvicorn) and frontend (vite) concurrently.
- On startup, if the products table is empty, `backend/app/seed.py` loads `seed/seed-products.json`.
- Backend serves images from `seed/images/` as static files.

## Data Models

**products**

| Column | Type | Notes |
|---|---|---|
| id | TEXT PK | preserved from seed, e.g. `d01`; admin-created products get generated string ids |
| name | TEXT NOT NULL | Vietnamese |
| category | TEXT NOT NULL | Laptop / Phone / Tablet / Accessory (English per requirements; seed loader maps `laptop`→`Laptop`, `dien-thoai`→`Phone`, `may-tinh-bang`→`Tablet`, `phu-kien`→`Accessory`) |
| grade | TEXT NOT NULL | A / B / C / Parts |
| battery | INTEGER NULL | 0-100, required for Laptop/Phone/Tablet; NULL for Accessory |
| price | INTEGER NOT NULL | VND |
| stock | INTEGER NOT NULL DEFAULT 0 | |
| description | TEXT NOT NULL DEFAULT '' | |
| image | TEXT NULL | path relative to seed/, e.g. `images/xxx.jpg` |

**orders**

| Column | Type |
|---|---|
| id | INTEGER PK |
| code | TEXT UNIQUE (e.g. `TO-000001`) |
| customer_name, phone, email, address | TEXT NOT NULL |
| shipping_fee | INTEGER (VND) |
| total | INTEGER (VND) |
| status | TEXT (New/Shipping/Completed/Cancelled), default New |
| created_at | TEXT ISO timestamp |

**order_items**

| Column | Type |
|---|---|
| id | INTEGER PK |
| order_id | FK orders.id |
| product_id | TEXT, FK products.id |
| quantity | INTEGER |
| unit_price | INTEGER (snapshot at order time) |

Money is stored as integers (VND); the frontend formats `190.000 ₫`. Product IDs are strings end to end: TEXT in SQLite, string in the JSON API, string in TypeScript.

## API

All product ids are strings. `category` is stored and returned as the English value (Laptop / Phone / Tablet / Accessory); no separate categories table, no slug.

| Method | Path | Body / Query | Returns |
|---|---|---|---|
| GET | /api/products | ?search=&category=&grade= | `[{id, name, category, grade, battery, price, stock, description, image}]` |
| GET | /api/products/{id} | - | single product (same shape) |
| POST | /api/products | `{id?, name, category, grade, battery, price, stock, description, image}` | created product (201) |
| PUT | /api/products/{id} | same as POST | updated product |
| POST | /api/quote | `{items: [{product_id, quantity}]}` | `{items: [{product_id, name, unit_price, quantity, line_total}], subtotal, shipping_fee, total}` (400 on stock violation) |
| POST | /api/orders | `{customer: {name, phone, email, address}, items: [{product_id, quantity}]}` | `{code, total}` (201); 400 on empty field or stock violation |
| GET | /api/orders | - | orders newest first, each with `lines: [{name, quantity, unit_price}]`, subtotal, shipping_fee, total, status, created_at |
| GET | /api/images/{filename} | - | image file from `seed/images/` |

**Quote API** (`POST /api/quote`) is the single pricing path for the cart: the frontend sends product ids and quantities, the backend reads unit prices from the database, checks stock, and returns subtotal, shipping fee and total. The order endpoint calls the same calculation code, so the cart total shown before checkout always equals the total charged at order time. The frontend never computes a total it saves.

Search (name, case-insensitive), category and grade filters are applied in SQL via SQLAlchemy Core `where` clauses; combinations AND together. The category filter passes the English value directly (Laptop / Phone / Tablet / Accessory); the frontend hardcodes the four display labels for the filter dropdown.

## Business Rules (backend, `app/rules/`)

- **Shipping** (`shipping.py`): `fee = 0 if subtotal >= 500_000 else 30_000`; `total = subtotal + fee`. Used by both `/api/quote` and `/api/orders`.
- **Stock** (`stock.py`): item rejected (400) if `quantity <= 0` or `quantity > stock`; product with `stock == 0` cannot be ordered.
- **Order placement**: in one transaction, re-read stock, validate, insert order + items, decrement stock. No raw SQL, single connection with `begin()`.
- **Checkout required fields**: name, phone, email, address must all be non-empty; the backend rejects the order (400) if any is missing. Format validation of phone/email is an Extra (see below).
- **Grades**: A (Like new, green), B (Light wear, marigold), C (Visible wear, coral), Parts (For parts, raspberry).
- Seed script drops/recreates tables only in `npm run seed`; normal startup only seeds an empty DB. The seeder reads the `products` array from the JSON file and maps category slugs to English values.

## Components and Interfaces

**Backend** (`backend/app/`): `main.py` (FastAPI app + static images), `db.py` (engine + tables), `routes/` (products, orders, categories), `rules/` (shipping.py, stock.py, quote shared pricing), `seed.py`.
**Frontend**: pages and shared components listed below; `api.ts` is the single module talking to the backend.

| Component | Interface |
|---|---|
| routes/products.py | GET/POST `/api/products`, GET/PUT `/api/products/{id}` |
| routes/orders.py | POST `/api/quote`, POST `/api/orders`, GET `/api/orders` |
| rules/shipping.py | `shipping_fee(subtotal: int) -> int` |
| rules/stock.py | `validate_and_decrement(conn, items) -> None` (raises on violation) |
| api.ts | typed fetch wrappers: `getCategories()`, `getProducts(filters)`, `getProduct(id)`, `getQuote(items)`, `createOrder(payload)`, admin mutations |
| pages | Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders |
| components | Header (cart count), GradeBadge, BatteryBar, Money |

## Frontend Structure

Pages (`frontend/src/pages/`): Home, Product, Cart, Checkout, Confirmation, AdminProducts, AdminOrders.
Shared components (`frontend/src/components/`): Header (with cart count), GradeBadge, BatteryBar, Money.
`frontend/src/api.ts` wraps fetch calls. Routing: react-router-dom. Cart state: React context (in-memory). Money formatting: `Intl.NumberFormat('vi-VN')` + ` ₫`. Styling: plain CSS per BRAND.md (light mode, Instrument Sans/Serif/JetBrains Mono, `#F0F4F5` background, rounded white panels).

The cart fetches `/api/quote` whenever items change, so subtotal, shipping and total always come from the backend.

## Error Handling

- 400 with `{detail}` for stock/quantity/empty-field errors; frontend shows the message.
- 404 for missing product/order.
- Frontend shows an inline error and blocks submission when a required checkout field is empty.

## Extras (after the mandatory flow works)

- Phone format check (exactly 10 digits starting `0`) and email format check at checkout.
- Cart persistence across browser refresh (localStorage).
- Sort by price/battery; product deletion with confirm; order status change (Cancelled restores stock); order lookup by phone; admin overview.

## Testing Strategy

This feature is mostly CRUD, UI rendering and two simple threshold rules, so property-based testing is not applicable; example-based and integration tests cover it fully (the warning about a missing Correctness Properties section is therefore expected).

- **pytest** (backend/tests/): shipping fee threshold (below/at/above 500.000 ₫), quote equals order total, stock rejection and decrement-on-order, buying exactly the remaining stock, sold-out product, order rejected when a required field is empty, seed loading (10 products, string ids, categories).
- **Vitest** (frontend/tests/): money formatting, cart count arithmetic, required-field validation, filters.
- **Playwright** (e2e/): one end-to-end order placement test (add to cart → checkout → confirmation shows code and total; stock decreases; order appears in admin), using the app's own test database.
- `npm test` runs all three; test DBs are separate from the dev DB.