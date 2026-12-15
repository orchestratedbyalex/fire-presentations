# Example source

A sample deck that uses all fourteen layouts. The team, the product and the numbers are invented; copy the file and replace them with yours.

There are three ways to write a slide, and you can mix them freely:

1. **Plain markdown.** The skill infers the layout from the shape of the slide.
2. **A fenced block.** `:::type` names the layout and its fields.
3. **Both.** Plain markdown for most slides, a fence where the layout matters.

Slides are separated by `---` on a line of its own. Everything above the first `---` (this introduction) is ignored.

The image slide near the end points at `./images/train-dashboard.png`, which isn't included. Until you put a picture there, that slide shows a placeholder.

---

:::hero
kicker: Platform team, spring review
title: The weekly / release train
lede: How we went from one nervous release a month to a boring one every Thursday.
meta: Priya Raman | 20 minutes | Questions at the end
notes: Start with the story of the March release that took the whole weekend.
:::

---

Releasing rarely doesn't make releases *safer*. It makes them bigger.

---

:::agenda
heading: Where this is going
- What a monthly release cost us | 4 min
- The train, and how it runs | 8 min
- What changed after twelve weeks | 5 min
- What we'd do differently | 3 min
:::

---

# What monthly cost us

Every release carried four weeks of risk at once.

---

## A release was an event, and events go wrong

Four weeks of changes landed together, so nobody could say which one broke things.

- Forty or more pull requests in one deploy
- A freeze that blocked everyone for three days
- Rollbacks that undid good work along with bad
- The same two people on call every time

Note: Ask the room how many people have been one of those two.

---

:::split
heading: The same change, shipped two ways

left_tag: Monthly
left_title: A release weekend
left:
- Merged in week one, live in week five
- Tested against a branch that no longer exists
- Rolled back with thirty-nine neighbours

right_tag: Weekly
right_title: A Thursday morning
right:
- Merged Monday, live Thursday
- Tested against what is actually deployed
- Rolled back on its own, in minutes

footer: Nothing about the change is different. Only the size of the crowd it travels with.
:::

---

:::divider
kicker: Part two
title: How the train runs
lede: It leaves every Thursday at ten. If your change isn't on board, it catches the next one.
:::

---

:::diagram
heading: One week on the train
steps:
- Merge | Behind a flag, any day
- Cut | Wednesday 16:00
- Soak | Overnight on staging
- Ship | Thursday 10:00
- Watch | One hour, then done
:::

---

:::cards
heading: Three rules that make it work

[Card]
tag: Rule one
title: The train doesn't wait
body: A late change moves to next week. Nobody negotiates the departure time.

[Card]
tag: Rule two
title: Flags, not branches
body: Unfinished work ships dark. Long-lived branches are how releases get big again.

[Card]
tag: Rule three
title: Anyone can stop it
body: One person saying "not today" is enough, and nobody has to justify it.
:::

---

:::code
heading: The whole schedule is twelve lines of config
lede: No release manager, no spreadsheet. The pipeline reads this and does the rest.
file: release.yml
highlight: 3

```yaml
train:
  cut:    "wed 16:00"
  depart: "thu 10:00"
  soak:   staging
  watch:  60m
  gates:
    - tests
    - migrations-reversible
    - error-budget > 0
  on_red: hold
```
:::

---

:::timeline
heading: Twelve weeks from first train to routine

[Point]
when: Week 1
title: First departure
body: Six changes, forty minutes late.

[Point]
when: Week 4
title: First hold
body: A failed migration gate. Nobody argued.

[Point]
when: Week 8
title: Freeze removed
body: Merging stays open all week.

[Point]
when: Week 12
title: Nobody watches
body: The on-call glances at a dashboard.
now: yes
:::

---

:::stats
heading: What twelve weeks changed

[Stat]
value: 7
label: Changes per release
note: Down from 43

[Stat]
value: 9
unit: min
label: Median rollback
note: Down from 2 hours

[Stat]
value: 0
label: Weekend releases
note: Down from one a month

[Stat]
value: 12
label: Trains on time
note: Out of 12
:::

---

## Who does what on a Thursday

| Role | Before ten | After ten |
|---|---|---|
| Author | Confirms the flag state | Turns the flag on when ready |
| On-call | Reads the change list | Watches errors for an hour |
| Pipeline | Runs the gates | Deploys, or holds on red |
| Everyone else | Nothing | Nothing |

---

:::image
heading: The dashboard is the only meeting
lede: One screen shows what's on the train, which gates are green and how the last hour looked. If it's quiet, so are we.
src: ./images/train-dashboard.png
alt: Release dashboard listing this week's changes with all gates passing
caption: Thursday, 10:42
layout: right
:::

---

> The best release is the one nobody remembers.
>
> — Platform team working agreement

---

:::hero
kicker: Thank you
title: Catch the next one
lede: The config, the gates and the working agreement are in the platform handbook.
meta: Questions welcome
:::
