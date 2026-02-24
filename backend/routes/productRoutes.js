const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");
const auth = require("../middleware/authMiddleware");

// CREATE PRODUCT
router.post("/", auth, productController.createProduct);

// GET ALL PRODUCTS
router.get("/", auth, productController.getProducts);

// DELETE PRODUCT
router.delete("/:id", auth, productController.deleteProduct);

module.exports = router;