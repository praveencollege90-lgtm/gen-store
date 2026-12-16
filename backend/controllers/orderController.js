const db = require("../models/dbModels");
const handle = require("../middleware/handle");
const { generateReceipt } = require("../utils/receipt");

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

// Like handle(), but problems the person can fix come back as a 400.
const handleOrder = (fn) =>
  handle(async (req, res) => {
    try {
      await fn(req, res);
    } catch (err) {
      if (!(err instanceof db.OrderError)) throw err;
      res.status(400).json({ error: err.message });
    }
  });

const placeOrder = handleOrder(async (req, res) => {
  const order = await db.placeOrderFromCart(req.user.id, req.body);
  const receipt = generateReceipt(await db.getOrderById(order.id));
  res.status(201).json({ orderId: order.id, receipt });
});

// Customers see their own orders, admins any. Someone else's order answers
// 404, so it looks the same as one that doesn't exist.
const getReceipt = handle(async (req, res) => {
  const fullOrder = await db.getOrderById(req.params.id);
  const { order } = fullOrder;
  if (!order || (order.user_id !== req.user.id && req.user.role !== "admin"))
    return res.status(404).json({ error: "Order not found" });
  res.json({ receipt: generateReceipt(fullOrder) });
});

const getMyOrders = handle(async (req, res) => {
  res.json({ orders: await db.getOrdersByUser(req.user.id) });
});

const cancelMyOrder = handleOrder(async (req, res) => {
  const result = await db.changeOrderStatus(req.params.id, "Cancelled", req.user.id);
  if (!result) return res.status(404).json({ error: "Order not found" });
  res.json(result);
});

const getAllOrders = handle(async (req, res) => {
  res.json({ orders: await db.getAllOrders() });
});

const updateStatus = handleOrder(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUSES.includes(status))
    return res.status(400).json({ error: `Status must be one of: ${ORDER_STATUSES.join(", ")}` });
  const result = await db.changeOrderStatus(req.params.id, status);
  if (!result) return res.status(404).json({ error: "Order not found" });
  res.json(result);
});

module.exports = { placeOrder, getReceipt, getMyOrders, cancelMyOrder, getAllOrders, updateStatus };
