const db = require("../config/db");
const bcrypt = require("bcryptjs");

// CREATE USER
const createUser = async (user, callback) => {
  const hashedPassword = await bcrypt.hash(user.password, 10);

  const sql = `
    INSERT INTO users (username, password, email, role_id)
    VALUES (?, ?, ?, ?)
  `;
  db.query(
    sql,
    [user.username, hashedPassword, user.email, user.role_id],
    callback
  );
};

// FIND USER BY USERNAME OR EMAIL
const findUserByUsername = (username, callback) => {
  const sql = "SELECT * FROM users WHERE username = ?";
  db.query(sql, [username], callback);
};

const findUserByEmail = (email, callback) => {
  const sql = "SELECT * FROM users WHERE email = ?";
  db.query(sql, [email], callback);
};

// GET USER WITH ROLE INFO
const getUserWithRole = (userId, callback) => {
  const sql = `
    SELECT u.id, u.username, u.email, r.role_name, r.role_level
    FROM users u
    JOIN roles r ON u.role_id = r.id
    WHERE u.id = ?
  `;
  db.query(sql, [userId], callback);
};

module.exports = {
  createUser,
  findUserByUsername,
  findUserByEmail,
  getUserWithRole,
};
