#!/usr/bin/env node
// Builds one deck: template.html + themes/<id>.css + a file of slide <section>s.
// No dependencies beyond Node 18+.
//
//   node scripts/assemble.mjs --theme riso --title "My talk" --slides slides.html --out deck.html
//
//   --theme   a theme id (a file name in themes/, without .css) or a path to your own theme .css
//   --title   the deck title: shown in the browser tab and in the deck frame
//   --slides  an HTML file containing only the <section class="slide ..."> elements
//   --out     where to write the finished deck
//   --assets  the folder that relative image paths in the slides start from,
//             usually the folder of the markdown source (default: the current folder)
//   --lang    optional language code for <html lang>, default "en"
//
// Images with a relative src are embedded in the deck, so it stays one file that can be
// moved or emailed. Images that can't be found are listed as warnings and show a
// placeholder in the deck. The same goes for the typefaces and scripts of themes that draw.
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const themeIds = () =>
  readdirSync(join(root, 'themes')).filter(file => file.endsWith('.css')).map(file => file.slice(0, -4)).sort();

const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const IMAGE_TYPES = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.webp': 'image/webp', '.avif': 'image/avif', '.svg': 'image/svg+xml',
};

/* Swap every relative <img src> for a data: URI. Returns the new HTML and the paths not found. */
export function embedImages(slides, assets = process.cwd()) {
  const missing = [];
  const html = slides.replace(/(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi, (tag, start, quote, src) => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(src)) return tag;
    const file = resolve(assets, decodeURI(src.split(/[?#]/)[0]));
    const type = IMAGE_TYPES[extname(file).toLowerCase()];
    if (!existsSync(file) || !statSync(file).isFile()) { missing.push(src); return tag; }
    if (!type) return tag;
    return `${start}${quote}data:${type};base64,${readFileSync(file).toString('base64')}${quote}`;
  });
  return { html, missing };
}

/* A theme is one CSS file. Its header comment names the theme and its fonts link. A theme that
   draws also names its own typefaces and scripts there, as paths next to the CSS file:
     embed:   "Family" file.woff2     always put in the deck
     accents: "Family" file.woff2     put in the deck only when the slides use accented letters
     script:  a.js b.js               put in the deck in this order, then started                */
const ACCENTED = /[\u00a1\u00a2\u00a4-\u00af\u00b1-\u00b6\u00b8-\u017f\u0218-\u021b\u1e9e\u201a\u201e]|&(?!amp|lt|gt|quot|apos|nbsp|[lr]arr|[mn]dash|hellip|[lr][sd]quo|times|minus|middot|bull|deg|euro|pound)[a-z]+;/i;
const ACCENT_RANGE = 'U+A1-A2, U+A4-AF, U+B1-B6, U+B8-17F, U+218-21B, U+1E9E, U+201A, U+201E';

export function readTheme(theme, slides = '') {
  const own = /\.css$/i.test(theme) && existsSync(theme);   // a folder called "pool" in the project is not a theme
  const file = own ? resolve(theme) : join(root, 'themes', `${theme.replace(/\.css$/i, '')}.css`);
  if (!existsSync(file)) throw new Error(`Unknown theme "${theme}". Available: ${themeIds().join(', ')}`);
  const css = readFileSync(file, 'utf8').trim();
  const header = (css.match(/^\/\*[^]*?\*\//) || [''])[0];
  const lines = key => [...header.matchAll(new RegExp(`^\\s*${key}:\\s*(.+?)\\s*$`, 'gm'))].map(match => match[1]);
  const near = path => {
    const found = join(dirname(file), path);
    if (!existsSync(found)) throw new Error(`${file} asks for ${path}, which does not exist`);
    return found;
  };
  const id = (lines('id')[0] || '').match(/^[\w-]+/)?.[0];
  const link = (header.match(/<link[^>]+>/) || [])[0];
  if (!id) throw new Error(`${file} has no "id:" line in its header comment`);
  if (!link) throw new Error(`${file} has no fonts <link> in its header comment`);
  const face = (line, range) => {
    const [, family, path] = line.match(/^"([^"]+)"\s+(\S+)/) || [];
    if (!path) throw new Error(`${file}: can't read this font line: ${line}`);
    const data = readFileSync(near(path)).toString('base64');
    return `@font-face { font-family: '${family}'; font-display: block; ${range ? `unicode-range: ${range}; ` : ''}src: url(data:font/woff2;base64,${data}) format('woff2'); }`;
  };
  const faces = [...lines('embed').map(line => face(line)), ...(ACCENTED.test(slides) ? lines('accents').map(line => face(line, ACCENT_RANGE)) : [])];
  const scripts = lines('script').flatMap(line => line.split(/\s+/)).map(near);
  return { id, name: lines('name')[0] || id, css, link, faces, scripts };
}

export const scriptTags = (files, start) => [...files.map(file => `<script>\n${readFileSync(file, 'utf8').trim()}\n</script>`), `<script>FP.use(${JSON.stringify(start)});</script>`].join('\n');

/* Give a list of themes and the deck carries them all and opens in the first; scripts/build-demo.mjs does that. */
export function assemble({ theme, title, slides, lang = 'en' }) {
  const themes = [theme].flat().map(one => readTheme(one, slides)), { id, link } = themes[0], scripts = [...new Set(themes.flatMap(one => one.scripts))];
  if (!/<section[^>]+class="[^"]*\bslide\b/.test(slides)) throw new Error('The slides file has no <section class="slide ..."> elements');

  let html = readFileSync(join(root, 'template.html'), 'utf8');
  const fill = (pattern, value, what) => {
    if (!pattern.test(html)) throw new Error(`template.html is missing its ${what} marker`);
    html = html.replace(pattern, () => value);
  };
  fill(/<html lang="en" data-theme="__THEME_ID__">/, `<html lang="${lang}" data-theme="${id}">`, 'theme id');
  fill(/<title>__DECK_TITLE__<\/title>/, `<title>${escapeHtml(title)}</title>`, 'title');
  fill(/<!-- __FONT_LINK__[^]*?-->/, link, 'font link');
  fill(/\/\* __THEME_CSS__[^]*?\*\//, themes.map(one => [...one.faces, one.css].join('\n')).join('\n\n'), 'theme CSS');
  fill(/<!-- __SLIDES__[^]*?-->/, slides.trim(), 'slides');
  fill(/<!-- __THEME_SCRIPT__[^]*?-->\n/, scripts.length ? `${scriptTags(scripts, id)}\n` : '', 'theme script');
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const option = name => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args[i + 1]; };
  const [theme, title, slidesFile, out, lang, assets] = ['theme', 'title', 'slides', 'out', 'lang', 'assets'].map(option);
  if (!theme || !title || !slidesFile || !out) {
    console.error('Usage: node scripts/assemble.mjs --theme <id> --title "<title>" --slides <slides.html> --out <deck.html> [--assets <folder>]');
    console.error(`Themes: ${themeIds().join(', ')}`);
    process.exit(1);
  }
  try {
    if (!existsSync(slidesFile)) throw new Error(`Can't find the slides file ${slidesFile}`);
    if (assets && !existsSync(assets)) throw new Error(`Can't find the assets folder ${assets}`);
    const embedded = embedImages(readFileSync(slidesFile, 'utf8'), assets || process.cwd());
    const html = assemble({ theme, title, slides: embedded.html, lang });
    mkdirSync(dirname(resolve(out)), { recursive: true });
    writeFileSync(out, html);
    const count = (html.match(/<section[^>]+class="[^"]*\bslide\b/g) || []).length;
    console.log(`Wrote ${out} (${count} slides, theme "${theme}", ${Math.round(html.length / 1024)} KB)`);
    for (const src of embedded.missing) {
      console.warn(`Warning: image not found: ${src} (looked in ${resolve(assets || '.')}). The slide shows a placeholder.`);
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
