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
server.js
  → cors() for FRONTEND_URL only, express.json()
  → routes/<area>.js           maps URL + method to a controller
      → middleware/auth.js     authMiddleware / verifyToken: checks the JWT, sets req.user
      → middleware/admin.js    requires req.user.role === 'admin'
      → middleware/validate.js answers 400 if express-validator rules failed
  → controllers/<area>.js      validates input, runs the business logic
  → models/dbModels.js         every SQL query lives here
  → config/db.js               mysql2/promise connection pool (10 connections)
```

The modules map onto the four modules in the project report:

| Report module | Backend files |
|---|---|
| M1 User management | `routes/auth.js`, `controllers/authController.js`, `middleware/auth.js` |
| M2 Product catalogue | `routes/products.js`, `routes/categories.js`, matching controllers |
| M3 Cart and orders | `routes/cart.js`, `routes/orders.js`, matching controllers, `utils/receipt.js` |
| M4 Reporting and admin | `middleware/admin.js`, admin routes in `orders.js` / `products.js` (no report endpoints yet) |

### Authentication

1. `POST /auth/register` hashes the password with bcrypt (10 rounds) and stores the user with role `user`.
2. `POST /auth/login` compares the password with bcrypt and returns a JWT signed with `JWT_SECRET`. The token holds `{ id, role, email }` and expires after 12 hours.
3. The frontend keeps the token in `localStorage` and sends `Authorization: Bearer <token>` on protected calls.
4. `authMiddleware` checks the token and sets `req.user`. `admin` middleware then requires `role = 'admin'`.

Admins aren't created through the API. `npm run db:setup` creates one (see the root README).

### API reference

Base URL: `http://localhost:10000`. 🔒 = needs a login token, 👑 = admin only.

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| GET | `/` | | | `{ ok, name }` health check |
| POST | `/auth/register` | | `{ name, email, password, phone? }` | `201 { user }` |
| POST | `/auth/login` | | `{ email, password }` | `{ token, user }` |
| GET | `/auth/verify-token` | 🔒 | | `{ user }` for the token's owner |
| GET | `/products` | | | `{ products: [...] }` with `category_name` |
| GET | `/products/:id` | | | `{ product }` |
| POST | `/products/create` | 👑 | `{ name, price, description?, stock?, category_id?, image? }` (price ≥ 0, stock a whole number ≥ 0) | `201 { id }` |
| PUT | `/products/update/:id` | 👑 | any product fields | `{ id }` |
| DELETE | `/products/delete/:id` | 👑 | | `{ id }` |
| GET | `/categories` | | | `{ categories: [...] }` |
| POST | `/categories/create` | 👑 | `{ name }` | `201 { categoryId }` |
| GET | `/cart` | 🔒 | | `{ items: [{ id, product_id, quantity, name, price, stock }] }` |
| POST | `/cart/add` | 🔒 | `{ productId, quantity }` | `201 { id }`. Adds to the quantity if the product is already in the cart. 404 for an unknown product. |
| PUT | `/cart/update/:cartId` | 🔒 | `{ quantity }` (whole number ≥ 1) | `{ id }`. 404 if the row isn't yours. |
| DELETE | `/cart/remove/:cartId` | 🔒 | | `{ id }`. 404 if the row isn't yours. |
| POST | `/orders/create` | 🔒 | `{ address }` | `201 { orderId, receipt }` |
| GET | `/orders/:id` | 🔒 | | `{ order, details }`. Your own orders only (admins see all), otherwise 404. |
| GET | `/orders/receipt/:id` | 🔒 | | `{ receipt }`. Same rule as above. |
| GET | `/orders/admin/all` | 👑 | | `{ orders }` |
| PUT | `/orders/status/:id` | 👑 | `{ status }`: `Pending`, `Processing`, `Shipped`, `Delivered` or `Cancelled` | `{ id }` |

Errors come back as `{ error: "message" }` (validation errors as `{ errors: [...] }`) with status 400, 401, 403, 404 or 500.

MySQL `DECIMAL` columns (`price`, `total_amount`) come back as **strings** such as `"12.99"`. Convert them with `Number()` on the client.

