


const express = require("express");
const router = express.Router();
const authController = require("../controllers/authcontroller");
const authMiddleware = require("../middlewares/authMiddleware");
const {
  validateSignup,
  validateLogin,
  handleValidation,
} = require("../validators/authValidator");

router.post("/signup", validateSignup, handleValidation, authController.signup);

router.post("/login", validateLogin, handleValidation, authController.login);

router.get("/me", authMiddleware, authController.getMe);

module.exports = router;
