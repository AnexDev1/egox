import geo from '../data/ethiopia.json';

// Ethiopia's outline from Natural Earth (public domain), extracted by scripts/build-geo.mjs.
type Ring = [number, number][];
interface Feature { properties: { name: string; role: string }; geometry: { type: string; coordinates: unknown } }

const features = (geo as { features: Feature[] }).features;
export const ETHIOPIA_GEOJSON = geo;
export const ETHIOPIA_RING: Ring = (features.find((f) => f.properties.role === 'focus')!.geometry.coordinates as Ring[])[0];

export const ETHIOPIA_CENTER: [number, number] = [9.15, 40.49]; // lat, lng

/** Ray-casting point-in-polygon test, [lng, lat] order. */
export function inEthiopia(lng: number, lat: number) {
  let inside = false;
  const r = ETHIOPIA_RING;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i];
    const [xj, yj] = r[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Simple equirectangular projection into flat map units, centred on Ethiopia. */
export function project(lng: number, lat: number, scale = 0.62): [number, number] {
  const k = Math.cos((ETHIOPIA_CENTER[0] * Math.PI) / 180);
  return [(lng - ETHIOPIA_CENTER[1]) * k * scale, (lat - ETHIOPIA_CENTER[0]) * scale];
}
