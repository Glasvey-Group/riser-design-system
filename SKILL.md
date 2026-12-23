---
name: riser-design-system
description: Build UI for Riser — riser.events, promo.riser.events, the marketing site and the Micro-SaaS tools — using the settled Riser design system. Use whenever writing or reviewing components, screens, styles or copy for any Riser surface, or when asked about Riser's colours, type, spacing, motion, iconography, logo or voice.
---

# Riser Design System

Four colours, Archivo, JetBrains Mono for labels and data, square corners, hairline rules,
flat surfaces, one signal colour. Import `styles.css` and use the primitives in
`components/`; do not restyle them inline. In a Next.js app import
`styles-no-fonts.css` instead and let `next/font` supply Archivo and JetBrains Mono —
see the README.

## Before writing any UI

Read `README.md` for the rules and `docs/COMPONENTS.md` for prop contracts. If you are
changing an existing Riser codebase, read `docs/MIGRATION.md` first — the old indigo
`#6666FF` palette is not a drop-in swap for the orange.

## The fifteen rules

1. **One orange thing per view.** If the view has a primary action, the orange is on that
   action and nothing else. If it has no primary action, the orange may mark the single
   most important live figure. Never both. Orange is ~10% of any surface.
2. **The orange belongs to the commercial action.** Not to the most prominent button —
   to the one that moves the business forward: Promote on the organiser dashboard, Sign up
   on the marketing site. Editing, updating, saving and cancelling never take it, however
   central they are to the screen. A form's submit is `ink`, its cancel is `secondary`, and
   a create is `ink` unless that create *is* the commercial action. Most working screens
   have no orange at all, and should. A confirmation dialog inherits the tone of the action
   it confirms rather than defaulting to the loudest button available: `danger` to destroy,
   `primary` only where the thing being confirmed is itself the commercial action, `ink`
   otherwise. One orange for "Yes, Publish" and "Yes, Delete" alike tells the reader nothing
   about which one they are about to do. **And the orange never marks an error.** There
   is a fifth colour, `--error`, for that and only that. An invalid field drawn in the
   accent puts the orange on the thing that is broken as well as the thing to press, and
   the reader cannot tell them apart — a form with three empty required fields breaks
   rule 1 four times over. Error text, invalid borders, the error notification and the
   `danger` button all take `--error`; nothing else ever does. The required asterisk is
   the colour of the label it sits in, not the accent and not the error red — a form
   where most fields are required is not a form with twenty warnings on it. It turns
   red only once that field is actually invalid.
3. **Square everywhere.** Radius 0. The only exception in the identity is the app icon
   tile, at 22% of its side.
4. **Hairline rules rather than boxes.** 1px for separation, 2px ink for a grid header or
   section break, dashed only for measurement and specification.
5. **Flat, but not flat-toned.** No shadows, no gradients, no tints of the orange. Depth is
   a rule, a change of surface, or a 70% ink scrim over a photograph — and the page sits a
   step under the things on it (`--surface-page` vs `--surface-raised`), so a card reads as
   raised rather than dissolving into its ground.
6. **Mono is load-bearing, and there is exactly one label.** Labels and all numeric or
   technical data are JetBrains Mono, caps, 0.16em tracking, slate — never body copy, and
   never for strings longer than a few words (use sentence-case mono for those). Every
   label in the system is the single `.riser-label` rule: a field's, a stat's, a filter's,
   a detail row's, an empty state's, a section's. A label you style yourself is a label
   that will drift, and a `.thing-group label` descendant rule outranks `.riser-field__label`
   and silently keeps the old size after the markup has been migrated. Reach for `Field`
   for anything in a form and `.riser-label` for a caption that is not part of a component.
   A count is a label too: the number with what it counts, on its own line under the
   title it counts for, "27 BRANDS", never a bare number beside the title.
7. **An icon is the colour of what it sits in, and a button's only icon is a create's
   plus.** A leading Lucide `Plus` through `icon` when
   the button creates a new record — never a literal "+" in the label, which is a unicode
   symbol doing an icon's job. Edit, Update, Cancel, Save, Promote, View and Duplicate go
   without: the verb is the affordance, and an icon restating its label is ornament.
   Icon-only controls in a dense row are the exception and carry an `aria-label`.
8. **A button is a control, and a control is 44px.** The same height as every Input,
   Select, Textarea and date picker, so a button on a field row lines up with the field
   beside it instead of floating short of it. `Button` defaults to this; there are only
   two heights and the other is `sm` (28px), for a control inside a table row or a chip.
   Never reach for `md` on `Button` — it is an alias of `lg`, kept so old call sites
   compile. One case steps down that is not a `Button`: the icon toggles in a panel's
   header (a listing's filter and layout switch, on the count's line under its title) are
   `--control-height-md` (36px) below 500px. At 44px the four take 185px of the 288px a
   320px phone gives that line, and a four-figure count no longer fits beside them.
   The touch area is the control, and its drawing may be smaller: `TicketCard`'s stepper
   draws its − and + as `--control-height-sm` squares in the middle of 44px touch areas,
   so it sits at the height of the price beside it and a thumb still gets 44px.
9. **A form's primary action is last, and the row is right-aligned.** Cancel then Save,
   never Save then Cancel: the eye finishes on the right, and that is where the action
   that commits belongs. Use `FormActions` (or `Modal`'s `primaryAction` /
   `secondaryAction`) and pass the buttons rather than their order — every hand-rolled
   actions row in this system's history has eventually got it backwards. A standalone
   action under a section, like Add Ticket, is `<FormActions bare primary={…} />` so it
   ends where the fields end.
10. **One page measure, and it is a class not a formula.** Every page's content lines up
   with the navbar, because both are `.riser-measure` — 1440px capped, gutter each side,
   centred. Use `.riser-container` instead only for a transparent wrapper whose children
   need the gutter; anything with a background, border or fill takes `.riser-measure` so
   its own edges land on the measure. Never write `width: calc(100% - 6rem)` on a screen:
   that is the measure spelled out by hand, it drifts, and nested inside another copy it
   subtracts the gutter twice. A full-bleed band takes `.riser-band` and holds a
   `.riser-measure` inside; it never carries horizontal padding of its own, because
   that padding is the gutter under another name and applies it a second time.
   A panel that pads itself, such as a form card, adds `.riser-measure--bleed`. Below
   --bp-lg it runs edge to edge, as the navbar does there, and its own padding keeps
   the content off the edge. Never add a page padding around it to get the same look.
   The navbar takes the same measure, in either `variant` — that is what makes the
   page line up with it, and its lockup is centred between the menu button and the
   auth slot on every surface.
11. **Things enter by rising.** 8px up, 200ms, `cubic-bezier(0.16, 0.84, 0.44, 1)`, 45ms
   stagger. Nothing scales on hover. Nothing rotates.
12. **Nothing opens over the page.** A form, a detail, a picker, a list of tickets opens in
   place, as an `Expander` under the control that asked for it, and the page grows to
   hold it. It is reachable on a phone because it is on the page, not floating above one
   the reader can no longer scroll. A dialog is for two things only: a `ConfirmModal` for
   an action that destroys or cannot be undone, and a `LoadingModal` for a wait the page
   must not be touched during. Prompts a third party draws — Clerk's re-verification,
   Google's sign-in — are theirs. Everything else that was a modal is an Expander, and
   the checker reports `<Modal>` in app code.
13. **An event's when, where and tickets always carry the same three glyphs.** Calendar,
   MapPin, Ticket — every screen, every card, every list, wherever the fact appears. The
   screen says which fact it is and `Fact` draws it: `<Fact kind="when">`, `kind="where"`,
   `kind="tickets"`. The icon sits on the baseline of the first line of text, and text
   that wraps hangs under the text, never under the icon. A date beside a venue beside a
   price with no glyphs is three strings the reader has to parse; with them it is
   scannable at a glance, and the same at a glance on the next screen. The checker
   reports those three Lucide glyphs imported into app code.
14. **A page starts at the top.** Its first block carries `.riser-page` and starts one
   gap, `--space-5`, below the navbar: on a desktop that means clearing the floating bar,
   and on a phone it's the gap alone. A panel that bleeds sits flush under the bar
   instead. Nothing on a page is centred in the height of the screen. A form, a card or a
   paragraph that floats in the middle of the screen reads as a loading state, and on a
   large monitor it leaves a band of nothing between the navbar and the thing the reader
   came for. Never pick a margin by hand to clear the navbar. The checker reports a
   screen-tall box that centres its content, a hand-written navbar clearance, and a top
   margin on anything that carries `.riser-page`. Loaders and overlays are exempt: they
   cover the page rather than sit in it. A jump lands the same way: an in-page link
   (`<a href="#tickets">`), `scrollIntoView` and the browser's scroll to a focused field
   stop their target one gap under the navbar at every width, because the package pads
   the page's scrolling for the navbar it has. Never write a `scroll-margin-top`, and
   never measure the bar in JavaScript, to clear the navbar for a jump: the first is
   counted on top of the package's padding, and the checker reports it.
