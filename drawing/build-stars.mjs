#!/usr/bin/env node
// Writes stars.js for the Glass Plate theme: every star you can see with the naked eye, packed into
// five bytes each (right ascension, declination, magnitude).
//   npm i d3-celestial && node drawing/build-stars.mjs node_modules/d3-celestial/data/stars.6.json
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const source = process.argv[2];
if (!source) { console.error('Usage: node drawing/build-stars.mjs <path to stars.6.json from d3-celestial>'); process.exit(1); }
const { features } = JSON.parse(readFileSync(source, 'utf8'));
const pack = Buffer.alloc(features.length * 5);
features.forEach(({ geometry: { coordinates: [ra, dec] }, properties: { mag } }, i) => {
  pack.writeUInt16LE(Math.round(((ra + 360) % 360) / 360 * 65535), i * 5);
  pack.writeUInt16LE(Math.round((dec + 90) / 180 * 65535), i * 5 + 2);
  pack.writeUInt8(Math.max(0, Math.min(255, Math.round((mag + 2) / 9 * 255))), i * 5 + 4);
});
const licence = readFileSync(join(dirname(source), '..', 'LICENSE'), 'utf8').trim();
writeFileSync(new URL('./stars.js', import.meta.url), `/* ${features.length} stars from the Hipparcos catalogue. Written by build-stars.mjs from the data of d3-celestial:\n\n${licence}\n*/\nwindow.STARS = '${pack.toString('base64')}';\n`);
console.log(`stars.js: ${features.length} stars`);
