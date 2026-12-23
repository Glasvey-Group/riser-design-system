# Component reference

Every primitive, its prop contract, and the file it was recreated from. Source paths are
relative to each repository root: `RiserEvents/` and `RiserPromo/`.

Legend — **E** RiserEvents · **P** RiserPromo · **E+P** existed in both, folded into one.

---

## Button — E `components/ui/button/button.tsx`

```ts
variant?: 'primary' | 'ink' | 'paper' | 'secondary' | 'ghost' | 'danger'   // default 'secondary'
size?:    'sm' | 'md' | 'lg'                                              // default 'md'  (28 / 36 / 44px)
block?:   boolean
icon?:    ReactNode
loading?: boolean
// plus every ButtonHTMLAttributes
```

Events' size contract is kept exactly. `default` → `primary`, `outline` → `secondary`.
`ink`, `paper`, `ghost` and `danger` are added to cover what Promo was doing with inline
Tailwind (`bg-black text-white`, bordered cancel buttons, borderless row actions) so those
stop being one-off classNames.

`primary` is the orange — at most one on screen. `paper` is the solid action on an ink
surface where the orange is spent elsewhere. `danger` is an ink outline that fills on
hover; there is no red in the palette, and the copy says what will happen.

`loading` puts the mono `Loader` in the icon slot, disables the button and sets
`aria-busy`; the loader itself is `aria-hidden`, since `aria-busy` already carries it and
`Loader`'s `role="status"` would otherwise announce a second time. A loading button keeps
its variant fill rather than taking the disabled grey — going flat mid-save reads as the
button having broken. Keep the label, or move it to its progressive form ("Saving"); a
button that empties its label mid-action leaves the user without the thing they clicked.

A spinner is not the ornament rule 7 forbids. Rule 7 rules out an icon restating its own
label; a loader reports state the label cannot.

## Card / CardHeader / CardFooter — E+P

```ts
tone?:        'paper' | 'ink' | 'accent'      // default 'paper'
padding?:     'default' | 'tight' | 'none'    // 26 / 16 / 0
dashed?:      boolean                          // specification and measurement only
interactive?: boolean                          // hover takes the rule to ink; no lift
onClick?:     () => void
as?:          'div' | 'section' | 'article' | 'aside' | 'header'   // default 'div'
// plus every HTMLAttributes: id, aria-*, role, …
```

Events' `.pru-stat-card` and `.dru-description-section` and Promo's
`bg-content-bg border border-content-border rounded-lg p-6` were the same card at three
radii. Radius is now 0 in all of them.

A panel on a page is `<Card className="riser-measure riser-measure--bleed">` (rule 15):
below 960px it runs edge to edge and its inline padding becomes the navbar bar's gutter
from one rule in the package, so no app writes a phone padding for a panel.
`padding="none"` keeps its zero. A page's short form is the same card with
`riser-auth-card` and `riser-page`: the form keeps a half-width column on a desktop and
takes the whole card on a phone. The blocks of a page sit in
`<div className="riser-stack riser-stack--page">`, which owns the gap between them.

`CardHeader` and `CardFooter` take a `className` for what only the page knows about
them, such as riser.events' order bar, a `CardFooter` that stays in view while its list
scrolls (v1.30.0).

**A Card on ink.** `tone` paints the ground. What is drawn on it (headings, labels, rules,
secondary and ghost buttons, focus rings) reads the surface, and the surface is a class:
an ink Card that holds more than body text also takes `riser-surface-ink`, and an accent
one `riser-surface-accent`. Without it an ink Card draws its headings in ink.

```tsx
<Card tone="ink" className="riser-surface-ink">
  <h2 className="riser-h2">Your next event</h2>
  <Card>…a ticket, on paper…</Card>
</Card>
```

A default Card inside an ink or accent one is paper again (v1.34.0): its text, labels,
rules, inputs, buttons and focus rings are the ones it has on the page. It used to keep
the ink surface's and drew them on its own paper ground: paper text on paper, an input
with no visible edge. riser.events' dashboard kept its ticket view off a Card for that.
The same holds for what sits on an accent Card inside an ink one, which drew a secondary
button in paper on the orange. A surface now sets every value it draws with, so one sits
inside another without either reading the other's. `base.css` holds the three, under
"Surfaces".

## SectionLabel

```ts
index?:  string        // "01", rendered before an em dash
ruled?:  boolean       // hairline under the label
accent?: boolean       // index in orange — only when this section holds the view's orange
as?:     'div' | 'h2' | 'h3'
```

New, but not invented: it is the brief's stated organising device ("a small mono label
above each section, `01 — CORE`") which neither codebase had a component for.

## StatusBadge — E+P

```ts
tone?:    'live' | 'neutral' | 'done' | 'stopped'   // default 'neutral'
boxed?:   boolean      // for ink surfaces
onImage?: boolean      // ink block behind, for badges over photography
```

Exports `CAMPAIGN_STATUS`, `CAMPAIGN_STATUS_TONE`, `DELIVERY_STATUS_TONE`,
`campaignStatus(n)`, `deliveryStatus(n)` — RiserAdmin's numeric enums mapped once, so screens
stop re-deriving them.

The campaign-progress endpoint is the exception: it reports `campaignStatus` as the enum
**name** ("Running", "Completed") where every other payload sends the integer. Use
`campaignStatusFromName(name)` to map it back, and `TERMINAL_CAMPAIGN_STATUS_NAMES` to decide
when a campaign will never change again and polling can stop.

`CAMPAIGN_STATUS.SAVED` (6) is the status a campaign must reach before it can run — with
`SCHEDULED`, the only two the server accepts. Gate a Run action on those two and nothing else.

