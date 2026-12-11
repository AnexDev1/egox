// Extracts Ethiopia's outline (and its neighbours, for map context) from the
// public-domain Natural Earth 1:50m dataset shipped in the `world-atlas` package.
// Output: src/data/ethiopia.json, a small GeoJSON FeatureCollection.
// Run with: npm run geo
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';

const topo = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json', 'utf8'));
const all = feature(topo, topo.objects.countries).features;
const names = { Ethiopia: 'ethiopia', Eritrea: 'n', Djibouti: 'n', Somalia: 'n', Somaliland: 'n', Kenya: 'n', 'S. Sudan': 'n', Sudan: 'n' };
const round = (c) => (typeof c[0] === 'number' ? [+c[0].toFixed(3), +c[1].toFixed(3)] : c.map(round));
const out = all
  .filter((f) => names[f.properties.name])
  .map((f) => ({
    type: 'Feature',
    properties: { name: f.properties.name, role: names[f.properties.name] === 'ethiopia' ? 'focus' : 'neighbour' },
    geometry: { type: f.geometry.type, coordinates: round(f.geometry.coordinates) },
  }));
writeFileSync('src/data/ethiopia.json', JSON.stringify({ type: 'FeatureCollection', features: out }));
console.log(out.map((f) => f.properties.name).join(', '));
