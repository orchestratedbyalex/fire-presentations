# Themes

Ten themes. Each lives in `themes/<id>.css` as one self-contained block: a header comment with the Google Fonts link, a set of variables, and the CSS that gives the theme its character. The slide markup never changes between themes, so switching is a matter of swapping that one block.

A theme is more than a palette. Each one has an idea that shapes how lists, cards, numbers and the deck frame are drawn. Pick by the idea, not the colour.

| # | Theme | id | In one line | Works well for |
|---|---|---|---|---|
| 1 | Brutalist Monochrome | `brutalist` | Pure black and white, huge condensed type, hard cuts | Manifestos, keynotes, opinionated technical talks |
| 2 | Editorial Serif | `editorial` | Salmon newsprint and cobalt ink, set like a magazine | Essays, research, design reviews, anything with an argument |
| 3 | Terminal Retro | `terminal` | Green phosphor terminal with a status bar and typed headlines | CLI tools, infrastructure, security, developer tooling |
| 4 | Sunset Magazine | `sunset` | Grainy dusk sky, serif italics, soft white cards | Brand and product stories, community talks, workshops |
| 5 | Midnight Galaxy | `galaxy` | Deep space, slow aurora, thin type on glass | AI and research talks, vision decks, launches |
| 6 | Spec Sheet | `spec` | Grey hardware manual, safety orange, dot-matrix numbers | Product specs, engineering reviews, metrics-heavy decks |
| 7 | Riso Print | `riso` | Overprinted blue, pink and yellow, stuck on like stickers | Creative work, meetups, education, anything playful |
| 8 | Blueprint | `blueprint` | Cyanotype drafting grid, dimension lines, title block | Architecture and systems design, roadmaps, planning |
| 9 | Anamorphic | `anamorphic` | Letterboxed film frame, teal and amber grade, lens flare | Storytelling, case studies, launch films, closing keynotes |
| 10 | Metro Line | `metro` | Transit signage, a coloured line per section, route-map progress | Onboarding, process and how-to talks, multi-part workshops |

## What each theme does

### 1. Brutalist Monochrome · `brutalist`

No accent colour at all: only `#000` and `#fff`. One family, Archivo, pushed to both ends of its width axis, ultra-condensed for anything loud and expanded for anything small. Emphasis is inversion (a black box with white type). Title slides hang from one heavy rule. Nothing fades; type arrives in a stepped shutter.

*Fonts:* Archivo (variable width and weight).

### 2. Editorial Serif · `editorial`

A printed magazine. Salmon newsprint, blue-black ink and cobalt as the second colour; covers and section openers are printed solid cobalt. Newsreader sets everything, with old-style figures and italics used the way a magazine uses them. Cards become columns divided by hairlines, section numbers are large italic numerals, and the deck frame is a running head and folio.

*Fonts:* Newsreader, Schibsted Grotesk, IBM Plex Mono.

### 3. Terminal Retro · `terminal`

A working terminal rather than a neon poster. The deck frame is a tmux-style status bar, cards are panes with their tag set into the border, comparisons are shown as a diff (`-` in amber, `+` in green), and headlines type themselves out in VT323 with a block cursor. Green phosphor for text, amber for whatever is active, faint scanlines over everything.

*Fonts:* VT323, JetBrains Mono.

### 4. Sunset Magazine · `sunset`

The last hour of light. Title slides are a grainy dusk-to-peach sky with the sun low on the horizon; inside pages are warm paper with soft white cards and pill-shaped labels. Instrument Serif sets every headline, and its italic takes over on section openers and quotes.

*Fonts:* Instrument Serif, Instrument Sans, JetBrains Mono.

### 5. Midnight Galaxy · `galaxy`

Deep space, lit from far away. Title slides carry a slowly drifting aurora and a single orbit with a planet on it; everything else is glass over a quiet starfield. Sora is set thin and large, small print reads like telemetry, and big type resolves out of a blur as if focus were being pulled.

*Fonts:* Sora, Martian Mono.

### 6. Spec Sheet · `spec`

The manual that ships in the box with good hardware. Anodised grey, black hairlines, one safety orange, and orange floods for title slides. Numbers are set in Doto, a dot-matrix face. Every measure of progress is a ruler: stats sit under tick marks, the timeline is a scale, and the progress bar is graduated.

*Fonts:* Geist, Geist Mono, Doto.

### 7. Riso Print · `riso`

A two-drum risograph zine. There is no black: everything is printed in blue, fluorescent pink and yellow on uncoated paper, and where inks overlap they multiply. Headlines are slightly out of register, cards are stickers pressed on at an angle, and each kind of slide gets its own flood of colour. Paper grain sits over the whole sheet.

*Fonts:* Bricolage Grotesque, Space Mono.

### 8. Blueprint · `blueprint`

An engineering drawing. Cyanotype blue with a two-weight drafting grid, condensed capitals for lettering, and one pencil yellow for annotations. Titles are measured with dimension lines, cards are lettered detail views, the preferred side of a comparison is hatched, and the deck frame is the drawing's title block. Section openers flip to a whiteprint.

*Fonts:* Barlow Condensed, Barlow, IBM Plex Mono.

### 9. Anamorphic · `anamorphic`

A deck that looks like a film. Every slide is letterboxed, the picture is graded teal in the shadows and amber in the light, and title cards carry a blue anamorphic flare. Titles are wide-tracked capitals in Jost; everything under them is Cormorant Garamond, with the cover's lede set like a subtitle. Sections are chapter cards with roman numerals, and film grain flickers over the frame.

