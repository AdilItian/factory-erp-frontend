const SOURCES = [
  { table: 'items', group: 'Items' },
  { table: 'customers', group: 'Customers' },
  { table: 'suppliers', group: 'Suppliers' },
  { table: 'salesOrders', group: 'Sales orders', party: ['customers', 'customerId'] },
  { table: 'workOrders', group: 'Work orders', party: ['items', 'itemId'] },
  { table: 'purchaseOrders', group: 'Purchase orders', party: ['suppliers', 'supplierId'] },
  { table: 'materialRequests', group: 'Material requests', party: ['stores', 'storeId'] },
  { table: 'invoices', group: 'Invoices', party: ['customers', 'customerId'] },
  { table: 'boms', group: 'Recipes', party: ['items', 'itemId'] },
  { table: 'batches', group: 'Stock batches', party: ['items', 'itemId'] }
];

/** One search over every record type. Newest records first inside each group. */
export function searchEverything(db, query, limitPerGroup = 5) {
  const words = String(query ?? '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return [];
  return SOURCES.flatMap(({ table, group, party }) =>
    db
      .all(table)
      .map((row) => {
        const partyName = party ? db.find(party[0], row[party[1]])?.name : row.city;
        return {
          id: row.id,
          entity: table,
          group,
          title: row.name ? `${row.name}` : row.code,
          subtitle: [row.name ? row.code : null, partyName].filter(Boolean).join(', '),
          status: row.status ?? null,
          text: [row.code, row.name, row.barcode, row.sourceCode, partyName].join(' ').toLowerCase()
        };
      })
      .filter((row) => words.every((word) => row.text.includes(word)))
      .reverse()
      .slice(0, limitPerGroup)
      .map(({ text: _text, ...row }) => row)
  );
}
