const request = require("supertest");
const app = require("../app");
const pool = require("../config/db");

const delivery = {
  name: "Test Shopper", phone: "98765 43210", address: "1 Test Lane",
  city: "Jaipur", pincode: "302001", payment_method: "cod",
};
let people = 0;

// Small client that sends the person's token with every call.
const as = (token) => {
  const call = (method) => (url, body) => {
    const r = request(app)[method](url);
    if (token) r.set("Authorization", `Bearer ${token}`);
    return r.send(body);
  };
  return { get: call("get"), post: call("post"), put: call("put"), delete: call("delete") };
};
const guest = as(null);
const newShopper = async () => {
  const res = await guest.post("/auth/register", {
    name: "Test Shopper", email: `shopper${++people}@example.com`, password: "secret1",
  });
  expect(res.status).toBe(201);
  return as(res.body.token);
};
const stockOf = async (id) => (await guest.get(`/products/${id}`)).body.product.stock;
const setStock = (id, stock) => pool.query("UPDATE products SET stock = ? WHERE id = ?", [stock, id]);

let admin;
beforeAll(async () => {
  const res = await guest.post("/auth/login", { email: "admin@genstore.local", password: "admin123" });
  admin = as(res.body.token);
});
afterAll(() => pool.end());

describe("accounts", () => {
  test("registering logs you in and never returns the password", async () => {
    const shopper = await newShopper();
    const me = await shopper.get("/auth/verify-token");
    expect(me.body.user).toMatchObject({ role: "user", name: "Test Shopper" });
    expect(me.body.user.password).toBeUndefined();
  });
  test("rejects bad input, duplicates and wrong passwords", async () => {
    expect((await guest.post("/auth/register", { name: "A", email: "x", password: "1" })).status).toBe(400);
    const dup = await guest.post("/auth/register", { name: "Admin", email: "admin@genstore.local", password: "secret1" });
    expect(dup.body.error).toMatch(/already registered/);
    expect((await guest.post("/auth/login", { email: "admin@genstore.local", password: "nope" })).status).toBe(400);
    expect((await guest.post("/auth/login", {})).status).toBe(400);
  });
  test("can't sign up as an admin", async () => {
    const res = await guest.post("/auth/register", {
      name: "Sneaky", email: "sneaky@example.com", password: "secret1", role: "admin",
    });
    expect(res.body.user.role).toBe("user");
  });
});

describe("catalogue", () => {
  test("lists products with numeric prices", async () => {
    const { body } = await guest.get("/products");
    expect(body.total).toBe(42);
    expect(typeof body.products[0].price).toBe("number");
  });
  test("searches several words across name and brand", async () => {
    const { body } = await guest.get("/products?search=rangar%20basmati");
    expect(body.products.map((p) => p.name)).toEqual(["Aged Basmati Rice"]);
  });
  test("treats % and quotes as plain text", async () => {
    expect((await guest.get("/products?search=%25")).body.total).toBe(0);
    expect((await guest.get("/products?search='%20OR%201=1")).status).toBe(200);
  });
  test("filters, sorts and pages", async () => {
    const { body } = await guest.get("/products?category=Snacks&sort=price-asc&limit=3&page=2");
    expect(body).toMatchObject({ total: 7, page: 2, pages: 3 });
    expect(body.products.every((p) => p.category_name === "Snacks")).toBe(true);
    const offers = await guest.get("/products?on_offer=1&in_stock=1");
    expect(offers.body.products.every((p) => p.mrp > p.price && p.stock > 0)).toBe(true);
  });
  test("ignores a nonsense sort and page", async () => {
    expect((await guest.get("/products?sort=DROP&page=-4&limit=abc")).body.products).toHaveLength(42);
  });
  test("looks up several ids", async () => {
    const { body } = await guest.get("/products?ids=3,1,999,abc");
    expect(body.products.map((p) => p.id).sort()).toEqual([1, 3]);
    expect((await guest.get("/products?ids=")).body.products).toEqual([]);
  });
});

describe("cart", () => {
  test("needs a login", async () => expect((await guest.get("/cart")).status).toBe(401));
  test("adds, merges, updates and removes", async () => {
    const shopper = await newShopper();
    await shopper.post("/cart/add", { productId: 1, quantity: 1 });
    await shopper.post("/cart/add", { productId: 1, quantity: 1 });
    let { body } = await shopper.get("/cart");
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({ quantity: 2, price: 265 });
    expect(body.totals).toMatchObject({ subtotal: 530, delivery_fee: 0, total: 530 });
    await shopper.put(`/cart/update/${body.items[0].id}`, { quantity: 1 });
    expect((await shopper.get("/cart")).body.totals.total).toBe(305);
    await shopper.delete(`/cart/remove/${body.items[0].id}`);
    expect((await shopper.get("/cart")).body.items).toEqual([]);
  });
  test("won't hold more than is in stock", async () => {
    const shopper = await newShopper();
    const stock = await stockOf(29);
    expect((await shopper.post("/cart/add", { productId: 29, quantity: stock + 1 })).status).toBe(400);
    await shopper.post("/cart/add", { productId: 29, quantity: stock });
    expect((await shopper.post("/cart/add", { productId: 29, quantity: 1 })).body.error).toMatch(/Only/);
    expect((await shopper.post("/cart/add", { productId: 23, quantity: 1 })).body.error).toMatch(/out of stock/);
  });
  test("can't touch someone else's cart", async () => {
    const [a, b] = [await newShopper(), await newShopper()];
    await a.post("/cart/add", { productId: 3, quantity: 1 });
    const id = (await a.get("/cart")).body.items[0].id;
    expect((await b.put(`/cart/update/${id}`, { quantity: 5 })).status).toBe(404);
    expect((await b.delete(`/cart/remove/${id}`)).status).toBe(404);
  });
});