Events used `rounded-full` pills; Promo had a commented-out six-shade grey ramp in
`globals.css`. Six greys are indistinguishable at 11px, and the brand has one signal
colour, so state is a mono caps label over a 2px rule and only `live` spends the orange.

## StatCard — E `PublicReUseableComponents` + P upload statistics, WelcomeBanner

```ts
label: string
value: ReactNode
note?: ReactNode
live?: boolean          // figure in orange; only on views with no primary action
tone?: 'paper' | 'ink'
```

Events put every figure beside a 40px icon in a tinted rounded tile, which the brief rules
out twice — icons are never boxed in a tinted tile, and never decorative beside a heading.
The label carries the meaning.

`action` (v1.32.0) is a Button under the figure, for the one thing the figure invites: Buy
credits under a balance. It sits at the foot of the card, so a row of cards with and
without one keeps its figures on one line.

## PageHeader — P dashboard (v1.32.0)

```ts
title: ReactNode
back?: ReactNode        // a link to where the page came from, above the title
label?: string          // mono caps above the title: "Overview"
status?: ReactNode      // a StatusBadge beside the title, on a page about one record
count?: string          // "8 campaigns", under the title (rule 6)
actions?: ReactNode     // Buttons, the one that commits last
children?: ReactNode    // said once under the header: a Notice
```

Promo's screens had no header. A page began with whichever panel came first, and the
button that creates a record sat in a row of its own between two panels: on the campaigns
screen, below a detail card, five figures and a ten-row grid. A page's own action is where
the page starts.

Bare on the page ground, on the measure: `className="riser-measure riser-page"` when it
is the first block. Not a Card. Below 500px the actions take the page's width under the
title and share it.

## Meter / BarChart / LineChart / Legend — P dashboard (v1.32.0), E organiser's Sales page (v1.37.0)

```ts
type ChartTone = 'solid' | 'soft' | 'hollow' | 'open'

// Meter
label: string                 // the accessible name, never drawn
value?: number; max?: number  // one solid fill; max defaults to 100
segments?: {label, value, tone?}[]   // the parts of a whole, side by side
size?: 'sm' | 'md'            // 4px in a list row, 8px otherwise
legend?: boolean              // each segment's figure and share under the bar
placeholder?: boolean         // an empty dashed track: nothing to report yet
formatValue?: (n) => string

// BarChart
title: string                 // the accessible name; draw the visible heading yourself
series: {key, label, tone?}[]
data: {label, values: Record<key, number>}[]
periodLabel?: string          // the readout's heading until a column is chosen
tickEvery?: number            // label every nth column; defaults to five labels at most
formatValue?: (n) => string
emptyMessage?: string

// LineChart (v1.37.0)
title: string                 // the accessible name; draw the visible heading yourself
series: {key, label, tone?: 'solid' | 'soft', dashed?}[]     // dashed: a projection
data: {label, values: Record<key, number | null>}[]          // zero or more; null breaks the line
marks?: {index, label}[]      // what happened on a day: "Shared on Instagram"
periodLabel?: string          // the readout's heading until a point is chosen; default 'Latest'
tickEvery?: number            // as BarChart's
formatValue?: (n) => string
emptyMessage?: string

// Legend
items: {label, tone?, value?, note?}[]
stacked?: boolean             // one a line, figures right
```

Neither codebase had a chart or a chart library, and these are not one. They are the
system's own hairlines, mono labels and two fills, given a length. Promo showed a
campaign's deliveries as five bare figures, which gives the numbers and leaves the
proportion to arithmetic.

The four tones are how a series is told apart, because the identity has one signal colour
and a chart does not get to spend it: `solid` is an ink fill, `soft` a slate fill,
`hollow` an ink outline, `open` a dashed outline (dashed marks measurement, rule 4, and
something still to be measured is that). A failed delivery is `hollow`, not the error red:
it is a count, not a broken field.

A `BarChart` has no tooltip (rule 12). The legend under the plot is the readout: the
period's totals, then a column's figures once it is pointed at, touched or reached with
the arrow keys. A column is far narrower than a 44px control, so the plot is the touch
target and the nearest column answers. The figures are also a table for assistive
technology. Its columns are flex items, not SVG, so thirty of them stay crisp on a 375px
phone at about 8px each.

A `LineChart` (v1.37.0) is a running figure over time: tickets sold so far, day by day. It
is `BarChart`'s frame with a line in it, so it is read and chosen the same way, but its
readout opens on each series' last value, under "Latest", because a running figure does not
add up. A null breaks the line; it reads "–" on screen and "No value" to a screen reader. A
`dashed` series takes the `open` swatch. A mark is a small tick under its point, and its name
is read when that point is chosen.

**One axis a chart.** Two measures, such as tickets and money, are two charts, never two
axes on one: where the lines cross would be the scales' doing and mean nothing.

**Charts of the same days stack** (v1.37.0). Wrap them in `riser-chart-stack` and their
plots share both edges, so a day's point is over that day's column:

```tsx
<div className="riser-chart-stack">
  <LineChart title="Tickets sold" … />
  <BarChart title="Tickets a day" … />
</div>
```

Each chart is a direct child, with the same number of points and the same `tickEvery`. One
wrapped in a `div` keeps its own axis, so put a heading in the stack beside the charts, not
around one; any other child takes the full width. Add no margin between them. A browser
without subgrid gives each chart its own axis. Measured from 320 to 1280px wide, a point is
within 2px of the middle of its column up to 120 days (1.1px up to 30; the worst, 1.89px, is
120 days at 959px). At 400 days it can be about 3px off, at 320 and 1280px, because browsers
round each column's width.

