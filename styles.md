# Themes

Sixteen themes. The slide markup never changes between them, so the same slides work in every one.

A theme is more than a palette. Each one has an idea that shapes how lists, cards, numbers and the deck frame are drawn. Pick by the idea, not the colour.

**Six themes that draw.** Each has a small script that builds a picture around the words of every slide. Four of them bring a typeface made for the theme. None has a deck frame: each shows progress in its own way. Assemble them with `scripts/assemble.mjs`.

| # | Theme | id | In one line | Works well for |
|---|---|---|---|---|
| 1 | Deep End | `pool` | A swimming pool seen from above; the talk swims from 0.9 metres to 3.8 | Strategy, deep dives, product stories, talks that go somewhere |
| 2 | Marbled Paper | `marble` | Hand-marbled book paper; the letters of the title are the drops of ink | Books, research, culture and craft, anything told as a story |
| 3 | Glass Plate | `plate` | An astronomer's glass negative; real stars, marked up in pen | Research, data, discoveries, investigations |
| 4 | Pattern Sheet | `pattern` | The big sheet in a sewing magazine; each part is a line you follow | Making things: product, process, craft, workshops |
| 5 | Sports Hall | `hall` | The floor of a school sports hall, drawn to scale in metres | Kick-offs, team talks, strategy, sport, education |
| 6 | Sugar Paper | `sugar` | Coloured paper fading in the sun; the words are what stayed | Education, community, culture, workshops |

**Ten themes in plain CSS.** Each is one self-contained block in `themes/<id>.css`: a header comment with the Google Fonts link, a set of variables, and the CSS that gives the theme its character.

| # | Theme | id | In one line | Works well for |
|---|---|---|---|---|
| 7 | Riso Print | `riso` | Overprinted blue, pink and yellow, stuck on like stickers | Creative work, meetups, education, anything playful |
| 8 | Brutalist Monochrome | `brutalist` | Pure black and white, huge condensed type, hard cuts | Manifestos, keynotes, opinionated technical talks |
| 9 | Editorial Serif | `editorial` | Salmon newsprint and cobalt ink, set like a magazine | Essays, research, design reviews, anything with an argument |
| 10 | Metro Line | `metro` | Transit signage, a coloured line per section, route-map progress | Onboarding, process and how-to talks, multi-part workshops |
| 11 | Spec Sheet | `spec` | Grey hardware manual, safety orange, dot-matrix numbers | Product specs, engineering reviews, metrics-heavy decks |
| 12 | Sunset Magazine | `sunset` | Grainy dusk sky, serif italics, soft white cards | Brand and product stories, community talks, workshops |
| 13 | Blueprint | `blueprint` | Cyanotype drafting grid, dimension lines, title block | Architecture and systems design, roadmaps, planning |
| 14 | Terminal Retro | `terminal` | Green phosphor terminal with a status bar and typed headlines | CLI tools, infrastructure, security, developer tooling |
| 15 | Midnight Galaxy | `galaxy` | Deep space, slow aurora, thin type on glass | AI and research talks, vision decks, launches |
| 16 | Anamorphic | `anamorphic` | Letterboxed film frame, teal and amber grade, lens flare | Storytelling, case studies, launch films, closing keynotes |

## Languages

Every theme covers English and the other languages of western Europe. The typefaces made for Deep End, Pattern Sheet, Sports Hall and Sugar Paper also have the accented letters of central Europe, the Nordic and Baltic countries and Turkish, but nothing outside the Latin alphabet. For Cyrillic or Greek, pick Marbled Paper: its typeface has both. Glass Plate has Cyrillic headlines, but its handwriting doesn't.

## What each theme does

### 1. Deep End · `pool`

A swimming pool seen from above. The first slide is 0.9 metres deep and the last one 3.8; the water darkens as you go, and the depth is painted on the pool edge. Headlines are tiled into the floor in a mosaic typeface, so the water bends them. Everything on the surface floats: a lane rope divides a comparison, each step is a numbered buoy, cards are kickboards, bullets are floats. The water moves when a slide arrives and then settles. On part slides somebody swims past.

*Fonts:* Lido Tile (made for this theme), Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono.

### 2. Marbled Paper · `marble`

Hand-marbled paper, the kind inside old books. The letters of the deck's title are the drops of ink, so every deck gets a paper of its own. The comb is pulled a little further on every slide, and the pattern is finished on the last one. Title and part slides are bound books with a paper label, big figures are cut out of the sheet, and statements are pasted on line by line. The agenda is a pile of books: write how many minutes each part takes and its spine gets that thick. The pages still to be turned show how far the talk has got.

*Fonts:* Bona Nova, Cutive Mono.

### 3. Glass Plate · `plate`

For a century astronomers photographed the sky on sheets of glass and read the negatives: black stars on silver grey, marked up in ink. Every bright star here is where it is in the real sky. The number of steps on a slide decides which constellation carries them: Orion's belt for three, the Scorpion from head to sting for four, Cassiopeia for five. A comparison is two plates of the same place with the new star circled, a timeline is a long exposure, and a small whole number is shown as that many stars in the eyepiece. Remarks are handwritten and emphasis is circled.

*Fonts:* Old Standard TT, La Belle Aurore, Cutive Mono.

### 4. Pattern Sheet · `pattern`

The big folded sheet in a sewing magazine, with every size of every piece printed on top of each other, where you follow one line through the tangle. Each part of the talk has its own line. The agenda is the key to them, and every slide of a part is drawn with its line. Cards are pockets, steps are pieces basted together with one thread, a comparison is the two halves of a bodice, and figures are read off a tape measure. Headlines come in several sizes at once, like the pieces. The tape along the bottom is the progress bar.

*Fonts:* Nested (made for this theme from Jost), Jost, Atkinson Hyperlegible Mono.

