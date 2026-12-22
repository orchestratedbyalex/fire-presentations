# Slide types

Fourteen layouts. Each slide is one `<section class="slide slide--TYPE">` and nothing else: no wrappers, no inline colours, no sizes. The same markup works in every theme.

**Parts every layout shares**

| Element | Class | Notes |
|---|---|---|
| Kicker | `slide__kicker` | Optional small line above a headline. Leave it out unless it adds information |
| Display headline | `slide__display` | The very large one. Hero and divider only |
| Title | `slide__title` | The headline of every other slide |
| Lede | `slide__lede` | One or two sentences under a headline |
| Head | `slide__head` | Wraps kicker, title and lede on content-style slides |
| Speaker notes | `<aside class="notes">` | Optional, last child of the section. Never shown on the slide |

Inline formatting inside any text: `<em>` for the one phrase to stress, `<strong>`, `<code>`, `<kbd>`, `<a>`.

Section attributes you may set: `data-section="Name"` (overrides the section name shown in the deck frame from this slide on) and `data-tone="base"` or `data-tone="feature"` (forces the plain or the title-slide colour scheme).

---

## 1. hero

The opening slide, and usually the closing one.

**Limits:** headline up to 6 words. Lede up to 25 words. Up to 4 meta items.

```
:::hero
kicker: fire-presentations
title: Markdown in. / A deck out.
lede: A Claude Code skill that turns one markdown file into one HTML file.
meta: 14 layouts | 16 themes | No build step
:::
```

```html
<section class="slide slide--hero" data-section="Introduction">
  <p class="slide__kicker">fire-presentations</p>
  <h1 class="slide__display">Markdown in.<br>A deck out.</h1>
  <p class="slide__lede">A Claude Code skill that turns one markdown file into one HTML file.</p>
  <p class="slide__meta"><span>14 layouts</span><span>16 themes</span><span>No build step</span></p>
</section>
```

A `/` in a fenced title is a line break (`<br>`). Each meta item is its own `<span>`; never join them with dots or dashes, the theme separates them.

## 2. divider

Opens a major part of the talk. Sections are a real sequence, so number them with `data-index`.

**Limits:** headline up to 6 words. Lede up to 20 words.

```
:::divider
kicker: Part one
title: Write it like a README
lede: Plain markdown is enough.
:::
```

```html
<section class="slide slide--divider" data-index="1">
  <p class="slide__kicker">Part one</p>
  <h2 class="slide__display">Write it like a README</h2>
  <p class="slide__lede">Plain markdown is enough.</p>
</section>
```

The divider's headline becomes the section name in the deck frame for the slides that follow.

## 3. statement

One sentence that deserves the whole slide.

**Limits:** up to 20 words.

```
:::statement
text: A talk should be a *file* you can open anywhere, not a project you have to build.
:::
```

```html
<section class="slide slide--statement">
  <p class="statement">A talk should be a <em>file</em> you can open anywhere, not a project you have to build.</p>
</section>
```

## 4. content

The workhorse: a headline with bullets or a short paragraph beside it.

**Limits:** up to 5 bullets of up to 12 words each, or one paragraph of up to 50 words.

```
:::content
heading: The skill reads structure, so you don't mark up slides
lede: Separate slides with a line of three dashes.

- A heading on its own becomes a title slide
- A heading with bullets becomes a content slide
:::
```

```html
<section class="slide slide--content">
  <header class="slide__head">
    <h2 class="slide__title">The skill reads structure, so you don't mark up slides</h2>
    <p class="slide__lede">Separate slides with a line of three dashes.</p>
  </header>
  <div class="slide__body">
    <ul class="list">
      <li>A heading on its own becomes a title slide</li>
      <li>A heading with bullets becomes a content slide</li>
    </ul>
  </div>
</section>
```

- Use `<ol class="list">` when the order matters; the engine numbers it.
- A bullet may carry a second, smaller line: `<li>Main point<small>Supporting detail</small></li>`.
- For a paragraph instead of a list, put `<p>` elements in `slide__body`.
- With no `slide__body` the head runs full width. Add `is-stack` to the section to put the body under the head instead of beside it.

