import { Router } from "express";
import pool from "../db.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { asyncRoute } from "../utils.js";

const router = Router();
router.get("/", authenticate, requireAdmin, asyncRoute(async (_req, res) => {
  const [[areas]] = await pool.query("SELECT COUNT(*) AS total FROM flood_areas");
  const [[incidents]] = await pool.query("SELECT COUNT(*) AS total FROM flood_incidents");
  const [[points]] = await pool.query("SELECT COUNT(*) AS total FROM evacuation_points");
  const [reports] = await pool.query("SELECT status, COUNT(*) AS total FROM reports GROUP BY status");
  const [users] = await pool.query("SELECT COUNT(*) AS total FROM users");
  res.json({ success: true, data: {
    areas: areas.total, incidents: incidents.total, evacuation_points: points.total, users: users.total,
    reports: { Menunggu: 0, Diproses: 0, Selesai: 0, ...Object.fromEntries(reports.map((row) => [row.status, row.total])) },
  } });
}));
export default router;
