const pool = require("../config/db");
const { priceOrder, promoProblem } = require("../utils/pricing");

async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

/* Users */
const createUser = async ({ name, email, password, phone, role = "user" }) => {
  const sql = `INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)`;
  const result = await query(sql, [name, email, password, phone || null, role]);
  return { id: result.insertId };
};

const findUserByEmail = async (email) => {
  const rows = await query(`SELECT * FROM users WHERE email = ?`, [email]);
  return rows[0];
};

const findUserById = async (id) => {
  const rows = await query(`SELECT id, name, email, phone, role FROM users WHERE id = ?`, [id]);
  return rows[0];
};

/* Categories */
const getAllCategories = async () =>
  query(
    `SELECT c.*, COUNT(p.id) AS product_count
       FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
      GROUP BY c.id ORDER BY c.id`
  );
const createCategory = async (name) => {
  const result = await query(`INSERT INTO categories (name) VALUES (?)`, [name]);
  return { id: result.insertId };
};
const renameCategory = async (id, name) => {
  const result = await query(`UPDATE categories SET name = ? WHERE id = ?`, [name, id]);
  return result.affectedRows > 0;
};
const countProductsInCategory = async (id) => {
  const rows = await query(
    `SELECT COUNT(*) AS n FROM products WHERE category_id = ? AND is_active = 1`,
    [id]
  );
  return rows[0].n;
};
const deleteCategory = async (id) => {
  const result = await query(`DELETE FROM categories WHERE id = ?`, [id]);
  return result.affectedRows > 0;
};

/* Products */
const PRODUCT_SELECT = `
  SELECT p.*, c.name AS category_name,
         COALESCE(r.rating_avg, 0) AS rating_avg, COALESCE(r.rating_count, 0) AS rating_count
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN (SELECT product_id, ROUND(AVG(rating), 1) AS rating_avg, COUNT(*) AS rating_count
                 FROM reviews GROUP BY product_id) r ON r.product_id = p.id`;

const LOW_STOCK_LIMIT = 20;
const PRODUCT_SORTS = {
  featured: "p.featured DESC, p.id",
  newest: "p.created_at DESC, p.id DESC",
  "price-asc": "p.price, p.id",
  "price-desc": "p.price DESC, p.id",
  name: "p.name",
  discount: "(GREATEST(COALESCE(p.mrp, p.price), p.price) - p.price) / COALESCE(p.mrp, 1) DESC, p.id",
  rating: "rating_avg DESC, rating_count DESC, p.id",
  bestselling:
    "(SELECT COALESCE(SUM(od.quantity), 0) FROM order_details od WHERE od.product_id = p.id) DESC, p.id",
};

// filters: search, category (name), ids, inStock, lowStock, onOffer, sort, page, limit
const findProducts = async (filters = {}) => {
  const where = ["p.is_active = 1"];
  const params = [];
  // Every word must appear somewhere, so "basmati rangar" still finds it.
  const words = (filters.search || "").trim().split(/\s+/).filter(Boolean).slice(0, 8);
  for (const word of words) {
    where.push("CONCAT_WS(' ', p.name, p.brand, p.description, c.name) LIKE ?");
    params.push(`%${word.replace(/[\\%_]/g, "\\$&")}%`);
  }
  if (filters.category) {
    where.push("c.name = ?");
    params.push(filters.category);
  }
  if (filters.ids) {
    if (filters.ids.length === 0) return { products: [], total: 0 };
    where.push(`p.id IN (${filters.ids.map(() => "?").join(",")})`);
    params.push(...filters.ids);
  }
  if (filters.inStock) where.push("p.stock > 0");
  if (filters.lowStock) where.push(`p.stock > 0 AND p.stock <= ${LOW_STOCK_LIMIT}`);
  if (filters.onOffer) where.push("p.mrp > p.price");
  const clause = `WHERE ${where.join(" AND ")}`;

  const count = await query(
    `SELECT COUNT(*) AS n FROM products p LEFT JOIN categories c ON p.category_id = c.id ${clause}`,
    params
  );
  // page and limit are whole numbers, checked by the controller.
  const { limit = 100, page = 1 } = filters;
  const products = await query(
    `${PRODUCT_SELECT} ${clause} ORDER BY ${PRODUCT_SORTS[filters.sort] || PRODUCT_SORTS.featured}
      LIMIT ${Number(limit)} OFFSET ${(Number(page) - 1) * Number(limit)}`,
    params
  );
  return { products, total: count[0].n };
};
const getProductById = async (id) => {
  const rows = await query(`${PRODUCT_SELECT} WHERE p.id = ? AND p.is_active = 1`, [id]);
  return rows[0];
};

