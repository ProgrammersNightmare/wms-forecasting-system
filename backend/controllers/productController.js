const Product = require("../models/productModel");

// CREATE PRODUCT
exports.createProduct = (req, res) => {
  Product.create(req.body, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Product created successfully" });
  });
};

// GET ALL PRODUCTS
exports.getProducts = (req, res) => {
  Product.getAll((err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
};

// DELETE PRODUCT
exports.deleteProduct = (req, res) => {
  const id = req.params.id;

  Product.delete(id, (err) => {
    if (err) return res.status(500).json(err);
    res.json({ message: "Product deleted" });
  });
};