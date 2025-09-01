


const { check, validationResult } = require("express-validator");

exports.validateSignup = [
  check("fullName")
    .notEmpty()
    .withMessage("Full name is required")
    .trim()
    .escape(),
  check("email")
    .isEmail()
    .withMessage("Valid email is required")
    .normalizeEmail(),
  check("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  check("confirmPassword")
    .custom((value, { req }) => value === req.body.password)
    .withMessage("Passwords do not match"),
];

exports.validateLogin = [
  check("email")
    .isEmail()
    .withMessage("Valid email is required")
    .normalizeEmail(),
  check("password")
    .notEmpty()
    .withMessage("Password is required"),
];

exports.handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => err.msg);
    return res.status(400).json({
      success: false,
      message: extractedErrors[0],
      error: true,
    });
  }
  next();
};
