import { Router } from "express";
import pool from "../db.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { asyncRoute, badRequest, boundaryWkt, parseGeoJson, textWithin, validId } from "../utils.js";

const router = Router();
const fields = ["area_name", "district", "city", "risk_level", "area_none_ha", "area_low_ha", "area_medium_ha", "area_high_ha", "total_area_ha", "description", "data_source", "data_year"];
const select = `SELECT area_id, area_name, district, city, risk_level, area_none_ha, area_low_ha, area_medium_ha, area_high_ha, total_area_ha, description, data_source, data_year, ST_AsGeoJSON(boundary) AS boundary_geojson FROM flood_areas`;

function normalize(row) {
  return { ...row, boundary: parseGeoJson(row.boundary_geojson), boundary_geojson: undefined };
}
function validate(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("Data kecamatan harus berupa objek JSON.");
  if (typeof body.area_name !== "string" || !body.area_name.trim() || typeof body.district !== "string" || !body.district.trim()) throw badRequest("Nama kecamatan dan district wajib diisi.");
  if ((body.city != null && typeof body.city !== "string") || (body.description != null && typeof body.description !== "string") || (body.data_source != null && typeof body.data_source !== "string")) throw badRequest("Kota, deskripsi, dan sumber data harus berupa teks.");
  if (body.area_name.trim().length > 100 || body.district.trim().length > 100 || (body.city && body.city.length > 100)) throw badRequest("Nama area, kecamatan, atau kota melebihi panjang maksimal kolom.");
  if (!textWithin(body.data_source, 255) || !textWithin(body.description, 65535)) throw badRequest("Sumber data atau deskripsi terlalu panjang.");
  if (body.data_year != null && body.data_year !== "" && (!Number.isInteger(Number(body.data_year)) || Number(body.data_year) < 1901 || Number(body.data_year) > 2155)) throw badRequest("Tahun data harus berupa tahun yang valid.");
  if (body.risk_level && !["Rendah", "Sedang", "Tinggi"].includes(body.risk_level)) throw badRequest("Tingkat risiko tidak valid.");
  for (const key of ["area_none_ha", "area_low_ha", "area_medium_ha", "area_high_ha", "total_area_ha"]) {
    if (body[key] !== undefined && body[key] !== null && (!Number.isFinite(Number(body[key])) || Number(body[key]) < 0)) throw badRequest(`${key} harus berupa angka nol atau lebih.`);
  }
}

router.get("/", asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(`${select} ORDER BY area_name`);
  res.json({ success: true, data: rows.map(normalize) });
}));
router.get("/geojson", asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(`${select} ORDER BY area_name`);
  res.json({ type: "FeatureCollection", features: rows.map(normalize).map((area) => ({
    type: "Feature", id: area.area_id, geometry: area.boundary,
    properties: { ...area, boundary: undefined },
  })) });
}));
router.get("/:id", asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID kecamatan tidak valid." });
  const [rows] = await pool.execute(`${select} WHERE area_id = ?`, [req.params.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: "Kecamatan tidak ditemukan." });
  res.json({ success: true, data: normalize(rows[0]) });
}));
router.post("/", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  validate(req.body);
  const values = fields.map((field) => req.body[field] ?? null);
  const [result] = await pool.execute(`INSERT INTO flood_areas (${fields.join(", ")}) VALUES (${fields.map(() => "?").join(", ")})`, values);
  const [rows] = await pool.execute(`${select} WHERE area_id = ?`, [result.insertId]);
  res.status(201).json({ success: true, data: normalize(rows[0]) });
}));
router.put("/:id", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID kecamatan tidak valid." });
  validate(req.body);
  const [result] = await pool.execute(`UPDATE flood_areas SET ${fields.map((field) => `${field} = ?`).join(", ")} WHERE area_id = ?`, [...fields.map((field) => req.body[field] ?? null), req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Kecamatan tidak ditemukan." });
  const [rows] = await pool.execute(`${select} WHERE area_id = ?`, [req.params.id]);
  res.json({ success: true, data: normalize(rows[0]) });
}));
router.put("/:id/boundary", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID kecamatan tidak valid." });
  let wkt;
  try { wkt = boundaryWkt(req.body?.geojson); } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
  const [result] = await pool.execute("UPDATE flood_areas SET boundary = ST_GeomFromText(?, 0) WHERE area_id = ?", [wkt, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Kecamatan tidak ditemukan." });
  res.json({ success: true, message: "Batas wilayah berhasil diperbarui." });
}));
router.delete("/:id", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID kecamatan tidak valid." });
  const [result] = await pool.execute("DELETE FROM flood_areas WHERE area_id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Kecamatan tidak ditemukan." });
  res.json({ success: true, message: "Kecamatan berhasil dihapus." });
}));
export default router;
