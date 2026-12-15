#!/usr/bin/env node
// Rebuilds samples/<theme>.html for every theme from scripts/sample-slides.html.
//   node scripts/build-samples.mjs            every theme
//   node scripts/build-samples.mjs riso metro  only these
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble, themeIds } from './assemble.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);
const slides = readFileSync(join(root, 'scripts', 'sample-slides.html'), 'utf8');
mkdirSync(join(root, 'samples'), { recursive: true });
for (const theme of themeIds()) {
  if (only.length && !only.includes(theme)) continue;
  writeFileSync(join(root, 'samples', `${theme}.html`), assemble({ theme, title: 'fire-presentations', slides }));
  console.log(`samples/${theme}.html`);
}
