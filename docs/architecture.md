# Architecture

Rangar's GenStore is a classic three-tier web app: a React single-page app talks to an Express REST API over JSON, and the API stores everything in MySQL.

```mermaid
flowchart LR
  Browser["React SPA<br/>(Vite, port 3000)"] -- "JSON over HTTP<br/>Authorization: Bearer &lt;JWT&gt;" --> API["Express API<br/>(Node.js, port 10000)"]
  API -- "mysql2 pool<br/>parameterised queries" --> DB[("MySQL 8<br/>database: genstore")]
```

| Layer | Tech | Location |
|---|---|---|
| Frontend | React 18, TypeScript, Vite 6, React Router, Tailwind CSS classes, shadcn/ui (Radix), lucide icons, sonner toasts, recharts | `frontend/` |
| Backend | Node.js, Express 4, express-validator, jsonwebtoken, bcrypt, mysql2 | `backend/` |
| Database | MySQL 8 (InnoDB, utf8mb4) | `backend/migrations/` |

## Backend

### Request pipeline

```
app.js (started by server.js)
  → helmet(), cors() for FRONTEND_URL only, express.json()
  → routes/<area>.js           maps URL + method to a controller
      → middleware/auth.js     authMiddleware checks the JWT, sets req.user (optionalAuth: login not required)
      → middleware/admin.js    requires req.user.role === 'admin'
      → middleware/validate.js answers 400 if express-validator rules failed
  → controllers/<area>.js      validates input, runs the business logic
  → utils/pricing.js           delivery, promo and total rules
  → models/dbModels.js         every SQL query lives here
  → config/db.js               mysql2/promise connection pool (10 connections)
```

The modules map onto the four modules in the project report:

| Report module | Backend files |
|---|---|
| M1 User management | `routes/auth.js`, `controllers/authController.js`, `middleware/auth.js` |
| M2 Product catalogue | `routes/products.js`, `routes/categories.js`, matching controllers |
| M3 Cart and orders | `routes/cart.js`, `routes/orders.js`, matching controllers, `utils/pricing.js`, `utils/receipt.js` |
| M4 Reporting and admin | `middleware/admin.js`, `routes/reports.js`, `controllers/reportController.js`, admin routes in `orders.js` / `products.js` / `categories.js` |

### Authentication

1. `POST /auth/register` hashes the password with bcrypt (10 rounds) and stores the user with role `user`, and logs them in.
2. `POST /auth/login` compares the password with bcrypt and returns a JWT signed with `JWT_SECRET`. The token holds `{ id, role, email }` and expires after 12 hours.
3. The frontend keeps the token in `localStorage` and sends `Authorization: Bearer <token>` on protected calls.
4. `authMiddleware` checks the token and sets `req.user`. `admin` middleware then requires `role = 'admin'`.

Admins aren't created through the API. `npm run db:setup` creates one (see the root README).

### API reference

