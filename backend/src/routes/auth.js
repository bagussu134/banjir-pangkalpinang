import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../db.js";
import { authenticate } from "../middleware/auth.js";
import { asyncRoute } from "../utils.js";

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = ({ user_id, full_name, email, role, created_at }) => ({ user_id, full_name, email, role, created_at });
const makeToken = (user) => jwt.sign(
  { user_id: user.user_id, full_name: user.full_name, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: "7d" },
);

router.post("/register", asyncRoute(async (req, res) => {
  const { full_name, email, password } = req.body || {};
  if (typeof full_name !== "string" || !full_name.trim() || full_name.trim().length > 100
    || typeof email !== "string" || !emailPattern.test(email) || email.length > 100
    || typeof password !== "string" || password.length < 8) {
    return res.status(400).json({ success: false, message: "Nama, email yang valid, dan kata sandi minimal 8 karakter wajib diisi." });
  }
  const [existing] = await pool.execute("SELECT user_id FROM users WHERE email = ?", [email.trim().toLowerCase()]);
  if (existing.length) return res.status(409).json({ success: false, message: "Email sudah terdaftar." });
  const hash = await bcrypt.hash(password, 12);
  const [result] = await pool.execute(
    "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'masyarakat')",
    [full_name.trim(), email.trim().toLowerCase(), hash],
  );
  const user = { user_id: result.insertId, full_name: full_name.trim(), email: email.trim().toLowerCase(), role: "masyarakat" };
  return res.status(201).json({ success: true, data: { user, token: makeToken(user) } });
}));

router.post("/login", asyncRoute(async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || !emailPattern.test(email) || typeof password !== "string") {
    return res.status(400).json({ success: false, message: "Email dan kata sandi wajib diisi." });
  }
  const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
  if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash))) {
    return res.status(401).json({ success: false, message: "Email atau kata sandi tidak sesuai." });
  }
  return res.json({ success: true, data: { user: publicUser(rows[0]), token: makeToken(rows[0]) } });
}));

router.get("/me", authenticate, asyncRoute(async (req, res) => {
  const [rows] = await pool.execute(
    "SELECT user_id, full_name, email, role, created_at FROM users WHERE user_id = ?",
    [req.user.user_id],
  );
  if (!rows.length) return res.status(404).json({ success: false, message: "Pengguna tidak ditemukan." });
  return res.json({ success: true, data: rows[0] });
}));

export default router;
