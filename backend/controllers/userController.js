const db = require("../config/db");
const bcrypt = require("bcryptjs");

exports.createUser = async (req, res) => {
  const { username, email, password, role_id } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  db.query(
    "INSERT INTO users (username, email, password, role_id) VALUES (?, ?, ?, ?)",
    [username, email, hashedPassword, role_id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error", err });
      res.json({ message: "User created successfully", userId: result.insertId });
    }
  );
};

exports.listUsers = (req, res) => {
  db.query(
    "SELECT u.id, u.username, u.email, r.role_name FROM users u JOIN roles r ON u.role_id = r.id",
    (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });
      res.json(results);
    }
  );
};
