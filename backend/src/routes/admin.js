import { Router } from "express";
import { roleMiddleware, authMiddleware } from "../middleware/auth.js";
import {
  dashboard,
  adminCreateUser,
  adminListUsers,
  adminCreateStore,
  adminListStores,
  adminUserDetails,
  adminRatings
} from "../controllers/adminController.js";
import { validateSignup, validateStoreCreate } from "../middleware/validate.js";

const router = Router();

router.use(authMiddleware, roleMiddleware("ADMIN"));

router.get("/dashboard", dashboard);

router.post("/users", validateSignup, adminCreateUser);
router.get("/users", adminListUsers);
router.get("/users/:id", adminUserDetails);

router.post("/stores", adminCreateStore);
router.get("/stores", adminListStores);
router.get("/ratings", adminRatings);
export default router;
