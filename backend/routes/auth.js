const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const authCtrl = require("../controllers/authController");
const { authMiddleware } = require("../middleware/auth");
const validate = require("../middleware/validate");

router.post(
  "/register",
  [
    body("name").isString().trim().isLength({ min: 2, max: 100 }).withMessage("Please enter your name"),
    body("email").isEmail().withMessage("Please enter a valid email address"),
    body("password").isString().isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("phone")
      .optional({ checkFalsy: true })
      .isString()
      .isLength({ max: 20 })
      .withMessage("Please enter a valid phone number"),
  ],
  validate,
  authCtrl.register,
);

router.post(
  "/login",
  [
    body("email").isString().notEmpty().withMessage("Email is required"),
    body("password").isString().notEmpty().withMessage("Password is required"),
  ],
  validate,
  authCtrl.login,
);
router.get("/verify-token", authMiddleware, authCtrl.verifyLogin);

module.exports = router;
