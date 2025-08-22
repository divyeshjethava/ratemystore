import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { createUser, getUserByEmail, getUserById, changePassword } from "../models/userModel.js";

// SIGNUP
// SIGNUP
export async function signup(req, res) {
  try {
    const { name, email, address, password, role } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await getUserByEmail(normalizedEmail);
    if (existing) return res.status(409).json({ message: "Email already exists" });

    // Hash password before storing
    const hashedPassword = await bcrypt.hash(password.trim(), 10);

    const user = await createUser({
      name: name?.trim() || "",
      email: normalizedEmail,
      address: address?.trim() || "",
      password: hashedPassword, // store hashed password, not plain text
      role: role || "USER",
    });

    return res.status(201).json({
      message: "User created successfully",
      user: { ...user, password: undefined }, // don’t send password back
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}


// LOGIN
// LOGIN
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const normalizedEmail = email.trim().toLowerCase();
    const user = await getUserByEmail(normalizedEmail);
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    // Compare entered password with stored hashed password
    const ok = await bcrypt.compare(password.trim(), user.password);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, address: user.address },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}

// GET CURRENT USER
export async function me(req, res) {
  try {
    const user = await getUserById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user: { ...user, password: undefined } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}

// UPDATE PASSWORD
export async function updatePassword(req, res) {
  try {
    const { newPassword } = req.body;
    if (!newPassword) return res.status(400).json({ message: "New password is required" });

    const hashed = await bcrypt.hash(newPassword.trim(), 10);
    await changePassword(req.user.id, hashed);

    return res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
}
