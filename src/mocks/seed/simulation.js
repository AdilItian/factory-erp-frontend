import { addDays, dayOf, daysBetween } from '../lib/dates.js';
import { materialPlan } from '../domain/planning.js';
import { completeReturn, createReturn, createSale } from '../domain/pos.js';
import {
  createWorkOrder,
  materialCheck,
  recordOutput,
  releaseWorkOrder,
  stageAvailable,
  startWorkOrder
} from '../domain/production.js';
import {
  createPurchaseOrder,
  payPurchaseOrder,
  purchaseDue,
  receivePurchaseOrder,
  setPurchaseStatus
} from '../domain/purchasing.js';
import {
  createSalesOrder,
  deliverSalesOrder,
  invoiceDue,
  isOpenSale,
  lineOpen,
  payInvoice,
  setSalesStatus
} from '../domain/sales.js';
import { onHand } from '../domain/stock.js';
import { createDocument, setDocumentStatus } from '../domain/warehouse.js';

const DAYS = 180;
const POS_DAYS = 60;
const OUTLETS = [
  { locationId: 'loc-isb', storeId: 'store-isb' },
  { locationId: 'loc-lhr-out', storeId: 'store-lhr-out' }
];
const BUYERS = {
  'cus-wholesale': ['item-tshirt', 'item-polo', 'item-hoodie', 'item-chino'],
  'cus-export': ['item-hoodie', 'item-jeans', 'item-tote', 'item-polo'],
  'cus-ladies': ['item-kurti', 'item-palazzo'],
  'cus-kids': ['item-kids', 'item-tshirt'],
  'cus-uniform': ['item-chino', 'item-polo'],
  'cus-online': ['item-tshirt', 'item-hoodie', 'item-tote', 'item-jeans']
};
const COLOURS = ['Navy', 'Black', 'White', 'Olive', 'Maroon'];
const REASONS = ['Stitching fault', 'Fabric flaw', 'Wrong size', 'Stain'];
const OPERATORS = ['Rashid', 'Saima', 'Naveed', 'Farah', 'Junaid'];

/** Seeded generator, so every fresh demo shows the same factory. */
function createRandom(seed) {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    chance: (odds) => next() < odds,
    between: (min, max) => Math.floor(next() * (max - min + 1)) + min,
    pick: (list) => list[Math.floor(next() * list.length)]
  };
}

function takeOrders(db, random, today, daysLeft) {
  if (!random.chance(0.64)) return;
  const customerId = random.pick(Object.keys(BUYERS));
  const wanted = [...BUYERS[customerId]].sort(() => (random.chance(0.5) ? 1 : -1));
  const lines = wanted.slice(0, random.between(1, 2)).map((itemId) => ({
    itemId,
    quantity: random.between(3, 11) * 50,
    variant: `${random.pick(COLOURS)}, ${random.pick(['S to XL', 'M to XXL', 'mixed sizes'])}`
  }));
  const order = createSalesOrder(db, {
    customerId,
    lines,
    dueDate: addDays(today, random.between(16, 30))
  });
  const keepDraft = daysLeft < 5 && random.chance(0.5);
  if (!keepDraft) setSalesStatus(db, order.id, 'CONFIRMED');
}

/** Two live problems to solve in the demo: one order stuck on late fabric, one nobody has bought for. */
const PROBLEM_ORDERS = [
  {
    offset: 9,
    customerId: 'cus-export',
    itemId: 'item-jeans',
    quantity: 1500,
    variant: 'Navy, 30 to 38',
    dueIn: 7
  },
  {
    offset: 1,
    customerId: 'cus-ladies',
    itemId: 'item-kurti',
    quantity: 1200,
    variant: 'Maroon, S to XL',
    dueIn: 18
  }
];

function takeProblemOrders(db, today, offset) {
  for (const problem of PROBLEM_ORDERS.filter((row) => row.offset === offset)) {
    const { customerId, itemId, quantity, variant, dueIn } = problem;
    const order = createSalesOrder(db, {
      customerId,
      dueDate: addDays(today, dueIn),
      lines: [{ itemId, quantity, variant }]
    });
    setSalesStatus(db, order.id, 'CONFIRMED');
  }
}

