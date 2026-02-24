const express = require("express");
const router = express.Router();
const { createItem, listItems } = require("../controllers/inventoryController");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/rbacMiddleware");

router.post("/", authenticateToken, authorizeRoles("Super Admin", "Admin", "Manager"), createItem);
router.get("/", authenticateToken, authorizeRoles("Super Admin", "Admin", "Manager", "Staff"), listItems);

module.exports = router;