### Checkout flow (`POST /orders/create`)

```mermaid
sequenceDiagram
  participant UI as React
  participant API as orderController.placeOrder
  participant DB as MySQL
  UI->>API: POST /orders/create { address } + JWT
  API->>DB: BEGIN
  API->>DB: SELECT cart JOIN products WHERE user_id FOR UPDATE
  alt cart empty or quantity > stock
    API->>DB: ROLLBACK
    API-->>UI: 400 error
  end
  API->>DB: INSERT orders (total)
  loop each cart item
    API->>DB: INSERT order_details (price at time of purchase)
    API->>DB: UPDATE products SET stock = stock - qty
  end
  API->>DB: DELETE cart WHERE user_id
  API->>DB: COMMIT
  API->>DB: SELECT order + details
  API-->>UI: 201 { orderId, receipt }
```

All of this runs in one MySQL transaction (`placeOrderFromCart` in `models/dbModels.js`). The cart query uses `FOR UPDATE`, which locks the product rows, so two shoppers can't both buy the last item. Any error rolls the whole order back.

## Database

Schema: `backend/migrations/schema.sql`. Sample data: `backend/migrations/seed.sql` (6 categories, 20 products with IDs that match the frontend's `mockData.ts`).

```mermaid
erDiagram
  users ||--o{ orders : places
  users ||--o{ cart : has
  categories ||--o{ products : groups
  products ||--o{ cart : "is in"
  orders ||--|{ order_details : contains
  products ||--o{ order_details : "is sold as"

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
    decimal price
    int stock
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
    decimal total_amount
    timestamp date
    varchar status "Pending ..."
    text address }
  order_details { int id PK
    int order_id FK
    int product_id FK
    int quantity
    decimal price }
```

- `cart` has a unique key on `(user_id, product_id)`, so each product appears once per user.
- Deleting a user cascades to their cart and orders. Deleting a category sets its products' `category_id` to NULL.
- `order_details.price` stores the price at the time of purchase, so later price changes don't alter old receipts.

## Frontend

Entry point: `src/main.tsx` → `src/App.tsx` (React Router, wrapped in `CartProvider`).

| Route | Component | Data source today |
|---|---|---|
| `/` | `HomePage` | `mockData.ts` (calls `/auth/verify-token` but doesn't use the result) |
| `/products` | `ProductListingPage` | `mockData.ts` for the list. "Add to cart" calls `POST /cart/add`. |
| `/product/:id` | `ProductDetailsPage` | `mockData.ts` |
| `/cart` | `CartPage` | API: `GET /cart`, `PUT /cart/update`, `DELETE /cart/remove` |
| `/checkout` | `CheckoutPage` | `CartContext` only. Makes up a fake `ORD-<timestamp>` ID instead of calling `/orders/create`. |
| `/order-receipt` | `OrderReceiptPage` | `sessionStorage.lastOrder` written by checkout |
| `/login`, `/signup` | `LoginPage`, `SignupPage` | API |
| `/admin` | `AdminDashboard` (inside `RequireAdmin`) | `mockData.ts`. Logged-out visitors are sent to login, customers to home. |
| `/showcase` | `ComponentShowcase` | Gallery of the UI components |

- **API address:** `src/config.ts` reads `VITE_API_BASEURL` from `frontend/.env` (default `http://localhost:10000`).
- **Cart state:** two sources exist today. `CartContext` holds a cart in browser memory (used by Home, Product details, Checkout), and the cart page reads the server cart. Combining them is the first item in the implementation plan.
- **UI kit:** `components/ui/` holds shadcn/ui components. `components/shared/` holds app-specific widgets (ProductCard, DataTable, StatsCard and others, documented in `src/COMPONENTS.md`). The screens were first generated from a Figma design; the `vite.config.ts` aliases such as `sonner@2.0.3` come from that export.

## Configuration

| File | Variables |
|---|---|
| `backend/.env` | `PORT`, `FRONTEND_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` |
| `frontend/.env` | `VITE_API_BASEURL` |

Both have a committed `.env.example`. The real `.env` files are git-ignored.
