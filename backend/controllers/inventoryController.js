const db = require("../config/db");

exports.createItem = (req, res) => {
  const { name, category, quantity, price, reorder_point } = req.body;
  db.query(
    "INSERT INTO inventory (name, category, quantity, price, reorder_point) VALUES (?, ?, ?, ?, ?)",
    [name, category, quantity, price, reorder_point],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json({ message: "Item created", itemId: result.insertId });
    }
  );
};

exports.listItems = (req, res) => {
  db.query("SELECT * FROM inventory", (err, results) => {
    if (err) return res.status(500).json({ message: "Database error" });
    res.json(results);
  });
};
