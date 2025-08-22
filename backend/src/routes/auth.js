import { Router } from "express";
import { signup, login, me, updatePassword } from "../controllers/authController.js";
import { authMiddleware } from "../middleware/auth.js";
import { validateLogin, validateSignup, validatePasswordChange } from "../middleware/validate.js";

const router = Router();

router.post("/signup", signup); // Normal user signup
router.post("/login", login);
router.get("/me", authMiddleware, me);
router.post("/password", authMiddleware, validatePasswordChange, updatePassword);

export default router;
