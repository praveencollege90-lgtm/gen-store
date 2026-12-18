// The Express app, without starting it. server.js listens; tests import this.
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

if (!process.env.JWT_SECRET)
  throw new Error("JWT_SECRET is not set. Copy backend/.env.example to backend/.env first.");

const app = express();
// Set when a proxy such as nginx sits in front, so the login limit below
// counts each visitor and not the proxy.
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY));
app.use(helmet());
// Only the frontend may call the API from a browser. FRONTEND_URL can list
// several origins separated by commas.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""));
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

// Slows down password guessing. Only failed attempts count.
app.use(
  "/auth/login",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many attempts. Please try again in a few minutes." },
  })
);

app.use("/auth", require("./routes/auth"));
app.use("/products", require("./routes/products"));
app.use("/categories", require("./routes/categories"));
app.use("/cart", require("./routes/cart"));
app.use("/orders", require("./routes/orders"));
app.use("/reports", require("./routes/reports"));

// basic health
app.get("/", (req, res) => res.json({ ok: true, name: "Rangar's GenStore Backend" }));

app.use((req, res) => res.status(404).json({ error: "Not found" }));
// Bad JSON and similar problems raised before a route runs.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status < 500 ? "Invalid request" : "Server error" });
});

module.exports = app;
