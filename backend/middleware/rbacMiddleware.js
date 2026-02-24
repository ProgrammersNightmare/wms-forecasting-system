const db = require("../config/db");

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    const userRoleId = req.user.role_id;

    db.query("SELECT role_name FROM roles WHERE id = ?", [userRoleId], (err, results) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (results.length === 0) return res.status(403).json({ message: "Role not found" });

      const userRoleName = results[0].role_name;

      if (!allowedRoles.includes(userRoleName))
        return res.status(403).json({ message: "Forbidden: insufficient permissions" });

      next();
    });
  };
};

module.exports = authorizeRoles;
