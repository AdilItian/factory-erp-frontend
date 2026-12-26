const URGENCY = ['NOT_ORDERED', 'ON_ORDER', 'IN_STOCK', 'USED'];
const mostUrgent = (a, b) => (URGENCY.indexOf(a) <= URGENCY.indexOf(b) ? a : b);

/** Turns "materials of each order" into "orders of each material", shortages first. */
export function groupMaterials(rows) {
  const byItem = new Map();
  for (const row of rows) {
    for (const use of row.materials) {
      const group = byItem.get(use.itemId) ?? {
        id: use.itemId,
        item: use.item,
        used: 0,
        needed: 0,
        toOrder: 0,
        status: use.status,
        orders: []
      };
      group[use.status === 'USED' ? 'used' : 'needed'] += use.quantity;
      group.toOrder += use.toOrder;
      group.status = mostUrgent(group.status, use.status);
      group.orders.push({ ...use, id: `${use.workOrderId}-${use.itemId}`, order: row.order });
      byItem.set(use.itemId, group);
    }
  }
  return [...byItem.values()].toSorted(
    (a, b) =>
      URGENCY.indexOf(a.status) - URGENCY.indexOf(b.status) ||
      a.item.name.localeCompare(b.item.name)
  );
}
