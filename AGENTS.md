# Working on this project

Factory ERP front end. Read [docs/erp-architecture.md](./docs/erp-architecture.md) first: it has the
layers, the mock server and the business rules. [CLAUDE.md](./CLAUDE.md) has the enforced file, form
and theme rules.

## Stack

Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui on Base UI, TanStack Query and Table,
react-hook-form with zod, nuqs, zustand, Recharts. Lint and format with oxlint and oxfmt.

Base UI uses `render={<Link />}`, not `asChild`. For a link that looks like a button use `LinkButton`.

## Structure

```
src/
  app/              routes: metadata plus one feature page each
  features/<name>/  api/ (service, queries, mutations), components/, constants/, utils/
  components/erp/   shared ERP parts: lists, detail pages, form sheets, badges, stage track
  components/list/    search, filter drawer, active filter chips, paging bar
  components/charts/  column chart, bar list, mini columns
  components/ui/    shadcn primitives
  config/nav-config.js  the menu and which role sees each page
  lib/              endpoints, query keys, axios, formatting, access rules
  mocks/            the mock server (db, domain rules, routes, seed, tests)
  styles/themes/factory.css  colours, font and radius
```

## Common changes

**Add a list screen**
1. Add the URL to `lib/api-endpoints.js` and a key to `lib/query-keys.js`.
2. Create `features/<name>/api/service.js`, `queries.js`, `mutations.js`.
3. Build the page with `RecordList` or `EntityList`, and forms with `CrudFormSheet`.
4. Add the route in `app/dashboard`, and the menu entry with its `roles` in `config/nav-config.js`.
5. Until the backend has it, add a route in `mocks/routes` and the rules in `mocks/domain`.

**Add a report**: describe it in `features/reports/constants/report-catalog.js` and add its rows in
`mocks/domain/reports.js`. The table, chart, dates, totals, CSV and print come from the description.

**Add a dashboard figure or panel**: `features/overview/constants/key-figures.js`, or a panel in
`overview-panels.jsx` placed per role in `overview-page.jsx`.

**Link to a record**: use `RecordLink` with the entity name. Paths live in `lib/record-links.js`.
To open a record from a whole row, pass `entity` to `RecordList` or `RecordTable`, or use `RecordRow`.

**Add a quick view** (the drawer over a list): add the entity to `lib/quick-view.js` and its content to
`features/quick-view/components/order-views.jsx`. Entities without one open their own page.

**Add a board beside a list**: pass `board` to `EntityList`, built with `RecordBoard`. List only moves
that need nothing but a yes. Anything that needs quantities stays an action on the record.

**Make a wide row draggable with the mouse**: wrap it in `DragScroll` from `components/ui/drag-scroll.jsx`.

**Add a record page**: `DetailPage` with `facts(record)` for the summary and `entity` for its history.
Keep the facts in `<name>-facts.jsx`, so the page and the quick view show the same ones.

**Add to the "Add new" menu**: `features/quick-create/constants/new-records.js`.

**Change colours or the font**: `styles/themes/factory.css` and `components/themes/font.config.ts`.
Text sizes are set at the end of `styles/theme.css`.

**Show Projects or My tasks again**: move them from `HIDDEN_PAGES` into `NAV_SECTIONS`.

## Conventions

- Format amounts, quantities and dates with `lib/format-values.js`. The currency is set there once.
- A chart colour always means the same thing: see `lib/chart-colors.js`. Never plot two scales on one chart.
- Orange means "act here" or "you are here". It is never a warning: late or missing is red, with a word.
- Corners are 8px at most, set once in `styles/themes/factory.css`: `rounded-lg` for cards and pop-ups,
  `rounded-md` for controls and badges, `rounded-sm` for small marks. Only avatars, dots, switches and progress bars are round.
- No coloured or plain line down the left side of a card, row or menu item. Show state with words, a badge or
  a background.
- Lists inside a card or a drawer have no divider lines: use `space-y-*`, and `rounded-md` rows when they can be
  clicked. Only data tables keep row lines.
- The page background is one plain colour, never a gradient.
- Moving, cancelling or deleting a record always asks first, with `AlertModal`.
- Status colours come from `StatusBadge` and always show a word too.
- Any successful mutation refreshes all queries (`lib/query-client.ts`), because one action touches many records.
- Inside `src/mocks`, use relative imports ending in `.js` so `npm test` can run them in plain Node.
- Menu roles decide what is shown. They are not security: the backend must check permissions itself.
- Plain words on screen: "Recipe" not "BOM", "Station" not "work center".
- Icons come only from `@/components/icons`.

## Before you finish

```bash
npm test
npm run lint
npm run build
```
