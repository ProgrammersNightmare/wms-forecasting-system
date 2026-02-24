const db = require("../config/db");

// CREATE PRODUCT
exports.create = (data, callback) => {
  const query = `
    INSERT INTO products (sku, name, category, price)
    VALUES (?, ?, ?, ?)
  `;
  db.query(query, [data.sku, data.name, data.category, data.price], callback);
};

// GET ALL PRODUCTS
exports.getAll = (callback) => {
  db.query("SELECT * FROM products", callback);
};

// DELETE PRODUCT
exports.delete = (id, callback) => {
  db.query("DELETE FROM products WHERE id = ?", [id], callback);
};