describe("checkout", () => {
  test("turns the cart into an order, with matching receipt and stock", async () => {
    const shopper = await newShopper();
    const before = await stockOf(2);
    await shopper.post("/cart/add", { productId: 2, quantity: 2 });
    const quote = (await shopper.get("/cart?promo=fresh10")).body;
    expect(quote.promo.code).toBe("FRESH10");
    expect(quote.totals).toMatchObject({ subtotal: 1298, discount: 129.8, total: 1168.2 });

    const res = await shopper.post("/orders/create", {
      ...delivery, promo_code: "FRESH10", expected_total: quote.totals.total,
    });
    expect(res.status).toBe(201);
    expect(await stockOf(2)).toBe(before - 2);
    expect((await shopper.get("/cart")).body.items).toEqual([]);

    const { receipt } = (await shopper.get(`/orders/receipt/${res.body.orderId}`)).body;
    expect(receipt).toMatchObject({
      total_amount: 1168.2, discount: 129.8, promo_code: "FRESH10",
      payment_status: "pending", address: "1 Test Lane, Jaipur, 302001",
    });
    expect((await shopper.get("/orders/mine")).body.orders).toHaveLength(1);

    // The first-order code is now used up.
    await shopper.post("/cart/add", { productId: 2, quantity: 1 });
    expect((await shopper.get("/cart?promo=FRESH10")).body.promo_error).toMatch(/first order/);
    expect((await shopper.post("/orders/create", { ...delivery, promo_code: "FRESH10" })).status).toBe(400);
  });
  test("checks the delivery details", async () => {
    const shopper = await newShopper();
    await shopper.post("/cart/add", { productId: 3, quantity: 1 });
    for (const bad of [{ phone: "123" }, { pincode: "0123" }, { address: " " }, { payment_method: "bitcoin" }])
      expect((await shopper.post("/orders/create", { ...delivery, ...bad })).status).toBe(400);
    expect((await shopper.get("/cart")).body.items).toHaveLength(1);
  });
  test("refuses an empty cart and a changed price", async () => {
    const shopper = await newShopper();
    expect((await shopper.post("/orders/create", delivery)).body.error).toMatch(/empty/);
    await shopper.post("/cart/add", { productId: 3, quantity: 1 });
    expect((await shopper.post("/orders/create", { ...delivery, expected_total: 1 })).body.error).toMatch(/changed/);
  });
  test("two shoppers can't buy the last one", async () => {
    await setStock(16, 1);
    const shoppers = [await newShopper(), await newShopper()];
    for (const s of shoppers) await s.post("/cart/add", { productId: 16, quantity: 1 });
    const results = await Promise.all(shoppers.map((s) => s.post("/orders/create", delivery)));
    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
    expect(await stockOf(16)).toBe(0);
  });
  test("one shopper can't use a first-order code twice at once", async () => {
    const shopper = await newShopper();
    await shopper.post("/cart/add", { productId: 2, quantity: 1 });
    const body = { ...delivery, promo_code: "FRESH10" };
    const results = await Promise.all([shopper.post("/orders/create", body), shopper.post("/orders/create", body)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 400]);
  });
  test("orders are private", async () => {
    const [a, b] = [await newShopper(), await newShopper()];
    await a.post("/cart/add", { productId: 3, quantity: 1 });
    const id = (await a.post("/orders/create", delivery)).body.orderId;
    expect((await b.get(`/orders/receipt/${id}`)).status).toBe(404);
    expect((await b.post(`/orders/${id}/cancel`)).status).toBe(404);
    expect((await admin.get(`/orders/receipt/${id}`)).status).toBe(200);
  });
});