const PRODUCT_FIELDS = [
  "name", "brand", "unit", "description", "price", "mrp", "stock", "featured", "category_id", "image",
];
const pickFields = (data) =>
  PRODUCT_FIELDS.filter((key) => data[key] !== undefined).map((key) => [
    key,
    data[key] === "" ? null : data[key],
  ]);
const createProduct = async (data) => {
  const fields = pickFields(data);
  const result = await query(
    `INSERT INTO products (${fields.map(([k]) => k).join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`,
    fields.map(([, v]) => v)
  );
  return { id: result.insertId };
};
// Returns false when the product doesn't exist.
const updateProduct = async (id, data) => {
  const fields = pickFields(data);
  const result = await query(
    `UPDATE products SET ${fields.map(([k]) => `${k} = ?`).join(", ")} WHERE id = ? AND is_active = 1`,
    [...fields.map(([, v]) => v), id]
  );
  return result.affectedRows > 0;
};
// Hides the product and takes it out of carts. Past orders keep it.
const deleteProduct = async (id) => {
  const result = await query(`UPDATE products SET is_active = 0 WHERE id = ? AND is_active = 1`, [id]);
  await query(`DELETE FROM cart WHERE product_id = ?`, [id]);
  return result.affectedRows > 0;
};

/* Reviews */
const getReviews = async (product_id) =>
  query(
    `SELECT r.id, r.user_id, r.rating, r.comment, r.created_at, u.name AS author
       FROM reviews r JOIN users u ON u.id = r.user_id
      WHERE r.product_id = ? ORDER BY r.created_at DESC, r.id DESC`,
    [product_id]
  );
const hasReceivedProduct = async (user_id, product_id) => {
  const rows = await query(
    `SELECT 1 FROM orders o JOIN order_details od ON od.order_id = o.id
      WHERE o.user_id = ? AND od.product_id = ? AND o.status = 'Delivered' LIMIT 1`,
    [user_id, product_id]
  );
  return rows.length > 0;
};
const saveReview = async (product_id, user_id, rating, comment) =>
  query(
    `INSERT INTO reviews (product_id, user_id, rating, comment) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), created_at = CURRENT_TIMESTAMP`,
    [product_id, user_id, rating, comment || null]
  );

/* Cart */
const getCartByUser = async (user_id) =>
  query(
    `SELECT c.id, c.product_id, c.quantity, p.name, p.unit, p.price, p.mrp, p.stock, p.image,
            cat.name AS category_name
       FROM cart c JOIN products p ON c.product_id = p.id
       LEFT JOIN categories cat ON cat.id = p.category_id
      WHERE c.user_id = ? ORDER BY c.id`,
    [user_id]
  );
