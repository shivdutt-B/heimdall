const express = require("express");
const userController = require("../controllers/user.controller");
const authMiddleware = require("../middleware/auth.middleware");

const router = express.Router();

// @route   DELETE api/users/delete-account
// @desc    Delete user account
// @access  Private
router.delete('/delete-account', authMiddleware, userController.deleteAccount);

// @route   GET api/users/stats
// @desc    Get total pings and pings/day
// @access  Public
router.get("/stats", userController.getPingsStats);

module.exports = router;