**The labels under a plot** follow one rule in both charts (v1.37.0): every nth place is
labelled, the first always, and a label with less than a full interval after it is left out.
BarChart leaves out a last label that has less than a full interval after it. A label must
fit inside its interval: with a small `tickEvery` one that does not runs into the next, and
from thirty places the last is cut at the row's end. Keep labels short, like "27 Nov": at
320px five have about 53px each. A LineChart's label is centred under its point where there
is room, and in a stack so is a BarChart's; outside one, a BarChart's starts at its column.

**Many columns** (v1.37.0). A chart never outgrows its box: the gap between columns closes
first. At 320px it starts to close past about 90 columns and is gone by about 265, where the
columns read as one shape. A column is at least 1px wide. Up to 400 is tested. The box needs
padding of its own, as `Card` gives: in a scrolling box with none, a `BarChart` of 200 columns
or more can add 2 to 3px of scroll, and one of 66 or more can add 1px at some widths.

**Choosing a point never changes the height of a `LineChart` with marks** (v1.37.0). Its readout
is always as tall as its tallest reading at that width, so where a mark's name wraps, as on a
phone, there is room held under the figures at rest, and none where every reading fits one
line. No name is cut. A chart with no marks is as tall as what it says.

A chart's readout is announced whole when the chosen place changes (v1.37.0), so a figure
that repeats from one day to the next is still read with its day.

A `Meter` segment with a value is never thinner than 2px, so one failure in ten thousand
is still drawn. `placeholder` is not a zero: a zero is a solid track with no fill.

## Field / Input / Textarea / Select / SearchInput / Checkbox — E `CreateUpdateFormComponents`

```ts
// Field
label: string; htmlFor?: string; required?: boolean
error?: string; hint?: string; full?: boolean

// Input     extends InputHTMLAttributes  + data?: boolean   (mono, tabular figures)
// Textarea  extends TextareaHTMLAttributes
// Select    extends SelectHTMLAttributes
//   options: {value, label, group?}[]; placeholder?: string
//   group: consecutive options sharing one sit under a native <optgroup> heading,
//          e.g. "Common" then "All countries" (v1.25.0)
//   addOptionLabel?: string; onAddOption?: () => void      // Promo's "+ Add Audience"
// SearchInput extends InputHTMLAttributes + icon?: ReactNode
// Checkbox  extends InputHTMLAttributes                     // square, ink fill when checked
```

Two changes from what shipped: labels are mono caps rather than 14px Inter in grey, and
`error` carries real text — Events rendered the literal string `"Required"` for every
error whatever went wrong. The `theme: '1' | '2'` prop on `CUFPhoneNumberInputGroup`
(underline fields vs bordered-plus-radius) is gone; there is one control treatment.

## Filter — E `components/Filter.tsx`

```ts
items: {id, value, disabled?, note?}[]
selectedId: string
onChange: (id: string) => void
label?: string
allLabel?: string | null     // default 'All'
align?: 'left' | 'right'
block?: boolean              // fill the width it is given, like Button's block
```

Promo built the same control inline inside DataGrid. DataGrid now renders this one.

An item with `disabled` (v1.32.0) is listed and cannot be chosen, with `note` beside it in
the label style: a channel that is "Coming soon". It is not a button, so it takes no focus
and no hover; it is there so the reader sees it exists.

## DataGrid — E `components/ui/DataGrid/DataGrid.tsx` (canonical)

```ts
title: string                // '' with searchable={false} and no filter: no header (a form section titles it)
columns: ColumnConfig[]
data: any[]
pageSize?: number            // default 10
showPagination?: boolean     // the server pages: the parent holds one page and slices
paginate?: boolean           // the grid pages the rows it is given (v1.32.0)
totalCount?: number          // total in the database, not in `data`
countNoun?: [string, string] // ['campaign', 'campaigns'] → "24 CAMPAIGNS" under the title; default results
activePageNumber?: number    // 1-indexed
onPageChange?: (pageIndex: number) => void
emptyMessage?: string
searchable?: boolean         // default true
searchPlaceholder?: string
filterOptions?: FilterOption[]
filterKey?: string           // default 'filterId'
filterLabel?: string
activeId?: string
onRowClick?: (row: any) => void      // falls back to row.baseUrl
notice?: ReactNode                   // ← the Promo difference
stack?: 'sm' | 'md'                  // stacked records below 500px (default) or 768px (rows of controls)
renderRecord?: (row) => ReactNode    // how a row is drawn once stacked (v1.32.0)
// v1.37.0
onQueryChange?: (query: DataGridQuery) => void   // the caller's server answers search, filter and sort
defaultSort?: { key: string; direction: 'asc' | 'desc' }   // in force before a header is pressed
controls?: ReactNode                 // the caller's own, before the filter and the search field
busy?: boolean                       // aria-busy while a page loads; the rows stay drawn
failed?: boolean                     // the read for the current query failed, and `notice` says so
formatCount?: (count: number) => string   // how the count is written; default count.toLocaleString()
openId?: string | null               // the open row's id; the caller holds it
onOpenChange?: (id: string | null) => void
renderOpen?: (row) => ReactNode      // what a row opens to show, under itself
openLabel?: (row) => string          // its button's name: "Order R-1042"; default "Details"
```

```ts
interface ColumnConfig {
  label: string
  key: string
  render?: (value: any, row: any) => ReactNode
  sortable?: boolean                   // the header is one button: ascending, descending, off
  sortFirst?: 'asc' | 'desc'           // what a first press gives; default 'asc' (v1.37.0)
  data?: boolean                       // mono, tabular figures
  responsive?: { breakpoint: number; width: number }[]
}

interface DataGridQuery {
  search: string                       // trimmed; '' when nothing is searched for
  filterId: string                     // the chosen filter's id, or ALL
  sortKey: string | null
  sortDirection: 'asc' | 'desc' | null // null with sortKey
}
```

`responsive` behaves like CSS `min-width`: each entry applies from that width upward, and
`width: 0` hides the column. A column with no `responsive` array is hidden at every width.
The algorithm is Events', unchanged and exported as `getColumnWidth` — it is not styling,
it decides which columns exist.

Promo's copy was identical except that it fetched the current user's team membership
inside the component and rendered an "Operating as a {organizer} Team Member" banner. That
is now `notice`, and the fetching belongs to the screen.

Below 500px the grid becomes stacked records, each cell labelled by its column through
`data-label`.

`renderRecord` (v1.32.0) replaces those labelled cells with whatever it returns: the
record's name first, its status beside it, what matters under that, its actions last. A
column of label and value pairs reads as a form, and Promo's campaign row on a phone was a
name and a View button with everything else hidden. The table above the breakpoint is
unchanged, and a record is still a row between hairlines, not a box.

`paginate` (v1.32.0) is for rows that are all in the browser. Pass every row: search, the
filter and sorting act on all of them, then the grid shows one page and counts what
matched. `showPagination` is for a list the server pages, where the grid only ever holds
one page, so its search and sort can only reach that page. Promo's campaigns grid did
exactly that: five rows held, the whole list counted, and a search that looked through the
five. A sortable column on a server-paged grid has the same fault: leave it unsortable, or
give the grid `onQueryChange`.
Two numbers now sort as numbers.

With `showPagination` the count sits on its own line under the title as a label with its
noun, "24 CAMPAIGNS", never a bare number beside the title (v1.29.10). Pass `countNoun`;
a grid without one counts results.

`onQueryChange` (v1.37.0) hands search, the filter and sorting to the caller's server. The
grid then draws `data` as given and reports what was asked: a search 300ms after the last
key, a filter or a sort at once, taking a search still waiting with it. It does not report
on mount, nor the same query twice. Use it with `showPagination`, not `paginate`. Going
back to page one on a new query is the caller's, because the caller holds the page: the
grid does not call `onPageChange` for it. With `data` empty the grid says `No results for
"…"` while something is typed, and `emptyMessage` otherwise. While a new search is waiting
for its answer that text can name a search the server has not answered yet. `busy` marks
an empty grid as busy too but keeps its message, so show a loading state of your own
before the first answer. Answers can arrive out of order: ignore one older than the latest
query.

`failed` (v1.37.0) is for a read that did not come back. The page says so itself, in `notice`
with its own Try again, and passes `failed` until a read succeeds. With `data` empty the
grid then draws neither `No results for "…"` nor `emptyMessage`, which nobody knows to be
true, and nothing in their place. The title, the controls and the search field stay, and
rows it is given are drawn as ever.

A grid drawn on the server passes `formatCount` (v1.37.0), a formatter that does not depend
on the runtime's locale. Without one the count is `count.toLocaleString()`: the server writes
"1,234", a browser in German "1.234", and React fails to hydrate the page.

`defaultSort` is read once, when the grid mounts. It only says which order is in force;
with `onQueryChange` the first page must already come in it. A third press on a header
sorts by nothing (`sortKey: null`), and the server chooses that order. Give the default's
column a `sortFirst` of the same direction, or its first press goes straight to unsorted.
A stacked grid has no headers, so a phone sorts only if `controls` offers it. The grid
keeps its own search and sort, so a page that swaps its columns for another view gives the
grid a `key` per view.

`renderOpen` (v1.37.0) opens a row in place under itself (rule 12). Each row ends in a button
named by `openLabel`: 28px in a table row, 44px at the record's top right once the rows have
stacked. The caller holds which row is open, so one is open at a time and every row needs an
`id`. `renderOpen` is called for the open row, and for one still closing, never for the rest,
so a detail can be fetched when its panel mounts. `onRowClick` still answers a press on the
rest of the row, never one on the button or in the panel.

```tsx
<DataGrid
  title="Orders" columns={columns} data={page.items}
  showPagination pageSize={25} totalCount={page.total}
  activePageNumber={pageNumber} onPageChange={setPageNumber}
  onQueryChange={(next) => { setQuery(next); setPageNumber(1); }}
  defaultSort={{ key: 'ordered', direction: 'desc' }} busy={loading}
  openId={openId} onOpenChange={setOpenId}
  renderOpen={(order) => <OrderDetail id={order.id} />}
  openLabel={(order) => `Order ${order.reference}`}
/>
```

## Pagination — E `components/ui/Pagination.tsx`

```ts
currentPage: number
totalPages: number
onPageChange: (page: number) => void
showEdges?: boolean     // first/last jumps — default true
windowSize?: number     // default 3, as Events had it
```

For paginated card lists. Grids use DataGrid's own pagination. The row is right-aligned
under the list, since it has no Prev and Next to spread between as DataGrid's does; on a
phone it centres (v1.29.9).

## Segmented — E home page switch, dashboard (v1.35.0)

```ts
label: string                  // what the row chooses between, for a screen reader
items: { label: ReactNode; href?: string; current?: boolean; onSelect?: () => void }[]
tone?: 'paper' | 'ink'         // default 'paper'
fill?: boolean                 // items share the row's width equally — default false
as?: ElementType               // your router's Link, for items with an href — default 'a'
className?: string
```

Two or three choices that should all be in view, one of them current: the home page's
Find events and Sell tickets, a dashboard's views. Not `Filter`, which folds a long list
into a menu, and not tabs: an item may be a page of its own. An item with `href` is a
link and one without is a button that calls `onSelect`. When every item is a link the
row is a `nav` and the current one carries `aria-current="page"`; otherwise it is a
labelled group and the current button is `aria-pressed`. It holds no state, so a server
component can draw it.

