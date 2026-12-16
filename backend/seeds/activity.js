// Dummy customers, orders and reviews. Uses a fixed random sequence, so every
// machine gets the same demo history (dated relative to today).
const bcrypt = require("bcrypt");
const { products } = require("./catalogue");
const { priceOrder } = require("../utils/pricing");

// Log in as the first one to see a customer with order history.
const DEMO_PASSWORD = "customer123";
const customers = [
  ["Asha Verma", "customer@genstore.local", "9800000001", "22 Nehru Nagar", "Jaipur", "302016"],
  ["Rohan Mehta", "rohan@example.com", "9800000002", "7 Tilak Marg, C-Scheme", "Jaipur", "302005"],
  ["Farah Khan", "farah@example.com", "9800000003", "Flat 3A, Lake View Apartments", "Jaipur", "302017"],
  ["Gurpreet Singh", "gurpreet@example.com", "9800000004", "51 Raja Park", "Jaipur", "302004"],
  ["Meera Iyer", "meera@example.com", "9800000005", "B-12 Malviya Nagar", "Jaipur", "302017"],
  ["Dev Solanki", "dev@example.com", "9800000006", "9 Station Road", "Jaipur", "302006"],
  ["Nisha Agarwal", "nisha@example.com", "9800000007", "Plot 40, Vaishali Nagar", "Jaipur", "302021"],
  ["Thomas Dsouza", "thomas@example.com", "9800000008", "18 Bapu Nagar", "Jaipur", "302015"],
];

const ORDER_COUNT = 110;
const DAYS_BACK = 60;

const COMMENTS = {
  5: ["Exactly what I wanted. Will order again.", "Very good quality and neatly packed.", "Our family's favourite now.", "Fresh stock, long expiry date."],
  4: ["Good value for the price.", "Nice product, delivery was quick too.", "Good, though the pack could be sturdier.", "Happy with it overall."],
  3: ["Decent, nothing special.", "Okay for daily use.", "Average. Expected a little more."],
  2: ["Not as good as my usual brand.", "Pack was slightly dented on arrival."],
};

function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function seedActivity(conn) {
  const [existing] = await conn.query("SELECT id FROM users WHERE email = ?", [customers[0][1]]);
  if (existing.length) {
    console.log("Demo customers already exist, leaving orders and reviews alone.");
    return;
  }

  const rand = random(2026);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const ids = [];
  for (const [name, email, phone] of customers) {
    const [r] = await conn.query(
      "INSERT INTO users (name, email, password, phone) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)",
      [name, email, hash, phone]
    );
    ids.push(r.insertId);
  }

  // Featured products sell more often.
  const basket = products.flatMap((p) => Array(p.featured ? 3 : 1).fill(p));
  const now = Date.now();
  // Some time between 8 am and 10 pm, on one of the last DAYS_BACK days.
  const orderTime = () => {
    const date = new Date(now);
    date.setDate(date.getDate() - Math.floor(rand() * DAYS_BACK));
    date.setHours(8 + Math.floor(rand() * 14), Math.floor(rand() * 60), 0, 0);
    return date.getTime() > now ? date.getTime() - 86400000 : date.getTime();
  };
  const dates = Array.from({ length: ORDER_COUNT }, orderTime).sort((a, b) => a - b);

  const bought = new Map(); // "user-product" -> delivery time
  for (const [n, time] of dates.entries()) {
    const who = n < customers.length ? n : Math.floor(rand() * customers.length);
    const [name, , phone, address, city, pincode] = customers[who];
    const lines = new Map();
    const size = 2 + Math.floor(rand() * 5);
    while (lines.size < size) lines.set(pick(basket), 1 + Math.floor(rand() * 2.6));

    const items = [...lines].map(([p, quantity]) => ({ ...p, quantity }));
    const totals = priceOrder(items, null);
    const age = (now - time) / 86400000;
    const status =
      rand() < 0.06 ? "Cancelled"
      : age > 4 ? "Delivered"
      : age > 2 ? "Shipped"
      : age > 1 ? "Processing"
      : "Pending";
    const payment = pick(["cod", "upi", "upi", "card"]);
    const paid =
      status === "Cancelled" ? (payment === "cod" ? "pending" : "refunded")
      : payment !== "cod" || status === "Delivered" ? "paid"
      : "pending";

    const [order] = await conn.query("INSERT INTO orders SET ?", [{
      user_id: ids[who], subtotal: totals.subtotal, discount: totals.discount,
      delivery_fee: totals.delivery_fee, total_amount: totals.total,
      payment_method: payment, payment_status: paid, date: new Date(time), status,
      contact_name: name, phone, address, city, pincode,
    }]);
    await conn.query(
      "INSERT INTO order_details (order_id, product_id, product_name, quantity, price) VALUES ?",
      [items.map((i) => [order.insertId, i.id, i.name, i.quantity, i.price])]
    );
    if (status === "Delivered")
      for (const i of items) bought.set(`${ids[who]}-${i.id}`, time + 3 * 86400000);
  }

  for (const [key, time] of bought) {
    if (rand() > 0.6) continue;
    const [userId, productId] = key.split("-").map(Number);
    const r = rand();
    const rating = r < 0.5 ? 5 : r < 0.82 ? 4 : r < 0.95 ? 3 : 2;
    await conn.query(
      "INSERT IGNORE INTO reviews (product_id, user_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)",
      [productId, userId, rating, pick(COMMENTS[rating]), new Date(time)]
    );
  }
  console.log(`Added ${customers.length} demo customers and ${ORDER_COUNT} orders. Log in as ${customers[0][1]} / ${DEMO_PASSWORD}`);
}

module.exports = { seedActivity };
