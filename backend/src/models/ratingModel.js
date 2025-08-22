import pool from "../config/db.js";

export async function upsertRating({ userId, storeId, rating }) {
  await pool.query(
    `INSERT INTO ratings (user_id, store_id, rating)
     VALUES ($1,$2,$3)
     ON CONFLICT (user_id, store_id) DO UPDATE SET rating = EXCLUDED.rating`,
    [userId, storeId, rating]
  );
}

export async function userRatingForStore({ userId, storeId }) {
  const { rows } = await pool.query(
    `SELECT rating FROM ratings WHERE user_id=$1 AND store_id=$2`,
    [userId, storeId]
  );
  return rows[0]?.rating ?? null;
}
