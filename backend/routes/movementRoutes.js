const express = require("express");
const router = express.Router();

const movementController = require("../controllers/movementController");
const auth = require("../middleware/authMiddleware");

router.post("/", auth, movementController.createMovement);

module.exports = router;