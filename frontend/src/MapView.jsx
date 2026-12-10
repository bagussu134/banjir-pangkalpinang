import { useMemo } from "react";
import { Circle, CircleMarker, GeoJSON, MapContainer, TileLayer, Tooltip, useMapEvents } from "react-leaflet";

const CENTER = [-2.13, 106.11];
const RISK_COLORS = { Rendah: "#538b50", Sedang: "#e5a33b", Tinggi: "#bd5545" };
const DISTRICT_OFFSETS = {
  "Bukit Intan": [-0.027, 0.018],
  Gabek: [0.026, 0.013],
  Gerunggang: [0.021, -0.024],
  Girimaya: [-0.019, 0.029],
  Pangkalbalam: [0.013, 0.031],
  Rangkui: [-0.008, -0.018],
  Tamansari: [0.004, 0.007],
};

function MapClick({ onPick }) {
  useMapEvents({ click: (event) => onPick?.({ latitude: event.latlng.lat, longitude: event.latlng.lng }) });
  return null;
}

export default function MapView({
  areas = [], incidents = [], points = [], showAreas = true, showIncidents = true,
  showPoints = true, allowPick = false, pickedLocation, onPick,
}) {
  const fallbackAreas = useMemo(() => areas.filter((area) => !area.boundary), [areas]);
  return (
    <div className={`map-frame ${allowPick ? "cursor-crosshair" : ""}`}>
      <MapContainer center={CENTER} zoom={12} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {allowPick && <MapClick onPick={onPick} />}
        {showAreas && areas.filter((area) => area.boundary).map((area) => (
          <GeoJSON
            key={`boundary-${area.area_id}`}
            data={area.boundary}
            style={{ color: RISK_COLORS[area.risk_level] || "#8FAE7E", fillColor: RISK_COLORS[area.risk_level] || "#8FAE7E", fillOpacity: 0.24, weight: 2 }}
          >
            <Tooltip sticky>{area.area_name} · Risiko {area.risk_level || "belum ditentukan"}</Tooltip>
          </GeoJSON>
        ))}
        {showAreas && fallbackAreas.map((area) => {
          const offset = DISTRICT_OFFSETS[area.district] || [0, 0];
          const center = [CENTER[0] + offset[0], CENTER[1] + offset[1]];
          const color = RISK_COLORS[area.risk_level] || "#8FAE7E";
          return (
            <Circle key={`district-${area.area_id}`} center={center} radius={510} pathOptions={{ color, fillColor: color, fillOpacity: 0.2, weight: 2 }}>
              <Tooltip sticky>{area.area_name} · Risiko {area.risk_level || "belum ditentukan"}<br />Lokasi lingkaran bersifat ilustratif</Tooltip>
            </Circle>
          );
        })}
        {showIncidents && incidents.filter((item) => item.latitude != null && item.longitude != null).map((item) => (
          <CircleMarker key={`incident-${item.incident_id}`} center={[item.latitude, item.longitude]} radius={7} pathOptions={{ color: "#bd5545", fillColor: "#bd5545", fillOpacity: 0.9 }}>
            <Tooltip>{item.location_name || "Kejadian banjir"}</Tooltip>
          </CircleMarker>
        ))}
        {showPoints && points.filter((item) => item.latitude != null && item.longitude != null).map((item) => (
          <CircleMarker key={`point-${item.point_id}`} center={[item.latitude, item.longitude]} radius={7} pathOptions={{ color: "#4A6B3A", fillColor: "#8FAE7E", fillOpacity: 1 }}>
            <Tooltip>{item.point_name}</Tooltip>
          </CircleMarker>
        ))}
        {pickedLocation && <CircleMarker center={[pickedLocation.latitude, pickedLocation.longitude]} radius={9} pathOptions={{ color: "#2F2A24", fillColor: "#e5a33b", fillOpacity: 1 }} />}
      </MapContainer>
      {allowPick && <span className="map-pick-note">Ketuk peta untuk memilih titik</span>}
    </div>
  );
}

export { RISK_COLORS };
