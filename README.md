<img width="1021" height="94" alt="fire-presentations" src="https://github.com/user-attachments/assets/9a24b923-3c86-4922-8ed3-7d094847ab7d" />

A Claude Code skill that turns a markdown file into a slide deck. The deck is one self-contained HTML file: no build step, no framework, nothing to install on the machine you present from. Open it in a browser and go.

```bash
npx skills add orchestratedbyalex/fire-presentations
```

## Sixteen themes

Each theme is built around one idea, not just a palette. The same slides, unchanged, in all sixteen.

### Six that draw

These build a picture around the words of every slide. The ropes, stars and paper you see are not background images: they are drawn from your headline, your steps and your numbers, so they fit whatever you write.

<table>
<tr>
<td width="50%"><img src="screenshots/pool-1.jpg" alt="Deep End title slide"><br><img src="screenshots/pool-2.jpg" alt="Deep End steps slide, with a numbered buoy for each step"><br><b>Deep End</b><br><sub>A swimming pool seen from above. The talk swims from 0.9 metres to 3.8</sub></td>
<td width="50%"><img src="screenshots/marble-1.jpg" alt="Marbled Paper title slide"><br><img src="screenshots/marble-2.jpg" alt="Marbled Paper cards slide, with books bound in marbled paper"><br><b>Marbled Paper</b><br><sub>Hand-marbled book paper. The letters of the title are the drops of ink</sub></td>
</tr>
<tr>
<td><img src="screenshots/plate-1.jpg" alt="Glass Plate title slide"><br><img src="screenshots/plate-2.jpg" alt="Glass Plate steps slide, carried by the stars of Cassiopeia"><br><b>Glass Plate</b><br><sub>An astronomer's glass negative. Real stars, marked up in pen</sub></td>
<td><img src="screenshots/pattern-1.jpg" alt="Pattern Sheet title slide"><br><img src="screenshots/pattern-2.jpg" alt="Pattern Sheet stats slide, with the figures read off a tape measure"><br><b>Pattern Sheet</b><br><sub>The big sheet in a sewing magazine. Each part is a line you follow</sub></td>
</tr>
<tr>
<td><img src="screenshots/hall-1.jpg" alt="Sports Hall title slide"><br><img src="screenshots/hall-2.jpg" alt="Sports Hall stats slide, with the figures on basketball shirts"><br><b>Sports Hall</b><br><sub>The floor of a school sports hall, drawn to scale in metres</sub></td>
<td><img src="screenshots/sugar-1.jpg" alt="Sugar Paper title slide"><br><img src="screenshots/sugar-2.jpg" alt="Sugar Paper cards slide, with folded and cut rosettes"><br><b>Sugar Paper</b><br><sub>Coloured paper fading in the sun. The words are what stayed</sub></td>
</tr>
</table>

### Ten in plain CSS

<table>
<tr>
<td width="50%"><img src="screenshots/riso-1.jpg" alt="Riso Print title slide"><br><img src="screenshots/riso-2.jpg" alt="Riso Print cards slide"><br><b>Riso Print</b><br><sub>Overprinted blue, pink and yellow, stuck on like stickers</sub></td>
<td width="50%"><img src="screenshots/brutalist-1.jpg" alt="Brutalist Monochrome title slide"><br><img src="screenshots/brutalist-2.jpg" alt="Brutalist Monochrome stats slide"><br><b>Brutalist Monochrome</b><br><sub>Pure black and white, huge condensed type, hard cuts</sub></td>
</tr>
<tr>
<td><img src="screenshots/editorial-1.jpg" alt="Editorial Serif title slide"><br><img src="screenshots/editorial-2.jpg" alt="Editorial Serif cards slide"><br><b>Editorial Serif</b><br><sub>Salmon newsprint and cobalt ink, set like a magazine</sub></td>
<td><img src="screenshots/metro-1.jpg" alt="Metro Line title slide"><br><img src="screenshots/metro-2.jpg" alt="Metro Line timeline slide"><br><b>Metro Line</b><br><sub>Transit signage, a coloured line per section, route-map progress</sub></td>
</tr>
<tr>
<td><img src="screenshots/spec-1.jpg" alt="Spec Sheet title slide"><br><img src="screenshots/spec-2.jpg" alt="Spec Sheet stats slide"><br><b>Spec Sheet</b><br><sub>Grey hardware manual, safety orange, dot-matrix numbers</sub></td>
<td><img src="screenshots/sunset-1.jpg" alt="Sunset Magazine title slide"><br><img src="screenshots/sunset-2.jpg" alt="Sunset Magazine cards slide"><br><b>Sunset Magazine</b><br><sub>Grainy dusk sky, serif italics, soft white cards</sub></td>
</tr>
<tr>
<td><img src="screenshots/blueprint-1.jpg" alt="Blueprint title slide"><br><img src="screenshots/blueprint-2.jpg" alt="Blueprint stats slide"><br><b>Blueprint</b><br><sub>Cyanotype drafting grid, dimension lines, title block</sub></td>
<td><img src="screenshots/terminal-1.jpg" alt="Terminal Retro title slide"><br><img src="screenshots/terminal-2.jpg" alt="Terminal Retro comparison slide shown as a diff"><br><b>Terminal Retro</b><br><sub>Green phosphor terminal with a status bar and typed headlines</sub></td>
</tr>
<tr>
<td><img src="screenshots/galaxy-1.jpg" alt="Midnight Galaxy title slide"><br><img src="screenshots/galaxy-2.jpg" alt="Midnight Galaxy comparison slide"><br><b>Midnight Galaxy</b><br><sub>Deep space, slow aurora, thin type on glass</sub></td>
<td><img src="screenshots/anamorphic-1.jpg" alt="Anamorphic title slide"><br><img src="screenshots/anamorphic-2.jpg" alt="Anamorphic chapter card"><br><b>Anamorphic</b><br><sub>Letterboxed film frame, teal and amber grade, lens flare</sub></td>
</tr>
<tr>
<td colspan="2"><b>Your own</b><br><sub>Describe a look and the skill writes a theme for it.<br><a href="styles.md">styles.md</a> explains how themes are put together, and <a href="drawing/README.md">drawing/README.md</a> how to make one that draws.</sub></td>
</tr>
</table>