function buyMaterials(db, random, today) {
  const bySupplier = new Map();
  for (const row of materialPlan(db)) {
    if (!row.suggestedQty) continue;
    bySupplier.set(row.supplierId, [
      ...(bySupplier.get(row.supplierId) ?? []),
      { itemId: row.itemId, quantity: row.suggestedQty }
    ]);
  }
  for (const [supplierId, lines] of bySupplier) {
    const lead = Math.max(...lines.map((row) => db.find('items', row.itemId).leadTimeDays));
    const order = createPurchaseOrder(db, {
      supplierId,
      lines,
      expectedDate: addDays(today, lead)
    });
    order.simulatedArrival = addDays(
      today,
      lead + (random.chance(0.2) ? random.between(2, 5) : -random.between(0, 1))
    );
    setPurchaseStatus(db, order.id, 'CONFIRMED');
  }
}

function receiveMaterials(db, today) {
  for (const order of db.where('purchaseOrders', (row) => row.status === 'CONFIRMED')) {
    if (order.simulatedArrival <= today) receivePurchaseOrder(db, order.id);
  }
}

function startJobs(db) {
  const waiting = db
    .where('workOrders', (row) => ['DRAFT', 'RELEASED'].includes(row.status))
    .sort((a, b) => (a.dueDate || '9').localeCompare(b.dueDate || '9'));
  let running = db.where('workOrders', (row) => row.status === 'IN_PROGRESS').length;
  for (const order of waiting) {
    if (order.status === 'DRAFT') releaseWorkOrder(db, order.id);
    if (running >= 12) continue;
    if (materialCheck(db, order.bomId, order.quantity).some((row) => row.shortage > 0)) continue;
    startWorkOrder(db, order.id);
    running += 1;
  }
}

/** Stations take urgent jobs first. Last station goes first, so a job moves one stage a day. */
function runStations(db, random) {
  const jobs = db
    .where('workOrders', (row) => row.status === 'IN_PROGRESS')
    .sort((a, b) => (a.dueDate || '9').localeCompare(b.dueDate || '9'));
  for (const center of db.all('workCenters').reverse()) {
    let capacity = Math.round(center.capacityPerDay * (random.between(45, 85) / 100));
    for (const order of jobs) {
      if (order.status !== 'IN_PROGRESS' || capacity <= 0) continue;
      const index = order.stages.findIndex((row) => row.workCenterId === center.id);
      if (index < 0) continue;
      const quantity = Math.min(stageAvailable(order, index), capacity);
      if (quantity <= 0) continue;
      const canReject = ['SEWING', 'QC', 'OTHER'].includes(center.type) && random.chance(0.6);
      const rejectedQty = canReject ? Math.floor((quantity * random.between(0, 4)) / 100) : 0;
      recordOutput(db, order.id, {
        stageId: order.stages[index].id,
        goodQty: quantity - rejectedQty,
        rejectedQty,
        rejectReason: random.pick(REASONS),
        operator: random.pick(OPERATORS)
      });
      capacity -= quantity;
    }
  }
}

/** Rejects leave an order slightly short, so ship what exists once its jobs are finished. */
function shipOrders(db, random) {
  for (const order of db.where('salesOrders', isOpenSale)) {
    const jobs = db.where('workOrders', (row) => row.salesOrderId === order.id);
    if (jobs.some((row) => row.status !== 'COMPLETED') || random.chance(0.35)) continue;
    const lines = order.lines
      .map((line) => ({
        lineId: line.id,
        quantity: Math.min(lineOpen(line), onHand(db, line.itemId, { storeId: 'store-fg' }))
      }))
      .filter((row) => row.quantity > 0);
    if (!lines.length) continue;
    deliverSalesOrder(db, order.id, {
      lines,
      vehicleNo: `LEA-${random.between(1000, 9999)}`,
      driverName: random.pick(['Imran', 'Sajid', 'Waqas'])
    });
  }
}

