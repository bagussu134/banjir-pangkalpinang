import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import pool from "../db.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { asyncRoute, parseGeoJson, pointWkt, textWithin, validCoordinates, validId } from "../utils.js";

const router = Router();
const uploadDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const extension = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }[file.mimetype];
      cb(null, `${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) return cb(null, true);
    const error = new Error("Format foto harus JPEG, PNG, atau WebP.");
    error.status = 400;
    return cb(error);
  },
});
const select = `SELECT r.report_id, r.user_id, u.full_name, r.area_id, a.district, a.area_name, r.report_date, r.description, r.photo_url, r.status, ST_AsGeoJSON(r.location) AS location_geojson FROM reports r JOIN users u ON u.user_id = r.user_id JOIN flood_areas a ON a.area_id = r.area_id`;
function normalize(row) {
  const location = parseGeoJson(row.location_geojson);
  return { ...row, location, latitude: location?.coordinates?.[1] ?? null, longitude: location?.coordinates?.[0] ?? null, location_geojson: undefined };
}
router.get("/", authenticate, asyncRoute(async (req, res) => {
  const admin = req.user.role === "admin";
  const [rows] = admin
    ? await pool.query(`${select} ORDER BY r.report_date DESC`)
    : await pool.execute(`${select} WHERE r.user_id = ? ORDER BY r.report_date DESC`, [req.user.user_id]);
  res.json({ success: true, data: rows.map(normalize) });
}));
router.post("/", authenticate, upload.single("photo"), asyncRoute(async (req, res) => {
  const { area_id, description, latitude, longitude } = req.body || {};
  if (!validId(area_id) || typeof description !== "string" || !description.trim()) return res.status(400).json({ success: false, message: "Pilih kecamatan dan tuliskan deskripsi laporan." });
  if (!textWithin(description, 65535)) return res.status(400).json({ success: false, message: "Deskripsi laporan terlalu panjang." });
  const hasPoint = latitude !== undefined || longitude !== undefined;
  if (hasPoint && !validCoordinates(latitude, longitude)) return res.status(400).json({ success: false, message: "Titik lokasi pada peta tidak valid." });
  const [result] = await pool.execute(
    "INSERT INTO reports (user_id, area_id, description, photo_url, status, location) VALUES (?, ?, ?, ?, 'Menunggu', ST_GeomFromText(?, 0))",
    [req.user.user_id, area_id, description.trim(), req.file ? `/uploads/${req.file.filename}` : null, hasPoint ? pointWkt(longitude, latitude) : null],
  );
  res.status(201).json({ success: true, data: { report_id: result.insertId } });
}));
router.put("/:id/status", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID laporan tidak valid." });
  if (!["Menunggu", "Diproses", "Selesai"].includes(req.body?.status)) return res.status(400).json({ success: false, message: "Status laporan tidak valid." });
  const [result] = await pool.execute("UPDATE reports SET status = ? WHERE report_id = ?", [req.body.status, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Laporan tidak ditemukan." });
  res.json({ success: true, message: "Status laporan berhasil diperbarui." });
}));
export default router;
