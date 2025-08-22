import pool from "../config/db.js";
import { v4 as uuidv4 } from "uuid";

export async function createStore({ name, email, address, ownerId }) {
   const finalOwnerId = ownerId || uuidv4();
  const { rows } = await pool.query(
    `INSERT INTO stores (name, email, address, owner_id)
     VALUES ($1,$2,$3,$4) RETURNING id, name, email, address, owner_id`,
    [name.trim(), email?.trim() || null, address.trim(), finalOwnerId]
  );
  return rows[0];
}

export async function listStores({ q, sort = "name", order = "asc", limit = 20, offset = 0 }) {
  const params = [];
  let where = [];
  if (q) {
    params.push(`%${q}%`, `%${q}%`);
    where.push(`(s.name ILIKE $${params.length-1} OR s.address ILIKE $${params.length})`);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const allowed = ["name", "email", "address", "avg_rating", "id"];
  const safeSort = allowed.includes(sort) ? sort : "name";
  const safeOrder = order?.toLowerCase() === "desc" ? "DESC" : "ASC";

  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, s.owner_id,
            COALESCE(ROUND(AVG(r.rating)::numeric,1),0) AS avg_rating
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     ${whereSql}
     GROUP BY s.id
     ORDER BY ${safeSort} ${safeOrder}
     LIMIT $${params.length-1} OFFSET $${params.length}`,
    params
  );
  return rows;
}

export async function storeById(id) {
  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, s.owner_id,
            COALESCE(ROUND(AVG(r.rating)::numeric,1),0) AS avg_rating
     FROM stores s
     LEFT JOIN ratings r ON r.store_id=s.id
     WHERE s.id=$1
     GROUP BY s.id`,
    [id]
  );
  return rows[0] || null;
}

export async function ratersForStore(storeId) {
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, rt.rating
     FROM ratings rt
     JOIN users u ON u.id = rt.user_id
     WHERE rt.store_id = $1
     ORDER BY u.name ASC`,
    [storeId]
  );
  return rows;
}

export async function ownerStore(ownerId) {
  const { rows } = await pool.query(`SELECT * FROM stores WHERE owner_id=$1`, [ownerId]);
  return rows[0] || null;
}