/** Keeps a little of everything in stock, for the outlets and to cover rejects. */
function makeForStock(db, random, today) {
  const products = db.where('items', (row) => row.type === 'FINISHED_GOOD');
  for (const item of products) {
    const free = onHand(db, item.id, { storeTypes: ['FINISHED_GOODS'] });
    const open = db.where(
      'workOrders',
      (row) =>
        !row.salesOrderId &&
        row.itemId === item.id &&
        !['COMPLETED', 'CANCELLED'].includes(row.status)
    );
    if (free < 60 && !open.length) {
      createWorkOrder(db, {
        itemId: item.id,
        quantity: random.between(3, 5) * 50,
        dueDate: addDays(today, 21),
        notes: 'For stock and outlets'
      });
    }
  }
}

function supplyOutlets(db) {
  for (const outlet of OUTLETS) {
    const lines = db
      .where('items', (row) => row.type === 'FINISHED_GOOD')
      .map((item) => ({
        itemId: item.id,
        quantity: Math.min(
          30 - onHand(db, item.id, { storeId: outlet.storeId }),
          onHand(db, item.id, { storeId: 'store-fg' })
        )
      }))
      .filter((row) => row.quantity >= 10);
    if (!lines.length) continue;
    const doc = createDocument(db, 'transfers', {
      fromStoreId: 'store-fg',
      toStoreId: outlet.storeId,
      reference: 'Weekly outlet supply',
      lines
    });
    setDocumentStatus(db, 'transfers', doc.id, 'POSTED');
  }
}

function sellAtOutlets(db, random) {
  for (const outlet of OUTLETS) {
    for (let sale = random.between(0, 3); sale > 0; sale -= 1) {
      const shelf = db.where(
        'balances',
        (row) => row.storeId === outlet.storeId && row.quantity >= 2
      );
      if (!shelf.length) break;
      const { itemId } = random.pick(shelf);
      const done = createSale(db, {
        locationId: outlet.locationId,
        paymentMethod: random.pick(['CASH', 'CARD']),
        lines: [{ itemId, quantity: random.between(1, 2) }]
      });
      if (random.chance(0.04)) {
        const back = createReturn(db, {
          saleId: done.id,
          reason: 'SIZE_FIT',
          lines: [{ itemId, quantity: 1, unitPrice: done.lines[0].unitPrice }]
        });
        completeReturn(db, back.id);
      }
    }
  }
}

function settleAccounts(db, random, today) {
  for (const invoice of db.where('invoices', (row) => invoiceDue(row) > 0)) {
    const age = daysBetween(invoice.dueDate, today);
    if (age >= -5 && random.chance(age > 0 ? 0.12 : 0.15)) {
      payInvoice(db, invoice.id, { amount: invoiceDue(invoice), method: 'BANK' });
    }
  }
  for (const order of db.where('purchaseOrders', (row) => row.receivedAt && purchaseDue(row) > 0)) {
    const terms = db.find('suppliers', order.supplierId).creditDays;
    if (daysBetween(order.receivedAt, today) >= terms) {
      payPurchaseOrder(db, order.id, { amount: purchaseDue(order), method: 'BANK' });
    }
  }
}

/** Plays six months of factory life through the same rules the screens use. */
export function simulateHistory(db, realNow) {
  const random = createRandom(20261);
  const end = dayOf(realNow);

  for (let offset = DAYS; offset >= 0; offset -= 1) {
    const today = addDays(end, -offset);
    const clock = new Date(`${today}T10:00:00`);
    db.setClock(() => new Date(clock));
    const sunday = clock.getDay() === 0;

    if (offset <= POS_DAYS) sellAtOutlets(db, random);
    db.setActor('Ayesha Malik');
    takeProblemOrders(db, today, offset);
    if (sunday) continue;
    takeOrders(db, random, today, offset);
    if (clock.getDay() === 1) makeForStock(db, random, today);
    receiveMaterials(db, today);
    if (offset > 3) buyMaterials(db, random, today);
    startJobs(db);
    runStations(db, random);
    shipOrders(db, random);
    if (clock.getDay() === 6 && offset <= POS_DAYS + 7) supplyOutlets(db);
    settleAccounts(db, random, today);
  }
  for (const order of db.all('purchaseOrders')) delete order.simulatedArrival;
}
