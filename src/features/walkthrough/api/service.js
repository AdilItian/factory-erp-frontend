import { addDays, format } from 'date-fns';
import financeService from '@/features/finance/api/service';
import itemsService from '@/features/items/api/service';
import materialRequestsService from '@/features/material-requests/api/service';
import planningService from '@/features/planning/api/service';
import productionService from '@/features/production/api/service';
import purchasingService from '@/features/purchasing/api/service';
import salesService from '@/features/sales/api/service';

const TRIAL = 100;
const SMALLEST_ORDER = 60;
const DAYS_TO_DELIVER = 28;

/** How many of a product the shelf and open purchases allow, by its scarcest material. */
async function possiblePieces(recipe) {
  const { materials } = await planningService.checkBuild({
    itemId: recipe.itemId,
    quantity: TRIAL
  });
  const limits = materials.map((row) => ((row.available + row.onOrder) / row.required) * TRIAL);
  return { itemId: recipe.itemId, pieces: Math.floor(Math.min(...limits)) };
}

/** An order a bit larger than the store can cover, so the story includes buying materials. */
async function takeOrder() {
  const [recipes, customers] = await Promise.all([
    productionService.getBoms({ isActive: true, limit: 100 }),
    salesService.getCustomers({ limit: 1 })
  ]);
  const options = await Promise.all(recipes.items.map(possiblePieces));
  const byPieces = options.toSorted((a, b) => a.pieces - b.pieces);
  const choice = byPieces.find((row) => row.pieces >= SMALLEST_ORDER) ?? byPieces.at(-1);
  const { onHand } = await itemsService.getItem(choice.itemId);
  const quantity = Math.ceil((choice.pieces * 1.2 + onHand) / 10) * 10;
  return salesService.createSalesOrder({
    customerId: customers.items[0].id,
    dueDate: format(addDays(new Date(), DAYS_TO_DELIVER), 'yyyy-MM-dd'),
    lines: [{ itemId: choice.itemId, quantity }]
  });
}

/** One after another: each change must see the one before it. */
async function forEach(rows, action) {
  for (const row of rows) await action(row);
}

/** What the panel's "Do it for me" does, using the same services as the buttons on the pages. */
const ACTIONS = {
  order: takeOrder,
  confirm: ({ order }) => salesService.setSalesOrderStatus(order.id, 'CONFIRMED'),
  release: ({ job }) => productionService.setWorkOrderStatus(job.id, 'RELEASED'),
  request: ({ job }) => materialRequestsService.create({ workOrderId: job.id }),
  askToBuy: ({ request }) => materialRequestsService.askToBuy(request.id),
  buy: ({ request }) => materialRequestsService.buy(request.id),
  sendPurchases: ({ purchases }) =>
    forEach(
      purchases.filter((row) => row.status === 'DRAFT'),
      (row) => purchasingService.setPurchaseOrderStatus(row.id, 'CONFIRMED')
    ),
  receive: ({ purchases }) =>
    forEach(
      purchases.filter((row) => ['CONFIRMED', 'PARTIALLY_RECEIVED'].includes(row.status)),
      (row) => purchasingService.receive(row.id, {})
    ),
  payVendors: ({ purchases }) =>
    forEach(
      purchases.filter((row) => row.due > 0),
      (row) => purchasingService.pay(row.id, { amount: row.due, method: 'BANK' })
    ),
  issue: ({ request }) => materialRequestsService.issue(request.id, {}),
  start: ({ job }) => productionService.setWorkOrderStatus(job.id, 'IN_PROGRESS'),
  finish: ({ job }) => productionService.setWorkOrderStatus(job.id, 'COMPLETED'),
  deliver: ({ order }) => salesService.deliver(order.id, {}),
  collect: ({ invoice }) =>
    financeService.payInvoice(invoice.id, { amount: invoice.due, method: 'BANK' })
};

const walkthroughService = {
  runStep: ({ stepId, story }) => ACTIONS[stepId](story)
};

export default walkthroughService;
