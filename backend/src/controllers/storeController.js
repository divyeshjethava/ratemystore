import {
  listStores,
  storeById,
  createStore
} from "../models/storeModel.js";
import {
  upsertRating,
  userRatingForStore,
} from "../models/ratingModel.js";
import db from "../config/db.js";

// Public: list all stores
export async function getStores(req, res) {
  try {
    const { q, sort, order, limit, offset } = req.query;
    const data = await listStores({
      q,
      sort,
      order,
      limit: Number(limit) || 20,
      offset: Number(offset) || 0,
    });
    res.json({ stores: data });
  } catch (err) {
    console.error("Error fetching stores:", err);
    res.status(500).json({ message: "Failed to fetch stores" });
  }
}

// Public: single store by ID
export async function getStore(req, res) {
  try {
    const s = await storeById(req.params.id);
    if (!s) return res.status(404).json({ error: "Store not found" });

    let yourRating = null;
    if (req.user?.id) {
      yourRating = await userRatingForStore({
        userId: req.user.id,
        storeId: s.id,
      });
    }
    res.json({ store: s, yourRating });
  } catch (err) {
    console.error("Error fetching store:", err);
    res.status(500).json({ message: "Failed to fetch store" });
  }
}

// User: rate a store
export async function rateStore(req, res) {
  try {
    const storeId = Number(req.params.id);
    const { rating } = req.body;

    await upsertRating({ userId: req.user.id, storeId, rating });
    res.json({ message: "Rating submitted" });
  } catch (err) {
    console.error("Error rating store:", err);
    res.status(500).json({ message: "Failed to submit rating" });
  }
}

// Owner: create a store


export async function createStoreForOwner(req, res) {
  try {
    const { name, email, address } = req.body;

    const store = await createStore({
      name,
      email,
      address,
      ownerId: req.user.id,  
    });

    res.status(201).json({ store });
  } catch (e) {
    console.error("❌ Create Store Error:", e);
    res.status(400).json({ error: e.message });
  }
}
// Owner: dashboard
export async function ownerDashboard(req, res) {
  try {
    const ownerId = req.user?.id;
    if (!ownerId) {
      return res.status(401).json({ message: "Unauthorized: no owner id found" });
    }

    const store = await db.query(
      "SELECT * FROM stores WHERE owner_id = $1",
      [ownerId]
    );

    if (store.rows.length === 0) {
      return res.status(404).json({ message: "No store found for this owner" });
    }

    const ratings = await db.query(
      `SELECT r.rating, u.name AS userName
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = $1`,
      [store.rows[0].id]
    );

    const averageRating =
      ratings.rows.length > 0
        ? ratings.rows.reduce((sum, r) => sum + r.rating, 0) / ratings.rows.length
        : 0;

    res.json({
      store: store.rows[0],
      raters: ratings.rows,
      averageRating,
    });
  } catch (err) {
    console.error("Owner dashboard error:", err);
    res.status(500).json({
      message: "Failed to fetch dashboard data",
      error: err.message,
    });
  }
}
