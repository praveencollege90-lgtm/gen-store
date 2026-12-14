# Rangar's GenStore

An online store built for a small general store. Customers browse products, search, add items to a cart, check out and get an itemised receipt. An admin manages products and orders from a dashboard.

**Stack:** React 18 + TypeScript (Vite) · Node.js + Express · MySQL 8 · JWT logins with bcrypt-hashed passwords

> **Status:** working prototype. The backend API is complete. The frontend is partly connected to it: login, signup, add-to-cart and the cart page use the API; the product pages, checkout and admin dashboard still use sample data. See [docs/implementation-plan.md](docs/implementation-plan.md).

## Project layout

```
rangar-store/
├── backend/            Express REST API (port 10000)
│   ├── config/         MySQL connection pool
│   ├── controllers/    Request handlers
│   ├── middleware/     Login (JWT) and admin checks
│   ├── migrations/     schema.sql (tables) and seed.sql (sample data)
│   ├── models/         All SQL queries
│   ├── routes/         URL → controller mapping
│   ├── scripts/        setup-db.js
│   └── utils/          Receipt builder
├── frontend/           React single-page app (port 3000)
│   └── src/
│       ├── components/ Pages, shared/ widgets, ui/ (shadcn/Radix)
│       ├── context/    Cart state
│       └── data/       Sample products (mockData.ts)
├── docs/               Architecture, implementation plan, project report
└── scripts/            mysql.ps1, a portable MySQL helper for Windows
```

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

Create the tables, sample products and admin account, then start the API:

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

| Role | Email | Password | Created by |
|---|---|---|---|
| Admin | `admin@genstore.local` | `admin123` | `npm run db:setup` (change via `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`) |
| Customer | sign up at `/signup` | | |

These are for local development only.

## Scripts

| Where | Command | What it does |
|---|---|---|
| backend | `npm run dev` | API with auto-reload (nodemon) |
| backend | `npm start` | API |
| backend | `npm run db:setup` | Create database and tables, load sample data, create admin. Safe to re-run. |
| frontend | `npm run dev` | Vite dev server on port 3000 |
| frontend | `npm run build` | Production build into `frontend/build/` |
| root | `.\scripts\mysql.ps1 install\|start\|stop\|shell` | Portable MySQL (Windows) |

## Documentation

- [docs/architecture.md](docs/architecture.md): system design, database schema, API reference, request flows
- [docs/implementation-plan.md](docs/implementation-plan.md): current state, known issues, roadmap
- [docs/project-report.pdf](docs/project-report.pdf): original academic project report
- [docs/README.md](docs/README.md): documentation index