Every theme has a full sample deck in [`samples/`](samples), and [`samples/index.html`](samples/index.html) holds all sixteen in one file with a theme picker (press `T` to step through them). Download one and open it to try the navigation.

## Fourteen layouts

| Layout | Use it for |
|---|---|
| hero | The opening and closing slides |
| divider | The start of each part of the talk |
| statement | One sentence that deserves a whole slide |
| content | A headline with bullets or a short paragraph |
| agenda | The outline |
| cards | Two to four parallel items |
| split | Two things weighed against each other |
| stats | A few numbers that carry the argument |
| diagram | Steps in a process |
| timeline | Things that happen over time |
| table | Rows and columns |
| code | A short piece of code |
| image | A picture with a headline |
| quote | Someone else's words |

Plain markdown is enough: the skill reads the shape of each slide and picks a layout. A lone heading becomes a title slide, a heading with bullets becomes a content slide, a markdown table becomes a table slide. When you want a specific layout, name it with a fenced block:

```
:::stats
heading: What twelve weeks changed

[Stat]
value: 7
label: Changes per release
note: Down from 43
:::
```

[`example.md`](example.md) is a complete source file that uses every layout.

## What the deck can do

- **Scales like a stage.** Every size is a fraction of the screen, so a slide keeps its proportions on a projector, a laptop and a phone. On a phone held upright the layouts reflow to a single column.
- **Fits itself.** If a slide holds more than fits, its type shrinks to make room, and the skill's checker flags it so it can be split.
- **Stays one file.** Images are embedded when the deck is built, so you can move or email it without breaking anything.
- **Overview.** Press `O` to see every slide in a grid and jump to one.
- **Speaker notes.** Write them in the markdown; press `N` to show them while you rehearse.
- **PDF export.** Print from the browser and you get one 16:9 page per slide.
- **Deep links.** `deck.html#7` opens on slide 7, and the address updates as you move.
- **Respects reduced motion**, and works with the keyboard alone.

### Keys

| Key | Action |
|---|---|
| `→` `↓` `Space` | Next slide |
| `←` `↑` | Previous slide |
| `Home` `End` | First or last slide |
| `O` | Overview |
| `N` | Speaker notes |
| `F` | Fullscreen |
| `Ctrl/⌘` `P` | Save as PDF |
| `?` | Show the shortcuts |

Scrolling and swiping work too, and the plain CSS themes show clickable dots down the side.

## Install

```bash
npx skills add orchestratedbyalex/fire-presentations
```

Or clone it into your skills directory:

```bash
git clone https://github.com/orchestratedbyalex/fire-presentations.git ~/.claude/skills/fire-presentations
```

## Use

In Claude Code, run `/fire-presentations` followed by the path to your markdown file, or run it on its own and it will ask. It reads the file, shows you the sixteen themes, and writes the deck to `./slides/`.

The only thing a finished deck loads from the network is its theme's fonts from Google Fonts. Offline it falls back to system fonts and still works.

## What's in the repo

| Path | What it is |
|---|---|
| `SKILL.md` | The instructions Claude follows |
| `template.html` | The engine: layout CSS, deck frame and script |
| `themes/` | The sixteen themes. Six have a script next to the CSS |
| `drawing/` | What those six share: the drawing kit, four typefaces, a star table |
| `styles.md` | Theme catalog and the guide to writing your own |
| `slide-types.md` | Every layout: HTML pattern, markdown syntax, limits |
| `example.md` | A sample source file |
| `samples/` | A finished deck in each theme, plus `index.html` with all of them and a picker |
| `scripts/` | The assembler, plus tools for rebuilding samples and screenshots |

## Working on the skill

The scripts need Node 18 or later and nothing else, except `screenshots.mjs`, which needs Playwright.

```bash
# build one deck from a file of slide sections
node scripts/assemble.mjs --theme riso --title "My talk" --slides slides.html --out deck.html

# rebuild samples/ after changing the template or a theme
node scripts/build-samples.mjs && node scripts/build-demo.mjs

# re-shoot the README screenshots (set CHROME_PATH to use an installed Chrome,
# or run `npx playwright install chromium` first)
npm i playwright && node scripts/screenshots.mjs
```

To check a change, run `node scripts/screenshots.mjs --all --out /tmp/shots` for every slide of every theme, and add `--size 390x844` to see the phone layout. To check one finished deck the way the skill does, run `node scripts/check.mjs path/to/deck.html`.