```tsx
<Segmented
  as={Link}
  label="Riser"
  items={[
    { label: 'Find events', href: '/', current: true },
    { label: 'Sell tickets', href: '/sell' },
  ]}
/>
```

The items touch and share their rules, 44px tall. Without `fill` each is as wide as its
words and 168px at least; with it the row takes its container's width and the items split
it. The current item is filled, ink on paper and paper on ink, as Button's `ink` and
`paper`; the others are `secondary`'s hairline box. `tone="ink"` sets the on-ink values on
the row itself, so it reads right with or without a `riser-surface-ink` around it. No
orange.

## DetailView — E+P (identical contracts)

```ts
title: ReactNode
data: any
fields: DetailField[]        // {label, key, render?, data?}
actions?: ReactNode
bottomActions?: ReactNode
status?: number              // deprecated — see below
```

`status` reproduces Promo's rule that when no `bottomActions` are given and `status === 1`
(Draft), the header actions repeat in the footer. Kept for compatibility; pass
`bottomActions` explicitly in new screens. A numeric domain status leaking into a
presentational component is part of why the two copies drifted.

## DetailForm — P `components/DetailForm/DetailForm.tsx` (canonical — the richer one)

```ts
title: ReactNode
data: any
fields: FormField[]
onSubmit: (data: any) => void
onCancel: () => void
onChangeField?: (key: string, value: any, next: any) => void
submitLabel?: string        // default 'Save'
cancelLabel?: string        // default 'Cancel'
errors?: Record<string, string>
notice?: ReactNode          // above the buttons (v1.33.0)
```

```ts
interface FormField {
  label: string
  key: string
  type?: 'text' | 'textarea' | 'number' | 'select' | 'date' | 'datetime-local' | 'email' | 'tel'
  placeholder?: string
  required?: boolean
  disabled?: boolean | ((data: any) => boolean)
  options?: {value, label}[]
  hint?: string
  full?: boolean
  addOptionLabel?: string
  onAddOption?: () => void
  render?: (field, value, onChange, data) => ReactNode
}
```

Two things are lifted out of the component. Promo hard-coded which sentinel belonged to
which key (`audienceId → __ADD_AUDIENCE__`) and called `router.push` itself; that is
`onAddOption`, so the screen owns navigation. Promo also reset `parentAudienceId` whenever
`audienceType` changed away from `DERIVED` — audience-model logic inside a form renderer;
use `onChangeField`.

