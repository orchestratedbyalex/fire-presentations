#!/usr/bin/env node
// Builds samples/index.html: the sample deck with every theme included and a small
// theme picker, so all ten can be compared in one file. Press T or use the picker.
//   node scripts/build-demo.mjs [starting-theme-id]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assemble, themeIds } from './assemble.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const order = ['sunset', 'riso', 'editorial', 'brutalist', 'metro', 'spec', 'blueprint', 'terminal', 'galaxy', 'anamorphic'];
const ids = [...order.filter(id => themeIds().includes(id)), ...themeIds().filter(id => !order.includes(id))];
const first = process.argv[2] || ids[0];

const themes = ids.map(id => {
  const css = readFileSync(join(root, 'themes', `${id}.css`), 'utf8').trim();
  return {
    id,
    name: css.match(/^\s*name:\s*(.+)$/m)[1].trim(),
    font: css.match(/<link href="([^"]+)"/)[1],
    css,
  };
});

let html = assemble({
  theme: first,
  title: 'fire-presentations',
  slides: readFileSync(join(root, 'scripts', 'sample-slides.html'), 'utf8'),
});

// Every other theme goes in after the first one. Each is scoped to its own data-theme value.
const firstCss = themes.find(theme => theme.id === first).css;
const others = themes.filter(theme => theme.id !== first).map(theme => theme.css).join('\n\n');
html = html.replace(firstCss, () => `${firstCss}\n\n${others}`);

const picker = `
<style>
  /* Demo-only theme picker. Not part of the engine or of any theme. */
  .picker { position: fixed; z-index: 20; top: 12px; left: 50%; translate: -50% 0; font: 500 13px/1 system-ui, -apple-system, 'Segoe UI', sans-serif; letter-spacing: 0; text-transform: none; }
  .picker button { font: inherit; color: #fff; border: 0; cursor: pointer; }
  .picker__toggle { display: flex; align-items: center; gap: 8px; padding: 9px 14px; border-radius: 999px; background: rgba(18, 18, 20, 0.82); -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16); }
  .picker__toggle::before { content: 'Theme'; opacity: 0.6; }
  .picker__toggle::after { content: ''; width: 6px; height: 6px; border: solid currentColor; border-width: 0 1.5px 1.5px 0; rotate: 45deg; translate: 0 -2px; opacity: 0.7; }
  .picker__menu { display: none; position: absolute; top: calc(100% + 8px); left: 50%; translate: -50% 0; min-width: 210px; padding: 6px; border-radius: 14px; background: rgba(18, 18, 20, 0.92); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.16), 0 18px 40px rgba(0, 0, 0, 0.35); }
  .picker.is-open .picker__menu { display: grid; }
  .picker__menu button { padding: 10px 12px; border-radius: 9px; background: none; text-align: left; white-space: nowrap; }
  .picker__menu button:hover, .picker__menu button:focus-visible { background: rgba(255, 255, 255, 0.12); outline: none; }
  .picker__menu button[aria-current="true"] { background: #fff; color: #111; }
  .picker button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  .is-overview .picker { display: none; }
  @media screen and (max-aspect-ratio: 5/6) { .picker { left: auto; right: 12px; translate: none; } .picker__menu { left: auto; right: 0; translate: none; } }
  @media print { .picker { display: none; } }
</style>
<div class="picker">
  <button class="picker__toggle" type="button" aria-haspopup="true" aria-expanded="false"></button>
  <div class="picker__menu" role="menu"></div>
</div>
<script>
(() => {
  const themes = ${JSON.stringify(themes.map(({ id, name, font }) => ({ id, name, font })))};
  const root = document.documentElement;
  const picker = document.querySelector('.picker');
  const toggle = picker.querySelector('.picker__toggle');
  const menu = picker.querySelector('.picker__menu');
  const refresh = () => document.dispatchEvent(new Event('deck:refresh'));
  const open = on => { picker.classList.toggle('is-open', on); toggle.setAttribute('aria-expanded', on); };

  function apply(id) {
    const theme = themes.find(item => item.id === id) || themes[0];
    if (![...document.querySelectorAll('link[rel="stylesheet"]')].some(link => link.getAttribute('href') === theme.font)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = theme.font;
      document.head.append(link);
    }
    root.dataset.theme = theme.id;
    toggle.textContent = theme.name;
    menu.querySelectorAll('button').forEach(button => button.setAttribute('aria-current', button.dataset.id === theme.id));
    refresh();
    document.fonts?.ready.then(refresh);
  }

  for (const theme of themes) {
    const button = document.createElement('button');
    button.type = 'button';
    button.role = 'menuitem';
    button.dataset.id = theme.id;
    button.textContent = theme.name;
    button.addEventListener('click', () => { apply(theme.id); open(false); });
    menu.append(button);
  }
  toggle.addEventListener('click', () => open(!picker.classList.contains('is-open')));
  document.addEventListener('click', event => { if (!picker.contains(event.target)) open(false); });
  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') open(false);
    if (event.key.toLowerCase() === 't') {
      const now = themes.findIndex(item => item.id === root.dataset.theme);
      apply(themes[(now + (event.shiftKey ? themes.length - 1 : 1)) % themes.length].id);
    }
  });
  apply(root.dataset.theme);
})();
</script>
`;
html = html.replace('</body>', () => `${picker}\n</body>`);
writeFileSync(join(root, 'samples', 'index.html'), html);
console.log(`samples/index.html (${themes.length} themes, starts on "${first}", ${(html.length / 1024).toFixed(0)} KB)`);
