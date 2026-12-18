// Creates the database, applies the schema, loads the dummy catalogue, demo
// customers, orders and reviews, and creates (or resets) the admin account.
//
//   npm run db:setup    safe to re-run: keeps accounts and orders, restores
//                       the sample products (prices, stock)
//   npm run db:reset    deletes the database first, then sets it up again
//   --if-empty          does nothing when the store already has orders (used
//                       by Docker, so a restart keeps your changes)
//
//   npm run db:setup:live   the same as --if-empty, for the online database:
//                       reads backend/.env.production and insists on a
//                       private admin password
//
// Reads connection settings from backend/.env.
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const { connectionOptions, TIME_ZONE } = require("../config/connection");
const { categories, products, promoCodes } = require("../seeds/catalogue");
const { seedActivity } = require("../seeds/activity");

// Columns added after the first version, for databases created before them.
const ADDED_COLUMNS = {
  products: {
    brand: "VARCHAR(100)",
    unit: "VARCHAR(40)",
    mrp: "DECIMAL(10,2)",
    featured: "TINYINT(1) NOT NULL DEFAULT 0",
    is_active: "TINYINT(1) NOT NULL DEFAULT 1",
  },
  orders: {
    subtotal: "DECIMAL(12,2)",
    discount: "DECIMAL(12,2) NOT NULL DEFAULT 0",
    delivery_fee: "DECIMAL(12,2) NOT NULL DEFAULT 0",
    promo_code: "VARCHAR(30)",
    payment_method: "VARCHAR(20) NOT NULL DEFAULT 'cod'",
    payment_status: "VARCHAR(20) NOT NULL DEFAULT 'pending'",
    contact_name: "VARCHAR(100)",
    phone: "VARCHAR(20)",
    city: "VARCHAR(80)",
    pincode: "VARCHAR(10)",
  },
  order_details: { product_name: "VARCHAR(255)" },
};

async function upgradeOldTables(conn, database) {
  for (const [table, columns] of Object.entries(ADDED_COLUMNS)) {
    const [rows] = await conn.query(
      "SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?",
      [database, table]
    );
    const have = new Set(rows.map((r) => r.name));
    for (const [column, type] of Object.entries(columns))
      if (!have.has(column)) await conn.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  }
  // Keep the names on old receipts before the sample products change.
  await conn.query(
    `UPDATE order_details od JOIN products p ON p.id = od.product_id
        SET od.product_name = p.name WHERE od.product_name IS NULL`
  );
  await conn.query("UPDATE orders SET subtotal = total_amount WHERE subtotal IS NULL");
  // The sample products moved from drawn SVG packs to photos. Images an admin
  // changed are left alone.
  await conn.query("UPDATE products SET image = REPLACE(image, '.svg', '.jpg') WHERE image IN (?)", [
    products.map((p) => p.image.replace(/\.jpg$/, ".svg")),
  ]);
}

async function seedCatalogue(conn) {
  await conn.query(
    "INSERT INTO categories (id, name) VALUES ? ON DUPLICATE KEY UPDATE name = VALUES(name)",
    [categories.map((c) => [c.id, c.name])]
  );
  const columns = ["id", "name", "brand", "unit", "description", "price", "mrp", "stock", "featured", "category_id", "image"];
  await conn.query(
    `INSERT INTO products (${columns.join(", ")}) VALUES ?
     ON DUPLICATE KEY UPDATE is_active = 1, ${columns.slice(1).map((c) => `${c} = VALUES(${c})`).join(", ")}`,
    [products.map((p) => columns.map((c) => p[c]))]
  );
  const promoColumns = ["code", "description", "kind", "value", "min_subtotal", "first_order_only"];
  await conn.query(
    `INSERT INTO promo_codes (${promoColumns.join(", ")}) VALUES ?
     ON DUPLICATE KEY UPDATE ${promoColumns.slice(1).map((c) => `${c} = VALUES(${c})`).join(", ")}`,
    [promoCodes.map((p) => promoColumns.map((c) => p[c]))]
  );
}

// Orders are loaded after everything a store needs, so having any means it is set up.
async function hasOrders(conn, database) {
  const [tables] = await conn.query(
    "SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'orders'",
    [database]
  );
  if (!tables.length) return false;
  const [orders] = await conn.query(`SELECT 1 FROM \`${database}\`.orders LIMIT 1`);
  return orders.length > 0;
}

async function setupDatabase({ reset = false, activity = true, ifEmpty = false } = {}) {
  const database = process.env.DB_NAME || "genstore";
  if (!/^\w+$/.test(database)) throw new Error(`Invalid DB_NAME: ${database}`);
  const conn = await mysql.createConnection({
    ...connectionOptions(),
    charset: "utf8mb4",
    multipleStatements: true,
  });
  try {
    await conn.query(`SET time_zone = '${TIME_ZONE}'`);
    if (ifEmpty && (await hasOrders(conn, database))) return { database, skipped: true };
    if (reset) await conn.query(`DROP DATABASE IF EXISTS \`${database}\``);
    // ai_ci ignores capitals in searches and emails. It is MySQL 8's default,
    // but TiDB's default does not.
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci`
    );
    await conn.query(`USE \`${database}\``);
    await conn.query(fs.readFileSync(path.join(__dirname, "..", "migrations", "schema.sql"), "utf8"));
    await upgradeOldTables(conn, database);
    await seedCatalogue(conn);

    const email = process.env.ADMIN_EMAIL || "admin@genstore.local";
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "admin123", 10);
    await conn.query(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')
       ON DUPLICATE KEY UPDATE password = VALUES(password), role = 'admin'`,
      ["Store Admin", email, hash]
    );
    if (activity) await seedActivity(conn);
    return { database, email };
  } finally {
    await conn.end();
  }
}

if (require.main === module) {
  const has = (flag) => process.argv.includes(flag);
  const password = process.env.ADMIN_PASSWORD || "";
  if (has("--live") && (password === "admin123" || password.length < 10)) {
    console.error("Set ADMIN_PASSWORD in backend/.env.production to a private password of 10 or more characters.");
    process.exit(1);
  }
  setupDatabase({ reset: has("--reset"), ifEmpty: has("--if-empty") || has("--live") })
    .then(({ database, email, skipped }) =>
      console.log(
        skipped
          ? `Database "${database}" already has data. Nothing changed.`
          : `Database "${database}" is ready. Admin account: ${email}`
      )
    )
    .catch((err) => {
      console.error("Database setup failed:", err.message);
      process.exit(1);
    });
}

module.exports = { setupDatabase };