// Returns false when the cart would hold more than is in stock.
const addToCart = async (user_id, product, quantity) => {
  const rows = await query(`SELECT quantity FROM cart WHERE user_id = ? AND product_id = ?`, [
    user_id,
    product.id,
  ]);
  if ((rows[0]?.quantity || 0) + quantity > product.stock) return false;
  await query(
    `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [user_id, product.id, quantity]
  );
  return true;
};
// Null when the row doesn't exist or belongs to another user.
const getCartItem = async (id, user_id) => {
  const rows = await query(
    `SELECT c.*, p.stock, p.name FROM cart c JOIN products p ON p.id = c.product_id
      WHERE c.id = ? AND c.user_id = ?`,
    [id, user_id]
  );
  return rows[0] || null;
};
const updateCartItem = async (id, user_id, quantity) =>
  query(`UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?`, [quantity, id, user_id]);
const removeCartItem = async (id, user_id) => {
  const result = await query(`DELETE FROM cart WHERE id = ? AND user_id = ?`, [id, user_id]);
  return result.affectedRows > 0;
};

/* Promo codes. `run` lets checkout use these inside its transaction. */
const getPromo = async (code, run = query) => {
  const rows = await run(`SELECT * FROM promo_codes WHERE code = ?`, [String(code).trim().toUpperCase()]);
  return rows[0];
};
const countOrders = async (user_id, run = query) => {
  const rows = await run(
    `SELECT COUNT(*) AS n FROM orders WHERE user_id = ? AND status <> 'Cancelled'`,
    [user_id]
  );
  return rows[0].n;
};

/* Orders */
const getOrderById = async (order_id) => {
  const orders = await query(
    `SELECT o.*, COALESCE(o.contact_name, u.name) AS customer_name, u.email
       FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?`,
    [order_id]
  );
  const details = await query(
    `SELECT od.*, COALESCE(od.product_name, p.name) AS product_name, p.image, p.unit
       FROM order_details od JOIN products p ON od.product_id = p.id
      WHERE od.order_id = ? ORDER BY od.id`,
    [order_id]
  );
  return { order: orders[0], details };
};
const ORDER_LIST = `
  SELECT o.id, o.date, o.status, o.total_amount, o.payment_method, o.payment_status,
         o.address, o.city, o.pincode, o.phone,
         COALESCE(o.contact_name, u.name) AS customer_name, u.email,
         (SELECT COALESCE(SUM(quantity), 0) FROM order_details od WHERE od.order_id = o.id) AS item_count
    FROM orders o JOIN users u ON o.user_id = u.id`;
const getAllOrders = async () => query(`${ORDER_LIST} ORDER BY o.date DESC, o.id DESC`);
const getOrdersByUser = async (user_id) =>
  query(`${ORDER_LIST} WHERE o.user_id = ? ORDER BY o.date DESC, o.id DESC`, [user_id]);

// Problems the shopper or admin can fix. Sent to them as a 400 message.
class OrderError extends Error {}

const inTransaction = async (work) => {
  const conn = await pool.getConnection();
  const run = async (sql, params = []) => (await conn.execute(sql, params))[0];
  try {
    await conn.beginTransaction();
    const result = await work(run);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

// Turns the user's cart into an order in one transaction. The product rows
// are locked (FOR UPDATE) so two shoppers can't buy the same last item.
const placeOrderFromCart = (user_id, details) =>
  inTransaction(async (run) => {
    // Locking the user stops two checkouts both using a first-order code.
    await run(`SELECT id FROM users WHERE id = ? FOR UPDATE`, [user_id]);
    const items = await run(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.stock
         FROM cart c JOIN products p ON c.product_id = p.id
        WHERE c.user_id = ?
        ORDER BY c.product_id
          FOR UPDATE`,
      [user_id]
    );
    if (items.length === 0) throw new OrderError("Cart is empty");
    for (const item of items)
      if (item.quantity > item.stock)
        throw new OrderError(
          item.stock > 0
            ? `Only ${item.stock} of ${item.name} left in stock`
            : `${item.name} is out of stock`
        );

    let promo = null;
    if (details.promo_code) {
      promo = await getPromo(details.promo_code, run);
      const { subtotal } = priceOrder(items, null);
      const problem = promoProblem(promo, subtotal, await countOrders(user_id, run));
      if (problem) throw new OrderError(problem);
    }
    const totals = priceOrder(items, promo);
    if (
      details.expected_total !== undefined &&
      Math.abs(Number(details.expected_total) - totals.total) > 0.005
    )
      throw new OrderError("Prices in your cart have changed. Please review your order and try again.");

    const row = {
      user_id,
      subtotal: totals.subtotal,
      discount: totals.discount,
      delivery_fee: totals.delivery_fee,
      total_amount: totals.total,
      promo_code: promo ? promo.code : null,
      payment_method: details.payment_method,
      // Demo payments always succeed. Cash is collected on delivery.
      payment_status: details.payment_method === "cod" ? "pending" : "paid",
      contact_name: details.name,
      phone: details.phone,
      address: details.address,
      city: details.city,
      pincode: details.pincode,
    };
    const columns = Object.keys(row);
    const order = await run(
      `INSERT INTO orders (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
      Object.values(row)
    );
    for (const item of items) {
      await run(
        `INSERT INTO order_details (order_id, product_id, product_name, quantity, price) VALUES (?, ?, ?, ?, ?)`,
        [order.insertId, item.product_id, item.name, item.quantity, item.price]
      );
      await run(`UPDATE products SET stock = stock - ? WHERE id = ?`, [item.quantity, item.product_id]);
    }
    await run(`DELETE FROM cart WHERE user_id = ?`, [user_id]);
    return { id: order.insertId };
  });

// Changes an order's status. Cancelling puts the items back in stock.
// customerId limits it to that customer cancelling their own Pending order.
// Returns null when the order doesn't exist (or isn't theirs).
const changeOrderStatus = (order_id, status, customerId = null) =>
  inTransaction(async (run) => {
    const [order] = await run(`SELECT * FROM orders WHERE id = ? FOR UPDATE`, [order_id]);
    if (!order || (customerId !== null && order.user_id !== customerId)) return null;
    if (order.status === status) return { id: order.id };
    if (order.status === "Cancelled") throw new OrderError("A cancelled order can't be reopened");
    if (status === "Cancelled") {
      if (order.status === "Delivered") throw new OrderError("A delivered order can't be cancelled");
      if (customerId !== null && order.status !== "Pending")
        throw new OrderError("This order is already being prepared. Please call the store to cancel it.");
      await run(
        `UPDATE products p JOIN order_details od ON od.product_id = p.id
            SET p.stock = p.stock + od.quantity WHERE od.order_id = ?`,
        [order_id]
      );
    }
    let payment = order.payment_status;
    if (status === "Cancelled" && payment === "paid") payment = "refunded";
    if (order.payment_method === "cod" && status !== "Cancelled")
      payment = status === "Delivered" ? "paid" : "pending";
    await run(`UPDATE orders SET status = ?, payment_status = ? WHERE id = ?`, [status, payment, order_id]);
    return { id: order.id };
  });

/* Reports. Cancelled orders never count as sales. `days` is a checked number. */
const getSummary = async (days) => {
  // Sales from `from` days ago up to, but not including, `to` days ago.
  const period = async (from, to) => {
    const rows = await query(
      `SELECT COALESCE(SUM(total_amount), 0) AS sales, COUNT(*) AS orders
         FROM orders
        WHERE status <> 'Cancelled'
          AND date >= DATE_SUB(CURDATE(), INTERVAL ${from} DAY)
          AND date < DATE_SUB(CURDATE(), INTERVAL ${to} DAY)`
    );
    return rows[0];
  };
  const soldInPeriod = `
      FROM order_details od
      JOIN orders o ON o.id = od.order_id
      JOIN products p ON p.id = od.product_id
      LEFT JOIN categories c ON c.id = p.category_id
     WHERE o.status <> 'Cancelled' AND o.date >= DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY)`;

  const [current, previous, pending, customers, lowStock, topProducts, byCategory] = await Promise.all([
    period(days - 1, -1),
    period(2 * days - 1, days - 1),
    query(`SELECT COUNT(*) AS n FROM orders WHERE status = 'Pending'`),
    query(`SELECT COUNT(*) AS n FROM users WHERE role = 'user'`),
    query(
      `SELECT p.id, p.name, p.unit, p.stock, c.name AS category_name
         FROM products p LEFT JOIN categories c ON c.id = p.category_id
        WHERE p.is_active = 1 AND p.stock <= ${LOW_STOCK_LIMIT} ORDER BY p.stock, p.name`
    ),
    query(
      `SELECT p.id, p.name, p.unit, SUM(od.quantity) AS units, SUM(od.quantity * od.price) AS sales
       ${soldInPeriod} GROUP BY p.id ORDER BY sales DESC LIMIT 5`
    ),
    query(
      `SELECT COALESCE(c.name, 'Uncategorised') AS category, SUM(od.quantity * od.price) AS sales
       ${soldInPeriod} GROUP BY category ORDER BY sales DESC`
    ),
  ]);
  return {
    days,
    sales: current.sales,
    orders: current.orders,
    previous_sales: previous.sales,
    previous_orders: previous.orders,
    pending_orders: pending[0].n,
    customers: customers[0].n,
    low_stock: lowStock,
    top_products: topProducts,
    by_category: byCategory,
  };
};
// One row per day, including days without sales.
const getDailySales = async (days) =>
  query(
    `WITH RECURSIVE d AS (
       SELECT DATE_SUB(CURDATE(), INTERVAL ${days - 1} DAY) AS day
       UNION ALL
       SELECT DATE_ADD(day, INTERVAL 1 DAY) FROM d WHERE day < CURDATE())
     SELECT DATE_FORMAT(d.day, '%Y-%m-%d') AS day,
            COALESCE(SUM(o.total_amount), 0) AS sales, COUNT(o.id) AS orders
       FROM d LEFT JOIN orders o
         ON o.date >= d.day AND o.date < DATE_ADD(d.day, INTERVAL 1 DAY) AND o.status <> 'Cancelled'
      GROUP BY d.day ORDER BY d.day`
  );

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  getAllCategories,
  createCategory,
  renameCategory,
  countProductsInCategory,
  deleteCategory,
  findProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  PRODUCT_FIELDS,
  getReviews,
  hasReceivedProduct,
  saveReview,
  getCartByUser,
  addToCart,
  getCartItem,
  updateCartItem,
  removeCartItem,
  getPromo,
  countOrders,
  getOrderById,
  getAllOrders,
  getOrdersByUser,
  placeOrderFromCart,
  changeOrderStatus,
  OrderError,
  getSummary,
  getDailySales,
};
