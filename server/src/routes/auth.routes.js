const express = require("express");
const { check } = require("express-validator");
const authController = require("../controllers/auth.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

// @route   POST api/auth/register
// @desc    Create unverified user + send verification code
// @access  Public
router.post(
  "/register",
  [
    check("name", "Name is required").not().isEmpty(),
    check("email", "Please include a valid email").trim().toLowerCase().isEmail(),
    check(
      "password",
      "Please enter a password with 6 or more characters"
    ).isLength({ min: 6 }),
  ],
  authController.register
);

// @route   POST api/auth/verify-email
// @desc    Verify email code and complete registration
// @access  Public
router.post(
  "/verify-email",
  [
    check("email", "Please include a valid email").trim().toLowerCase().isEmail(),
    check("code", "Verification code is required").not().isEmpty(),
  ],
  authController.verifyEmail
);

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post(
  "/login",
  [
    check("email", "Please include a valid email").trim().toLowerCase().isEmail(),
    check("password", "Password is required").exists(),
  ],
  authController.login
);

// @route   POST api/auth/google
// @desc    Sign in / sign up with Google
// @access  Public
router.post(
  "/google",
  [check("credential", "Google credential is required").not().isEmpty()],
  authController.googleAuth
);

// @route   GET api/auth/me
// @desc    Get authenticated user
// @access  Private
router.get("/me", authMiddleware, authController.getMe);

module.exports = router;
