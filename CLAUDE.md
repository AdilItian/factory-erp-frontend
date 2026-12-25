# CLAUDE.md

This is the Factory ERP front end: Next.js 16 + shadcn/ui, running on mock data until a backend is connected.

## Key References

- **[AGENTS.md](./AGENTS.md)** — Stack, folder structure, common changes and conventions
- **[docs/erp-architecture.md](./docs/erp-architecture.md)** — Layers, mock server, business rules, connecting a real backend
- **[docs/table-filters.md](./docs/table-filters.md)** — Search, filters and paging for every list

## File Convention

- **All new files must be `.js` or `.jsx`** — never `.ts` or `.tsx`. No type annotations. Existing TypeScript files are not to be converted unless explicitly asked.
- **300-line limit per `.jsx` file** — if a component exceeds 300 lines, split it into smaller sub-components before submitting. No `.jsx` file should ever be opened in a PR with more than 300 lines of code.

## TanStack Query Feature Structure

Every feature's API layer lives in `src/features/<feature-name>/api/`:

```
src/features/<feature-name>/api/
├── service.js     ← HTTP calls
├── queries.js     ← useQuery hooks
└── mutations.js   ← useMutation hooks
```

**Rules:**
- All endpoints live in the **global** `src/lib/api-endpoints.js`, never hardcoded or in a local endpoints file
- All query keys live in the **global** `src/lib/query-keys.js`, never in a local file
- Only `service.js` uses the API client; `queries.js` and `mutations.js` call `service.js`
- Components import hooks from `queries.js` / `mutations.js` only — never call axios, a service or mock data directly

## Form Rules (enforced before every PR)

- **Every form must use `react-hook-form`** with either `zod` or `yup` validation via `@hookform/resolvers`. Plain `useState` forms are not allowed.
- **Every form must use the `FormBuilder` component** located at `src/components/ui/form-builder.jsx`. Pass an array of field config objects — never build form fields manually in page/feature components.
- **Long / multi-section forms** must use React Context (`FormContext`) to share form state across sub-components instead of prop-drilling. Create a `<FeatureFormProvider>` that wraps the form and exposes `useFormContext()` to children.
- **Field config object shape:**
  ```js
  { name: 'email', label: 'Email', type: 'email', placeholder: '...', validation: zodSchema }
  ```
  Supported types: `text`, `email`, `password`, `number`, `select`, `textarea`, `checkbox`
- **Toast feedback** — handle `onSuccess` and `onError` at the call site (in the component), not inside the mutation definition. Call `toast.success(...)` / `toast.error(...)` from `sonner` there.
- **LoadingButton** — use `LoadingButton` from `@/components/ui/loading-button.jsx` for every form submit button and every action bound to a mutation. Never use a plain `<Button>` for submit/mutation actions. Pass `isLoading={isPending}` and an optional `loadingText` prop.

## Theme (enforced on every new file or component)

- **Always use shadcn/ui + Tailwind semantic tokens** — never hardcode colors (`text-gray-500`, `bg-white`, `border-gray-200`). Use tokens like `text-muted-foreground`, `bg-card`, `bg-background`, `border`, `text-foreground`, `text-primary`, `text-destructive`, etc.
- **Spacing, radius, and shadow** must use Tailwind utility classes that respect the design system (`rounded-xl`, `shadow-sm`, `p-4`, `gap-4`) — no inline styles.
- **Dark mode is automatic** via the token system — never write `dark:` overrides manually unless absolutely unavoidable.
- **Typography** — use semantic classes (`text-2xl font-bold tracking-tight` for headings, `text-sm text-muted-foreground` for descriptions) consistent with the rest of the dashboard.
- **Reusable UI components** — always use existing shadcn/ui primitives before writing custom markup. Common ones: `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` from `@/components/ui/table` for tabular data; `Card`, `CardHeader`, `CardContent` from `@/components/ui/card` for grouped content; `Badge` from `@/components/ui/badge` for status labels; `Dialog`, `Sheet` from their respective `@/components/ui/` paths for overlays. Never build these from scratch with raw `<div>` and `<table>` tags.

## Critical Conventions

- **React Query** for all data fetching — `useQuery` hooks for reading, `useMutation` for changes. Pages render in the browser, because sample data lives there
- **nuqs** for URL search params — `searchParamsCache` on server, `useQueryStates` on client, use `getSortingStateParser` for sort (same parser as `useDataTable`)
- **Icons** — only import from `@/components/icons`, never from `@tabler/icons-react` directly
- **Forms** — follow the Form Rules above; for create and edit panels use `CrudFormSheet`
- **Page headers** — use `PageContainer` props (`pageTitle`, `pageDescription`, `pageHeaderAction`), never import `<Heading>` manually
- **Formatting** — single quotes, JSX single quotes, no trailing comma, 2-space indent
