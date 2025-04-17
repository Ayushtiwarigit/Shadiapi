// const express = require("express");
// const router = express.Router();
// const authController = require("../controllers/authcontroller");
// const authMiddleware = require("../middlewares/authMiddleware");
// const {
//   validateSignup,
//   validateLogin,
//   handleValidation,
// } = require("../validators/authValidator");

// // Signup route
// router.post("/signup", validateSignup, handleValidation, authController.signup);

// // Login route
// router.post("/login", validateLogin, handleValidation, authController.login);

// // Get current user route
// router.get("/me", authMiddleware, authController.getMe);

// module.exports = router;



const express = require("express");
const router = express.Router();
const authController = require("../controllers/authcontroller");
const authMiddleware = require("../middlewares/authMiddleware");
const {
  validateSignup,
  validateLogin,
  handleValidation,
} = require("../validators/authValidator");

// Signup route
router.post("/signup", validateSignup, handleValidation, authController.signup);

// Login route
router.post("/login", validateLogin, handleValidation, authController.login);

// Get current user route
router.get("/me", authMiddleware, authController.getMe);

module.exports = router;
