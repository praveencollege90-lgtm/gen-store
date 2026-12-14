const db = require("../models/dbModels");
const receiptUtil = require("../utils/receipt");

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

// Loads an order the current user may see: their own, or any order for admins.
// Returns null otherwise, so other people's orders look the same as missing ones.
const loadVisibleOrder = async (req) => {
  const fullOrder = await db.getOrderById(req.params.id);
  if (!fullOrder.order) return null;
  const isOwner = fullOrder.order.user_id === req.user.id;
  if (!isOwner && req.user.role !== "admin") return null;
  return fullOrder;
};

const placeOrder = async (req, res) => {
  try {
    const address = typeof req.body.address === "string" ? req.body.address : "";
    const order = await db.placeOrderFromCart(req.user.id, address);
    const fullOrder = await db.getOrderById(order.id);
    const receipt = receiptUtil.generateReceipt(fullOrder);
    res.status(201).json({ orderId: order.id, receipt });
  } catch (err) {
    if (err instanceof db.OrderError)
      return res.status(400).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const getOrder = async (req, res) => {
  try {
    const fullOrder = await loadVisibleOrder(req);
    if (!fullOrder) return res.status(404).json({ error: "Order not found" });
    res.json(fullOrder);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await db.getAllOrders();
    res.json({ orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const updateStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const { status } = req.body;
    if (!ORDER_STATUSES.includes(status))
      return res
        .status(400)
        .json({ error: `Status must be one of: ${ORDER_STATUSES.join(", ")}` });
    const existing = await db.getOrderById(id);
    if (!existing.order) return res.status(404).json({ error: "Order not found" });
    await db.updateOrderStatus(id, status);
    res.json({ id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const getReceipt = async (req, res) => {
  try {
    const fullOrder = await loadVisibleOrder(req);
    if (!fullOrder) return res.status(404).json({ error: "Order not found" });
    const receipt = receiptUtil.generateReceipt(fullOrder);
    res.json({ receipt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
  placeOrder,
  getOrder,
  getAllOrders,
  updateStatus,
  getReceipt,
  ORDER_STATUSES,
};
