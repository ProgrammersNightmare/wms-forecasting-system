const express = require("express");
const router = express.Router();
const { createUser, listUsers } = require("../controllers/userController");
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/rbacMiddleware");

router.post("/", authenticateToken, authorizeRoles("Super Admin", "Admin"), createUser);
router.get("/", authenticateToken, authorizeRoles("Super Admin", "Admin"), listUsers);

module.exports = router;