## 5. agenda

The outline of the talk, or of one part of it.

**Limits:** 3 to 6 items.

```
:::agenda
heading: What this deck covers
- Writing slides in markdown | 6 slides
- What the engine does | 5 slides
:::
```

```html
<section class="slide slide--agenda">
  <header class="slide__head">
    <h2 class="slide__title">What this deck covers</h2>
  </header>
  <ol class="agenda">
    <li><span class="agenda__title">Writing slides in markdown</span><span class="agenda__note">6 slides</span></li>
    <li><span class="agenda__title">What the engine does</span><span class="agenda__note">5 slides</span></li>
  </ol>
</section>
```

The note (a duration, a speaker, a slide count) is optional.

## 6. cards

Parallel items with no order: options, people, principles.

**Limits:** 2 to 4 cards. Title up to 4 words, body up to 20.

```
:::cards
heading: Three ways to write the same deck

[Card]
tag: Simplest
title: Plain markdown
body: Headings, bullets and quotes. The skill infers every layout.

[Card]
tag: Most control
title: Fenced blocks
body: Name the layout and fill in its fields.
:::
```

```html
<section class="slide slide--cards">
  <header class="slide__head">
    <h2 class="slide__title">Three ways to write the same deck</h2>
  </header>
  <div class="cards">
    <article class="card">
      <p class="card__tag">Simplest</p>
      <h3 class="card__title">Plain markdown</h3>
      <p class="card__body">Headings, bullets and quotes. The skill infers every layout.</p>
    </article>
    <!-- one <article class="card"> per card -->
  </div>
</section>
```

The tag is optional. The engine sets the column count from the number of cards.

## 7. split

Two things weighed against each other: before and after, problem and fix, them and us.

**Limits:** each side has a title of up to 5 words and either 3 bullets or 25 words.

```
:::split
heading: What changes when the deck is a file

left_tag: Slide software
left_title: A document you export
left:
- Lives inside one app
- Breaks when a font is missing

right_tag: fire-presentations
right_title: A page you open
right:
- Runs in any browser
- One file to email or host

footer: Optional punchline under both.
:::
```

```html
<section class="slide slide--split">
  <header class="slide__head">
    <h2 class="slide__title">What changes when the deck is a file</h2>
  </header>
  <div class="split">
    <div class="split__side">
      <p class="split__tag">Slide software</p>
      <h3 class="split__title">A document you export</h3>
      <ul class="list">
        <li>Lives inside one app</li>
        <li>Breaks when a font is missing</li>
      </ul>
    </div>
    <div class="split__side split__side--win">
      <p class="split__tag">fire-presentations</p>
      <h3 class="split__title">A page you open</h3>
      <ul class="list">
        <li>Runs in any browser</li>
        <li>One file to email or host</li>
      </ul>
    </div>
  </div>
  <p class="slide__foot">Optional punchline under both.</p>
</section>
```

- `split__side--win` marks the side the talk argues for. Use it on at most one side; leave it off for a neutral comparison.
- A side may hold a `<p>` instead of a list.
- For a marker between the sides ("vs", "then"), add `<div class="split__mid">vs</div>` between the two.

## 8. stats

A few numbers that carry the argument.

**Limits:** 2 to 4 stats. Value up to 5 characters.

```
:::stats
heading: What you get out of the box

[Stat]
value: 14
label: Layouts
note: From title slides to code and tables

[Stat]
value: 99.9
unit: %
label: Uptime
:::
```

```html
<section class="slide slide--stats">
  <header class="slide__head">
    <h2 class="slide__title">What you get out of the box</h2>
  </header>
  <div class="stats">
    <div class="stat">
      <p class="stat__value">14</p>
      <p class="stat__label">Layouts</p>
      <p class="stat__note">From title slides to code and tables</p>
    </div>
    <div class="stat">
      <p class="stat__value">99.9<small>%</small></p>
      <p class="stat__label">Uptime</p>
    </div>
  </div>
</section>
```

