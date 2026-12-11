import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';
import { ETHIOPIA_RING, inEthiopia } from '../lib/geo';

// ------------------------------------------------------------------
// Pick a point on a map of Ethiopia: click anywhere inside the border
// (or drag the pin) to set the location. Clicks outside Ethiopia are
// refused with a message. Other records can be shown as faint dots
// for context. Exact coordinates stay editable for keyboard users.
// ------------------------------------------------------------------

interface Props {
  lat: number;
  lng: number;
  onChange: (lat: number, lng: number) => void;
  color?: string;
  /** Faint dots for context, e.g. the existing projects. */
  others?: { lat: number; lng: number; label: string }[];
  /** Start zoomed in on the point (trees) instead of showing the whole country (projects). */
  zoom?: number;
  precision?: number;
}

const ETHIOPIA_BOUNDS = L.latLngBounds([3.3, 32.9], [15.0, 48.0]);

export default function LocationPicker({ lat, lng, onChange, color = '#1f6b46', others = [], zoom, precision = 4 }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const [warn, setWarn] = useState('');

  const round = (v: number) => +v.toFixed(precision);

  useEffect(() => {
    if (!box.current || map.current) return;
    const m = L.map(box.current, { scrollWheelZoom: false, minZoom: 5, maxBounds: ETHIOPIA_BOUNDS.pad(0.5) });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(m);
    const hole = ETHIOPIA_RING.map(([x, y]) => L.latLng(y, x));
    const world = [L.latLng(-80, -180), L.latLng(-80, 180), L.latLng(80, 180), L.latLng(80, -180)];
    L.polygon([world, hole], { stroke: false, fillColor: '#0d3b2a', fillOpacity: 0.32, interactive: false }).addTo(m);
    L.polygon(hole, { color: '#0d3b2a', weight: 2, fill: false, interactive: false }).addTo(m);

    others.forEach((o) => L.circleMarker([o.lat, o.lng], { radius: 5, color: '#fff', weight: 1.5, fillColor: '#5b7a69', fillOpacity: 0.7 }).bindTooltip(o.label).addTo(m));

    const icon = L.divIcon({ className: 'pin-wrap', html: `<span class="pin active picker" style="--c:${color}"></span>`, iconSize: [28, 28], iconAnchor: [14, 14] });
    const mk = L.marker([lat, lng], { icon, draggable: true, keyboard: false, title: 'Selected location' }).addTo(m);

    const place = (ll: L.LatLng, pan: boolean) => {
      if (!inEthiopia(ll.lng, ll.lat)) {
        setWarn('That point is outside Ethiopia. Pick a place inside the border.');
        return false;
      }
      setWarn('');
      mk.setLatLng(ll);
      if (pan) m.panTo(ll, { animate: true });
      changeRef.current(round(ll.lat), round(ll.lng));
      return true;
    };
    let lastGood = mk.getLatLng();
    mk.on('dragstart', () => { lastGood = mk.getLatLng(); });
    mk.on('dragend', () => { if (!place(mk.getLatLng(), false)) mk.setLatLng(lastGood); });
    m.on('click', (e: L.LeafletMouseEvent) => { m.scrollWheelZoom.enable(); place(e.latlng, false); });
    m.on('mouseout', () => m.scrollWheelZoom.disable());

    if (zoom) m.setView([lat, lng], zoom);
    else m.fitBounds(ETHIOPIA_BOUNDS, { padding: [6, 6] });
    map.current = m;
    marker.current = mk;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; marker.current = null; };
    // built once; later prop changes are synced below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Typed coordinates (or a project change) move the pin too.
  useEffect(() => {
    const mk = marker.current;
    const m = map.current;
    if (!mk || !m) return;
    const cur = mk.getLatLng();
    if (Math.abs(cur.lat - lat) < 1e-6 && Math.abs(cur.lng - lng) < 1e-6) return;
    mk.setLatLng([lat, lng]);
    if (!m.getBounds().contains([lat, lng])) m.panTo([lat, lng]);
  }, [lat, lng]);

  return (
    <div className="picker">
      <div className="picker-map" ref={box} role="application" aria-label="Map of Ethiopia. Click to set the location, or drag the pin." />
      <p className="picker-hint meta">
        <MapPin size={14} aria-hidden /> Click the map or drag the pin to set the location.
        <span className="picker-coords">{lat.toFixed(precision)}, {lng.toFixed(precision)}</span>
      </p>
      {warn && <p className="form-error" role="alert" style={{ marginTop: 4 }}>{warn}</p>}
    </div>
  );
}
