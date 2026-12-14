const express = require("express");
const router = express.Router();
const orderCtrl = require("../controllers/orderController");
const { authMiddleware } = require("../middleware/auth");
const admin = require("../middleware/admin");

router.post("/create", authMiddleware, orderCtrl.placeOrder);
router.get("/:id", authMiddleware, orderCtrl.getOrder);
router.get("/receipt/:id", authMiddleware, orderCtrl.getReceipt);

// Admin routes
router.get("/admin/all", authMiddleware, admin, orderCtrl.getAllOrders);
router.put("/status/:id", authMiddleware, admin, orderCtrl.updateStatus);

module.exports = router;
