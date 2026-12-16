const express = require("express");
const router = express.Router();
const reportCtrl = require("../controllers/reportController");
const { authMiddleware } = require("../middleware/auth");
const admin = require("../middleware/admin");

router.use(authMiddleware, admin);
router.get("/summary", reportCtrl.summary);
router.get("/sales", reportCtrl.sales);

module.exports = router;
