# Lists: search, filters, paging

Every list screen uses the same frame, `EntityList`, so they all behave the same way:

- Search and **Filters** stay at the top of the screen while the list scrolls.
- **Filters** opens a drawer on the right. It lists every filter with what is chosen in it. Pressing one opens its own page; "All filters" goes back. Choices apply together with "Show results"; "Clear" empties one filter and "Reset all" empties every one.
- Yes or no filters are a switch in that list. A table with only one filter opens straight on its page.
- Active filters show as chips. Each has its own remove button, and "Clear all" removes them all.
- A list is one card. Its top (search, filters, column headers) and its bottom (paging) stay in view while the rows slide between them. A soft shadow fades in on an edge only while it is held in place.
- Search, filters, page and rows per page live in the URL, so a view can be shared or reloaded.

## Add filters to a list

```jsx
const fields = [
  choiceField('status', 'Order status', SALES_ORDER_STATUS_OPTIONS),
  yesField('isLate', 'Only late orders'),
  useCustomerField(),
  dueDateField('dueDate', 'Due date'),
  moneyField('total', 'Order value')
];
const list = useListParams({ fields });
const query = useSalesOrdersListQuery(list.filters);

<EntityList list={list} query={query} searchPlaceholder='…' emptyMessage='…'>
  <TableShell>…</TableShell>
</EntityList>
```

`RecordList` does the same from a list of columns: pass it `fields`.

| Field | Request parameters |
| --- | --- |
| `choiceField(key, label, options)` | `key=A,B` matches any of them. A comma inside a value is sent as `%2C` |
| `yesField(key, label)` | `key=true` |
| `dateField`, `dueDateField` | `keyFrom`, `keyTo`, both days included |
| `numberField`, `moneyField` | `keyMin`, `keyMax`, both included |

Choices that are records (customer, supplier, store, location, item) come from `src/hooks/use-filter-fields.js`.

A list endpoint also receives `page`, `limit` and `search`, and answers `{ items, total }`. For short lists the
server sends in one piece, `useLocalList(query, list)` applies the same rules in the browser. Give each list its own
`scope` when a page has more than one.

## Where things are

- `src/lib/filter-fields.js` field types and chip texts
- `src/lib/list-rows.js` the matching rules, shared by the mock server and `useLocalList`
- `src/components/list/` toolbar, drawer, chips, paging bar
- `src/hooks/use-list-params.js` URL state
- `src/components/list/list-frame.jsx` the top, body and bottom of that card
- `src/hooks/use-stuck.js` tells when a bar is held in place
- `src/hooks/use-sticky-table-head.js` column headers that stay in view
