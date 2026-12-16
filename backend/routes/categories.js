const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const categoryCtrl = require("../controllers/categoryController");
const { authMiddleware } = require("../middleware/auth");
const admin = require("../middleware/admin");
const validate = require("../middleware/validate");

const nameRule = body("name")
  .isString()
  .trim()
  .isLength({ min: 1, max: 100 })
  .withMessage("Category name required");

router.get("/", categoryCtrl.listCategories);
router.post("/create", authMiddleware, admin, nameRule, validate, categoryCtrl.createCategory);
router.put("/update/:id", authMiddleware, admin, nameRule, validate, categoryCtrl.updateCategory);
router.delete("/delete/:id", authMiddleware, admin, categoryCtrl.deleteCategory);

module.exports = router;
