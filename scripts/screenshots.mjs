#!/usr/bin/env node
// Renders the sample decks with Playwright and saves PNGs.
//   node scripts/screenshots.mjs                      the README pair for each theme, into screenshots/
//   node scripts/screenshots.mjs --all --out /tmp/x   every slide of every theme
//   node scripts/screenshots.mjs --size 390x844 riso  one theme at phone size
// Options:
//   --slides 1,7,9     which slides to capture (1-based)
//   --motion           keep animations on (default: reduced motion, so shots are instant)
//   --pdf              also save <out>/<theme>.pdf, one 16:9 page per slide
//   --fonts <dir>      serve fonts from @fontsource packages in <dir>/node_modules instead of
//                      Google Fonts, for machines that can't reach fonts.googleapis.com
// Needs `npm i playwright`. Set CHROME_PATH to use an installed Chrome.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { themeIds } from './assemble.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const flag = name => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, 2)[1]; };
const bool = name => { const i = args.indexOf(name); if (i < 0) return false; args.splice(i, 1); return true; };
const out = resolve(flag('--out') || join(root, 'screenshots'));
const size = flag('--size');
const fontDir = flag('--fonts');
const picked = flag('--slides');
const all = bool('--all');
const motion = bool('--motion');
const pdf = bool('--pdf');
const themes = args.length ? args : themeIds();
// README shots are smaller so the repo stays light; review shots are full size.
const [width, height] = (size || (all || picked ? '1440x900' : '1280x800')).split('x').map(Number);
// The second README shot shows the slide each theme is proudest of.
const signature = { anamorphic: 4, blueprint: 9, brutalist: 9, editorial: 7, galaxy: 8, hall: 9, marble: 7, metro: 12, pattern: 9, plate: 11, pool: 11, riso: 7, spec: 9, sugar: 7, sunset: 7, terminal: 8 };

// Offline fonts: answer Google Fonts requests from local @fontsource packages.
function localFontCss(url) {
  const css = [];
  for (const [, raw] of url.matchAll(/family=([^&:]+)/g)) {
    const family = decodeURIComponent(raw.replace(/\+/g, ' '));
    const id = family.toLowerCase().replace(/ /g, '-');
    for (const scope of ['@fontsource-variable', '@fontsource']) {
      const dir = join(fontDir, 'node_modules', scope, id);
      if (!existsSync(dir)) continue;
      const files = scope === '@fontsource'
        ? JSON.parse(readFileSync(join(dir, 'metadata.json'), 'utf8')).weights.flatMap(w => [`${w}.css`, `${w}-italic.css`])
        : [['full.css', 'full-italic.css'], ['standard.css', 'standard-italic.css'], ['wght.css', 'wght-italic.css'], ['index.css']]
            .find(set => existsSync(join(dir, set[0])));
      for (const file of files) {
        if (!existsSync(join(dir, file))) continue;
        css.push(readFileSync(join(dir, file), 'utf8')
          .replaceAll(`'${family} Variable'`, `'${family}'`)
          .replaceAll('url(./files/', `url(https://fonts.gstatic.com/local/${scope}/${id}/files/`));
      }
      break;
    }
  }
  return css.join('\n');
}

// Some themes paint with WebGL; without a graphics chip Chrome needs to be told that software will do.
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], ...(process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH }) });
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: motion ? 'no-preference' : 'reduce' });
if (fontDir) {
  await context.route('https://fonts.googleapis.com/**', route =>
    route.fulfill({ contentType: 'text/css', body: localFontCss(route.request().url()) }));
  await context.route('https://fonts.gstatic.com/local/**', route => {
    const file = join(fontDir, 'node_modules', new URL(route.request().url()).pathname.replace('/local/', ''));
    route.fulfill({ contentType: 'font/woff2', headers: { 'access-control-allow-origin': '*' }, body: readFileSync(file) });
  });
}

for (const theme of themes) {
  const page = await context.newPage();
  page.on('pageerror', error => console.error(`[${theme}] ${error.message}`));
  page.on('console', msg => { if (msg.type() === 'error') console.error(`[${theme}] ${msg.text()}`); });
  await page.goto(pathToFileURL(join(root, 'samples', `${theme}.html`)).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  await page.waitForFunction(() => !document.documentElement.dataset.drawing, null, { timeout: 90000 });
  const total = await page.locator('.slide').count();
  const readme = !all && !picked;
  const wanted = all ? Array.from({ length: total }, (_, i) => i + 1)
    : picked ? picked.split(',').map(Number)
    : [1, signature[theme] || 5];
  const dir = readme ? out : join(out, theme);
  mkdirSync(dir, { recursive: true });
  for (const [index, n] of wanted.entries()) {
    await page.evaluate(i => document.querySelectorAll('.slide')[i - 1].scrollIntoView({ behavior: 'instant' }), n);
    await page.waitForTimeout(motion ? 2600 : 250);
    if (readme) await page.screenshot({ path: join(dir, `${theme}-${index + 1}.jpg`), type: 'jpeg', quality: 82 });
    else await page.screenshot({ path: join(dir, `${String(n).padStart(2, '0')}.png`) });
  }
  if (pdf) await page.pdf({ path: join(out, `${theme}.pdf`), preferCSSPageSize: true, printBackground: true });
  const fits = await page.evaluate(() => [...document.querySelectorAll('.slide')].map((s, i) => [i + 1, s.style.getPropertyValue('--fit')]).filter(f => f[1]));
  console.log(`${theme}: ${wanted.length} shots` + (fits.length ? `, auto-fit on ${fits.map(f => `#${f[0]}=${f[1]}`).join(' ')}` : ''));
  await page.close();
}
await browser.close();
