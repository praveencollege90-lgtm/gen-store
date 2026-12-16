const db = require("../models/dbModels");
const handle = require("../middleware/handle");

const listCategories = handle(async (req, res) => {
  res.json({ categories: await db.getAllCategories() });
});

// Answers 400 when the name is already taken.
const uniqueName = (fn) =>
  handle(async (req, res) => {
    try {
      await fn(req, res);
    } catch (err) {
      if (err.code !== "ER_DUP_ENTRY") throw err;
      res.status(400).json({ error: "Category already exists" });
    }
  });

const createCategory = uniqueName(async (req, res) => {
  const created = await db.createCategory(req.body.name);
  res.status(201).json({ categoryId: created.id });
});

const updateCategory = uniqueName(async (req, res) => {
  if (!(await db.renameCategory(req.params.id, req.body.name)))
    return res.status(404).json({ error: "Category not found" });
  res.json({ id: Number(req.params.id) });
});

const deleteCategory = handle(async (req, res) => {
  const count = await db.countProductsInCategory(req.params.id);
  if (count > 0)
    return res.status(400).json({
      error: `Move or delete the ${count} product${count === 1 ? "" : "s"} in this category first`,
    });
  if (!(await db.deleteCategory(req.params.id)))
    return res.status(404).json({ error: "Category not found" });
  res.json({ id: Number(req.params.id) });
});

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };
