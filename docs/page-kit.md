# The page kit

The shared parts every page is built from, so that every page opens, breathes and closes the same
way. They live in `src/components/ui/`. See them all at once on the lab page `/lab/kit/all/`
(`npm run build:lab`, then `npm run preview:lab`); its source, `src/pages/lab/kit/[view].astro`,
is a working example of every part.

Do not restyle a part from a page. If a part does not fit what your page needs, say so in your
report instead of copying it.

## How a page is put together

```astro
<Base title="…" description="…" path="/product/" page="Product">
  <Section id="hero">
    <PageHero page="Product" label="…" lede="…">
      <Fragment slot="title">Every customer chat has an <em>owner</em>.</Fragment>
      <!-- optional picture or mock-up here -->
    </PageHero>
  </Section>

  <Section id="how" tone="paper">
    <SectionHead label="How it works" lede="…">From first message to <em>resolved</em></SectionHead>
    <Steps items={[…]} />
  </Section>

  <!-- more Sections, each opening with a SectionHead -->

  <Closing page="Product" />
</Base>
```

- Pass the same short page name as `page` to `Base`, `PageHero`, `Closing` and any `CtaPair`
  (above: `"Product"` on `Base`, `PageHero` and `Closing`). It names the page in the WhatsApp message and in click
  counts. `Base`'s `page` is optional, but do not leave it out: without it `Base` guesses the
  name from the title for the header and phone bar, which may not match the name you give
  the other parts.
- `Base` → a first `Section` holding `PageHero` → more `Section`s, each opening with
  `SectionHead` → `Closing` last.
- The `id` of each `Section` (it becomes `data-section`) comes from your page's brief.
- Sections alternate `bone` (the default) and `paper` where it helps the eye find the next band.
- `forest` is kept for one band at most per page, plus the closing card.
- A page has exactly one `h1` (the one inside `PageHero`). Section headings are `h2`; headings
  inside cards and steps are `h3`.
- To fade a block up as it scrolls in, wrap it: `<div class="reveal">…</div>`. Never on the hero.
- Headlines take emphasis with `<em>`; it draws Zodiak's real italic.

---

## Eyebrow

The small label above a headline, after a short saffron dash. `PageHero` and `SectionHead`
already draw it from their `label` prop, so you rarely use it on its own.

- Props: none. Slot: the label text.
- Readable on bone, paper and forest.

```astro
<Eyebrow>Who it's for</Eyebrow>
```

Not for: a heading, a tag on a card, or anything longer than a few words.

## PageHero

The opening of a page: label, the page's one `h1`, the line under it, the two buttons
(`Chat on WhatsApp`, `Book a demo`), and anything you put under the buttons.

- Props: `page: string` (the page's short name, used in the WhatsApp message and click counts;
  pass the same value to `Base`, `PageHero`, `Closing` and any `CtaPair` on the page), `label?: string`, `lede?: string` (at most 20 words),
  `place?: string = 'hero'`, `cta?: boolean = true` (false hides the buttons).
- Slots: `title` (required: the inside of the `h1`, may hold `<em>`), default (optional picture
  or mock-up), `after` (optional, under the buttons).
- With a picture it is two columns from 980 px, picture second; below that the picture stacks
  under the buttons and stops at 36rem wide.
- It has no `<section>` of its own: always put it inside the page's first `Section`.
- The `h1` is never hidden, so it paints at once; it only settles a few pixels. The rest rises
  in after it. Nothing moves with scripts off or reduced motion.

A hero with no picture (it stays one column; the lab page `/lab/kit/plain/` is built exactly
like this):

```astro
<Base title="Pricing" description="…" path="/pricing/" page="Pricing">
  <Section id="hero">
    <PageHero page="Pricing" label="Pricing" lede="Talk to us to get started.">
      <Fragment slot="title">Simple plans for <em>growing</em> teams</Fragment>
      <p slot="after">Every plan includes the shared inbox and private notes.</p>
    </PageHero>
  </Section>
  …
  <Closing page="Pricing" />
</Base>
```

Not for: any section but the first. Use it once per page.

## SectionHead

How every section after the hero opens: label, `h2`, the line under it, then the room before
the content.

- Props: `label?: string`, `lede?: string` (at most 20 words).
- Slot: default, the inside of the `h2` (may hold `<em>`).

