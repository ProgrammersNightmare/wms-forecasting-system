const express = require("express");
const router = express.Router();
const { verifyToken, checkRole } = require("../middleware/authMiddleware");

// Admin dashboard (Super Admin + Admin)
router.get("/admin-dashboard", verifyToken, checkRole([1, 2]), (req, res) => {
  res.json({ message: `Welcome to Admin Dashboard, ${req.user.username}` });
});

// Manager dashboard (Manager + above)
router.get("/manager-dashboard", verifyToken, checkRole([1, 2, 3]), (req, res) => {
  res.json({ message: `Welcome to Manager Dashboard, ${req.user.username}` });
});

// Staff dashboard (Staff + above)
router.get("/staff-dashboard", verifyToken, checkRole([1, 2, 3, 4]), (req, res) => {
  res.json({ message: `Welcome to Staff Dashboard, ${req.user.username}` });
});

module.exports = router;
