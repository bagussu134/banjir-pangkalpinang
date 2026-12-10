import { Router } from "express";
import pool from "../db.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { asyncRoute, badRequest, parseGeoJson, pointWkt, textWithin, validCoordinates, validDate, validId } from "../utils.js";

const router = Router();
const select = `SELECT i.incident_id, i.area_id, a.district, a.area_name, i.event_date, i.location_name, i.water_level_cm, i.water_level_min_cm, i.water_level_max_cm, i.impact_description, i.source_name, ST_AsGeoJSON(i.location) AS location_geojson FROM flood_incidents i JOIN flood_areas a ON a.area_id = i.area_id`;
function normalize(row) {
  const location = parseGeoJson(row.location_geojson);
  const coordinates = location?.coordinates;
  return { ...row, location, longitude: coordinates?.[0] ?? null, latitude: coordinates?.[1] ?? null, location_geojson: undefined };
}
function fields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("Data kejadian harus berupa objek JSON.");
  if (!validId(body.area_id) || !validDate(body.event_date)) throw badRequest("Kecamatan dan tanggal kejadian yang valid wajib diisi.");
  if ((body.location_name != null && typeof body.location_name !== "string") || (body.source_name != null && typeof body.source_name !== "string") || (body.impact_description != null && typeof body.impact_description !== "string")) throw badRequest("Nama lokasi, sumber, dan dampak harus berupa teks.");
  if ((body.location_name && body.location_name.length > 150) || !textWithin(body.source_name, 255) || !textWithin(body.impact_description, 65535)) throw badRequest("Nama lokasi, sumber, atau dampak terlalu panjang.");
  for (const key of ["water_level_cm", "water_level_min_cm", "water_level_max_cm"]) {
    if (body[key] != null && (!Number.isFinite(Number(body[key])) || Number(body[key]) < 0 || Number(body[key]) > 999999.99)) throw badRequest(`${key} harus berupa angka antara 0 dan 999999,99.`);
  }
  const hasPoint = body.latitude != null || body.longitude != null;
  if (hasPoint && !validCoordinates(body.latitude, body.longitude)) throw badRequest("Koordinat latitude dan longitude tidak valid.");
  return [body.area_id, body.event_date, body.location_name || null, body.water_level_cm ?? null, body.impact_description || null, body.source_name || null, hasPoint ? pointWkt(body.longitude, body.latitude) : null, body.water_level_min_cm ?? null, body.water_level_max_cm ?? null];
}
router.get("/", asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(`${select} ORDER BY i.event_date DESC, i.incident_id DESC`);
  res.json({ success: true, data: rows.map(normalize) });
}));
router.get("/geojson", asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(`${select} ORDER BY i.event_date DESC`);
  res.json({ type: "FeatureCollection", features: rows.filter((row) => row.location_geojson).map(normalize).map((item) => ({
    type: "Feature", id: item.incident_id, geometry: item.location,
    properties: { ...item, location: undefined },
  })) });
}));
router.post("/", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  const data = fields(req.body);
  const [result] = await pool.execute("INSERT INTO flood_incidents (area_id, event_date, location_name, water_level_cm, impact_description, source_name, location, water_level_min_cm, water_level_max_cm) VALUES (?, ?, ?, ?, ?, ?, ST_GeomFromText(?, 0), ?, ?)", data);
  res.status(201).json({ success: true, data: { incident_id: result.insertId } });
}));
router.put("/:id", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID kejadian tidak valid." });
  const data = fields(req.body);
  const [result] = await pool.execute("UPDATE flood_incidents SET area_id = ?, event_date = ?, location_name = ?, water_level_cm = ?, impact_description = ?, source_name = ?, location = ST_GeomFromText(?, 0), water_level_min_cm = ?, water_level_max_cm = ? WHERE incident_id = ?", [...data, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Kejadian tidak ditemukan." });
  res.json({ success: true, message: "Kejadian berhasil diperbarui." });
}));
router.delete("/:id", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID kejadian tidak valid." });
  const [result] = await pool.execute("DELETE FROM flood_incidents WHERE incident_id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Kejadian tidak ditemukan." });
  res.json({ success: true, message: "Kejadian berhasil dihapus." });
}));
export default router;