`onChangeField` is called once per change, from the change handler, after the form has set
its own state (v1.32.1), so the screen may set state in it: a name that follows the chosen
item until someone types in it, a field cleared when another changes. It used to run inside
the form's state updater, which React may call while it renders and twice under StrictMode:
a screen that set state there got "Cannot update a component while rendering a different
component" and heard each change more than once. A screen that deferred its handler to get
round that (RiserEvents' `/subdomains` used `queueMicrotask`) can call it directly.

`notice` is drawn above the buttons, for what stops a save (v1.33.0): a screen's list of the
fields to fix, as links to them, and a save that failed, each an error `Notice`. A field's
own message still goes through `errors`. A notice that renders nothing leaves no gap, so a
screen can pass its list whether or not anything is wrong. RiserEvents' `/subdomains` was the
one form there with nowhere above its buttons for either.

## Expander — E user dashboard (profile form, change password, a row's tickets)

```ts
open: boolean; id?: string; children: ReactNode
scrollIntoView?: boolean         // default true: once open, scroll the panel into view if it is not
onClosed?: () => void            // after the close transition, for a caller that resets on close
className?: string
```

The region rule 12 puts a form in instead of a dialog. It grows from nothing to its
content's height (`grid-template-rows: 0fr → 1fr`, 200ms, the firm ease-out), the content
rises 8px as it opens, and closed it is inert and hidden from assistive technology but
still mounted. The control is the caller's: a `Button` with `aria-expanded={open}` and
`aria-controls={id}`, wherever the layout wants it.

```tsx
<Button variant="ink" aria-expanded={open} aria-controls="profile-form" onClick={() => setOpen(!open)}>
  Edit profile
</Button>
<Expander id="profile-form" open={open}>
  <Card>…fields, then <FormActions primary={…} secondary={…} />…</Card>
</Expander>
```

Nest one for a second step — Change password under the profile form — rather than
reaching for a dialog. A dropdown inside the panel is clipped while the panel is moving
and free once it has settled. The content carries its own spacing above (a margin-top
on the Card, say); the region adds none, so a closed one takes no room.

One that is open when it is first drawn is the same as one that was opened (v1.34.0):
settled, so nothing rises, the page does not scroll to it and nothing is clipped. It used
to stay as if it were still opening. The panel is released when its transition ends, and
a first draw runs none, so the panel kept `overflow: hidden` for good and cut off a focus
ring at its edge or a dropdown opening past it, until it had been closed and opened once.

A closed one holds what it hides (v1.34.0). The hidden text inside it, a required field's
"(required)" or an icon's name, was laid out against the page, so a closed Expander at
the foot of a page made the page as long as the form inside it. With thirty required
fields in it, that measured 2189px of page on a 740px phone, for a panel that drew
nothing.

## Modal / ConfirmModal / LoadingModal — E `ConfirmationModal` + P `ConfirmModal`

Rule 12: a Modal is a `ConfirmModal`, for an action that destroys or cannot be undone, or
a `LoadingModal`, for a wait the page must not be touched during. Anything else that was
a dialog is an `Expander`. The checker reports `<Modal>` in app code, and any hand-rolled
class named modal; a genuine critical interruption that is neither is waived at the site
with `riser-check-allow modal — <reason>`.

```ts
// Modal
isOpen: boolean; title: ReactNode; children?: ReactNode
onClose?: () => void; actions?: ReactNode
wide?: boolean; dismissible?: boolean     // Escape + overlay click, default true

// ConfirmModal
isOpen, title, message, submessage?, onConfirm, onCancel
confirmText?, cancelText?          // Events' names
confirmLabel?, cancelLabel?        // Promo's names, accepted as aliases
confirmVariant?: ButtonVariant     // default 'ink'
destructive?: boolean              // deprecated: pass confirmVariant="danger"

// LoadingModal
isOpen, title, message?
```

Promo's confirm dialog had a gradient background, a 20–24px radius, a coloured shadow, a
150px logo and a springy `cubic-bezier(0.175, 0.885, 0.32, 1.275)` entrance. All four are
out: square, flat paper, firm ease-out, no bounce.

The confirm button defaults to `ink`, not the orange. A confirmation inherits the tone of
the action it confirms (rule 2): `danger` to destroy, `primary` only where the thing being
confirmed is itself the commercial action. One orange serving both "Yes, Publish" and
"Yes, Delete" tells the reader nothing about which they are about to do.

## Loader / LoadingScreen / Skeleton — E+P

```ts
// Loader        variant?: 'full' | 'mono' | 'on-ink'   // default 'full'
//               size?: number                          // px, default 64
//               label?: string                         // default 'Loading'
// LoadingScreen text?: string        // mono caps under the bars
//               onInk?: boolean      // maps to the loader's 'on-ink' variant
//               size?: number
//               overlay?: boolean    // cover the viewport; centred, no logo
// Skeleton      variant?: 'text' | 'title' | 'media' | 'flyer'; width?: string
```

Four bars rising in sequence on the mark's 10-unit shear, the last one orange, over the
mark's baseline rule. Both codebases used a rotating ring; nothing in this identity
rotates.

The geometry is taken from `assets/logo/riser-mark-primary.svg` rather than approximated:
16-unit bars on 8-unit gaps, each cut on the same shear, a 5-unit stage rule below the
baseline, on the mark's 88 x 84 box. `size` sets the height of the mark in px and
everything else scales from it, so the loader stays in register with the logo at any size.

`variant`:

- `full` — the mark's own colours, ink bars with the orange fourth. The default.
- `mono` — every bar and the stage inherit `currentColor`, for use inside a filled button
  where the orange would disappear into the background.
- `on-ink` — paper bars keeping the orange fourth, for ink surfaces.

Motion is the brand's: each bar travels `--rise-distance` upward, `--stagger-step` between
siblings, on `--ease-out`. The animation is dropped under `prefers-reduced-motion` and the
bars rest at full height. Skeletons pulse in opacity — Promo's 1000px shimmer sweep is
gone, since nothing travels across a surface.

A skeleton is the shape of what replaces it: `media` is a photograph's 3:2 frame and
`flyer` a flyer's 4:5 one (v1.34.0), as `EventCard` frames them.

## Notice — P (DataGrid banner + credit screen, deduplicated)

```ts
tone?: 'neutral' | 'attention' | 'ink'
icon?: ReactNode
```

Promo rendered the same team-member string in two places with two sets of inline classes,
both using a filled warning icon in `--notification-error-bg` — a red that is not in the
palette. One component, a 2px leading rule.

## NotificationStack — E `components/ui/NotificationSlider.tsx`

```ts
notifications: NotificationItem[]    // {id, type, header, message, note?, duration?}
onDismiss: (id: string) => void
closeIcon?: ReactNode
```

Presentational only — keep `useNotificationStore` in the app. Both codebases carried a
four-colour notification palette in `globals.css` (green / red / light blue / orange fills
with black or white text): four colours the brand does not have. Notifications are ink
blocks with a 2px leading rule, and only warning and error spend the orange, because those
are the two that must be noticed.

## Navbar — E `NavbarClient` + P `Navbar`

```ts
logo: ReactNode
onMenuClick?: () => void
menuIcon?: ReactNode
context?: ReactNode        // Promo's "as {organizer}" — mono caps, hidden below 768px
children?: ReactNode
tone?: 'paper' | 'ink'
variant?: 'bar' | 'floating'   // default 'bar': stuck to the top. 'floating' is fixed from 960px, a bar below
```

Both shipped a floating pill: `position: fixed`, `calc(100% − 6rem)` wide, 4px radius,
`backdrop-filter: blur(10px)`, `box-shadow: 0 4px 30px rgba(0,0,0,0.1)`. Flat, square and
hairline-ruled means a bar that sits on the page. The logo moves centre to left, because
left-aligned is the layout rule.

**A jump stops under the navbar** (v1.34.0). The navbar covers the top of the page at
every width, fixed when it floats and stuck to the top when it is a bar, so the package
pads the page's scrolling for whichever navbar the page has. An in-page link
(`<a href="#tickets">`), `scrollIntoView` and the browser's own scroll to a focused field
all stop their target one gap, `--space-5`, under the bar, where they used to stop it at
the top of the screen, behind the bar. `scrollIntoView({ block: 'center' })` centres in
the room under the bar. A page with no navbar is not padded.

So nothing in an app clears the navbar for a jump: no `scroll-margin-top`, and no
measuring the bar in JavaScript. An app could not write the first from the navbar's
height, since the checker reports `var(--navbar-height)` outside the package (rule 14),
so riser.events guessed it (`6rem` on its home page's anchors) and did the second twice,
for its forms' checks and for the links at the top of its dashboard. **An app that has
either deletes it when it takes this version**: a `scroll-margin-top` is counted on top
of the package's padding, and the target stops that much too low. The checker reports a
`scroll-margin` or `scroll-padding` at the top under rule 14; one that clears something
else is waived with `riser-check-allow jump — <reason>`.

The padding is off while the focus is inside a stuck bar, or the browser would scroll
the page each time a control in the bar took the focus. An in-page link therefore
belongs in the page: one in a stuck bar stops its target behind the bar.

## Drawer / DrawerSection / DrawerLink — E `SidebarShell` + `SidebarSection` + `SidebarLink`

```ts
// Drawer        isOpen, onClose, logo?, closeIcon?, tone?: 'paper' | 'ink'
// DrawerSection title?: string
// DrawerLink    href, active?, onClick?, as?: ElementType    // pass your router's Link
```

Promo's Sidebar is the same drawer with a different link list; the list is content and
stays in the app. Active links carry a 2px orange rule on the leading edge.

## EventCard / EventCardSkeleton — E `components/ui/EventCard.tsx`

```ts
id: string
title: string
image?: string | null        // resolved URL
media?: 'photo' | 'flyer'    // what the image is; default 'photo'. EventCardSkeleton takes it too
date?: string                // already formatted
location?: string            // already resolved
price?: string               // already formatted
description?: string
features?: string[]
variant?: 'event' | 'organizer' | 'brand'
status?: { label: string; tone: StatusTone }
detail?: boolean             // was showDetails
action?: ReactNode           // footer; no interactive element when onClick is set
onClick?: (id: string) => void   // makes the card a control: focusable, Enter/Space
label?: string               // accessible name for that control; defaults to title
save?: { saved: boolean; onToggle: () => void; label: string }   // a save toggle on the image's corner
className?: string           // on the outermost element: the wrapper when save is set
```

**A card with `onClick` is a control.** It carries `role="button"`, `tabIndex={0}` and
an Enter/Space handler as of v1.21.0, and takes the base layer's focus ring. Before
that it was an `<article>` with a click handler and no keyboard path at all — mouse
and touch only — which RiserApp hit when this replaced a local card that had been a
real `<button>`. `action` and `onClick` stay mutually exclusive: `action` is the footer
for a card that is *not* itself the link, and an interactive element there would nest a
control inside a control. Non-interactive footer content — a row of figures, say — is
fine.

The prop surface had grown to 24, five of which were whole unfiltered collections
(`allTickets`, `allCities`, `allCountries`, `allLocations`, `allEventFeatures`) that the
card joined itself in three `useEffect`s — a presentational component doing data joins on
every render. It takes resolved strings now; do the joins in the screen or the loader.
`cardType`, `isDashboard`, `status`, `showDetails` and `showSharing` collapse into
`variant`, `status` and `detail`.

**`media` says what the image is, and the card frames it** (v1.34.0). A `photo`, the
default, is cropped to fill a 3:2 frame. A `flyer` is artwork with words on it, so it is
drawn whole in a 4:5 frame, the shape flyers are made in; one of another shape sits
inside the frame on the frame's ground. `EventCardSkeleton` takes the same prop, so a
loading grid is the shape of the cards that replace it.

```tsx
<EventCard media="flyer" id={event.id} title={event.title} image={event.flyer} />
<EventCardSkeleton media="flyer" />
```

riser.events draws every flyer whole. Its dashboard did it from a page stylesheet that
reached into the card and the skeleton by their class names, which is the package's
markup and not the app's to style.

A row of cards that scrolls sideways needs nothing from the app (v1.34.0). See `Fact`.

**`save` puts a save toggle beside the card, never in it** (v1.36.0). riser.events' picks
are cards that open their event and needed a Save as well, and a card that is a control
cannot hold another. With `save`, the card is drawn in a wrapper: the article as before,
then the toggle as its sibling, a 44px square on the image's top-right corner, as the
badge sits on its top-left. Tab reaches the card and then its toggle; pressing the toggle
never opens the card. It is paper with Lucide `Bookmark`, and ink with `BookmarkCheck`
once saved: icons are never filled, so the ground changes, not the glyph. It says its
state with `aria-pressed`, so `label` is the same words either way, and nothing moves
when it changes. The wrapper is what a grid or a row places, so `className` goes on it;
a page rule that named the card as its row's child (`.row > .riser-event-card`) names
the wrapper's child once the card takes `save`. A long badge wraps, and stops at the
toggle (v1.36.1).

```tsx
<EventCard
  media="flyer" id={event.id} title={event.title} image={event.flyer}
  onClick={open}
  save={{ saved, onToggle: toggleSaved, label: `Save ${event.title}` }}
/>
```

## TicketCard — E `OrganizerTicketCard` + `TicketsList`

```ts
name, price, type?, description?
priceNote?: string                 // under the price: "incl. $0.70 fee"
salesWindow?: string               // formatted; drawn as a `when` Fact, "On sale …"
status?: { label, tone }
spec?: { label, value }[]         // quantity, order limits, sales window — mono, dashed rule
flags?: string[]                   // refundable, service charge
mode?: 'organizer' | 'buyer'
layout?: 'card' | 'row'           // default 'card'
quantity?, onQuantityChange?, maxQuantity?
minQuantity?                       // the fewest a buyer takes when they take any; 0 is always allowed
action?: ReactNode                 // card layout only
```

The organiser card labelled every row with an emoji — 💰 price, 📦 quantity, 🛒 order
limit, 📅 sales period, ↩️ refundable, 💳 service charge — and marked status with a "●"
bullet. The brief is explicit: no emoji, and Unicode symbols are not icons. Mono caps
labels do the work, which is also what makes the spec block scan as a spec block.

`layout="row"` (v1.30.0) is one ticket in a buyer's list inside a panel, the event page's
Tickets. It has no box of its own and a hairline between it and the next; the panel pads
it. Below 768px the name has a line to itself and the price and the quantity share the
next; from 768px all three share one. The last line is "More information", at the right,
44px to touch, which swaps to "Hide information" and an up chevron (rule 11: the icon
swaps, nothing rotates) and opens the description, the sales window and the flags in an
`Expander` under a dashed rule.

```tsx
<Card as="section" className="riser-measure riser-measure--bleed">
  <h2 className="riser-h2">Tickets</h2>
  {tickets.map((t) => (
    <TicketCard key={t.id} layout="row" mode="buyer" name={t.name} type="GA"
      price="$7.70" priceNote="incl. $0.70 fee" salesWindow={window}
      flags={['Up to 5 per order', 'No refunds']}
      quantity={picked[t.id] ?? 0} onQuantityChange={(n) => pick(t.id, n)} maxQuantity={5} />
  ))}
</Card>
```

The stepper's − and + are 44px touch areas drawn as 28px squares with Lucide's Minus and
Plus: they were text characters (rule 7) on 36px buttons (rule 8). It steps from 0 to
`minQuantity` and back, and stops at `maxQuantity`; a caller whose ticket has fewer left
than its minimum shows "Sold out" instead. A buyer ticket with no `onQuantityChange`
shows its `status` where the stepper would be: "On sale Fri 12 Sep, 9:00 AM", "Sales
ended", "Sold out". Never the `live` tone there: the page's orange is its Buy.

## Dropzone — P upload-audience screen

```ts
onFile: (file: File) => void
accept?: string              // default '.csv'
headline?: string
hint?: string                // the expected-columns line
fileName?: string | null
onReset?: () => void
processing?: boolean
disabled?: boolean
icon?: ReactNode
```

Recreated from the CSV upload, not invented: drag-and-drop or click, a dragging state, a
processing state, a named-file state with a reset. The original scaled the whole zone up
5% on drag; the dashed rule goes orange instead.

## EmptyState

```ts
label?: string        // mono caps above the headline
headline: string
body?: ReactNode
actions?: ReactNode
```

Replaces the bare `<p>Loading campaigns…</p>`, `<p>No brands found</p>` and
`<p>Error: {error}</p>` strings across Promo's screens, and Events' `ErrorScreen` /
`InfoScreen`, which were this block with a 400px logo on top.

## Logo — LogoLockup / LogoMark / LogoAppIcon

```ts
variant?: 'primary' | 'knockout' | 'mono-ink' | 'mono-paper'
width?: number         // clamped to the minimums: lockup 90, mark 20
title?: string
```

Geometry exactly as constructed. The SVGs reference Archivo as live text, so Archivo must
be loaded — `tokens/fonts.css` self-hosts it.

## Icon

```ts
as: LucideComponent
size?: 16 | 20 | 24
tone?: 'default' | 'secondary' | 'accent' | 'on-ink'
label?: string          // omit for decorative; those are hidden from assistive tech
```

A labelled icon is the glyph and its name as hidden text, side by side, with no box of
its own. `BrandMark` is the same. Hidden text is laid out against the nearest positioned
box above it, so inside a box you write that scrolls or clips (`overflow`) and is not
positioned, the names are laid out against the page and can widen it. Give that box
`position: relative`. `Fact`, `Field`, the charts and a closed `Expander` hold their own
hidden text (v1.34.0); an icon cannot, having no box to do it with.

## Fact

```ts
kind: 'when' | 'where' | 'tickets'
size?: 16 | 20         // 20 with body text, 16 beside small or mono text
href?: string          // renders the row as a link; the venue usually is one
label?: string | false  // renames it, e.g. "On sale"; false where the text already does
```

An event's date, venue and price, each with its fixed glyph — rule 13. The screen says
which fact it is; `Fact` picks the glyph, so the three never drift apart across screens.

```tsx
<Fact kind="when">Fri 12 Sep, 9:00 PM</Fact>
<Fact kind="where" href="/venues/limelight">Limelight, Belfast</Fact>
<Fact kind="tickets">£12 – £28</Fact>
<Fact kind="when" label="On sale" size={16}>{salesWindow}</Fact>
```

The icon sits on the baseline of the **first** line of text, and a second line hangs under
the text rather than under the icon. That is a two-column grid with `align-items:
baseline` plus a per-glyph optical drop: Lucide leaves a different amount of room under
each drawing inside its 24-unit box, and a replaced element's baseline is the bottom of
its box, so aligning the boxes leaves the ticket floating above a line the calendar sits
on. `EventCard` renders its date, location and price as Facts, so a card needs nothing.

Each fact carries its name as hidden text ("Venue: "), and holds it (v1.34.0): the fact
is positioned, so the name is laid out inside it. It used to be laid out against the
page. A row of event cards that scrolled sideways clipped the cards and not their facts'
names, which widened the page instead: 896px of page on a 360px phone in riser.events'
dashboard, until the row was given `position: relative` by hand. A `Field`'s
"(required)" and a chart's table of figures are held the same way.

A fact whose meaning is not one of the three keeps `Icon`: a stage time inside a schedule
is `Clock`, not a `when`. See `docs/ICONS.md`.

## Inline link — `riser-link` — P landing page + E privacy and terms

A class, not a component: a link inside a sentence is `<a className="riser-link">`, or the
router's `Link` with the class. Underlined at the hairline, the rule thickening on hover; the
colour stays the sentence's.

Base sets `a { color: inherit; text-decoration: none }` for the links components draw, so a
bare anchor in prose reads as plain text. That rule is unlayered, so no Tailwind `underline`
or colour utility can reach it; `riser-link` wins on specificity (v1.31.0).
