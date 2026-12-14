# Implementation plan

What exists today, what's broken or missing, and the order to finish it in. Each phase can ship on its own.

The goals come from the project report (`project-report.pdf`, sections 2 and 3.6): user accounts, product catalogue with category filters, keyword search, cart, simulated checkout, itemised receipts, and an admin dashboard with sales summaries.

## Current state (December 2026)

| Feature (report requirement) | Backend | Frontend | Notes |
|---|---|---|---|
| Registration and login (FR1) | ✅ | ✅ | JWT stored in `localStorage` |
| Product catalogue CRUD (FR2) | ✅ admin endpoints | ❌ | Admin "Manage Products" screen uses sample data |
| Category filtering (FR3) | ⚠️ returns all products | ✅ client-side, sample data | |
| Keyword search (FR4) | ❌ | ✅ client-side, sample data | |
| Shopping cart (FR5) | ✅ | ⚠️ | Cart page uses the API. Home, product details and checkout use the in-memory `CartContext`. |
| Order placement (FR6) | ✅ | ❌ | Checkout page doesn't call `/orders/create` |
| Receipt generation (FR7) | ✅ | ⚠️ | Receipt page shows checkout's local data, not the server receipt |
| Admin dashboard (FR8) | ⚠️ order list and status only | ⚠️ sample data | No sales report endpoints. `/admin` requires an admin login. |

Done during the project setup on 2026-12-14:

- Moved the code into a standard `backend/` + `frontend/` + `docs/` layout, added `.gitignore`, removed the `node_modules` folders from the source tree
- Added `migrations/seed.sql` and `npm run db:setup` (schema, sample data, admin account)
- Added `scripts/mysql.ps1` (portable MySQL for Windows)
- Fixed the cart page crash (`useState` was used like an object, and `toast` wasn't imported). The page now loads, updates and removes items through the API.
- Fixed `GET /auth/verify-token`. It returned before sending a response, so requests hung, and it didn't check the token.
- Stopped the login handler from writing passwords to the server log
- The frontend reads the API address from `VITE_API_BASEURL` instead of hard-coded URLs

## Known issues

Issues 1–8 were fixed on 2026-12-14 (see "Fixed" below).

| # | Issue | Where | Fix |
|---|---|---|---|
| 9 | Login token kept in `localStorage` (readable by any script on the page) | frontend | Acceptable for a prototype. An httpOnly cookie is safer for production. |
| 10 | Leftover debug `console.log` calls | several files | Remove |
| 11 | Updating or deleting a product ID that doesn't exist still returns 200 | `productController` | Return 404 when no row was affected |

### Fixed (2026-12-14)

| # | Issue | Fix |
|---|---|---|
| 1 | Any logged-in user could read any order or receipt | `GET /orders/:id` and `/orders/receipt/:id` return 404 unless the order is yours or you're an admin |
| 2 | Any logged-in user could change or delete other users' cart rows | Cart update and delete queries include `AND user_id = ?`. Someone else's row returns 404. |
| 3 | Placing an order wasn't atomic and could oversell | `placeOrderFromCart` in `models/dbModels.js` runs in one transaction and locks the product rows with `SELECT ... FOR UPDATE`. Any failure rolls everything back. |
| 4 | Order status accepted any string | Must be one of `Pending, Processing, Shipped, Delivered, Cancelled`. An unknown order returns 404. |
| 5 | Product create/update had no validation | express-validator rules in `routes/products.js` (name required on create, price ≥ 0, stock a whole number ≥ 0) using the new `middleware/validate.js` |
| 6 | CORS allowed every origin | Only origins listed in `FRONTEND_URL` (default `http://localhost:3000`) |
| 7 | `/admin` page reachable without logging in | `RequireAdmin` route guard checks the token with `/auth/verify-token`. Logged-out visitors go to login and return to `/admin` afterwards. Customers are sent home. |
| 8 | `/cart/add` accepted unknown products and bad quantities | Product must exist (404). Quantity must be a positive whole number (400). |
| – | Registering without a phone number crashed with a 500 | A missing phone is stored as NULL |

All of these were checked against the running API with two customer accounts and the admin account: 28 checks, including two shoppers buying the last item at the same moment (one succeeds, stock ends at 0).

## Roadmap

### Phase 1: Security fixes ✅ done 2026-12-14
Known issues 1–8, see "Fixed" above. These would be worth turning into automated tests in Phase 5.

### Phase 2: Connect the storefront to the API (2–3 days)
1. Add `src/lib/api.ts`: one `apiFetch()` helper that adds the base URL and token, parses JSON and turns 401 into a logout.
2. Add `AuthContext` (user, token, `login`, `logout`), loaded on startup from `/auth/verify-token`. The Navbar shows the logged-in user and a logout button.
3. Products: `ProductListingPage`, `HomePage` and `ProductDetailsPage` load from `GET /products` and `GET /categories`. Then delete the product list from `mockData.ts` and keep only the types.
4. Cart: make `CartContext` the single source of truth, backed by the `/cart` API, so Navbar count, cart page and checkout agree.
5. Checkout calls `POST /orders/create`. The receipt page loads `GET /orders/receipt/:id` (route becomes `/order-receipt/:id`).

**Done when:** a new user can sign up, browse, add to cart, check out and see a receipt whose data comes entirely from MySQL, and refreshing any page keeps the state.

### Phase 3: Search and filtering on the server (1 day)
- `GET /products?search=&category=&page=&limit=` using `LIKE` (or a FULLTEXT index on `name, description`) and `category_id`
- Add an index on `products(category_id)`

### Phase 4: Admin dashboard (3–4 days)
- Products: table with create, edit and delete forms using the existing endpoints, plus a category create form
- Orders: list from `/orders/admin/all`, order detail view, status dropdown
- Reports (report module M4): new `GET /reports/summary?from=&to=` returning total sales, order count, top products and low-stock items (stock below a threshold), and `GET /reports/sales?group=day|month` for the chart
- Show customers their own order history: `GET /orders/mine`

### Phase 5: Testing (2 days)
The report (section 5) calls for unit and integration tests.
- Backend: Jest + Supertest against a separate `genstore_test` database (auth, cart, the checkout transaction, admin guards)
- Frontend: Vitest + React Testing Library for cart totals (subtotal, the tax and shipping rules) and form validation
- Add `npm test` to both packages

### Phase 6: Production readiness (1–2 days)
- Environment-based config (`NODE_ENV`, `FRONTEND_URL`), `helmet`, rate limiting on `/auth/*`
- Serve the built frontend from a static host and the API from a Node host. HTTPS is required (report section 6).
- Database migrations tool (for example Knex or Prisma migrations) instead of a single `schema.sql`
- Optional Dockerfiles plus `docker-compose.yml` for one-command local setup

### Future scope (from the report, section 9)
Payment gateway (Stripe or PayPal), reviews and ratings, product recommendations, product variants (size and colour) with low-stock alerts, cloud deployment.