Base URL: `http://localhost:10000`. 🔒 = needs a login token, 👑 = admin only.

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/` | | | `{ ok, name }` health check |
| POST | `/auth/register` | | `{ name, email, password, phone? }` | `201 { token, user }` |
| POST | `/auth/login` | | `{ email, password }` | `{ token, user }` |
| GET | `/auth/verify-token` | 🔒 | | `{ user }` for the token's owner |
| GET | `/products` | | query, see below | `{ products, total, page, pages }` |
| GET | `/products/:id` | | | `{ product }` |
| GET | `/products/:id/reviews` | optional | | `{ reviews, my_review, can_review }` |
| POST | `/products/:id/reviews` | 🔒 | `{ rating, comment? }` | `201`. Adds or replaces your review. 403 until the product has been delivered to you. |
| POST | `/products/create` | 👑 | `{ name, price, mrp?, brand?, unit?, description?, stock?, featured?, category_id?, image? }` | `201 { id }` |
| PUT | `/products/update/:id` | 👑 | any product fields | `{ id }` |
| DELETE | `/products/delete/:id` | 👑 | | `{ id }`. Hides the product; old orders keep it. |
| GET | `/categories` | | | `{ categories }` |
| POST | `/categories/create` | 👑 | `{ name }` | `201 { categoryId }` |
| PUT | `/categories/update/:id` | 👑 | `{ name }` | `{ id }` |
| DELETE | `/categories/delete/:id` | 👑 | | `{ id }`. 400 while it still has products. |
| GET | `/cart?promo=CODE` | 🔒 | | `{ items, totals, promo, promo_error }` |
| POST | `/cart/add` | 🔒 | `{ productId, quantity }` | `201`. Adds to the quantity already in the cart. 400 if that is more than the stock. |
| PUT | `/cart/update/:id` | 🔒 | `{ quantity }` | `{ id }`. 404 if the row isn't yours. |
| DELETE | `/cart/remove/:id` | 🔒 | | `{ id }`. 404 if the row isn't yours. |
| POST | `/orders/create` | 🔒 | `{ name, phone, address, city, pincode, payment_method, promo_code?, expected_total? }` | `201 { orderId, receipt }` |
| GET | `/orders/mine` | 🔒 | | `{ orders }` |
| GET | `/orders/receipt/:id` | 🔒 | | `{ receipt }`. Your own orders only (admins see all), otherwise 404. |
| POST | `/orders/:id/cancel` | 🔒 | | Cancels your own order while it is `Pending` |
| GET | `/orders/admin/all` | 👑 | | `{ orders }` |
| PUT | `/orders/status/:id` | 👑 | `{ status }`: `Pending`, `Processing`, `Shipped`, `Delivered` or `Cancelled` | the changed order |
| GET | `/reports/summary?days=` | 👑 | | Sales, orders, top products and low stock for the last 7, 30 or 60 days, with the period before |
| GET | `/reports/sales?days=` | 👑 | | `{ sales }`, one row per day |

`GET /products` takes `search`, `category` (name), `ids` (comma-separated), `in_stock=1`, `low_stock=1`, `on_offer=1`, `sort`, `page` and `limit` (at most 100).

Errors come back as `{ error: "message" }` with status 400, 401, 403, 404, 429 or 500. Validation errors also carry `errors: [...]`. After 20 failed logins in 15 minutes, `/auth/login` answers 429.

### Business rules

- **Totals** are worked out on the server only (`utils/pricing.js`): subtotal − promo discount + delivery. Prices include GST. Delivery is ₹40, or free when the subtotal before any promo is ₹499 or more.
- **Payment** is simulated. UPI and card orders are marked paid at once; cash on delivery is marked paid on delivery.
- **Cancelling** puts the items back into stock. Customers can cancel only `Pending` orders. A cancelled order can't be reopened, and a delivered one can't be cancelled.

### Checkout flow (`POST /orders/create`)

```mermaid
sequenceDiagram
  participant UI as React
  participant API as orderController.placeOrder
  participant DB as MySQL
  UI->>API: POST /orders/create { contact, address, payment, promo } + JWT
  API->>DB: BEGIN
  API->>DB: SELECT cart JOIN products WHERE user_id FOR UPDATE
  alt cart empty, quantity > stock, promo not valid or total changed
    API->>DB: ROLLBACK
    API-->>UI: 400 error
  end
  API->>DB: INSERT orders (subtotal, discount, delivery, total)
  loop each cart item
    API->>DB: INSERT order_details (name and price at time of purchase)
    API->>DB: UPDATE products SET stock = stock - qty
  end
  API->>DB: DELETE cart WHERE user_id
  API->>DB: COMMIT
  API->>DB: SELECT order + details
  API-->>UI: 201 { orderId, receipt }