### 5. Sports Hall · `hall`

The floor of a school gym. The lines are one drawing to scale: a basketball court, a handball court, a volleyball court and three badminton courts on top of each other. Every slide is another spot on that floor, and each part of the talk is played in another hall. Statements stand in the centre circle, figures are on shirts, steps are a play, cards are gym mats, and headlines are laid with strips of floor tape. One lap around the screen is the length of the talk.

*Fonts:* Hall Tape (made for this theme), Libre Franklin, Atkinson Hyperlegible Mono.

### 6. Sugar Paper · `sugar`

The coloured paper on a classroom wall, which fades in the sun except where something was pinned on top. Nothing is printed here: a slide arrives in its fresh colour, the sun bleaches it, and the words are what stayed. Each part has its own colour. The rosettes are folded and cut with the letters of the slide's own title, the steps show how to fold one, a timeline is a paper chain, and a patch of sunlight crosses the wall as the talk goes on.

*Fonts:* Schoolroom (made for this theme), Andika, Atkinson Hyperlegible Mono.

### 7. Riso Print · `riso`

A two-drum risograph zine. There is no black: everything is printed in blue, fluorescent pink and yellow on uncoated paper, and where inks overlap they multiply. Headlines are slightly out of register, cards are stickers pressed on at an angle, and each kind of slide gets its own flood of colour. Paper grain sits over the whole sheet.

*Fonts:* Bricolage Grotesque, Space Mono.

### 8. Brutalist Monochrome · `brutalist`

No accent colour at all: only `#000` and `#fff`. One family, Archivo, pushed to both ends of its width axis, ultra-condensed for anything loud and expanded for anything small. Emphasis is inversion (a black box with white type). Title slides hang from one heavy rule. Nothing fades; type arrives in a stepped shutter.

*Fonts:* Archivo (variable width and weight).

### 9. Editorial Serif · `editorial`

A printed magazine. Salmon newsprint, blue-black ink and cobalt as the second colour; covers and section openers are printed solid cobalt. Newsreader sets everything, with old-style figures and italics used the way a magazine uses them. Cards become columns divided by hairlines, section numbers are large italic numerals, and the deck frame is a running head and folio.

*Fonts:* Newsreader, Schibsted Grotesk, IBM Plex Mono.

### 10. Metro Line · `metro`

Transit signage. Title slides are black station signs, every section rides its own coloured line, and the dots down the right edge are a route map of the deck. Lists become the stops on a line, timelines become a line with an interchange at the current stop, tables are timetables, and the quote slide is a caution notice.

*Fonts:* Overpass, Overpass Mono.

### 11. Spec Sheet · `spec`

The manual that ships in the box with good hardware. Anodised grey, black hairlines, one safety orange, and orange floods for title slides. Numbers are set in Doto, a dot-matrix face. Every measure of progress is a ruler: stats sit under tick marks, the timeline is a scale, and the progress bar is graduated.

*Fonts:* Geist, Geist Mono, Doto.

### 12. Sunset Magazine · `sunset`

The last hour of light. Title slides are a grainy dusk-to-peach sky with the sun low on the horizon; inside pages are warm paper with soft white cards and pill-shaped labels. Instrument Serif sets every headline, and its italic takes over on section openers and quotes.

*Fonts:* Instrument Serif, Instrument Sans, JetBrains Mono.

### 13. Blueprint · `blueprint`

An engineering drawing. Cyanotype blue with a two-weight drafting grid, condensed capitals for lettering, and one pencil yellow for annotations. Titles are measured with dimension lines, cards are lettered detail views, the preferred side of a comparison is hatched, and the deck frame is the drawing's title block. Section openers flip to a whiteprint.

*Fonts:* Barlow Condensed, Barlow, IBM Plex Mono.

### 14. Terminal Retro · `terminal`

A working terminal rather than a neon poster. The deck frame is a tmux-style status bar, cards are panes with their tag set into the border, comparisons are shown as a diff (`-` in amber, `+` in green), and headlines type themselves out in VT323 with a block cursor. Green phosphor for text, amber for whatever is active, faint scanlines over everything.

*Fonts:* VT323, JetBrains Mono.

### 15. Midnight Galaxy · `galaxy`

Deep space, lit from far away. Title slides carry a slowly drifting aurora and a single orbit with a planet on it; everything else is glass over a quiet starfield. Sora is set thin and large, small print reads like telemetry, and big type resolves out of a blur as if focus were being pulled.

*Fonts:* Sora, Martian Mono.

### 16. Anamorphic · `anamorphic`

A deck that looks like a film. Every slide is letterboxed, the picture is graded teal in the shadows and amber in the light, and title cards carry a blue anamorphic flare. Titles are wide-tracked capitals in Jost; everything under them is Cormorant Garamond, with the cover's lede set like a subtitle. Sections are chapter cards with roman numerals, and film grain flickers over the frame.

*Fonts:* Jost, Cormorant Garamond, IBM Plex Mono.

## Using a theme

`scripts/assemble.mjs --theme <id>` does all of this for you, and it is the only way for the six themes that draw. The other ten can also be put in by hand:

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

Change variables rather than writing new selectors wherever you can. The themes that draw take most of their colours from their own variables, listed at the top of each file.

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

**4. A drawing, if the idea needs one.** When CSS alone can't carry the idea, a theme can have a script that draws around the words of each slide, and typefaces of its own. Two more lines in the header are enough to bring them along: `script:` and `embed:`. [`drawing/README.md`](drawing/README.md) explains how, with a small example to start from.

When the user gives only a few preferences, ask for what you need: a background, a text colour, one accent, the feel of the type (serif, sans, mono, condensed), and sharp or soft corners. Then name the idea back to them in a sentence before building it.
