import { createDocument, setDocumentStatus } from '../domain/warehouse.js';

const DOCUMENTS = [
  ['mins', { storeId: 'store-raw', issuedTo: 'Sample room', reference: 'Winter samples' }, 6],
  [
    'mins',
    { storeId: 'store-raw', issuedTo: 'Machine maintenance', reference: 'Needle testing' },
    3
  ],
  ['returns', { storeId: 'store-raw', reason: 'DAMAGED', reference: 'Water marks on roll' }, 4]
];

const GATE_PASSES = [
  {
    type: 'OUTWARD',
    reason: 'DISPATCH',
    destinationId: 'loc-isb',
    vehicleNo: 'LEA-4410',
    driverName: 'Waqas',
    status: 'CLOSED',
    quantity: 40
  },
  {
    type: 'OUTWARD',
    reason: 'SAMPLE',
    destinationId: null,
    vehicleNo: 'LEB-1207',
    driverName: 'Imran',
    status: 'ISSUED',
    quantity: 5
  },
  {
    type: 'INWARD',
    reason: 'RETURN',
    destinationId: null,
    vehicleNo: 'LEA-2662',
    driverName: 'Naveed',
    status: 'DRAFT',
    quantity: 8
  }
];

/** Uses whatever is best stocked, so sample papers never cause a shortage. */
function bestStocked(db, storeId) {
  return db
    .where('balances', (row) => row.storeId === storeId)
    .toSorted((a, b) => b.quantity - a.quantity)[0];
}

export function addPaperwork(db) {
  for (const [table, details, quantity] of DOCUMENTS) {
    const { itemId } = bestStocked(db, details.storeId);
    const supplierId = table === 'returns' ? db.get('items', itemId).supplierId : undefined;
    const doc = createDocument(db, table, {
      ...details,
      supplierId,
      lines: [{ itemId, quantity }]
    });
    setDocumentStatus(db, table, doc.id, 'POSTED');
  }
  const { itemId } = bestStocked(db, 'store-fg');
  for (const { quantity, ...pass } of GATE_PASSES) {
    db.insert('gatePasses', {
      ...pass,
      code: db.nextCode(pass.type === 'INWARD' ? 'GP-IN' : 'GP-OUT'),
      locationId: 'loc-lhr',
      notes: '',
      issuedAt: pass.status === 'DRAFT' ? null : db.timestamp(),
      lines: [{ id: db.nextId('gpLine'), itemId, quantity, remarks: '' }]
    });
  }
}
