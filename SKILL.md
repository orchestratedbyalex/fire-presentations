---
name: fire-presentations
description: Use when the user asks to create a presentation, slide deck, talk or workshop slides from a markdown file or an outline. Produces one self-contained scrolling HTML deck with 14 layouts, a visual theme the user picks from sixteen, keyboard navigation, an overview grid, speaker notes and PDF export.
---

# Fire Presentations

Turn a markdown file into a single HTML slide deck. The deck is one file with no build step: open it in a browser and present.

You write the slides. The engine (`template.html`) and the look (`themes/<id>.css`) already exist and are copied in, never rewritten.

## Files in this skill

| File | What it is |
|---|---|
| `template.html` | The engine: layout CSS, deck UI and script, with markers to fill |
| `themes/<id>.css` | Sixteen themes. Ten are one self-contained block of CSS. Six also draw, with a script next to the CSS (`<id>.js`) |
| `drawing/` | What the drawing themes share: the drawing kit, four typefaces of their own, a star table |
| `styles.md` | The theme catalog: what each one looks like and suits, and how to write a custom theme |
| `slide-types.md` | The 14 layouts: HTML pattern, markdown syntax and content limits for each |
| `example.md` | A sample source file that uses every layout |
| `scripts/assemble.mjs` | Joins template, theme and your slides into the finished deck, embedding images and whatever the theme brings |
| `scripts/check.mjs` | Opens the finished deck in a browser and reports slides that are too full, missing images and errors |
| `samples/<id>.html` | A finished deck in each theme, for reference (`samples/index.html` has all sixteen with a picker) |

## Workflow

### 1. Find the source

Use the path the user gave. If they gave none, ask which markdown file to use. If they have no file yet, offer to scaffold one from `example.md`, or to draft the deck from a topic they describe.

### 2. Read it and plan the slides

Read the source and `slide-types.md`. Split the source into slides at `---` lines, then give each slide one of the 14 layouts: use the `:::type` fence if there is one, otherwise infer from the structure (the mapping table is in `slide-types.md`).

Before writing any HTML, write the plan as a short list: slide number, layout, headline. Check it against the composition rules below and fix it there, where changes are cheap.

### 3. Ask for a theme

Read `styles.md`. Offer the sixteen themes with their one-line descriptions, plus "custom". Say which one or two you would pick for this content and why, in a sentence. Wait for the answer.

1. **Deep End** (`pool`): a swimming pool seen from above; the talk swims from 0.9 metres to 3.8
2. **Marbled Paper** (`marble`): hand-marbled book paper; the letters of the title are the drops of ink
3. **Glass Plate** (`plate`): an astronomer's glass negative; real stars, marked up in pen
4. **Pattern Sheet** (`pattern`): the big sheet in a sewing magazine; each part is a line you follow
5. **Sports Hall** (`hall`): the floor of a school sports hall, drawn to scale in metres
6. **Sugar Paper** (`sugar`): coloured paper fading in the sun; the words are what stayed
7. **Riso Print** (`riso`): overprinted blue, pink and yellow, stuck on like stickers
8. **Brutalist Monochrome** (`brutalist`): pure black and white, huge condensed type, hard cuts
9. **Editorial Serif** (`editorial`): salmon newsprint and cobalt ink, set like a magazine
10. **Metro Line** (`metro`): transit signage, a coloured line per section, route-map progress
11. **Spec Sheet** (`spec`): grey hardware manual, safety orange, dot-matrix numbers
12. **Sunset Magazine** (`sunset`): grainy dusk sky, serif italics, soft white cards
13. **Blueprint** (`blueprint`): cyanotype drafting grid, dimension lines, title block
14. **Terminal Retro** (`terminal`): green phosphor terminal with a status bar and typed headlines
15. **Midnight Galaxy** (`galaxy`): deep space, slow aurora, thin type on glass
16. **Anamorphic** (`anamorphic`): letterboxed film frame, teal and amber grade, lens flare

The first six also draw: they build a picture around the words of each slide. They need Node to assemble (step 5). If the source isn't written in the Latin alphabet, read "Languages" in `styles.md` before you recommend one.

For a custom look, follow "Writing your own theme" in `styles.md`.

### 4. Confirm where it goes

Default output: `./slides/<source-basename>.html`. Tell the user the path and let them change it.

### 5. Write the slides, then assemble

Write only the slide sections, one `<section class="slide slide--TYPE">` per slide, using the patterns in `slide-types.md` exactly. Save them to a temporary file, for example `./slides/.<basename>.slides.html`.

Then assemble with the script:

```bash
node <this-skill-dir>/scripts/assemble.mjs \
  --theme <id> --title "<deck title>" \
  --slides ./slides/.<basename>.slides.html \
  --out ./slides/<basename>.html \
  --assets <folder that contains the source markdown>
```

Write image paths in the slides exactly as the markdown has them. The script finds them from the `--assets` folder and embeds them in the deck, so it stays one file that can be moved or emailed. If an image can't be found, the script prints a warning and the slide shows a labelled placeholder; carry on, and tell the user in your report.

