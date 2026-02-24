const express = require("express");
const router = express.Router();
const { createTransaction, listTransactions } = require("../controllers/transactionController");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/rbacMiddleware");

router.post("/", authenticateToken, authorizeRoles("Super Admin", "Admin", "Manager"), createTransaction);
router.get("/", authenticateToken, authorizeRoles("Super Admin", "Admin", "Manager", "Staff"), listTransactions);

module.exports = router;
