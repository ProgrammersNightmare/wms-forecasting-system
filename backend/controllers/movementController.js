const db = require("../config/db");

// CREATE MOVEMENT (IN / OUT / ADJUSTMENT)
exports.createMovement = (req, res) => {
  const { product_id, warehouse_id, type, quantity, reference } = req.body;

  const movementQuery = `
    INSERT INTO inventory_movements (product_id, warehouse_id, type, quantity, reference)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    movementQuery,
    [product_id, warehouse_id, type, quantity, reference],
    (err) => {
      if (err) return res.status(500).json(err);

      // Update inventory
      let updateQuery = "";

      if (type === "IN") {
        updateQuery = `
          UPDATE inventory
          SET quantity = quantity + ?
          WHERE product_id = ? AND warehouse_id = ?
        `;
      } else if (type === "OUT") {
        updateQuery = `
          UPDATE inventory
          SET quantity = quantity - ?
          WHERE product_id = ? AND warehouse_id = ?
        `;
      } else {
        updateQuery = `
          UPDATE inventory
          SET quantity = ?
          WHERE product_id = ? AND warehouse_id = ?
        `;
      }

      const params =
        type === "ADJUSTMENT"
          ? [quantity, product_id, warehouse_id]
          : [quantity, product_id, warehouse_id];

      db.query(updateQuery, params, (err2) => {
        if (err2) return res.status(500).json(err2);

        // Log to historical sales if OUT
        if (type === "OUT") {
          const salesQuery = `
            INSERT INTO historical_sales (product_id, date, quantity_sold)
            VALUES (?, CURDATE(), ?)
          `;

          db.query(salesQuery, [product_id, quantity]);
        }

        res.json({ message: "Movement recorded successfully" });
      });
    }
  );
};