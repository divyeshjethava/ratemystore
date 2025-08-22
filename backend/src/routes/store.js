import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../middleware/auth.js";
import {
  getStores,
  getStore,
  rateStore,
  ownerDashboard,
  createStoreForOwner  
} from "../controllers/storeController.js";

import { validateRating, validateStoreCreate } from "../middleware/validate.js";

const router = Router();

// list/search stores
router.get("/", authMiddleware, getStores);

// owner dashboard
router.get("/dashboard/me", authMiddleware, roleMiddleware("OWNER"), ownerDashboard);

// 🔹 owner creates store
router.post(
  "/create",
  authMiddleware,
  roleMiddleware("OWNER"),  // ✅ optional validation (like name required, etc.)
  createStoreForOwner
);

router.get("/:id", authMiddleware, getStore);

// normal user: rate a store
router.post("/:id/rate", authMiddleware, validateRating, rateStore);

export default router;
