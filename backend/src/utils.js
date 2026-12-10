export function validId(value) {
  return /^\d+$/.test(String(value)) && Number(value) > 0;
}

export function validCoordinates(lat, lng) {
  return Number.isFinite(Number(lat)) && Number(lat) >= -90 && Number(lat) <= 90
    && Number.isFinite(Number(lng)) && Number(lng) >= -180 && Number(lng) <= 180;
}

export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function textWithin(value, bytes) {
  return value == null || (typeof value === "string" && Buffer.byteLength(value, "utf8") <= bytes);
}

export function badRequest(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

export function pointWkt(lng, lat) {
  if (!validCoordinates(lat, lng)) throw badRequest("Koordinat latitude dan longitude tidak valid.");
  return `POINT(${Number(lng)} ${Number(lat)})`;
}

export function boundaryWkt(geojson) {
  const geometry = geojson?.type === "Feature" ? geojson.geometry : geojson;
  if (!geometry || geometry.type !== "Polygon" || !Array.isArray(geometry.coordinates)) {
    throw new Error("GeoJSON harus berupa Polygon atau Feature Polygon.");
  }
  const rings = geometry.coordinates.map((ring) => {
    if (!Array.isArray(ring) || ring.length < 4) throw badRequest("Setiap ring poligon harus memiliki minimal empat koordinat.");
    const points = ring.map((point) => {
      if (!Array.isArray(point) || !validCoordinates(point[1], point[0])) {
        throw badRequest("GeoJSON berisi koordinat yang tidak valid.");
      }
      return `${Number(point[0])} ${Number(point[1])}`;
    });
    if (points[0] !== points[points.length - 1]) throw badRequest("Ring poligon GeoJSON harus tertutup.");
    return `(${points.join(", ")})`;
  });
  return `POLYGON(${rings.join(", ")})`;
}

export function parseGeoJson(value) {
  if (!value) return null;
  return typeof value === "string" ? JSON.parse(value) : value;
}

export function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
