# Factory ERP

A web ERP for a factory, from raw materials to delivered and paid orders. It works for any product
type: categories, sizes, colours, materials, recipes and factory stages are all records you edit.

It currently runs on sample data (a garments factory, amounts in PKR) kept in your browser, so the
whole system can be clicked through without a backend.

## Run it

Node 22 or newer.

```bash
npm install
cp env.example.txt .env.local
npm run dev
```

Open http://localhost:3000. It opens as the owner. Use your name at the bottom of the menu to switch to the
factory manager or store keeper, or to reset the sample data.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm test` | Checks the business rules (orders, stock, production, reports) |
| `npm run lint` / `npm run format` | Lint and format |
| `npm run build` then `npm start` | Production build |

## What is in it

| Area | Screens |
| --- | --- |
| Overview | Dashboard, order tracking, "Can we make it?", 13 reports, alerts, activity |
| Sales | Orders, customers, deliveries, outlet counter, outlet sales and returns |
| Production | Factory board, work orders, recipes, recipe templates, stations |
| Stock | Items, stock on hand, material planning, batches with tracing, movements |
| Goods in and out | Goods received, goods issued, transfers, supplier returns, gate passes |
| Purchasing | Purchase orders, suppliers |
| Money | Invoices, supplier bills, payments |
| Setup | Categories, sizes and colours, units, locations, stores, departments, factory map, users, roles |

Payroll, the general ledger and tax filing are not included.

## Connect a real backend

Screens already call real API URLs. A mock server answers them until you change these settings:

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_DATA_SOURCE` | `mock` (default) or `live` |
| `NEXT_PUBLIC_LIVE_MODULES` | While on `mock`, URL roots that already use the backend, e.g. `items,stores` |
| `NEXT_PUBLIC_API_BASE_URL` | Backend address |

See [docs/erp-architecture.md](./docs/erp-architecture.md) for how the code is organised and the
rules each record follows, and [AGENTS.md](./AGENTS.md) for coding conventions.

## Deploy

`Dockerfile` (Node) and `Dockerfile.bun` (Bun) build a standalone server. Set `BUILD_STANDALONE=true`.

Built on the MIT-licensed [next-shadcn-dashboard-starter](https://github.com/Kiranism/next-shadcn-dashboard-starter).
