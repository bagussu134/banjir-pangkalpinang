import { Router } from "express";
import pool from "../db.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { asyncRoute, badRequest, parseGeoJson, pointWkt, textWithin, validCoordinates, validId } from "../utils.js";

const router = Router();
const select = `SELECT e.point_id, e.area_id, a.district, e.point_name, e.address, e.capacity, e.contact_person, ST_AsGeoJSON(e.location) AS location_geojson FROM evacuation_points e JOIN flood_areas a ON a.area_id = e.area_id`;
function normalize(row) {
  const location = parseGeoJson(row.location_geojson);
  return { ...row, location, longitude: location?.coordinates?.[0] ?? null, latitude: location?.coordinates?.[1] ?? null, location_geojson: undefined };
}
function values(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) throw badRequest("Data posko harus berupa objek JSON.");
  const capacity = body.capacity === "" || body.capacity == null ? null : Number(body.capacity);
  if (!validId(body.area_id) || typeof body.point_name !== "string" || !body.point_name.trim()) throw badRequest("Kecamatan dan nama posko wajib diisi.");
  if ((body.address != null && typeof body.address !== "string") || (body.contact_person != null && typeof body.contact_person !== "string")) throw badRequest("Alamat dan kontak posko harus berupa teks.");
  if (body.point_name.trim().length > 150 || !textWithin(body.address, 65535) || (body.contact_person && body.contact_person.length > 100)) throw badRequest("Nama, alamat, atau kontak posko melebihi panjang maksimal kolom.");
  if (capacity !== null && (!Number.isInteger(capacity) || capacity < 0)) throw badRequest("Kapasitas harus berupa bilangan bulat nol atau lebih.");
  const hasPoint = body.latitude != null || body.longitude != null;
  if (hasPoint && !validCoordinates(body.latitude, body.longitude)) throw badRequest("Koordinat latitude dan longitude tidak valid.");
  return [body.area_id, body.point_name.trim(), body.address || null, capacity, body.contact_person || null, hasPoint ? pointWkt(body.longitude, body.latitude) : null];
}
router.get("/", asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(`${select} ORDER BY e.point_name`);
  res.json({ success: true, data: rows.map(normalize) });
}));
router.get("/geojson", asyncRoute(async (_req, res) => {
  const [rows] = await pool.query(`${select} ORDER BY e.point_name`);
  res.json({ type: "FeatureCollection", features: rows.filter((row) => row.location_geojson).map(normalize).map((item) => ({
    type: "Feature", id: item.point_id, geometry: item.location,
    properties: { ...item, location: undefined },
  })) });
}));
router.post("/", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  const data = values(req.body);
  const [result] = await pool.execute("INSERT INTO evacuation_points (area_id, point_name, address, capacity, contact_person, location) VALUES (?, ?, ?, ?, ?, ST_GeomFromText(?, 0))", data);
  res.status(201).json({ success: true, data: { point_id: result.insertId } });
}));
router.put("/:id", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID posko tidak valid." });
  const data = values(req.body);
  const [result] = await pool.execute("UPDATE evacuation_points SET area_id = ?, point_name = ?, address = ?, capacity = ?, contact_person = ?, location = ST_GeomFromText(?, 0) WHERE point_id = ?", [...data, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Posko tidak ditemukan." });
  res.json({ success: true, message: "Posko berhasil diperbarui." });
}));
router.delete("/:id", authenticate, requireAdmin, asyncRoute(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ success: false, message: "ID posko tidak valid." });
  const [result] = await pool.execute("DELETE FROM evacuation_points WHERE point_id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ success: false, message: "Posko tidak ditemukan." });
  res.json({ success: true, message: "Posko berhasil dihapus." });
}));
export default router;