15. **A page is one stack, with one gap and one edge.** Its blocks sit in
   `.riser-stack .riser-stack--page`: a column with `--space-5` between blocks and
   `--space-8` before the footer, at every width, and no block carries a vertical margin
   of its own. Below `--bp-lg` a panel — anything with a background or a border that pads
   itself — is a `Card` with `.riser-measure--bleed` and runs edge to edge as the navbar
   bar does; its content sits on the bar's gutter, `--container-gutter-sm`, which is where
   bare content and a grid of cards sit too, at every phone width. Layout changes only at
   the package's widths, 360, 500, 768, 960, 1200 and 1440: stacking happens at 768, where
   the form grid stacks, and bleeding and the navbar's collapse happen at 960 with no local
   rule. No stylesheet shrinks text for a phone (the label token takes its 12px floor there
   on its own), and no control is under 44px except inside a grid row or a chip, and a panel
   header's icon toggles below 500px (rule 8). riser.events
   had every panel choosing its own margin (10px auto, 0, 2rem), its own edge (bled, on the
   gutter, or `margin: 0` at 800px, which cancels the measure's centring and leaves the box
   short of the right edge) and its own breakpoint, fourteen of them, so one page showed
   gaps of 0, 9, 10, 12, 50 and 60px on a phone. The checker reports a media query at any
   other width and a vertical margin on an element that carries `.riser-measure`.

## Tokens

Never write a raw hex, px value or duration. Use the custom properties.

```
--orange #F28600   --ink #121212   --paper #FAF9F7   --slate #708090
--slate-text #5F6B7A (secondary copy)   --ink-soft #3A3A3A (body)
--paper-dim #ECEBE8 (the page ground, one step under paper)
--accent-hover #D97800   --line   --line-strong   --scrim-ink

--surface-page   the ground: body, anything flush with it   (= --paper-dim)
--surface-raised cards, panels, inputs, modals, navbar      (= --paper)

--font-display / --font-ui  Archivo      --font-mono  JetBrains Mono
--text-display 52  --text-h1 36  --text-h2 26  --text-h3 20
--text-body-size 15  --text-small 13.5  --text-label 11
--weight-regular 400  --weight-medium 500  --weight-bold 800  --weight-black 900
--tracking-label 0.16em

--space-1..9  4 8 12 16 20 26 34 52 76
--radius-none 0   --hairline 1px   --rule-heavy 2px
--duration-fast 140ms  --duration-base 200ms  --duration-slow 320ms
--ease-out cubic-bezier(0.16, 0.84, 0.44, 1)   --rise-distance 8px   --stagger-step 45ms
```

Contrast that is allowed: ink on paper 17.8:1 · paper on ink 17.8:1 · ink-soft on paper
10.8:1 · orange on ink 7.3:1 · ink on orange 7.3:1 · slate-text on paper 5.2:1.
Never: slate as body text (3.9:1) · white on orange (2.6:1) · orange as text on paper
(2.4:1).

## Components

```tsx
import {
  Button, Card, CardHeader, CardFooter, PageHeader, SectionLabel, StatCard, StatusBadge,
  Meter, BarChart, LineChart, Legend,
  Field, Input, Textarea, Select, SearchInput, Checkbox, Dropzone,
  DataGrid, Pagination, Filter, DetailView, DetailForm, Expander, Segmented,
  Modal, ConfirmModal, LoadingModal, Loader, LoadingScreen, Skeleton,
  Notice, NotificationStack, Navbar, Drawer, DrawerSection, DrawerLink,
  EventCard, EventCardSkeleton, TicketCard, EmptyState, Icon, Fact,
  LogoLockup, LogoMark, LogoAppIcon,
} from 'riser-design-system';
```

Button variants: `primary` (the orange — one per view) · `ink` · `paper` (solid action on
an ink surface) · `secondary` · `ghost` · `danger`. Sizes `sm` `md` `lg` = 28 36 44px.

Status is `StatusBadge` with tone `live` · `neutral` · `done` · `stopped`, plus
`campaignStatus(n)` and `deliveryStatus(n)` for RiserAdmin's numeric enums, and
`campaignStatusFromName(name)` for the campaign-progress endpoint, which sends the name
instead. Never a coloured pill, and never a local copy of the enum — the labels are the
backend's words, and a screen that restates them drifts.

## Screen composition, as the Promo Dashboard does it

