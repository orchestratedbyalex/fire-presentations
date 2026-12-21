#!/usr/bin/env node
// Opens a finished deck in a real browser and reports anything worth fixing:
// slides whose type had to shrink to fit, images that can't be found, and script errors.
// It also saves a screenshot of every slide, at a laptop size and a phone size.
//
//   node scripts/check.mjs ./slides/my-talk.html
//   node scripts/check.mjs ./slides/my-talk.html --out ./checks --sizes 1920x1080,390x844
//
// Needs Playwright (`npm i playwright`). It uses Playwright's own Chromium if that is
// installed, and otherwise the Google Chrome already on the machine.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args.splice(i, 2)[1]; };
const sizes = option('sizes', '1440x900,390x844').split(',').map(size => size.split('x').map(Number));
const outOption = option('out');
const deck = args[0] && resolve(args[0]);

if (!deck || !existsSync(deck)) {
  console.error(deck ? `Can't find ${args[0]}` : 'Usage: node scripts/check.mjs <deck.html> [--out <folder>] [--sizes 1440x900,390x844]');
  process.exit(1);
}

let chromium;
try {
  ({ chromium } = createRequire(join(process.cwd(), 'noop.js'))('playwright'));
} catch {
  try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch {}
}
if (!chromium) {
  console.error('Playwright is not installed, so the deck was not checked.');
  console.error('Install it with `npm i playwright` and run this again, or open the deck in a browser and look through it by hand.');
  process.exit(2);
}

async function launch() {
  const args = ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];   // some themes paint with WebGL; without a graphics chip Chrome needs to be told
  const attempts = [
    process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH },
    {},
    { channel: 'chrome' },
    { channel: 'msedge' },
  ].filter(Boolean);
  for (const options of attempts) {
    try { return await chromium.launch({ ...options, args }); } catch {}
  }
  console.error('Could not start a browser. Run `npx playwright install chromium`, or set CHROME_PATH to an installed Chrome.');
  process.exit(2);
}

/* Themes that draw say so while they are at it. */
const drawn = page => page.waitForFunction(() => !document.documentElement.dataset.drawing, null, { timeout: 90000 }).catch(() => {});

const name = basename(deck, '.html');
const out = resolve(outOption || join(dirname(deck), '.check', name));
const browser = await launch();
let trouble = 0;
console.log(`Checking ${args[0]}`);

for (const [width, height] of sizes) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = new Set();
  let fontsFailed = false;
  page.on('pageerror', error => errors.add(`Script error: ${error.message}`));
  page.on('console', message => { if (message.type() === 'error' && !/Failed to load resource/.test(message.text())) errors.add(`Script error: ${message.text().split('\n')[0]}`); });
  page.on('requestfailed', request => {
    const url = request.url();
    if (/fonts\.(googleapis|gstatic)\.com/.test(url)) fontsFailed = true;
  });

  await page.goto(pathToFileURL(deck).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await drawn(page);

  const report = await page.evaluate(() => {
    const slides = [...document.querySelectorAll('.deck > .slide')];
    const label = slide => (slide.querySelector('.slide__display, .slide__title, .statement, .quote')?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    return {
      total: slides.length,
      theme: document.documentElement.dataset.theme,
      shrunk: slides.map((slide, i) => ({ n: i + 1, fit: parseFloat(slide.style.getPropertyValue('--fit')) || 1, title: label(slide) })).filter(s => s.fit < 1),
      missing: slides.flatMap((slide, i) => [...slide.querySelectorAll('.media.is-missing')].map(media => ({ n: i + 1, src: media.dataset.missing }))),
    };
  });

  const dir = join(out, `${width}x${height}`);
  mkdirSync(dir, { recursive: true });
  for (let n = 1; n <= report.total; n++) {
    await page.evaluate(i => document.querySelectorAll('.deck > .slide')[i - 1].scrollIntoView({ behavior: 'instant' }), n);
    await page.waitForTimeout(150);
    await page.screenshot({ path: join(dir, `${String(n).padStart(2, '0')}.png`) });
  }

  const lines = [];
  for (const slide of report.shrunk) {
    const severe = slide.fit < 0.85;
    if (severe) trouble++;
    lines.push(`${severe ? 'Too full' : 'Tight'}: slide ${slide.n} "${slide.title}" had its type shrunk to ${Math.round(slide.fit * 100)}%${severe ? '. Split it or cut words.' : '.'}`);
  }
  for (const image of report.missing) { trouble++; lines.push(`Missing image on slide ${image.n}: ${image.src}`); }
  for (const error of errors) { trouble++; lines.push(error); }
  if (fontsFailed) lines.push('Note: the theme fonts could not load (no internet?), so fallback fonts were used for this check.');

  console.log(`\n${width}x${height}: ${report.total} slides, theme "${report.theme}"`);
  console.log(lines.length ? lines.map(line => `  ${line}`).join('\n') : '  Everything fits.');
  await context.close();
}

await browser.close();
console.log(`\nScreenshots: ${out}`);
process.exitCode = trouble ? 1 : 0;
