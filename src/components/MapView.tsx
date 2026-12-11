import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Category } from '../data/types';
import { CATEGORY_COLOR } from '../lib/format';
import { ETHIOPIA_RING } from '../lib/geo';

// ------------------------------------------------------------------
// Thin wrapper around Leaflet.
// Basemap: OpenStreetMap's standard tiles (free, no key, attribution shown).
// On top: a mask that dims everything outside Ethiopia, and markers
// drawn as HTML (no image files to load).
// ------------------------------------------------------------------

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  category?: Category;
  kind?: 'project' | 'tree';
}

interface Props {
  points: MapPoint[];
  selected?: string | null;
  onSelect?: (id: string) => void;
  height?: number | string;
  focus?: { lat: number; lng: number; zoom: number };
  label: string;
}

const ETHIOPIA_BOUNDS = L.latLngBounds([3.3, 32.9], [15.0, 48.0]);

function icon(p: MapPoint, active: boolean) {
  const color = p.kind === 'tree' ? '#1f6b43' : CATEGORY_COLOR[p.category ?? 'Reforestation'];
  return L.divIcon({
    className: 'pin-wrap',
    html: `<span class="pin${active ? ' active' : ''}${p.kind === 'tree' ? ' tree' : ''}" style="--c:${color}"></span>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

export default function MapView({ points, selected, onSelect, height = 480, focus, label }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;

  // Create the map once.
  useEffect(() => {
    if (!box.current || map.current) return;
    const m = L.map(box.current, { zoomControl: true, attributionControl: true, scrollWheelZoom: false, minZoom: 5, maxBounds: ETHIOPIA_BOUNDS.pad(0.6) });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(m);

    // World rectangle with Ethiopia cut out: dims the neighbours.
    const hole = ETHIOPIA_RING.map(([lng, lat]) => L.latLng(lat, lng));
    const world = [L.latLng(-80, -180), L.latLng(-80, 180), L.latLng(80, 180), L.latLng(80, -180)];
    L.polygon([world, hole], { stroke: false, fillColor: '#0d3b2a', fillOpacity: 0.28, interactive: false }).addTo(m);
    L.polygon(hole, { color: '#0d3b2a', weight: 2, fill: false, interactive: false }).addTo(m);

    // Scroll-zoom only after the person clicks in, so the page still scrolls.
    m.on('click', () => m.scrollWheelZoom.enable());
    m.on('mouseout', () => m.scrollWheelZoom.disable());

    if (focus) m.setView([focus.lat, focus.lng], focus.zoom);
    else m.fitBounds(ETHIOPIA_BOUNDS, { padding: [8, 8] });
    layer.current = L.layerGroup().addTo(m);
    map.current = m;

    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(box.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; markers.current.clear(); };
    // focus is only used for the initial view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync markers with the points.
  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    markers.current.clear();
    points.forEach((p) => {
      const mk = L.marker([p.lat, p.lng], { icon: icon(p, p.id === selected), title: p.label, keyboard: true, riseOnHover: true, zIndexOffset: p.id === selected ? 1000 : 0 });
      mk.bindTooltip(p.label, { direction: 'top', offset: [0, -12] });
      mk.on('click', () => selectRef.current?.(p.id));
      mk.on('keypress', (e: L.LeafletKeyboardEvent) => { if (e.originalEvent.key === 'Enter') selectRef.current?.(p.id); });
      mk.addTo(g);
      markers.current.set(p.id, mk);
    });
  }, [points, selected]);

  // Pan to the selected point.
  useEffect(() => {
    const m = map.current;
    const p = points.find((x) => x.id === selected);
    if (m && p && onSelect) m.flyTo([p.lat, p.lng], Math.max(m.getZoom(), 7), { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  return <div className="map-box" ref={box} style={{ height }} role="region" aria-label={label} />;
}
