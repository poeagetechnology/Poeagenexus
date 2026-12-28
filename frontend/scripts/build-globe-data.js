// Turns the public-domain Natural Earth coastline into evenly spaced land dots.
// Output: public/globe/land.bin, pairs of Int16 (longitude, latitude) in 1/100 degree.
// Only needs re-running if the dot density changes: npm run globe:data
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { geoContains } from 'd3-geo';
import { feature } from 'topojson-client';

const topology = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/land-110m.json', import.meta.url)));
const land = feature(topology, topology.objects.land);
const COUNT = 15000;
const golden = Math.PI * (3 - Math.sqrt(5));
const out = [];
for (let i = 0; i < COUNT; i += 1) {
  const lat = (Math.asin(1 - (2 * (i + 0.5)) / COUNT) * 180) / Math.PI;
  const lon = ((((i * golden * 180) / Math.PI) % 360) + 540) % 360 - 180;
  if (lat > -58 && geoContains(land, [lon, lat])) out.push(Math.round(lon * 100), Math.round(lat * 100));
}
mkdirSync(new URL('../public/globe/', import.meta.url), { recursive: true });
writeFileSync(new URL('../public/globe/land.bin', import.meta.url), Buffer.from(Int16Array.from(out).buffer));
console.log(`${out.length / 2} land dots written`);