```

All of this runs in one MySQL transaction (`placeOrderFromCart` in `models/dbModels.js`). The cart query uses `FOR UPDATE`, which locks the product rows, so two shoppers can't both buy the last item. Any error rolls the whole order back.

## Database

Schema: `backend/migrations/schema.sql`. Dummy data: `backend/seeds/` (`catalogue.js` has 6 categories, 42 products and 2 promo codes; `activity.js` makes 8 customers and 110 orders over the last 60 days, plus reviews). `scripts/setup-db.js` also upgrades databases made with the first version.

```mermaid
erDiagram
  users ||--o{ orders : places
  users ||--o{ cart : has
  categories ||--o{ products : groups
  products ||--o{ cart : "is in"
  orders ||--|{ order_details : contains
  products ||--o{ order_details : "is sold as"
  products ||--o{ reviews : has
  users ||--o{ reviews : writes

  users { int id PK
    varchar name
    varchar email UK
    varchar password "bcrypt hash"
    varchar phone
    enum role "user | admin"
    timestamp created_at }
  categories { int id PK
    varchar name UK }
  products { int id PK
    varchar name
    text description
    varchar brand
    varchar unit
    decimal price
    decimal mrp
    int stock
    bool featured
    bool is_active
    int category_id FK
    varchar image "URL"
    timestamp created_at }
  cart { int id PK
    int user_id FK
    int product_id FK
    int quantity
    timestamp added_at }
  orders { int id PK
    int user_id FK
    decimal subtotal
    decimal discount
    decimal delivery_fee
    decimal total_amount
    varchar promo_code
    varchar payment_method "cod | upi | card"
    varchar payment_status "pending | paid | refunded"
    timestamp date
    varchar status "Pending ..."
    varchar contact_name
    varchar phone
    text address
    varchar city
    varchar pincode }
  order_details { int id PK
    int order_id FK
    int product_id FK
    varchar product_name
    int quantity
    decimal price }
  reviews { int id PK
    int product_id FK
    int user_id FK
    tinyint rating
    text comment
    timestamp created_at }
  promo_codes { varchar code PK
    varchar description
    enum kind "percent | flat"
    decimal value
    decimal min_subtotal
    bool first_order_only
    bool is_active }
```

- `cart` has a unique key on `(user_id, product_id)`, so each product appears once per user.
- Deleting a user cascades to their cart and orders. Deleting a category sets its products' `category_id` to NULL.
- `order_details` stores the name and price at the time of purchase, so later changes don't alter old receipts.
- Products are hidden (`is_active = 0`) rather than deleted.
- `reviews` has a unique key on `(product_id, user_id)`: one review per customer and product.

## Frontend

Entry point: `src/main.tsx` → `src/App.tsx` (React Router, wrapped in the login, catalogue and cart providers). All data comes from the API.

| Route | Component | Who |
|---|---|---|
| `/` | `HomePage` | everyone |
| `/products` | `ProductListingPage` (search, filters, sorting) | everyone |
| `/product/:id` | `ProductDetailsPage` with reviews | everyone |
| `/cart`, `/wishlist` | `CartPage`, `WishlistPage` | everyone (the cart asks for a login) |
| `/info/:slug` | `InfoPage`: about, FAQ, policies | everyone |
| `/checkout` | `CheckoutPage` | logged in |
| `/orders`, `/order-receipt/:id` | `OrdersPage`, `OrderReceiptPage` | logged in |
| `/login`, `/signup` | `LoginPage`, `SignupPage` | everyone |
| `/admin/:section?` | `AdminDashboard`: overview, products, orders, categories, reports | admin |
| `/showcase` | `ComponentShowcase`, a gallery of the UI components | everyone |

- **API calls** go through `src/lib/api.ts`, which adds the token and turns errors into readable messages. A rejected token logs the user out. The address comes from `VITE_API_BASEURL` in `frontend/.env` (default `http://localhost:10000`).
- **State:** `AuthContext` holds the user, `CartContext` mirrors the server cart, `CatalogueContext` holds the categories. The wishlist and recently viewed products stay in the browser's `localStorage`.
- **Styling:** `src/index.css` is a prebuilt Tailwind file, and there is no Tailwind compiler in the project, so new utility classes have no effect. Add styles to `src/styles/store.css` with the `rg-` prefix.
- **UI kit:** `components/ui/` holds shadcn/ui components, `components/shared/` general widgets (see `src/COMPONENTS.md`), `components/store/` and `components/admin/` the parts of those pages.

## Tests

- `backend/tests/`: Jest and Supertest against a separate `genstore_test` database (logins, catalogue, cart, checkout, cancelling, reviews, admin guards, reports).
- `frontend/src/test/`: Vitest and Testing Library with a fake API (pages and flows) plus the helper functions.

## Docker

`docker-compose.yml` runs three containers: MySQL, the API and nginx. Only nginx is published, on `127.0.0.1:8080`. It serves the built frontend and passes `/api/*` to the API, so the browser uses one address. The API container loads the dummy data on its first start (`setup-db.js --if-empty`).

## Configuration

| File | Variables |
|---|---|
| `backend/.env` | `PORT`, `FRONTEND_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `DB_SSL` (`true` for an encrypted connection), `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, optional `TRUST_PROXY` (number of proxies in front), `TEST_DB_*` (tests only) |
| `frontend/.env` | `VITE_API_BASEURL` |
| environment, for Docker | `WEB_PORT`, `DB_PASS`, `JWT_SECRET`, `ADMIN_PASSWORD` |

Both have a committed `.env.example`. The real `.env` files are git-ignored.
