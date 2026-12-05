# Implementation Plan: Take Ownership Web Shop

## Overview

Build the shop in three milestones (mốc 1, repo setup, is complete): MỐC 2 makes the app run and show the 10 seeded devices (project scripts, backend core, product APIs, frontend catalog). MỐC 3 completes the purchase flow and admin (quote, orders, cart, checkout, admin pages, pytest). MỐC 4 adds tests (Vitest, Playwright) and submission docs. Each milestone ends with a review-and-commit checkpoint.

Fixed technical decisions (from design.md): product ids are strings end to end; `category` is a slug with a `categories` table; `POST /api/quote` shares pricing rules with `POST /api/orders`; the backend is the source of truth for prices, shipping and stock; phone/email validation and cart persistence are Extras and are NOT part of these tasks.

## Tasks

- [x] 1. MỐC 2 — Root package.json + pyproject.toml
  - Create root `package.json`: workspaces (`frontend/`), scripts `dev`, `seed`, `test`, `postinstall` running `uv sync`
  - Create `pyproject.toml` at repo root (Python 3.12, FastAPI, uvicorn, sqlalchemy, pytest), generate `uv.lock`
  - `npm install` must install both sides
  - _Requirements: 15.1, 15.2_

- [ ] 2. Backend core: FastAPI app, SQLite via SQLAlchemy Core, seed on empty DB, static images
  - [-] 2.1 `backend/app/db.py`: engine, tables `products`, `categories`, `orders`, `order_items` per design data models (TEXT string ids)
  - [-] 2.2 `backend/app/seed.py`: on empty products table load `seed/seed-products.json` (products + categories arrays, category slug mapping: `laptop`→Laptop, `dien-thoai`→Phone, `may-tinh-bang`→Tablet, `phu-kien`→Accessory); preserve id/name/category/grade/battery/price/stock; same loader backs `npm run seed` (drop + recreate + delete orders)
  - [-] 2.3 `backend/app/main.py`: FastAPI app, mount `/api/images/{filename}` from `seed/images/`, startup seed, CORS for the Vite origin
  - _Requirements: 10.1, 10.2, 10.3, 14.3, 11.1, 11.2_

- [ ] 3. API products + categories
  - [~] 3.1 `backend/app/routes/categories.py`: `GET /api/categories` → `[{slug, name}]`
  - [~] 3.2 `backend/app/routes/products.py`: `GET /api/products?search=&category=&grade=` (case-insensitive name search, AND-combined filters, SQLAlchemy Core `where`, no raw SQL), `GET /api/products/{id}`, `POST /api/products` (admin create, battery NULL allowed for Accessory), `PUT /api/products/{id}`; product payload returns `category` slug + `category_name`
  - _Requirements: 1.4, 2.1, 2.2, 2.3, 2.4, 8.3, 8.4, 8.5_

- [ ] 4. Frontend scaffold + api.ts + router
  - [~] 4.1 Vite + React + TS scaffold in `frontend/` (workspace), react-router-dom, Vitest config
  - [~] 4.2 `frontend/src/api.ts`: typed fetch wrappers `getCategories()`, `getProducts(filters)`, `getProduct(id)`, `getQuote(items)`, `createOrder(payload)`, admin mutations; all ids typed `string`
  - _Requirements: 1.4, 2.1_

- [ ] 5. Shared components + CSS per BRAND.md
  - [~] 5.1 `frontend/src/components/`: `GradeBadge` (A green, B marigold, C coral, Parts raspberry, with meanings Like new / Light wear / Visible wear / For parts), `BatteryBar` (bar + numeric percent), `Money` (`Intl.NumberFormat('vi-VN')` + ` ₫`), `Header` (cart count counting every unit)
  - [~] 5.2 Global CSS per BRAND.md: light mode, `#F0F4F5` background, white rounded panels, Instrument Sans/Serif/JetBrains Mono
  - _Requirements: 1.2, 12.1, 12.2, 12.3, 12.4, 12.5, 13.1, 4.2_

- [~] 6. Home page: grid, search, filters, sold out
  - Product grid with photo, name, price, grade badge, battery number; "Sold out" when stock is 0; case-insensitive search, category and grade filters applied together
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4_

- [~] 7. Product detail page
  - Photo, description, price, grade with meaning, battery bar, stock, quantity picker, add to cart (disabled at stock 0); quantity capped at stock
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 12.1, 12.2, 12.3, 12.4_

- [~] 8. Checkpoint MỐC 2 — dừng để nhóm duyệt + commit
  - Verify: `npm install` then `npm run dev`, home page shows all 10 sample devices with correct photo, price, grade and battery; search "iPhone", filter Laptop, open one product detail. Commit. Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 1.1, 2.1, 2.2_

- [ ] 9. MỐC 3 — Backend rules + quote endpoint
  - [~] 9.1 `backend/app/rules/shipping.py`: `shipping_fee(subtotal)` → 0 if subtotal ≥ 500.000 else 30.000; `total = subtotal + fee`
  - [~] 9.2 `backend/app/routes/orders.py`: `POST /api/quote` from `[{product_id, quantity}]` → items (unit price read from DB, line totals), subtotal, shipping_fee, total; 400 on stock violation; same calculation module used by order placement
  - _Requirements: 5.1, 5.2, 5.3, 4.6, 6.3_