Units go in `<small>` inside the value. The note is optional.

## 9. diagram

A process: steps in order, joined by arrows the engine draws.

**Limits:** 3 to 5 steps. Name up to 2 words, description up to 6.

```
:::diagram
heading: From markdown to stage in five steps
steps:
- Read | Parse the markdown file
- Plan | Pick a layout for each slide
- Present | Open it in a browser
:::
```

```html
<section class="slide slide--diagram">
  <header class="slide__head">
    <h2 class="slide__title">From markdown to stage in five steps</h2>
  </header>
  <div class="flow">
    <div class="flow__node"><strong>Read</strong><small>Parse the markdown file</small></div>
    <div class="flow__node"><strong>Plan</strong><small>Pick a layout for each slide</small></div>
    <div class="flow__node"><strong>Present</strong><small>Open it in a browser</small></div>
  </div>
</section>
```

Do not add arrows or numbers; they are drawn for you. For a diagram that is not a straight line (a tree, a cycle, an architecture), use an `image` slide with an inline `<svg>` that draws with `stroke="currentColor"`.

## 10. timeline

Things that happen over time: a schedule, a roadmap, a history.

**Limits:** 3 to 5 points. Title up to 4 words, body up to 10.

```
:::timeline
heading: A thirty-minute talk, paced

[Point]
when: 0:00
title: Open
body: A title slide, then one statement.

[Point]
when: 0:12
title: Show the work
body: Code, diagrams and numbers.
now: yes
:::
```

```html
<section class="slide slide--timeline">
  <header class="slide__head">
    <h2 class="slide__title">A thirty-minute talk, paced</h2>
  </header>
  <ol class="timeline">
    <li class="timeline__item">
      <p class="timeline__when">0:00</p>
      <h3 class="timeline__title">Open</h3>
      <p>A title slide, then one statement.</p>
    </li>
    <li class="timeline__item is-now">
      <p class="timeline__when">0:12</p>
      <h3 class="timeline__title">Show the work</h3>
      <p>Code, diagrams and numbers.</p>
    </li>
  </ol>
</section>
```

`is-now` highlights one point (where we are today, the step being discussed). It is optional.

## 11. table

Rows and columns.

**Limits:** up to 6 rows and 4 columns. Cells up to 6 words.

```
:::table
heading: Keys worth knowing

| Key | What it does |
|---|---|
| `→` `Space` | Next slide |
| `O` | Overview of every slide |
:::
```

```html
<section class="slide slide--table">
  <header class="slide__head">
    <h2 class="slide__title">Keys worth knowing</h2>
  </header>
  <table class="table">
    <thead>
      <tr><th>Key</th><th>What it does</th></tr>
    </thead>
    <tbody>
      <tr><th><kbd>&rarr;</kbd> <kbd>Space</kbd></th><td>Next slide</td></tr>
      <tr><th><kbd>O</kbd></th><td>Overview of every slide</td></tr>
    </tbody>
  </table>
</section>
```

The first cell of each body row is a `<th>`. Add `class="is-hl"` to any cell worth highlighting.

## 12. code

A short piece of code with a headline beside it.

**Limits:** up to 14 lines of up to 56 characters. Longer code is cut to the part that matters.

````
:::code
heading: When the layout matters, name it
lede: A fenced block picks the layout and fills in its fields.
file: talk.md
highlight: 4

```yaml
:::stats
heading: What you get out of the box

[Stat]
value: 14
```
:::
````

```html
<section class="slide slide--code">
  <header class="slide__head">
    <h2 class="slide__title">When the layout matters, name it</h2>
    <p class="slide__lede">A fenced block picks the layout and fills in its fields.</p>
  </header>
  <figure class="code">
    <figcaption class="code__bar">talk.md</figcaption>
<pre><code><span class="k">:::stats</span>
<span class="f">heading</span>: What you get out of the box

<mark><span class="k">[Stat]</span></mark>
<span class="f">value</span>: <span class="n">14</span></code></pre>
  </figure>
</section>
```

