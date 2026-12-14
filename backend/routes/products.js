const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const productCtrl = require("../controllers/productController");
const { authMiddleware } = require("../middleware/auth");
const admin = require("../middleware/admin");
const validate = require("../middleware/validate");

// Rules for product fields. On create, name and price are required.
const productRules = (isCreate) => {
  const field = (name) => (isCreate ? body(name) : body(name).optional());
  return [
    field("name").isString().trim().isLength({ min: 1, max: 255 }),
    field("price").isFloat({ min: 0 }).withMessage("price must be 0 or more"),
    body("stock")
      .optional()
      .isInt({ min: 0 })
      .withMessage("stock must be a whole number, 0 or more"),
    body("category_id").optional({ nullable: true }).isInt({ min: 1 }),
    body("description").optional({ nullable: true }).isString(),
    body("image").optional({ nullable: true }).isString().isLength({ max: 255 }),
  ];
};

router.get("/", productCtrl.listProducts);
router.get("/:id", productCtrl.getProduct);
router.post(
  "/create",
  authMiddleware,
  admin,
  productRules(true),
  validate,
  productCtrl.createProduct
);
router.put(
  "/update/:id",
  authMiddleware,
  admin,
  productRules(false),
  validate,
  productCtrl.updateProduct
);
router.delete("/delete/:id", authMiddleware, admin, productCtrl.deleteProduct);

module.exports = router;
