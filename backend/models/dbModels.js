const pool = require("../config/db");

async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

/* Users */
const createUser = async ({ name, email, password, phone, role = "user" }) => {
  const sql = `INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)`;
  const result = await query(sql, [name, email, password, phone ?? null, role]);
  return { id: result.insertId };
};

const findUserByEmail = async (email) => {
  const rows = await query(`SELECT * FROM users WHERE email = ?`, [email]);
  return rows[0];
};

const findUserById = async (id) => {
  const rows = await query(
    `SELECT id, name, email, phone, role FROM users WHERE id = ?`,
    [id]
  );
  return rows[0];
};

/* Categories */
const getAllCategories = async () => {
  return await query(`SELECT * FROM categories ORDER BY name`);
};
const createCategory = async (name) => {
  const result = await query(`INSERT INTO categories (name) VALUES (?)`, [
    name,
  ]);
  return { id: result.insertId };
};

/* Products */
const getAllProducts = async () => {
  return await query(
    `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC`
  );
};
const getProductById = async (id) => {
  const rows = await query(
    `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?`,
    [id]
  );
  return rows[0];
};
const createProduct = async (data) => {
  const { name, description, price, stock, category_id, image } = data;
  const result = await query(
    `INSERT INTO products (name, description, price, stock, category_id, image) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      name,
      description ?? null,
      price,
      stock ?? 0,
      category_id || null,
      image || null,
    ]
  );
  return { id: result.insertId };
};
const updateProduct = async (id, data) => {
  const fields = [];
  const params = [];
  for (const key of [
    "name",
    "description",
    "price",
    "stock",
    "category_id",
    "image",
  ]) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      params.push(data[key]);
    }
  }
  if (fields.length === 0) return null;
  params.push(id);
  const sql = `UPDATE products SET ${fields.join(", ")} WHERE id = ?`;
  await query(sql, params);
  return { id };
};
const deleteProduct = async (id) => {
  await query(`DELETE FROM products WHERE id = ?`, [id]);
  return { id };
};

/* Cart */
const getCartByUser = async (user_id) => {
  return await query(
    `SELECT c.*, p.name, p.price, p.stock FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ?`,
    [user_id]
  );
};
const addToCart = async (user_id, product_id, quantity) => {
  // insert or update
  const existing = await query(
    `SELECT * FROM cart WHERE user_id = ? AND product_id = ?`,
    [user_id, product_id]
  );
  if (existing.length > 0) {
    const newQty = existing[0].quantity + quantity;
    await query(`UPDATE cart SET quantity = ? WHERE id = ?`, [
      newQty,
      existing[0].id,
    ]);
    return { id: existing[0].id };
  } else {
    const result = await query(
      `INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)`,
      [user_id, product_id, quantity]
    );
    return { id: result.insertId };
  }
};
// Both return null when the row doesn't exist or belongs to another user.
const updateCartItem = async (id, user_id, quantity) => {
  const result = await query(
    `UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?`,
    [quantity, id, user_id]
  );
  return result.affectedRows ? { id } : null;
};
const removeCartItem = async (id, user_id) => {
  const result = await query(`DELETE FROM cart WHERE id = ? AND user_id = ?`, [
    id,
    user_id,
  ]);
  return result.affectedRows ? { id } : null;
};
const clearCartForUser = async (user_id) => {
  await query(`DELETE FROM cart WHERE user_id = ?`, [user_id]);
};

/* Orders */
const createOrder = async (user_id, total_amount, address) => {
  const result = await query(
    `INSERT INTO orders (user_id, total_amount, address) VALUES (?, ?, ?)`,
    [user_id, total_amount, address]
  );
  return { id: result.insertId };
};
const createOrderDetail = async (order_id, product_id, quantity, price) => {
  const result = await query(
    `INSERT INTO order_details (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`,
    [order_id, product_id, quantity, price]
  );
  return { id: result.insertId };
};
const getOrderById = async (order_id) => {
  const orders = await query(
    `SELECT o.*, u.name as customer_name, u.email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?`,
    [order_id]
  );
  const details = await query(
    `SELECT od.*, p.name as product_name FROM order_details od JOIN products p ON od.product_id = p.id WHERE od.order_id = ?`,
    [order_id]
  );
  return { order: orders[0], details };
};
const getAllOrders = async () => {
  return await query(
    `SELECT o.*, u.name as customer_name FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.date DESC`
  );
};
const updateOrderStatus = async (order_id, status) => {
  await query(`UPDATE orders SET status = ? WHERE id = ?`, [status, order_id]);
  return { id: order_id };
};

/* Inventory update */
const reduceProductStock = async (product_id, qty) => {
  await query(`UPDATE products SET stock = stock - ? WHERE id = ?`, [
    qty,
    product_id,
  ]);
};

/* Checkout */
class OrderError extends Error {}

// Turns the user's cart into an order in one transaction. The product rows
// are locked (FOR UPDATE) so two shoppers can't buy the same last item.
// Throws OrderError for problems the shopper can fix (empty cart, low stock).
const placeOrderFromCart = async (user_id, address) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [items] = await conn.execute(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.stock
         FROM cart c JOIN products p ON c.product_id = p.id
        WHERE c.user_id = ?
        ORDER BY c.product_id
          FOR UPDATE`,
      [user_id]
    );
    if (items.length === 0) throw new OrderError("Cart is empty");

    let total = 0;
    for (const item of items) {
      if (item.quantity > item.stock)
        throw new OrderError(`Insufficient stock for product ${item.name}`);
      total += Number(item.price) * Number(item.quantity);
    }

    const [order] = await conn.execute(
      `INSERT INTO orders (user_id, total_amount, address) VALUES (?, ?, ?)`,
      [user_id, total.toFixed(2), address]
    );
    for (const item of items) {
      await conn.execute(
        `INSERT INTO order_details (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)`,
        [order.insertId, item.product_id, item.quantity, item.price]
      );
      await conn.execute(`UPDATE products SET stock = stock - ? WHERE id = ?`, [
        item.quantity,
        item.product_id,
      ]);
    }
    await conn.execute(`DELETE FROM cart WHERE user_id = ?`, [user_id]);

    await conn.commit();
    return { id: order.insertId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

module.exports = {
  query,
  createUser,
  findUserByEmail,
  findUserById,
  getAllCategories,
  createCategory,
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCartByUser,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCartForUser,
  createOrder,
  createOrderDetail,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  reduceProductStock,
  placeOrderFromCart,
  OrderError,
};
