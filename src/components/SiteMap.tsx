import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { StatusBadge, type BoardStatus } from "./Badges";
import { timeAgo } from "../lib/utils";

export interface MapSite {
  _id: string;
  name: string;
  neighborhood: string;
  lat: number;
  lng: number;
  status: BoardStatus;
  capacityText: string | null;
  untilText: string | null;
  lastUpdated: number | null;
}

const STATUS_COLOR: Record<BoardStatus, string> = {
  open: "#16a34a",
  limited: "#f59e0b",
  closed: "#dc2626",
  unknown: "#6b7280",
};

function markerIcon(site: MapSite) {
  const color = STATUS_COLOR[site.status];
  return L.divIcon({
    className: "",
    html: `<div style="position:relative;width:22px;height:22px;">
      <span style="position:absolute;inset:0;border-radius:9999px;background:${color};opacity:.25;animation:pulse-dot 2s infinite;"></span>
      <span style="position:absolute;inset:4px;border-radius:9999px;background:${color};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35);"></span>
    </div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    popupAnchor: [0, -14],
  });
}

export default function SiteMap({
  sites,
  center,
  zoom = 12,
  className,
}: {
  sites: MapSite[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      <style>{`@keyframes pulse-dot{0%,100%{transform:scale(1)}50%{transform:scale(1.8)}}`}</style>
      <MapContainer
        center={center ?? [37.7599, -122.4148]}
        zoom={zoom}
        className="h-full w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {sites.map((site) => (
          <Marker key={site._id} position={[site.lat, site.lng]} icon={markerIcon(site)}>
            <Popup>
              <div className="min-w-[180px] font-sans">
                <p className="text-sm font-semibold leading-tight">{site.name}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{site.neighborhood}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <StatusBadge status={site.status} />
                  <span className="text-[10px] text-muted-foreground">{timeAgo(site.lastUpdated)}</span>
                </div>
                {site.capacityText && (
                  <p className="mt-1.5 text-xs text-foreground/80">{site.capacityText}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
