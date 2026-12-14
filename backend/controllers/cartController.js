const db = require("../models/dbModels");

const isPositiveInt = (n) => Number.isInteger(n) && n > 0;

const getCart = async (req, res) => {
  try {
    const items = await db.getCartByUser(req.user.id);
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const addItem = async (req, res) => {
  try {
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity);
    if (!isPositiveInt(productId) || !isPositiveInt(quantity))
      return res
        .status(400)
        .json({ error: "productId and a positive whole quantity are required" });

    const product = await db.getProductById(productId);
    if (!product) return res.status(404).json({ error: "Product not found" });

    const result = await db.addToCart(req.user.id, productId, quantity);
    res.status(201).json({ id: result.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const updateItem = async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!isPositiveInt(quantity))
      return res.status(400).json({ error: "Quantity must be a whole number > 0" });
    const result = await db.updateCartItem(req.params.id, req.user.id, quantity);
    if (!result) return res.status(404).json({ error: "Cart item not found" });
    res.json({ id: result.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const removeItem = async (req, res) => {
  try {
    const result = await db.removeCartItem(req.params.id, req.user.id);
    if (!result) return res.status(404).json({ error: "Cart item not found" });
    res.json({ id: result.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { getCart, addItem, updateItem, removeItem };
