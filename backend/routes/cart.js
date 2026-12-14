const express = require("express");
const router = express.Router();
const cartCtrl = require("../controllers/cartController");
const { authMiddleware } = require("../middleware/auth");

router.get("/", authMiddleware, cartCtrl.getCart);
router.post("/add", authMiddleware, cartCtrl.addItem);
router.put("/update/:id", authMiddleware, cartCtrl.updateItem);
router.delete("/remove/:id", authMiddleware, cartCtrl.removeItem);

module.exports = router;