describe("order status and reviews", () => {
  const order = async (shopper, productId, extra = {}) => {
    await shopper.post("/cart/add", { productId, quantity: 1 });
    return (await shopper.post("/orders/create", { ...delivery, ...extra })).body.orderId;
  };
  test("cancelling returns the stock once and refunds", async () => {
    const shopper = await newShopper();
    const before = await stockOf(5);
    const id = await order(shopper, 5, { payment_method: "upi" });
    await shopper.post(`/orders/${id}/cancel`);
    await shopper.post(`/orders/${id}/cancel`);
    expect(await stockOf(5)).toBe(before);
    const { receipt } = (await shopper.get(`/orders/receipt/${id}`)).body;
    expect(receipt).toMatchObject({ status: "Cancelled", payment_status: "refunded" });
    expect((await admin.put(`/orders/status/${id}`, { status: "Pending" })).status).toBe(400);
  });
  test("a customer can't cancel once it's being prepared", async () => {
    const shopper = await newShopper();
    const id = await order(shopper, 6);
    await admin.put(`/orders/status/${id}`, { status: "Processing" });
    expect((await shopper.post(`/orders/${id}/cancel`)).status).toBe(400);
  });
  test("only people who received a product can review it, once", async () => {
    const shopper = await newShopper();
    expect((await shopper.post("/products/7/reviews", { rating: 5 })).status).toBe(403);
    const id = await order(shopper, 7);
    await admin.put(`/orders/status/${id}`, { status: "Delivered" });
    expect((await shopper.get(`/orders/receipt/${id}`)).body.receipt.payment_status).toBe("paid");
    expect((await shopper.post("/products/7/reviews", { rating: 9 })).status).toBe(400);
    await shopper.post("/products/7/reviews", { rating: 5, comment: "Lovely" });
    await shopper.post("/products/7/reviews", { rating: 3, comment: "Changed my mind" });
    const { body } = await shopper.get("/products/7/reviews");
    expect(body.reviews).toHaveLength(1);
    expect(body).toMatchObject({ can_review: true, my_review: { rating: 3 } });
    expect((await guest.get("/products/7")).body.product).toMatchObject({ rating_avg: 3, rating_count: 1 });
  });
});

describe("admin", () => {
  test("is closed to customers and guests", async () => {
    const shopper = await newShopper();
    for (const [who, status] of [[guest, 401], [shopper, 403]]) {
      expect((await who.get("/orders/admin/all")).status).toBe(status);
      expect((await who.get("/reports/summary")).status).toBe(status);
      expect((await who.post("/products/create", { name: "X", price: 1 })).status).toBe(status);
      expect((await who.post("/categories/create", { name: "X" })).status).toBe(status);
    }
  });
  test("creates, edits and removes products", async () => {
    const { body } = await admin.post("/products/create", { name: "Test Jam", price: 90, stock: 5, category_id: 1 });
    await admin.put(`/products/update/${body.id}`, { price: 80, mrp: 100 });
    expect((await guest.get(`/products/${body.id}`)).body.product).toMatchObject({ price: 80, mrp: 100, stock: 5 });
    await admin.delete(`/products/delete/${body.id}`);
    expect((await guest.get(`/products/${body.id}`)).status).toBe(404);
    expect((await admin.put(`/products/update/${body.id}`, { price: 1 })).status).toBe(404);
    expect((await admin.post("/products/create", { name: "Bad", price: -1 })).status).toBe(400);
  });
  test("a removed product stays on old receipts", async () => {
    const shopper = await newShopper();
    const product = (await admin.post("/products/create", { name: "Old Pickle", price: 50, stock: 5 })).body.id;
    await shopper.post("/cart/add", { productId: product, quantity: 1 });
    const id = (await shopper.post("/orders/create", delivery)).body.orderId;
    await admin.delete(`/products/delete/${product}`);
    expect((await shopper.get(`/orders/receipt/${id}`)).body.receipt.items[0].name).toBe("Old Pickle");
  });
  test("manages categories but keeps ones in use", async () => {
    const { body } = await admin.post("/categories/create", { name: "Stationery" });
    expect((await admin.post("/categories/create", { name: "Stationery" })).status).toBe(400);
    expect((await admin.put(`/categories/update/${body.categoryId}`, { name: "Books" })).status).toBe(200);
    expect((await admin.delete(`/categories/delete/${body.categoryId}`)).status).toBe(200);
    expect((await admin.delete("/categories/delete/1")).body.error).toMatch(/Move or delete/);
  });
  test("reports add up and leave out cancelled orders", async () => {
    const before = (await admin.get("/reports/summary?days=7")).body;
    const shopper = await newShopper();
    const place = async () => {
      await shopper.post("/cart/add", { productId: 8, quantity: 1 });
      return (await shopper.post("/orders/create", delivery)).body.orderId;
    };
    await place();
    await shopper.post(`/orders/${await place()}/cancel`);
    const after = (await admin.get("/reports/summary?days=7")).body;
    expect(after.orders - before.orders).toBe(1);
    expect(after.sales - before.sales).toBeCloseTo(92); // ₹52 + ₹40 delivery
    const { sales } = (await admin.get("/reports/sales?days=7")).body;
    expect(sales).toHaveLength(7);
    expect(sales.reduce((s, d) => s + d.sales, 0)).toBeCloseTo(after.sales);
  });
});
