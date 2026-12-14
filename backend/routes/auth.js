const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const authCtrl = require("../controllers/authController");
const { verifyToken } = require("../middleware/auth");

router.post(
  "/register",
  [
    body("name").isLength({ min: 2 }),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
  ],
  authCtrl.register,
);

router.post("/login", authCtrl.login);
router.get("/verify-token", verifyToken, authCtrl.verifyLogin);

module.exports = router;
