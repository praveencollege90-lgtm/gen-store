// Creates the database, applies the schema, loads sample data and
// creates (or resets) an admin account.
//
//   npm run db:setup
//
// Reads connection settings from backend/.env. The admin login comes from
// ADMIN_EMAIL / ADMIN_PASSWORD (development defaults below).
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@genstore.local";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASS || "",
    multipleStatements: true,
  });

  const dir = path.join(__dirname, "..", "migrations");
  for (const file of ["schema.sql", "seed.sql"]) {
    console.log(`Running ${file}...`);
    await conn.query(fs.readFileSync(path.join(dir, file), "utf8"));
  }

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await conn.query(
    `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')
     ON DUPLICATE KEY UPDATE password = VALUES(password), role = 'admin'`,
    ["Store Admin", ADMIN_EMAIL, hash]
  );
  console.log(`Admin account ready: ${ADMIN_EMAIL}`);

  await conn.end();
  console.log("Database setup complete.");
}

main().catch((err) => {
  console.error("Database setup failed:", err.message);
  process.exit(1);
});
