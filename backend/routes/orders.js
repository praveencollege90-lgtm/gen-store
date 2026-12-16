const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const orderCtrl = require("../controllers/orderController");
const { authMiddleware } = require("../middleware/auth");
const admin = require("../middleware/admin");
const validate = require("../middleware/validate");

const required = (field, label, max) =>
  body(field).isString().trim().isLength({ min: 1, max }).withMessage(`${label} is required`);

const checkoutRules = [
  required("name", "Name", 100),
  body("phone")
    .customSanitizer((v) => String(v ?? "").replace(/[\s-]/g, ""))
    .matches(/^(\+91|0)?[6-9]\d{9}$/)
    .withMessage("Enter a valid 10-digit mobile number"),
  required("address", "Address", 500),
  required("city", "City", 80),
  body("pincode")
    .isString()
    .trim()
    .matches(/^[1-9]\d{5}$/)
    .withMessage("Enter a valid 6-digit PIN code"),
  body("payment_method").isIn(["cod", "upi", "card"]).withMessage("Choose a payment method"),
  body("promo_code").optional({ nullable: true }).isString(),
  body("expected_total").optional().isFloat(),
];

router.use(authMiddleware);
router.post("/create", checkoutRules, validate, orderCtrl.placeOrder);
router.get("/mine", orderCtrl.getMyOrders);
router.get("/receipt/:id", orderCtrl.getReceipt);
router.post("/:id/cancel", orderCtrl.cancelMyOrder);

// Admin routes
router.get("/admin/all", admin, orderCtrl.getAllOrders);
router.put("/status/:id", admin, orderCtrl.updateStatus);

module.exports = router;
