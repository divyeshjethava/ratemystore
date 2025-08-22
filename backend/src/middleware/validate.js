import {
  validateName, validateAddress, validatePassword, validateEmail, validateRole
} from "../utils/validators.js";

export function validateSignup(req, res, next) {
  const { name, email, address, password, role } = req.body;
  if (!validateName(name)) return res.status(400).json({ error: "Invalid name (20-60 chars)" });
  if (!validateEmail(email)) return res.status(400).json({ error: "Invalid email" });
  if (!validateAddress(address)) return res.status(400).json({ error: "Invalid address (<=400 chars)" });
  if (!validatePassword(password)) return res.status(400).json({ error: "Invalid password (8-16, 1 uppercase & 1 special char)" });
  if (role && !validateRole(role)) return res.status(400).json({ error: "Invalid role" });
  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body;
  if (!validateEmail(email) || typeof password !== "string") {
    return res.status(400).json({ error: "Invalid credentials" });
  }
  next();
}

export function validatePasswordChange(req, res, next) {
  const { newPassword } = req.body;
  if (!validatePassword(newPassword)) {
    return res.status(400).json({ error: "Invalid password (8-16, 1 uppercase & 1 special char)" });
  }
  next();
}

export function validateStoreCreate(req, res, next) {
  const { name, email, address, ownerId } = req.body;
  if (!validateName(name)) return res.status(400).json({ error: "Invalid name (20-60 chars)" });
  if (email && !validateEmail(email)) return res.status(400).json({ error: "Invalid email" });
  if (!validateAddress(address)) return res.status(400).json({ error: "Invalid address (<=400 chars)" });
  if (ownerId !== undefined && Number.isNaN(Number(ownerId))) return res.status(400).json({ error: "Invalid ownerId" });
  next();
}

export function validateRating(req, res, next) {
  const { rating } = req.body;
  const n = Number(rating);
  if (!Number.isInteger(n) || n < 1 || n > 5) {
    return res.status(400).json({ error: "Rating must be an integer 1-5" });
  }
  next();
}
