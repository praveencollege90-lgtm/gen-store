const db = require("../models/dbModels");
const handle = require("../middleware/handle");

const wholeNumber = (value, fallback, max) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? Math.min(n, max) : fallback;
};
const text = (value) => (typeof value === "string" ? value : "");
const idList = (value) =>
  text(value).split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 100);

// GET /products?search=&category=&ids=1,2&in_stock=1&low_stock=1&on_offer=1&sort=&page=&limit=
const listProducts = handle(async (req, res) => {
  const q = req.query;
  const limit = wholeNumber(q.limit, 100, 100);
  const page = wholeNumber(q.page, 1, 10000);
  const { products, total } = await db.findProducts({
    search: text(q.search),
    category: text(q.category),
    ids: q.ids === undefined ? null : idList(q.ids),
    inStock: q.in_stock === "1",
    lowStock: q.low_stock === "1",
    onOffer: q.on_offer === "1",
    sort: text(q.sort),
    page,
    limit,
  });
  res.json({ products, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

const getProduct = handle(async (req, res) => {
  const product = await db.getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json({ product });
});

const createProduct = handle(async (req, res) => {
  const result = await db.createProduct(req.body);
  res.status(201).json({ id: result.id });
});

const updateProduct = handle(async (req, res) => {
  if (!db.PRODUCT_FIELDS.some((key) => req.body[key] !== undefined))
    return res.status(400).json({ error: "Nothing to update" });
  if (!(await db.updateProduct(req.params.id, req.body)))
    return res.status(404).json({ error: "Product not found" });
  res.json({ id: Number(req.params.id) });
});

const deleteProduct = handle(async (req, res) => {
  if (!(await db.deleteProduct(req.params.id)))
    return res.status(404).json({ error: "Product not found" });
  res.json({ id: Number(req.params.id) });
});

const listReviews = handle(async (req, res) => {
  const rows = await db.getReviews(req.params.id);
  const mine = req.user && rows.find((r) => r.user_id === req.user.id);
  res.json({
    reviews: rows.map(({ user_id, ...review }) => review),
    my_review: mine ? { rating: mine.rating, comment: mine.comment } : null,
    can_review: req.user ? await db.hasReceivedProduct(req.user.id, req.params.id) : false,
  });
});

const saveReview = handle(async (req, res) => {
  if (!(await db.hasReceivedProduct(req.user.id, req.params.id)))
    return res
      .status(403)
      .json({ error: "You can review a product after it has been delivered to you" });
  await db.saveReview(req.params.id, req.user.id, Number(req.body.rating), req.body.comment);
  res.status(201).json({ ok: true });
});

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  listReviews,
  saveReview,
};
