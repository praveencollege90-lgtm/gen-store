# Implementation plan

What is built, its known limits, and what a real launch would still need. The goals come from the project report (`project-report.pdf`, sections 2 and 3.6).

## Current state (16 December 2026)

| Feature (report requirement) | Status | Notes |
|---|---|---|
| Registration and login (FR1) | ✅ | |
| Product catalogue management (FR2) | ✅ | Admin can add, edit and remove products and categories |
| Category filtering (FR3) | ✅ | On the server, with stock and offer filters and sorting |
| Keyword search (FR4) | ✅ | On the server |
| Shopping cart (FR5) | ✅ | Kept in MySQL, so it follows the user to other devices |
| Order placement (FR6) | ✅ | One transaction, with stock checks. Simulated payment. |
| Receipt generation (FR7) | ✅ | Can be downloaded and printed |
| Admin dashboard (FR8) | ✅ | Order status, sales charts, top products, low stock |
| Beyond the report | ✅ | Reviews, promo codes, order history and cancelling, wishlist, information pages, tests, Docker |

## Known limits

| Limit | Where | What to do for a real shop |
|---|---|---|
| Payments are simulated | checkout | Add a payment gateway, and confirm payments on the server |
| Login token is kept in `localStorage`, readable by any script on the page | frontend | Use an httpOnly cookie |
| Products, reviews, contact details, social links and policy texts are made up | `backend/seeds/`, `storeInfo.ts`, `InfoPage.tsx` | Replace them with the shop's own |
| No email: no order confirmation or password reset; the newsletter box sends nothing | | Add a mail service |
| Product pictures are set by address; there is no upload | admin products | Add file storage |
| The admin order list loads every order at once | `GET /orders/admin/all` | Add pages once there are thousands |
| Database changes are handled by `setup-db.js` | backend | Use a migrations tool such as Knex |
| No HTTPS | Docker setup | Put it behind a host or proxy that provides it (Vercel and Render do, see `deployment.md`) |

## Future scope (from the report, section 9)

Payment gateway, product recommendations, product variants (size and colour), cloud deployment.
