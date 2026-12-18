# Rangar's GenStore

An online store built for a small general store. Customers search and browse products, fill a cart, use promo codes, check out, follow their orders and review what they bought. An admin manages products, categories and orders, and sees sales reports.

**Stack:** React 18 + TypeScript (Vite) · Node.js + Express · MySQL 8 · JWT logins with bcrypt-hashed passwords

> **Status:** complete, running on dummy data. Every page reads from MySQL. The products, brands, customers, orders and reviews are made up, and payments are simulated: UPI and card orders always succeed and no card details are asked for. What a real shop would still need is in [docs/implementation-plan.md](docs/implementation-plan.md).

## Project layout

```
rangar-store/
├── backend/            Express REST API (port 10000)
│   ├── app.js          The app; server.js starts it
│   ├── config/         MySQL connection pool
│   ├── controllers/    Request handlers
│   ├── middleware/     Login (JWT), admin and validation checks
│   ├── migrations/     schema.sql (tables)
│   ├── models/         All SQL queries
│   ├── routes/         URL → controller mapping
│   ├── scripts/        Database setup, product image generator
│   ├── seeds/          Dummy products, customers, orders and reviews
│   ├── tests/          Jest tests
│   └── utils/          Pricing rules, receipt builder
├── frontend/           React single-page app (port 3000)
│   ├── public/products Product pictures
│   └── src/
│       ├── components/ Pages, admin/, store/ and shared/ widgets, ui/ (shadcn/Radix)
│       ├── context/    Login, cart and catalogue state
│       ├── lib/        API client, formatting, checkout form rules
│       └── test/       Vitest tests
├── docs/               Architecture, implementation plan, project report
├── scripts/            mysql.ps1, a portable MySQL helper for Windows
└── docker-compose.yml  The whole store in one command
```

## Quick start with Docker

With Docker running, from the project root:

```powershell
docker compose up --build
```

Open http://localhost:8080 and log in with one of the [accounts below](#development-accounts). The first start loads the dummy data; later starts keep your changes.

If port 8080 is taken, set another first with `$env:WEB_PORT = "8090"`. To wipe the data and start fresh:

```powershell
docker compose down -v
```

The store is only reachable from this computer. Before putting it anywhere else, set `JWT_SECRET`, `DB_PASS` and `ADMIN_PASSWORD`.

The rest of this page sets it up without Docker, for development.

## Prerequisites

- **Node.js 18+** (tested with 24)
- **MySQL 8**: either install it yourself, or use the portable helper below (Windows, no admin rights needed)

## Getting started

### 1. Start MySQL

If you already have MySQL 8 running, skip to step 2.

Otherwise, on Windows, from the project root:

```powershell
.\scripts\mysql.ps1 install
```

```powershell
.\scripts\mysql.ps1 start
```

This downloads MySQL 8.4 into `.mysql/` (git-ignored) and runs it on `127.0.0.1:3306` with a passwordless `root` user. It only accepts connections from this computer.

### 2. Backend

```powershell
cd backend
```

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

Edit `backend/.env`: set `DB_USER` / `DB_PASS` for your MySQL, and set `JWT_SECRET` to a long random string. The defaults match the portable MySQL above.

Create the tables, dummy data and accounts, then start the API:

```powershell
npm run db:setup
```

```powershell
npm run dev
```

The API is at http://localhost:10000. `npm start` runs it without auto-reload.

### 3. Frontend

In a second terminal:

```powershell
cd frontend
```

```powershell
npm install
```

```powershell
Copy-Item .env.example .env
```

```powershell
npm run dev
```

Open http://localhost:3000.

### Development accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@genstore.local` | `admin123` (change with `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`) |
| Customer | `customer@genstore.local` | `customer123` |

In development the login page has buttons that fill these in. Signing up gives you a new customer, who can use the first-order code.

Promo codes: `FRESH10` (10% off a first order of ₹499 or more) and `SAVE50` (₹50 off ₹999 or more). Delivery costs ₹40, free from ₹499.

## Scripts

| Where | Command | What it does |
|---|---|---|
| backend | `npm run dev` | API with auto-reload (nodemon) |
| backend | `npm start` | API |
| backend | `npm run db:setup` | Creates tables, dummy data and accounts. Safe to re-run: keeps accounts and orders, but puts the sample products' prices and stock back. |
| backend | `npm run db:reset` | **Deletes the whole database**, then sets it up again |
| backend | `npm run db:setup:live` | Fills the online database once, using `backend/.env.production` |
| backend | `npm run images` | Redraws the old SVG pack illustrations (the store now uses the photos in `frontend/public/products/*.jpg`; see `CREDITS.md` there) |
| backend | `npm test` | API and pricing tests (see below) |
| frontend | `npm run dev` | Vite dev server on port 3000 |
| frontend | `npm run build` | Production build into `frontend/build/` |
| frontend | `npm test` | Component and helper tests |
| frontend | `npm run typecheck` | TypeScript check |
| root | `.\scripts\mysql.ps1 install\|start\|stop\|shell` | Portable MySQL (Windows) |

### Backend tests

They need MySQL, and delete and rebuild a database called `genstore_test`. They never touch `genstore`. If the user in `backend/.env` may only use `genstore`, either allow it the test database too (run this as root in `.\scripts\mysql.ps1 shell`, with your own user's name and host):

```sql
GRANT ALL ON genstore_test.* TO 'genstore'@'localhost';
```

or give the tests another connection with `TEST_DB_HOST`, `TEST_DB_PORT`, `TEST_DB_USER` and `TEST_DB_PASS`.

## Documentation

- [docs/deployment.md](docs/deployment.md): putting the store online for free (Vercel, Render, TiDB Cloud)
- [docs/architecture.md](docs/architecture.md): system design, database schema, API reference, request flows
- [docs/implementation-plan.md](docs/implementation-plan.md): current state, known issues, roadmap
- [docs/project-report.pdf](docs/project-report.pdf): original academic project report
- [docs/README.md](docs/README.md): documentation index