*Fonts:* Jost, Cormorant Garamond, IBM Plex Mono.

### 10. Metro Line · `metro`

Transit signage. Title slides are black station signs, every section rides its own coloured line, and the dots down the right edge are a route map of the deck. Lists become the stops on a line, timelines become a line with an interchange at the current stop, tables are timetables, and the quote slide is a caution notice.

*Fonts:* Overpass, Overpass Mono.

## Using a theme

`scripts/assemble.mjs --theme <id>` does all of this for you. By hand:

1. Set `data-theme="<id>"` on the `<html>` element.
2. Paste the `<link>` from the theme file's header into `<head>`, replacing the font-link marker.
3. Paste the whole theme file into the stylesheet, replacing the theme marker. It must sit after the engine's `@layer engine { … }` block.

Do not edit a theme while pasting it, and do not combine two.

## Adjusting a theme for one deck

Every theme sets its colours and type through variables on `[data-theme="<id>"]`. To change something for a single deck, add a small rule **after** the theme and **outside** any `@layer`, so it wins:

```css
/* this deck only */
[data-theme="spec"] { --accent: #0057ff; --feature-bg: #0057ff; }
```

Change variables rather than writing new selectors wherever you can.

## Writing your own theme

Start from the built-in theme closest to what the user describes, copy its file, and change the id everywhere in it. A theme has three parts.

**1. The header.** The assembler reads the `id:` and the `<link>` from it.

```css
/*! fire-presentations theme
    name:  Harbour
    id:    harbour
    fonts: <link href="https://fonts.googleapis.com/css2?family=…&display=swap" rel="stylesheet">
*/
```

**2. The variables.** Everything inside `@layer theme { … }`. This is the contract with the engine; set all of the colours and fonts, and whichever sizes you want to change.

| Variable | Meaning |
|---|---|
| `--bg`, `--fg`, `--fg-dim` | Page, text, secondary text |
| `--accent`, `--accent-fg` | Accent colour, and text placed on it |
| `--line`, `--surface` | Rules and borders; card and panel fill |
| `--feature-bg`, `--feature-fg`, `--feature-dim`, `--feature-accent`, `--feature-accent-fg`, `--feature-line`, `--feature-surface` | The same roles on hero and divider slides |
| `--font-display`, `--font-title`, `--font-body`, `--font-label`, `--font-code` | Display headline; other headings (defaults to display); body; small labels; code |
| `--display-size`, `--title-size`, `--statement-size`, `--quote-size`, `--stat-size`, `--lede-size`, `--body-size`, `--label-size`, `--code-size` | Sizes as plain numbers, in stage units (1 unit is 1% of the stage width) |
| `--display-weight`, `--display-tracking`, `--display-leading`, `--display-case`, `--display-stretch` | Display headline details |
| `--title-weight`, `--title-tracking`, `--title-leading`, `--title-case` | Heading details |
| `--label-weight`, `--label-tracking`, `--label-case`, `--label-stretch` | Small label details |
| `--radius`, `--rule` | Corner radius; line thickness |
| `--ease`, `--dur`, `--stagger`, `--rise` | Reveal timing: easing, duration, delay between items, travel distance |
| `--side-cols` | Column template for slides with the head beside the body |

Contrast floor: every text colour at 4.5:1 or better against what it sits on, and body text (`--fg` on `--bg`) at 7:1 or better. A deck is read from across a room, often on a washed-out projector. The built-in themes all meet this.

**3. The character.** Rules that restyle specific pieces, each prefixed with `[data-theme="<id>"]`. This is where a theme earns its name. Decide the one idea first (a material, a medium, a place), then let it answer the practical questions: what does a list marker look like here, how is the winning side of a comparison shown, what is the progress bar made of. Change a few pieces with conviction and leave the rest alone.

Useful hooks:

- Each slide exposes its own colours as `--s-bg`, `--s-fg`, `--s-dim`, `--s-accent`, `--s-line`, `--s-surface`. Style with those, not the root variables, so a rule works on both plain and title slides.
- `.slide::before` is free for decoration on every slide. `.slide--divider::after` holds the section number from `data-index`.
- The engine sets `data-part="n"` on every slide (how many dividers come before it), and `data-slide` and `data-tone` on `<html>` for the slide on stage.
- Reveal targets carry `[data-r]`; `.is-seen` is added to a slide the first time it is shown. Override those two states to change how things arrive.
- The deck frame is `.ui` with `.ui__title`, `.ui__section`, `.ui__count`, `.ui__progress`, `.ui__rail` and `.ui__dot` inside. It takes its colours from the current slide as `--ui-fg`, `--ui-dim`, `--ui-accent`, `--ui-bg`.
- Phone-only rules go in `@media screen and (max-aspect-ratio: 5/6)`.
- If a page changes the theme or a slide's content while it is open, dispatch a `deck:refresh` event on `document` and the engine re-reads the colours and refits the slides.

Keep decoration inside each slide (pseudo-elements, backgrounds) rather than in fixed overlays, so it also shows in the overview and in the PDF.

When the user gives only a few preferences, ask for what you need: a background, a text colour, one accent, the feel of the type (serif, sans, mono, condensed), and sharp or soft corners. Then name the idea back to them in a sentence before building it.
