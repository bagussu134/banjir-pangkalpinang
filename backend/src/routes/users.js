import { Router } from "express";
import pool from "../db.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { asyncRoute } from "../utils.js";

const router = Router();
router.get("/", authenticate, requireAdmin, asyncRoute(async (_req, res) => {
  const [rows] = await pool.query("SELECT user_id, full_name, email, role, created_at FROM users ORDER BY created_at DESC");
  res.json({ success: true, data: rows });
}));
export default router;