If the talk isn't in English, add `--lang <code>`, for example `--lang nl`. Screen readers then read it in the right language, long words can break where a column is narrow, and Deep End writes its depth mark in it.

Delete the temporary slides file afterwards.

**If Node is not available**, assemble by hand. This works for the ten themes that are only CSS (`riso`, `brutalist`, `editorial`, `metro`, `spec`, `sunset`, `blueprint`, `terminal`, `galaxy`, `anamorphic`). The six that draw bring scripts, and some a typeface, that only the assembler can embed; if the user chose one of those, say so and offer the closest of the ten.

Copy `template.html` to the output path with a shell copy (do not retype it), then use Edit to replace the five markers:

| Marker | Replace with |
|---|---|
| `__THEME_ID__` | the theme id, such as `riso` |
| `__DECK_TITLE__` | the deck title |
| the `<!-- __FONT_LINK__ ... -->` comment | the `<link ...>` line from the header of `themes/<id>.css` |
| the `/* __THEME_CSS__ ... */` comment | the entire contents of `themes/<id>.css` |
| the `<!-- __SLIDES__ ... -->` comment | your slide sections |

The `<!-- __THEME_SCRIPT__ ... -->` comment near the end can stay as it is.

Nothing embeds images on this path, so write each image path relative to the output file (a source's `./images/a.png` becomes `../images/a.png` in `./slides/`).

### 6. Check it and report

Run the checker on the finished deck:

```bash
node <this-skill-dir>/scripts/check.mjs ./slides/<basename>.html
```

It opens the deck at a laptop size and a phone size, saves a screenshot of every slide next to the deck in `.check/`, and lists:

- **Too full**: the engine had to shrink a slide's type below 85% to fit. Split the slide or cut words, then assemble and check again.
- **Tight**: shrunk a little. Fine to leave, but tighten if it's easy.
- **Missing image**: say so in your report.
- **Script errors**: there should be none. If there are, the slide HTML is malformed; fix it.

Look at a few of the screenshots too (the first slide, the densest and the last) for anything the list can't catch, such as a headline that breaks awkwardly.

If the checker says Playwright isn't installed, ask the user whether to install it into this skill's folder with `npm i --prefix <this-skill-dir> playwright`; it uses the Chrome they already have, so nothing else downloads. If they'd rather not, skip the check and suggest they open the deck and press `O` to look over every slide.

Report the output path, the slide count, the theme, anything the checker flagged, and the keys: arrows or space to move, `O` for the overview, `N` for speaker notes, `F` for fullscreen, `Ctrl/⌘ P` to save a PDF.

## Composition rules

A deck is read from the back of a room. These rules are what keep it legible.

**One idea per slide.** If a slide needs two headlines, it is two slides.

**Headlines say the point.** "Latency dropped 40% after the cache" beats "Performance results". Sentence case, no full stop.

**Respect the limits.** Each layout has a maximum in `slide-types.md` (five bullets, four cards, five flow steps and so on). When the source has more, split it across slides or cut. The engine shrinks type on a slide that overflows, but that is a safety net: a slide that needs it is too full.

**Vary the rhythm.** Never use the same layout three times in a row. Open with a hero, put a divider before each major part, and close on a hero, quote or statement.

**Pick the layout that matches the content's shape:**

- parallel items → cards
- a sequence of steps → diagram
- things that happen over time → timeline
- two options weighed against each other → split
- a handful of numbers → stats
- rows and columns → table
- one sentence worth a whole slide → statement

**Kickers are optional.** A kicker is the small line above a headline. Add one only when it tells the audience something the headline does not. The deck frame already shows the current section, so do not repeat it.

**Use emphasis once.** Wrap at most one phrase per headline in `<em>`. Each theme renders it differently (italic, inverse, highlighter, colour), so never style it yourself.

**Number only real sequences.** Flow steps, agenda items and sections are numbered by the engine. Do not add "01 / 02 / 03" to cards or bullets that have no order.

**Write speaker notes when the source has them.** Lines the author marked as notes go in `<aside class="notes">` inside the slide. They never show on the slide.

## Do not

| Mistake | Do this instead |
|---|---|
| Retyping or editing `template.html` or a theme file | Copy them in untouched; put slide-specific tweaks in an inline `style` or a `<style>` block after the theme |
| Hard-coding colours or font sizes on slides | Use the layout classes; the theme supplies every colour and size |
| Mixing two themes, or pasting part of one | One theme per deck, pasted whole |
| Inventing new slide classes | Use the 14 layouts; for something unusual, use `content` with plain HTML inside `slide__body` |
| Adding libraries, frameworks or a build step | Vanilla HTML only. The theme's Google Fonts link is the single external request |
| Fixed pixel sizes | Sizes are in stage units, `calc(var(--u) * n)`, so the deck scales on any screen |
| Leaving placeholder text or lorem ipsum | Every word comes from the source or the user |

## Stop and ask when

- the source has fewer than three slides' worth of content
- there is no title anywhere
- the user's request for a custom look conflicts with a theme they also named