```astro
<SectionHead label="How it works" lede="Four steps your team already knows.">
  From first message to <em>resolved</em>
</SectionHead>
```

Not for: headings inside long text (that is `Prose`), or inside a `Split`, where you write your
own `h2` (see below).

## Split

Words beside a picture. Two columns from 980 px; one column below, words first.

- Props: `flip?: boolean = false` (picture first, on wide screens only), `weight?: 'even' |
  'text' | 'visual' = 'even'` (which column is wider), `align?: 'start' | 'center' = 'center'`.
- Slots: default (the words), `visual` (the picture or mock-up).
- In the words slot, write the blocks straight in: an optional `<Eyebrow>`, an `h2`, a
  `p class="lede"`, then anything else (`Checks`, a `p`, a `CtaPair`). `Split` spaces them for
  you with the same rhythm as `SectionHead`: label to `h2` 16 px, `h2` to the line under it 16
  to 24 px, then 32 px before each further block. Add no margins of your own, and do not wrap
  the blocks in an extra `div` (the spacing is set between the slot's direct children).

```astro
<Split weight="text">
  <h2>When a salesperson leaves, the <em>chats stay</em>.</h2>
  <p class="lede">Every conversation lives in your company's own NaradWa.</p>
  <Checks items={['New staff read the full history before they reply.']} />
  <Tray slot="visual">…</Tray>
</Split>
```

Not for: two blocks of words side by side (use `Grid cols={2}`).

## Steps

Numbered steps with large Zodiak numerals. A real ordered list (`ol[data-steps]`); each step's
title is an `h3`.

- Props: `items: { title: string; text?: string }[]`. Slots: none.
- Phone: numeral beside the words. From 640 px two across; from 980 px as many across as there
  are steps, up to four. Three or four steps look best.

```astro
<Steps items={[
  { title: 'A customer writes in', text: "The message lands in the shared inbox." },
  { title: 'Someone takes the chat', text: 'Everyone sees who has it.' },
  { title: 'The chat is resolved' },
]} />
```

Not for: a list whose order does not matter (use `Checks`), or more than six items.

## Checks

A short list of plain facts with a check before each (`ul[data-checks]`). Forest checks on light
surfaces, saffron checks on forest.

- Props: `items: string[]`. Slots: none. Plain text only, one sentence per line.

```astro
<Checks items={['Who has each chat right now.', 'Which chats are waiting, and for how long.']} />
```

Not for: lines that need links or bold words (use `Prose`), or long paragraphs.

## Card

A flat card: hairline edge, card corners, no tray.

- Props: `href?: string`, `tone?: 'paper' | 'bone' | 'forest' = 'paper'`, `as?: 'div' |
  'article' | 'li' = 'div'`. Slot: default (usually an `h3` and a `p`).
- With `href` the whole card is one link (`a[data-card]`), with an arrow at its foot, a visible
  focus ring, and a small lift on hover. Never put another link or button inside a linked card.
- Choose the tone against the section: a `paper` card on a bone section, a `bone` card on a
  paper section. `forest` turns the text over (`data-tone="forest"`); use it for one card at most.
- Departure from the brief to note: with `href` and `as="li"` (or `"article"`), the `li` is a
  plain cell and the `a` inside it is the card. With `as="div"` the `a` itself is the card.

```astro
<Grid as="ul">
  <Card as="li" tone="bone" href="/for/textile-traders/">
    <h3>Textile traders</h3>
    <p>Order questions, LR copies and payment reminders, each with an owner.</p>
  </Card>
</Grid>
```

Not for: a picture or mock-up frame (use `Tray`), or a warning (use `Note`).

## Grid

Lays cards out: one column on a phone, two from 640 px, `cols` from 980 px. Items in a row
share a height.

- Props: `cols?: 2 | 3 = 3`, `as?: 'div' | 'ul' = 'div'`. Slot: default.
- Use `as="ul"` with `<Card as="li">` when the cards are a list of like things.

```astro
<Grid cols={2}>
  <Card>…</Card>
  <Card>…</Card>
</Grid>
```

Not for: steps (use `Steps`), or a picture beside words (use `Split`).

## Note

A quiet boxed aside (`role="note"`, not a landmark).

- Props: `title?: string`, `tone?: 'plain' | 'saffron' = 'plain'`, `icon?: string` (a Phosphor
  regular icon name, for example `info` or `lock-simple`). Slot: default (one or two short `p`).
- `plain` is a hairline box and works on bone, paper and forest. `saffron` is a saffron-soft
  ground with ink text; use it for the one thing a reader must not miss, at most once a page.

```astro
<Note title="Your number stays the same" tone="saffron" icon="info">
  <p>Customers keep writing to the WhatsApp number they already know.</p>
</Note>
```

Not for: long text, or anything that needs a heading in the page outline.

## Prose

Styles long text placed inside it, from Markdown or plain HTML: `h2 h3 h4 p ul ol li blockquote
strong a hr table th td caption figure figcaption`. Reading width is `--measure`.

- Props: none. Slot: default.
- Inside `Prose`, `h2` is a modest 22 to 26 px subhead, not a section headline.
- Every table is wrapped at build time in a box (`[data-table-box]`) that scrolls sideways by
  itself, so a wide table never pushes the page. The box can take keyboard focus and is named
  for screen readers after the table's `caption`. The table stays a real table.
- Markdown tables cannot carry a `caption`, so a table written in Markdown gets a box named just
  "Table". For every Markdown table, put a sentence or a heading just above it that says what
  the table shows. (A table written in HTML can have a `<caption>`; then the box takes its name.)
- Put `Prose` in a `<Section narrow>` so the whole band keeps a reading width.

```astro
---
import { render } from 'astro:content';
const { Content } = await render(entry);
---
<Section id="guide" narrow>
  <Prose><Content /></Prose>
</Section>
```

Not for: the hero, cards or short marketing blocks; they have their own parts.

## Sources

Where a page's facts come from: a heading, then one line per source. Each line prints the label
(the link), then under it the site's host without `www.`, a comma, and `seen on` with the date:

```
Digital Personal Data Protection Act, 2023
meity.gov.in, seen on 6 December 2026
```

Links have `rel="noopener"` and open in the same tab. The date is a `<time datetime="2026-12-06">`.

- Props: `items: { label: string; url: string; seen: Date }[]`, `title?: string = 'Sources'`,
  `level?: 2 | 3 = 2` (heading level). Slots: none.
- Write `seen` as `new Date('2026-12-06')`.
- The site name is marked so that a lower-case address such as `faq.whatsapp.com` does not trip the spelling check. Never wrap a `Sources` list (or anything else) in `data-ns-skip` yourself.

```astro
<Sources items={[{ label: 'Digital Personal Data Protection Act, 2023', url: 'https://www.meity.gov.in/', seen: new Date('2026-12-06') }]} />
```

Not for: links to this site's own pages.

## Reviewed

`Last reviewed 6 December 2026 by …`: the day a page's facts were last checked. Renders
`time[data-last-reviewed]` with a `datetime` like `2026-12-06`.

- Props: `date: Date`, `by?: string`. Slots: none.

```astro
<Reviewed date={new Date('2026-12-06')} by="the NaradWa team" />
```

Not for: a publish date or a news date.

## Closing

The last section of every page: the forest card with a big serif line and the two buttons
(stacked on the right on wide screens, under the words on smaller ones). It is a whole
`Section` (`data-section="closing"`), which also tells the phone bar to step aside.

- Props: `page: string`, `title?: string = 'See it on your own number.'`,
  `line?: string = 'Message us on WhatsApp and we will show you the inbox running.'`,
  `place?: string = 'closing'`.
- Slot: `title` (optional, replaces the prop when the heading needs `<em>`).
- Do not wrap it in a `Section`, and do not add a section with `id="closing"` yourself.
- It must come straight after another `Section`, and it is always the last thing in `main`
  (nothing after it). The card pulls itself up by half a section to close the double gap
  between two sections' padding; anywhere else that pull would be wrong.

```astro
<Closing page="Pricing">
  <Fragment slot="title">Ask us <em>anything</em>.</Fragment>
</Closing>
```

Not for: anywhere but the end of a page. Use it once per page.

## Dates

`src/lib/dates.ts`: `longDate(d)` gives `6 December 2026`; `isoDate(d)` gives `2026-12-06`.
Both read the date in UTC, so every build prints the same day.
