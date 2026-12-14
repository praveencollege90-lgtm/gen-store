const db = require("../models/dbModels");

const listCategories = async (req, res) => {
  try {
    const cats = await db.getAllCategories();
    res.json({ categories: cats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Category name required" });
    const created = await db.createCategory(name);
    res.status(201).json({ categoryId: created.id });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(400).json({ error: "Category already exists" });
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = { listCategories, createCategory };