- [ ] 10. POST /api/orders: validate, create, decrement stock in one transaction
  - [~] 10.1 `backend/app/rules/stock.py`: `validate_and_decrement(conn, items)` — reject quantity ≤ 0 or > stock, sold-out products, in the order transaction
  - [~] 10.2 `backend/app/routes/orders.py`: `POST /api/orders` — 4 required non-empty fields (name, phone, email, address, 400 if any empty), single `begin()` transaction re-reading stock, insert order (unique code `TO-000001`, status New, created_at), insert order_items with unit_price snapshot, decrement stock; `GET /api/orders` newest first with lines, subtotal, shipping_fee, total, status
  - _Requirements: 6.1, 6.3, 6.4, 7.2, 7.3, 7.4, 9.1, 9.2, 9.3, 14.1, 14.2_

- [~] 11. Cart page
  - Add to cart from Product, change quantities (re-quote), remove lines; line/subtotal/shipping/total always from `POST /api/quote`; header count updates; stock violations show the backend error
  - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 5.1, 5.2, 5.3_

- [ ] 12. Checkout + Confirmation
  - [~] 12.1 `frontend/src/pages/Checkout.tsx`: form name/phone/email/address, inline error on empty required field, no order created until valid; submission calls `POST /api/orders`
  - [~] 12.2 `frontend/src/pages/Confirmation.tsx`: shows order code and total
  - _Requirements: 7.1, 7.2, 7.5_

- [~] 13. Admin products page
  - `frontend/src/pages/AdminProducts.tsx`: table with grade and battery; add/edit form (name, category, grade, battery nullable for Accessory, price, stock, description, photo optional or from `seed/images/`); changes visible in the store immediately
  - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [~] 14. Admin orders page
  - `frontend/src/pages/AdminOrders.tsx`: table newest first with order code, customer, total, status
  - _Requirements: 9.1, 9.2, 9.3_

- [ ] 15. pytest business tests
  - [~] 15.1 `backend/tests/test_shipping.py`: fee at 499.999 / 500.000 / above; total = subtotal + fee
  - [~] 15.2 `backend/tests/test_stock_orders.py`: buying exactly remaining stock OK, exceeding stock rejected 400, sold-out rejected, missing required field 400, quote total equals order total, stock decremented after order
  - [~] 15.3 `backend/tests/test_seed.py`: empty DB seeds 10 products with string ids and 4 categories; tests use their own DB
  - _Requirements: 16.1, 16.2, 16.4_

- [~] 16. Checkpoint MỐC 3 — dừng để nhóm duyệt + commit
  - Verify in Chrome: buy a device end to end (add to cart, change quantity, checkout, see order code); stock decreases by the right amount; order appears in admin orders; admin product edit shows in store immediately. Commit. Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 3.1, 4.1, 6.4, 7.3, 7.5, 9.1, 8.6_

- [~] 17. MỐC 4 — Vitest frontend tests
  - `frontend/tests/`: money formatting (`190.000 ₫`), cart count arithmetic, required-field validation, product filtering; own test DB / no dev data touched
  - _Requirements: 16.3, 13.1_

- [~] 18. Playwright e2e order placement
  - `e2e/` with `@playwright/test`, `channel: 'chrome'`, config starts the app itself with its own test DB; one test: add to cart → checkout → confirmation shows code and total; stock decreases; order appears in admin
  - _Requirements: 16.5, 3.1, 7.5_

- [~] 19. npm test + npm run seed verified
  - `npm test` runs Vitest, pytest and Playwright, exit 0; `npm run seed` resets to the 10 sample products and 0 orders; dev data survives restart
  - _Requirements: 15.3, 11.1, 11.2, 14.1, 14.2, 16.1, 16.2, 16.3, 16.4, 16.5_

- [ ] 20. Audit + SUBMISSION.md
  - [~] 20.1 `agentworks-docs/audit.md`: per success criterion, how it was checked, result, anything unverified
  - [~] 20.2 `SUBMISSION.md`: members, URL, how to open, Extras done/not done
  - _Requirements: all criteria traceability_

- [~] 21. Checkpoint MỐC 4 — dừng để nhóm duyệt + commit
  - Verify: `npm test` passes everything; `npm run seed` restores exactly 10 products, 0 orders; no browser console errors. Commit and finalize. Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 11.1, 11.2_

## Notes

- Tasks marked with `*` (none in this plan — tests are mandatory per Requirement 16) — optional Extras (phone/email validation, cart persistence, sorting, delete, status change, order lookup, admin overview) are out of scope and may be added after MỐC 4
- Product ids are strings end to end; category values are slugs with `category_name` from `GET /api/categories`
- The frontend never computes an order total for saving; it always quotes via the backend
- Each checkpoint ends a milestone for team review + commit, matching agentworks-docs/execution-plan.md

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3"] },
    { "id": 2, "tasks": ["3.1", "3.2", "4.1", "4.2"] },
    { "id": 3, "tasks": ["5.1", "5.2", "6", "7"] },
    { "id": 4, "tasks": ["8"] },
    { "id": 5, "tasks": ["9.1", "9.2", "10.1"] },
    { "id": 6, "tasks": ["10.2"] },
    { "id": 7, "tasks": ["11", "12.1", "12.2", "13", "14"] },
    { "id": 8, "tasks": ["15.1", "15.2", "15.3"] },
    { "id": 9, "tasks": ["16"] },
    { "id": 10, "tasks": ["17", "18"] },
    { "id": 11, "tasks": ["19"] },
    { "id": 12, "tasks": ["20.1", "20.2"] },
    { "id": 13, "tasks": ["21"] }
  ]
}
```
