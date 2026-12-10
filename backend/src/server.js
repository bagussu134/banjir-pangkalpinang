import "dotenv/config";
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pool from "./db.js";
import authRoutes from "./routes/auth.js";
import areasRoutes from "./routes/areas.js";
import incidentsRoutes from "./routes/incidents.js";
import evacuationRoutes from "./routes/evacuationPoints.js";
import reportsRoutes from "./routes/reports.js";
import statsRoutes from "./routes/stats.js";
import usersRoutes from "./routes/users.js";

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET wajib ditentukan di file .env.");
const app = express();
const port = Number(process.env.PORT || 5000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(__dirname, "../uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const defaultOrigins = "http://localhost:5173,http://127.0.0.1:5173";
const allowedOrigins = (process.env.CLIENT_ORIGIN || defaultOrigins).split(",").map((origin) => origin.trim());
app.use(cors({ origin: (origin, callback) => {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  const error = new Error("Origin tidak diizinkan oleh kebijakan CORS.");
  error.status = 403;
  return callback(error);
} }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", (_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  next();
}, express.static(uploadDir));
app.get("/api/health", (_req, res) => res.json({ success: true, data: { status: "ok" } }));
app.use("/api/auth", authRoutes);
app.use("/api/areas", areasRoutes);
app.use("/api/incidents", incidentsRoutes);
app.use("/api/evacuation-points", evacuationRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/users", usersRoutes);
app.use((_req, res) => res.status(404).json({ success: false, message: "Alamat API tidak ditemukan." }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.code === "LIMIT_FILE_SIZE") return res.status(400).json({ success: false, message: "Ukuran foto maksimal 5 MB." });
  if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ success: false, message: "Data sudah terdaftar atau nama kecamatan sudah digunakan." });
  if (error.code === "ER_NO_REFERENCED_ROW_2") return res.status(400).json({ success: false, message: "Kecamatan atau pengguna yang dipilih tidak ditemukan." });
  if (error.code === "ER_ROW_IS_REFERENCED_2") return res.status(409).json({ success: false, message: "Data masih digunakan oleh laporan, kejadian, atau posko lain." });
  return res.status(error.status || 500).json({ success: false, message: error.status ? error.message : "Terjadi kendala pada server. Silakan coba kembali." });
});

app.listen(port, async () => {
  try {
    await pool.query("SELECT 1");
    console.log(`API berjalan di http://localhost:${port}`);
  } catch (error) {
    console.error("API berjalan, tetapi koneksi database gagal:", error.message);
  }
});
