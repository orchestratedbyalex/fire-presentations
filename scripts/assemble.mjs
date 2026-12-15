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
//   --lang    optional language code for <html lang>, default "en"
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

export const themeIds = () =>
  readdirSync(join(root, 'themes')).filter(file => file.endsWith('.css')).map(file => file.slice(0, -4)).sort();

const escapeHtml = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function assemble({ theme, title, slides, lang = 'en' }) {
  const themeFile = existsSync(theme) ? resolve(theme) : join(root, 'themes', `${theme}.css`);
  if (!existsSync(themeFile)) throw new Error(`Unknown theme "${theme}". Available: ${themeIds().join(', ')}`);
  const css = readFileSync(themeFile, 'utf8').trim();
  const id = (css.match(/^\s*id:\s*([\w-]+)/m) || [])[1];
  const link = (css.match(/<link[^>]+>/) || [])[0];
  if (!id) throw new Error(`${themeFile} has no "id:" line in its header comment`);
  if (!link) throw new Error(`${themeFile} has no fonts <link> in its header comment`);
  if (!/<section[^>]+class="[^"]*\bslide\b/.test(slides)) throw new Error('The slides file has no <section class="slide ..."> elements');

  let html = readFileSync(join(root, 'template.html'), 'utf8');
  const fill = (pattern, value, what) => {
    if (!pattern.test(html)) throw new Error(`template.html is missing its ${what} marker`);
    html = html.replace(pattern, () => value);
  };
  fill(/<html lang="en" data-theme="__THEME_ID__">/, `<html lang="${lang}" data-theme="${id}">`, 'theme id');
  fill(/<title>__DECK_TITLE__<\/title>/, `<title>${escapeHtml(title)}</title>`, 'title');
  fill(/<!-- __FONT_LINK__[^]*?-->/, link, 'font link');
  fill(/\/\* __THEME_CSS__[^]*?\*\//, css, 'theme CSS');
  fill(/<!-- __SLIDES__[^]*?-->/, slides.trim(), 'slides');
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const option = name => { const i = args.indexOf(`--${name}`); return i < 0 ? undefined : args[i + 1]; };
  const [theme, title, slidesFile, out, lang] = ['theme', 'title', 'slides', 'out', 'lang'].map(option);
  if (!theme || !title || !slidesFile || !out) {
    console.error('Usage: node scripts/assemble.mjs --theme <id> --title "<title>" --slides <slides.html> --out <deck.html>');
    console.error(`Themes: ${themeIds().join(', ')}`);
    process.exit(1);
  }
  try {
    const html = assemble({ theme, title, slides: readFileSync(slidesFile, 'utf8'), lang });
    mkdirSync(dirname(resolve(out)), { recursive: true });
    writeFileSync(out, html);
    console.log(`Wrote ${out} (${(html.match(/<section[^>]+class="[^"]*\bslide\b/g) || []).length} slides, theme "${theme}")`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
