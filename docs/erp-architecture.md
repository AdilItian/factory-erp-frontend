# Factory ERP: design and architecture

## Purpose

A complete, clickable ERP prototype for a factory: raw material to delivered product, readable by
owners and stakeholders who are not technical. It runs on mock data today and is built so a real
backend can replace the mock one module at a time.

It is not tied to one product type. Categories (Ladies, Gents, Kids...), attributes (size, colour),
units, materials, recipes and production stages are all records that users edit through forms.
No screen contains product names or a fixed list of stages.

Not included: payroll, general ledger, tax filing.

## Approaches considered

| Approach | Result |
| --- | --- |
| Mock server behind the API client (chosen) | Services already call real URLs, so going live is configuration |
| Separate in-memory data per feature | Quick, but modules disagree and nothing can be traced |
| Build the real backend first | Slow, and freezes the design before owners have seen it |

## Layers

```
app/ (routes only)  ->  features/<name>/components  ->  features/<name>/api (queries, mutations)
                                                          -> features/<name>/api/service.js
                                                             -> lib/axios/api-client.js
                                                                -> real backend  OR  src/mocks
```

Rules:

1. `src/app` files only set metadata and render a feature page.
2. Components never import a service, axios or mock data. They use query and mutation hooks.
3. `service.js` is the only file in a feature that knows URLs, and takes them from `lib/api-endpoints.js`.
4. Nothing outside `lib/axios` imports from `src/mocks`, except the "Reset demo data" action.
5. Features do not reach into each other's components. Shared UI goes to `components/erp` or `components/charts`.

## Feature folder

```
features/<name>/
  api/service.js       HTTP calls
  api/queries.js       read hooks
  api/mutations.js     write hooks
  components/          screens and their parts (max 300 lines each)
  constants/           form schemas, field config, column and report definitions
  utils/               pure helpers
```

## How screens fit together

| Part | Where | What it does |
| --- | --- | --- |
| Shell | `components/layout` | Floating sidebar with "Add new" and the account menu, breadcrumbs, search |
| Quick view | `features/quick-view` | A record in a drawer over the current page, kept in the URL as `?view=entity:id` |
| Board | `components/erp/record-board.jsx` | Sales, work and purchase orders as columns by status, kept in the URL as `?layout=board` |
| Record page | `components/erp/detail-page.jsx` | Content on the left, summary and history beside it |
| Factory line | `features/overview/components/factory-line-panel.jsx` | Every open order at the step it is on now |

## Mock server (`src/mocks`)

| Folder | Role |
| --- | --- |
| `db/` | Small in-browser database, saved to localStorage |
| `domain/` | Business rules: stock, production, sales, purchasing, planning, analytics |
| `routes/` | Maps URLs to domain functions, one file per module |
| `seed/` | Master data plus a day-by-day simulation that creates six months of history |
| `tests/` | `npm test` (Node's test runner, no extra packages) |

The history is produced by running the same rules the screens use, so reports, stock and orders
always agree with each other.

## People, roles and handovers

- **People and roles:** 11 sample people in 6 roles (owner, manager, store keeper, sales, purchasing,
  accounts) live in `src/mocks/seed/organisation.js`. `src/lib/permissions.js` says which role may do
  what; components ask with `useCan()`. This only shapes the screens. A real backend must check
  permissions itself.
- **Material requests** (`features/material-requests`): a manager asks a store, the store issues the
  materials (which posts a MIN) or asks purchasing to buy what is missing, and the manager confirms.
  A work order cannot start while its request is still open.
- **Notifications** (`features/notifications`): the domain functions call `notify()` at each handover,
  so a message is a result of the work and never sent by a screen. Work waiting for someone stays under
  "Waiting for you" until it is done.
- **Guided demo** (`features/walkthrough`): follows one order through 15 steps. Its place is read from
  the records, so a step can be done by hand on the page or from the panel.
- **Two windows:** each browser window keeps its own person, and both share the same sample data. Work
  done in one appears in the other. This works within one browser only.

## Setup

- **Setup lists** (`features/setup`): brands, sizes, cities, taxes and the other simple lists are described
  as data in `constants/lists/`. The page, form, checks, filters and mock routes all come from that
  description, so a new list needs an entry there, one in `constants/setup-menu.js` and sample rows in
  `src/mocks/seed/setup.js`.
- **All setup** (`/dashboard/setup`): groups follow the Files tab of the system being replaced. `was` keeps
  each entry's old name, so search finds it. `src/mocks/tests/setup.test.js` checks none is missing.
- **Sizes and colours** are setup lists and also the choices of the item attributes. A change in one shows in
  the other.
- **Not connected yet:** items, customers and suppliers do not choose from the new lists. That comes with
  each of those modules.
- **One module at a time:** `CURRENT_MODULE` in `src/config/nav-config.js` names the only section the menu
  shows until someone turns the switch at the bottom of the menu off.

## Connecting a real backend

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_DATA_SOURCE` | `mock` (default) or `live` |
| `NEXT_PUBLIC_LIVE_MODULES` | While in `mock`, URL roots that go to the real backend, e.g. `items,stores` |
| `NEXT_PUBLIC_API_BASE_URL` | Backend address |

The backend must answer the URLs in `lib/api-endpoints.js` with the shapes the mock routes return.
`src/mocks/domain` is the reference for the expected rules. When every module is live, delete `src/mocks`.

## Main flow

```
Sales order -> confirm -> work order (from recipe) -> issue materials -> stages (from recipe)
  -> finished stock -> delivery -> invoice -> payment
Low stock or shortage -> purchase order -> goods received -> batch in raw store
```

Every step writes a stock movement and an activity entry, which is what makes tracing possible.

## Standards every record follows

1. **Enter once, reuse everywhere.** Items, suppliers, customers, units and stores are master data. Documents store only their ids, so names never drift apart.
2. **Stock changes only through a document**: receipt, issue, transfer, return, production, delivery, sale or adjustment. Each writes a stock movement with a reference back to that document.
3. **Every receipt and production run creates a batch.** Stock is used oldest batch first, so any batch can be traced to its supplier and to the customers who received it.
4. **Unique code, status and history** on every document. Statuses only move forward through allowed steps.
5. **Posted documents are not edited.** They are corrected with a return or an adjustment.
6. **Records in use cannot be deleted**; they are marked inactive.

Link chain: category → item → supplier → purchase order → batch → recipe → work order → finished batch → delivery → customer order → invoice → payment.