A page starts with a `PageHeader`: its title, what it holds, and the page's own actions,
the create action among them (`ink`, with a leading Plus). Under it the page shows one
thing at a time. A list screen is its filters and its `DataGrid`. A record's screen is the
header (a link back to the list, the title, a `StatusBadge`, the record's actions), then
what the record did, then what it is: figures and a `Meter` before the `DetailView`, and
any contextual grid last. Creating or editing is a `DetailForm` in the same place. The
list is not repeated under an open record, and a create button never sits between two
panels.

Until v1.32.0 this read DetailView, then the Add button, then the contextual grids, then
the main DataGrid with the selected row marked: every screen was its list with a record
propped open above it, so on a phone the list began two screens down and Add sat in the
middle of the page.

A dashboard is the header, then at most one row of four `StatCard`s, then panels: a
full-width panel is a block on the page stack, and two that belong together share a row
from 768px.

## Charts

A chart is ink and slate. A series is told apart by how it is drawn, never by a hue:
`solid` is the figure that counts, `soft` the lesser or unconfirmed part, `hollow` what
did not happen, `open` (dashed) what has not been measured yet. No orange, no error red,
no gradient, no curve, no animation. `Meter` is one bar, for progress or the parts of a
whole; `BarChart` is columns over time, a count a day; `LineChart` is a running figure over
time, straight from point to point, `solid` or `soft`, and dashed for a projection. Figures
are read from the `Legend` under the chart, which a `BarChart` or a `LineChart` updates as a
column or a point is pointed at, touched or reached with the arrow keys. There is no
tooltip: nothing opens over the page (rule 12). Do not add a chart library; it brings a
palette, a radius and a tooltip the system does not have.

Two measures are two charts, never two axes on one. Charts of the same days go in a
`riser-chart-stack`, each its direct child, so a day's point is over that day's column. Keep
axis labels short, like "27 Nov": one with less than a full interval after it is left out.

## Icons

Lucide only, wrapped in `Icon`, at 16/20/24. Never filled, never in a tinted tile, never
decorative beside a heading. No emoji, ever, in UI or in copy. If a glyph is missing from
Lucide, hand-build it on the same grid and record it in `docs/ICONS.md`.

Where a glyph carries a recurring meaning it is fixed, not chosen per screen: an event's
date is `Calendar`, its venue is `MapPin`, its tickets and price are `Ticket`, and a time
of day inside a schedule is `Clock`. Reach for `Fact` rather than those three glyphs — it
holds the mapping and the baseline. The table is in `docs/ICONS.md`.

## Copy

Section headlines in caps, declarative, often two beats. Body in sentence case, short,
factual, numbers-forward. Verbs of motion: push, drive, amplify, reach, convert. The
company is "we"; the organiser is "you". Named things get named plainly: The Promo
Dashboard, The Heat Map, Influencer Bridge, Campaign Credits. No emoji, no exclamation
marks, no "revolutionary" or "game-changing". A claim ships with a figure attached or it
does not ship.

## Imagery

Live event photography, underexposed, warm stage light, deep shadow, real rooms, shot from
inside the crowd or the booth. No duotone, no orange wash, no filters, no grain. Full-bleed
to the grid edge, never inset in a rounded card. Text over an image needs a 70% ink scrim
or the darkest third of the frame. Avoid stock crowd shots with raised hands and lit
phones, cool blue club photography, and any visible watermark or competitor branding.

There is no approved photography yet. Use `.riser-figure` with a dark placeholder and flag
it, rather than reaching for the frames in `RiserSolutions/public/images/events` — those
were audited and every one fails the rules above.

## Common mistakes

- Swapping `#6666FF` for `#F28600` everywhere. That produces a 40% orange page.
- A `rounded-full` pill for status. Use `StatusBadge`.
- A spinner for loading. Use `Loader` — the mark's bars rising, cut to the mark's own
  geometry. `variant`: `full` (default) · `mono` (inside a filled button) · `on-ink`.
- `hover:scale-105` or a shadow on hover. Take the hairline to ink instead.
- Mono caps for a sentence. It is a label device; it fails past a few words.
- An icon in a tinted circle beside a stat. Use `StatCard`; the label carries the meaning.
- Emoji as row labels. Use mono caps labels.
- Red for errors, green for success. There is no red and no green.
- A form in a dialog. Use `Expander`: it opens under the button, on the page, and the
  page grows. A dialog is a `ConfirmModal` or a `LoadingModal`, nothing else.
- A link in a sentence without `riser-link`. Base strips every anchor to plain text, and a
  Tailwind `underline` or colour utility cannot win against it.
- Scrolling by hand to clear the navbar. An in-page link or `scrollIntoView` already stops
  one gap under the bar (rule 14).
- An ink `Card` with headings or buttons and no `riser-surface-ink`. `tone` paints the
  ground; the class tells what is on it which ground that is. A default `Card` inside
  takes paper back by itself.
- A `DataGrid` over a server's list with sortable columns and no `onQueryChange`: it sorts
  and searches the one page it holds.
- Page CSS that reaches into `EventCard` to change its image. A flyer is `media="flyer"`,
  on the card and on its skeleton.
- A box that scrolls or clips and is not positioned, holding labelled icons. Their hidden
  names are laid out against the page and widen it: give the box `position: relative`.
