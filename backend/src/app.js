import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import storeRoutes from "./routes/store.js";
import adminRoutes from "./routes/admin.js";

const app = express();
app.use(cors({
  origin: "http://localhost:5173", // 
}));
app.use(express.json());

app.use("/auth",authRoutes);
app.use("/stores", storeRoutes);

app.use("/admin", adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Server error" });
});

export default app;