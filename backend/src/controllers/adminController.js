import pool from "../config/db.js";
import { listUsers } from "../models/userModel.js";
import { createUser } from "../models/userModel.js";
import { createStore, listStores, storeById } from "../models/storeModel.js";
import { v4 as uuidv4 } from "uuid";

export async function dashboard(req, res) {
  const [u, s, r] = await Promise.all([
    pool.query(`SELECT COUNT(*)::int AS count FROM users`),
    pool.query(`SELECT COUNT(*)::int AS count FROM stores`),
    pool.query(`SELECT COUNT(*)::int AS count FROM ratings`)
  ]);

  res.json({
    totalUsers: u.rows[0].count,
    totalStores: s.rows[0].count,
    totalRatings: r.rows[0].count
  });
}

// Admin can create user (ADMIN/OWNER/USER)
export async function adminCreateUser(req, res) {
  try {
    const user = await createUser(req.body);
    res.status(201).json({ user });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}

export async function adminListUsers(req, res) {
  const { q, role, sort, order, limit, offset } = req.query;
  const users = await listUsers({
    q,
    role,
    sort,
    order,
    limit: Number(limit) || 20,
    offset: Number(offset) || 0
  });
  res.json({ users });
}

export async function adminCreateStore(req, res) {
    try {
    const { name, email, address } = req.body;
  
    const ownerId = req.user?.id || uuidv4();

    const store = await createStore({
      name,
      email,
      address,
      ownerId,  
    });

    res.status(201).json({ store });
  } catch (e) {
    console.error("❌ Create Store Error:", e.message);
    res.status(400).json({ error: e.message });
  }
}

export async function adminListStores(req, res) {
  const { q, sort, order, limit, offset } = req.query;
  const stores = await listStores({
    q,
    sort,
    order,
    limit: Number(limit) || 20,
    offset: Number(offset) || 0
  });
  res.json({ stores });
}

export async function adminUserDetails(req, res) {
  const id = Number(req.params.id);
  const { rows } = await pool.query(
    `SELECT id, name, email, address, role FROM users WHERE id=$1`, [id]
  );
  const user = rows[0];
  if (!user) return res.status(404).json({ error: "User not found" });

  if (user.role === "OWNER") {
    const s = await storeById((await pool.query(`SELECT id FROM stores WHERE owner_id=$1`, [id])).rows[0]?.id || -1);
    return res.json({ user, ownerStore: s || null });
  }
  return res.json({ user });
}
export async function adminRatings(req, res) {
  try {
    const result = await pool.query(`
      SELECT 
        r.id,
        r.rating,
        u.name AS "userName",
        s.name AS "storeName"
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      JOIN stores s ON r.store_id = s.id
      ORDER BY r.id DESC
    `);

    res.json({ ratings: result.rows });
  } catch (err) {
    console.error("Admin ratings fetch error:", err);
    res.status(500).json({ message: "Failed to fetch ratings", error: err.message });
  }
}




