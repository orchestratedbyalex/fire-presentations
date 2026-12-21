# Themes that draw

Six of the themes are more than CSS. They have a small script that draws around the words of each slide: a constellation whose stars are the steps of your process, paper marbled with the letters of your title, a rope with one buoy per step. This folder holds what they share.

| File | What it is |
|---|---|
| `kit.js` | The drawing kit: it runs a theme's script for every slide and gives it the measurements it needs |
| `fonts/` | Four display typefaces made for these themes, and the script that draws them |
| `letters.js` | The capitals of Schoolroom as outlines, for the rosettes in Sugar Paper |
| `stars.js` | 5,044 real stars, for Glass Plate |
| `build-stars.mjs` | Writes `stars.js` |

`scripts/assemble.mjs` puts everything a theme asks for into the deck, so a finished deck is still one file.

## How it works

1. The engine lays out the slides and shrinks type that doesn't fit.
2. It announces `deck:fitted`. The kit then calls the theme's `draw()` once per slide, the slide on stage first.
3. The theme measures the real words and draws around them, in SVG layers behind and in front of the text.
4. When the window changes size, a font arrives or the deck is printed, the drawings are thrown away and made again.

The words stay ordinary HTML. They can be selected, searched, read aloud and printed, and a deck still reads if a script fails.

## Making a theme that draws

Start from a normal theme (see "Writing your own theme" in [`styles.md`](../styles.md)) and add one or more of these lines to its header comment. Paths start from the CSS file.

```css
/*! fire-presentations theme
    name:    Harbour
    id:      harbour
    fonts:   <link href="https://fonts.googleapis.com/css2?family=…&display=swap" rel="stylesheet">
    embed:   "Harbour Stencil" ../drawing/fonts/harbour-stencil.woff2
    script:  ../drawing/kit.js harbour.js
*/
```

- `embed:` puts a typeface in the deck. One line per file.
- `accents:` does the same, but only when the slides use accented letters. For large fonts split in two.
- `script:` lists the scripts in the order they load. `kit.js` goes first.

The script registers the theme under its id. Only `draw` is required.

```js
(() => {
  const { svg, f } = FP;
  FP.themes.harbour = {
    draw(o) {
      const art = o.layer();                                  // an SVG as big as the slide, behind the words
      if (o.type === 'quote') {
        const words = o.box('.quote');
        svg('path', { d: `M0 ${f(words.b + o.u * 3)}H${f(o.W)}`, stroke: 'currentColor', 'stroke-width': f(o.u * 0.3) }, art);
      }
    },
  };
})();
```

### The theme object

| Method | When it runs |
|---|---|
| `draw(o)` | For every slide, after its size is final |
| `enter(o)` | When a slide comes on stage |
| `mount()`, `unmount()` | When the theme is switched on or off |
| `tidy(slide)` | Before a slide is measured or drawn again. If `draw()` moved or resized any words, put them back here |
| `still(n)` | For designs that paint one big picture behind the whole deck: make a small copy of it for slide `n` and set it as `--still` on the slide. The overview and the PDF use it |

### What `draw(o)` gets

| Name | Meaning |
|---|---|
| `o.slide`, `o.n`, `o.total` | The slide, its number (from 0), how many there are |
| `o.type` | Its layout: `hero`, `cards`, `stats` and so on |
| `o.part`, `o.t` | Which part of the talk it belongs to (0 before the first divider); how far the talk has got, 0 to 1 |
| `o.W`, `o.H` | Its size in pixels |
| `o.u`, `o.ub` | One stage unit in pixels, with and without the shrinking of a full slide |
| `o.tall` | True on a phone held upright, where the layouts are one column |
| `o.$(sel)`, `o.$$(sel)` | Find one element, or all of them, inside the slide |
| `o.box(el)` | Where an element is: `x y w h`, plus `r b` (right, bottom) and `cx cy` (centre). `null` if it isn't there, and most parts of a layout are optional |
| `o.lines(el)` | The same for every line of text in it, as an array |
| `o.clash(x, y, w, h)` | True if that area would cover words |
| `o.layer()`, `o.layer('over')` | A new SVG layer behind or in front of the words |
| `o.under(el, cls)` | A copy of a headline that lies behind it, for outlines that must not cover the letters |
| `o.put(cls, text)` | A small `div` on the slide, for a label or shape that your CSS places |
| `o.rnd()` | A random number from 0 to 1. The same slide always gets the same ones |

`FP` itself has `svg(tag, attributes, parent)`, `div(class, parent, text)`, `curve(points, closed)`, `f(number)` to round for SVG, `hash(text)`, `rng(seed)`, `slides`, `deck`, `reduced` (reduced motion) and `use(id)` to switch theme while a deck is open.

For layouts that share out their room, CSS can read `--n` (how many items a list, set of cards or row of steps has), `--nth` (which one this is), `--len` (the square root of a headline's length), `--chars` (the longest figure on a stats slide) and `--cols` (the longest line of code, or the columns of a table). `--big` is how far the headline had to shrink: multiply headline sizes by `var(--big, 1)` and headlines give way before body text does.

### Things to get right

- Anything you add to a slide needs the class `art`, `over` or `art-node`, or it won't be cleared for the next drawing. The helpers above do this.
- Every layout has optional parts and a maximum (see [`slide-types.md`](../slide-types.md)). Try the theme with a slide that has only a headline, and with one that is full.
- Keep contrast at 4.5:1 or better where a drawing passes behind words, or leave a gap for them.
- Write `@keyframes` outside the `[data-theme="…"] { }` block. Browsers ignore them inside it.
- Movement belongs to the moment a slide arrives. Let it settle, so nothing runs while people read.

## Rebuilding

```bash
# the typefaces (writes fonts/*.woff2 and letters.js)
pip install fonttools brotli shapely
npm i @fontsource-variable/jost
JOST=node_modules/@fontsource-variable/jost/files python3 drawing/fonts/build-fonts.py

# the stars
npm i d3-celestial
node drawing/build-stars.mjs node_modules/d3-celestial/data/stars.6.json
```

## Credits and licences

- **Hall Tape, Lido Tile, Schoolroom:** drawn for this project. [SIL Open Font License 1.1](fonts/OFL.txt).
- **Nested:** outlines in several sizes around the letters of [Jost](https://github.com/indestructible-type/Jost) by The Jost Project Authors, so it stays under the same [SIL Open Font License 1.1](fonts/OFL.txt).
- **Stars:** positions and brightness from the Hipparcos catalogue, taken from [d3-celestial](https://github.com/ofrohn/d3-celestial) by Olaf Frohn, BSD 3-Clause. The notice is at the top of `stars.js` and travels with every Glass Plate deck.
