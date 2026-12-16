const db = require("../models/dbModels");
const handle = require("../middleware/handle");
const { priceOrder, promoProblem } = require("../utils/pricing");

const isPositiveInt = (n) => Number.isInteger(n) && n > 0;
const stockMessage = (stock, name) =>
  stock > 0 ? `Only ${stock} of ${name} in stock` : `${name} is out of stock`;

// GET /cart?promo=CODE. Includes the totals checkout will charge.
const getCart = handle(async (req, res) => {
  const items = await db.getCartByUser(req.user.id);
  let promo = null;
  let promo_error = null;
  if (typeof req.query.promo === "string" && req.query.promo.trim()) {
    promo = await db.getPromo(req.query.promo);
    const { subtotal } = priceOrder(items, null);
    promo_error = promoProblem(promo, subtotal, await db.countOrders(req.user.id));
    if (promo_error) promo = null;
  }
  res.json({
    items,
    totals: priceOrder(items, promo),
    promo: promo && { code: promo.code, description: promo.description },
    promo_error,
  });
});

const addItem = handle(async (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity);
  if (!isPositiveInt(productId) || !isPositiveInt(quantity))
    return res.status(400).json({ error: "productId and a positive whole quantity are required" });

  const product = await db.getProductById(productId);
  if (!product) return res.status(404).json({ error: "Product not found" });
  if (!(await db.addToCart(req.user.id, product, quantity)))
    return res.status(400).json({ error: stockMessage(product.stock, product.name) });
  res.status(201).json({ ok: true });
});

const updateItem = handle(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!isPositiveInt(quantity))
    return res.status(400).json({ error: "Quantity must be a whole number > 0" });
  const item = await db.getCartItem(req.params.id, req.user.id);
  if (!item) return res.status(404).json({ error: "Cart item not found" });
  // Lowering the quantity is always fine, even if stock has dropped since.
  if (quantity > item.stock && quantity >= item.quantity)
    return res.status(400).json({ error: stockMessage(item.stock, item.name) });
  await db.updateCartItem(item.id, req.user.id, quantity);
  res.json({ id: item.id });
});

const removeItem = handle(async (req, res) => {
  if (!(await db.removeCartItem(req.params.id, req.user.id)))
    return res.status(404).json({ error: "Cart item not found" });
  res.json({ id: Number(req.params.id) });
});

module.exports = { getCart, addItem, updateItem, removeItem };
