const express = require("express");
const router = express.Router();
const categoryCtrl = require("../controllers/categoryController");
const { authMiddleware } = require("../middleware/auth");
const admin = require("../middleware/admin");

router.get("/", categoryCtrl.listCategories);
router.post("/create", authMiddleware, admin, categoryCtrl.createCategory);

module.exports = router;
