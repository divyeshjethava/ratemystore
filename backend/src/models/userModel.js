import pool from "../config/db.js";
import bcrypt from "bcrypt";

export async function createUser({ name, email, address, password, role = "USER" }) {
  try {
    
    const { rows } = await pool.query(
      `INSERT INTO users (name, email, address, password, role)
       VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, address, role`,
      [name?.trim(), email?.trim(), address?.trim() || null, password, role]
    );
    return rows[0];
  } catch (err) {
    console.error("DB ERROR in createUser:", err.message);
    throw err;
  }
}

export async function getUserByEmail(email) {
  const { rows } = await pool.query(`SELECT * FROM users WHERE email=$1`, [email?.trim()]);
  return rows[0] || null;
}

export async function getUserById(id) {
  const { rows } = await pool.query(
    `SELECT id, name, email, address, role FROM users WHERE id=$1`, [id]
  );
  return rows[0] || null;
}

export async function changePassword(userId, newPassword) {
  const hashed = await bcrypt.hash(newPassword, 10);
  await pool.query(`UPDATE users SET password=$1 WHERE id=$2`, [hashed, userId]);
}

export async function listUsers({ q, role, sort = "name", order = "asc", limit = 20, offset = 0 }) {
  const params = [];
  let where = [];

  if (q) {
    params.push(`%${q}%`, `%${q}%`);
    where.push(`(name ILIKE $${params.length-1} OR address ILIKE $${params.length})`);
  }
  if (role) {
    params.push(role);
    where.push(`role = $${params.length}`);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const safeOrder = order?.toLowerCase() === "desc" ? "DESC" : "ASC";
  const allowed = ["name", "email", "address", "role", "id"];
  const safeSort = allowed.includes(sort) ? sort : "name";

  params.push(limit, offset);

  const { rows } = await pool.query(
    `SELECT id, name, email, address, role
     FROM users
     ${whereSql}
     ORDER BY ${safeSort} ${safeOrder}
     LIMIT $${params.length-1} OFFSET $${params.length}`,
    params
  );
  return rows;
}