- Start `<pre>` at the left margin: whitespace inside it is kept.
- Escape `<`, `>` and `&` in the code.
- Colour tokens by hand with five classes, and only the ones that help: `k` keyword, `f` function or key name, `s` string, `n` number, `c` comment.
- Wrap a whole line in `<mark>` to highlight it.
- Add `is-stack` to the section when the code is wide and should sit under the headline.

## 13. image

A picture with a headline. Some themes let the picture bleed off the edge of the slide, others frame it.

**Limits:** headline up to 8 words. Lede up to 30.

```
:::image
heading: It scales like a stage, not a web page
lede: Every size is a fraction of the screen.
src: ./stage.jpg
alt: The same slide on three screens
caption: One slide, three screens
layout: left
:::
```

```html
<section class="slide slide--image">
  <figure class="media">
    <img src="./stage.jpg" alt="The same slide on three screens">
    <figcaption>One slide, three screens</figcaption>
  </figure>
  <header class="slide__head">
    <h2 class="slide__title">It scales like a stage, not a web page</h2>
    <p class="slide__lede">Every size is a fraction of the screen.</p>
  </header>
</section>
```

- `layout: right` adds `is-flip` to the section (picture on the right).
- `layout: full` adds `is-full`: the picture fills the slide, the text sits on it at the bottom, and the caption moves to the top.
- `.media` takes an `<img>`, a `<video>` or an inline `<svg>`. Inline SVG that draws with `stroke="currentColor"` and fills accents with `style="fill:var(--s-accent)"` picks up the theme.
- The caption is optional. Always write `alt` text.
- Write the path exactly as the source has it. The assembler embeds the picture in the deck. If the file can't be found, the slide shows a labelled placeholder and the assembler prints a warning: tell the user, and never substitute a stock photo or a picture of your own.

## 14. quote

Someone else's words. One or two per deck.

**Limits:** up to 30 words.

```
:::quote
text: If it needs a build step, it isn't a slide.
by: Design note
role: fire-presentations
:::
```

```html
<section class="slide slide--quote">
  <blockquote class="quote"><p>If it needs a build step, it isn't a slide.</p></blockquote>
  <p class="quote__by"><strong>Design note</strong><span>fire-presentations</span></p>
</section>
```

Do not type quotation marks; each theme has its own way of showing that somebody is being quoted. Only attribute a quote to a real person when the source does.

---

## Speaker notes

In a fence, a `notes:` field. In plain markdown, a line that starts with `Note:` or an HTML comment beginning `<!-- notes:`. Either way they become the last child of the section:

```html
<aside class="notes"><p>Pause here. Ask who has lost a deck to a missing font.</p></aside>
```

## From plain markdown to a layout

When a slide has no fence, infer its layout from its shape. Slides are separated by `---` on its own line; a `---` inside a fenced code block is code, not a slide break.

Under a heading, the first short paragraph becomes the lede and the rest becomes the body.

| The slide contains | Layout |
|---|---|
| A single `#` heading, optionally one line under it | hero (first and last slide) or divider (anywhere else) |
| A short paragraph and nothing else: no heading, up to about 25 words | statement |
| A `##` heading with bullets or a paragraph | content |
| A `##` heading with a numbered list of short items, early in the deck | agenda |
| A `##` heading with 2 to 4 `###` sub-headings, each with a line of text | cards |
| Two columns separated by a `\|\|` line | split |
| A `##` heading with bullets shaped like `**42%** label` | stats |
| A `##` heading with a list whose items are joined by `->` or `→` | diagram |
| A `##` heading with bullets that each start with a date or time | timeline |
| A `##` heading with a markdown table | table |
| A `##` heading with a fenced code block | code |
| A `##` heading with an image | image |
| A blockquote on its own, with `— name` on the last line | quote |

When a slide fits two rows, prefer the more specific one. When it fits none, use content.

## Planning the sequence

- Open with a hero. Close with a hero, a quote or a statement.
- Put a divider before each major part and give them `data-index="1"`, `"2"` and so on.
- Never use the same layout three times in a row.
- A deck of more than eight slides should use at least five different layouts.
