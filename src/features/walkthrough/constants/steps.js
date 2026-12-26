import { recordHref } from '@/lib/record-links';

const orderPage = ({ order }) => recordHref('salesOrders', order?.id);
const jobPage = ({ job }) => recordHref('workOrders', job?.id);
const requestPage = ({ request }) => recordHref('materialRequests', request?.id);
const invoicePage = ({ invoice }) => recordHref('invoices', invoice?.id);
const purchasePage = ({ purchases }) =>
  recordHref(
    'purchaseOrders',
    (purchases.find((row) => row.status !== 'CLOSED') ?? purchases[0])?.id
  );

const hasStarted = ({ job }) => ['IN_PROGRESS', 'COMPLETED'].includes(job?.status);
const isIssued = ({ request }) => ['ISSUED', 'RECEIVED'].includes(request?.status);
const every = (rows, test) => rows.length > 0 && rows.every(test);
/** False when the store had everything, so nothing has to be bought. */
const needsBuying = ({ request, purchases }) =>
  !request || Boolean(request.toBuy || request.buyAskedAt || purchases.length);

/**
 * One order from the customer's call to the money in the bank. `isDone` reads the real records,
 * so a step completes whether it was clicked by hand or done from the panel.
 * `press` names the button on the page, `tells` who hears about it next, `value` why it matters.
 */
export const STEPS = [
  {
    id: 'order',
    personId: 'user-7',
    title: 'A customer places an order',
    text: 'Sana takes a large order. There is not enough material in the store for it, which is what makes this a good example.',
    value: 'The order is written once. Nobody types it again.',
    page: () => '/dashboard/sales/orders',
    isDone: ({ order }) => Boolean(order)
  },
  {
    id: 'confirm',
    personId: 'user-7',
    title: 'Sana confirms the order',
    text: 'Confirming plans the production by itself: how many pieces to make, and by when.',
    press: 'Confirm order',
    tells: 'Both factory managers',
    value: 'The factory knows at once. No calls, no paper.',
    page: orderPage,
    isDone: ({ order }) => order.status !== 'DRAFT'
  },
  {
    id: 'release',
    personId: 'user-2',
    title: 'Ayesha sends the job to the floor',
    text: 'Ayesha found the order in the inbox. The work order is ready, with its stations and due date.',
    press: 'Send to floor',
    value: 'Every job has a due date and a route before it starts.',
    page: jobPage,
    isDone: ({ job }) => job && job.status !== 'DRAFT'
  },
  {
    id: 'request',
    personId: 'user-2',
    title: 'Ayesha asks the store for materials',
    text: 'The list comes from the product recipe, wastage included. One click sends it to the store.',
    press: 'Ask store for materials',
    tells: 'Usman, who keeps the raw material store',
    value: 'Nobody forgets a zip or a button.',
    page: jobPage,
    isDone: ({ job, request }) => Boolean(request) || hasStarted({ job })
  },
  {
    id: 'askToBuy',
    personId: 'user-3',
    title: 'Usman checks the shelf',
    text: 'The request shows what is on the shelf and what is missing. Usman passes the missing part to purchasing.',
    press: 'Ask purchasing to buy',
    tells: 'Imran in purchasing, and Ayesha',
    value: 'A shortage shows up on day one, not when the line stops.',
    page: requestPage,
    isNeeded: needsBuying,
    isDone: ({ request, purchases }) => Boolean(request?.buyAskedAt) || purchases.length > 0
  },
  {
    id: 'buy',
    personId: 'user-9',
    title: 'Imran makes the purchase orders',
    text: 'The system groups the missing materials by vendor and fills in the last prices.',
    press: 'Make purchase orders',
    value: 'Only what is missing is bought, so less money sits in stock.',
    page: requestPage,
    isNeeded: needsBuying,
    isDone: ({ purchases }) => purchases.length > 0
  },
  {
    id: 'sendPurchases',
    personId: 'user-9',
    title: 'Imran confirms them with the vendors',
    text: 'Now the goods count as on their way, with an expected date everyone can see.',
    press: 'Confirm order',
    tells: 'Usman, to expect the delivery',
    value: 'The store knows what is coming, and when.',
    confirm: {
      title: 'Confirm the purchase orders?',
      description: 'They count as ordered from the vendors. This is sample data, nothing is sent.',
      confirmLabel: 'Confirm orders'
    },
    page: purchasePage,
    isNeeded: needsBuying,
    isDone: ({ purchases }) => every(purchases, (row) => row.status !== 'DRAFT')
  },
  {
    id: 'receive',
    personId: 'user-3',
    title: 'The goods arrive and Usman counts them',
    text: 'Usman records what really arrived. Each delivery gets a material receipt note (MRN) and its own batch number.',
    press: 'Receive goods',
    tells: 'Zain in accounts, Imran and Ayesha',
    value: 'You pay for what arrived, not for what was ordered.',
    page: purchasePage,
    isNeeded: needsBuying,
    isDone: ({ purchases }) =>
      every(purchases, (row) => ['RECEIVED', 'CLOSED'].includes(row.status))
  },
  {
    id: 'payVendors',
    personId: 'user-11',
    title: 'Zain pays the vendors',
    text: 'The bill is already there, worked out from the goods received. Zain records the payment against it.',
    press: 'Record payment',
    value: 'No bill is missed, and none is paid twice.',
    confirm: {
      title: 'Record the vendor payments?',
      description: 'The full amount still due is recorded. This is sample data, no money moves.',
      confirmLabel: 'Record payments'
    },
    page: purchasePage,
    isNeeded: needsBuying,
    isDone: ({ purchases }) =>
      every(purchases, (row) => ['RECEIVED', 'CLOSED'].includes(row.status) && row.due <= 0)
  },
  {
    id: 'issue',
    personId: 'user-3',
    title: 'Usman issues the materials',
    text: 'Everything is on the shelf now. Issuing writes a material issue note (MIN), takes the oldest batches first and updates the stock.',
    press: 'Issue materials',
    tells: 'Ayesha, that the materials are ready',
    value: 'Every metre that leaves the store has a name and a job against it.',
    page: requestPage,
    isDone: (story) => isIssued(story) || hasStarted(story)
  },
  {
    id: 'start',
    personId: 'user-2',
    title: 'Ayesha starts production',
    text: 'The materials are in, so the job can start. Its material cost is already known.',
    press: 'Start work',
    value: 'A job cannot start without its materials.',
    page: jobPage,
    isDone: hasStarted
  },
  {
    id: 'finish',
    personId: 'user-2',
    title: 'The pieces move through the factory',
    text: 'Each station records good and rejected pieces. To save time in this demo, finish them all at once.',
    press: 'Finish all',
    tells: 'Sana, that the order is ready',
    value: 'You see where work waits, and why pieces are rejected.',
    page: jobPage,
    isDone: ({ job }) => job?.status === 'COMPLETED'
  },
  {
    id: 'deliver',
    personId: 'user-7',
    title: 'Sana sends the goods to the customer',
    text: 'The delivery note takes the pieces out of stock and writes the invoice by itself.',
    press: 'Deliver',
    tells: 'Rabia in accounts',
    value: 'Goods never leave without an invoice.',
    page: orderPage,
    isDone: ({ invoice }) => Boolean(invoice)
  },
  {
    id: 'collect',
    personId: 'user-10',
    title: 'Rabia records the customer’s payment',
    text: 'Rabia sees who owes what, and until when. The payment closes the invoice.',
    press: 'Record payment',
    tells: 'Hamza, the owner, and Sana',
    value: 'Overdue money is chased on time.',
    confirm: {
      title: 'Record the customer’s payment?',
      description: 'The full invoice is marked as paid. This is sample data, no money moves.',
      confirmLabel: 'Record payment'
    },
    page: invoicePage,
    isDone: ({ invoice }) => Boolean(invoice) && invoice.due <= 0
  },
  {
    id: 'result',
    personId: 'user-1',
    title: 'Hamza sees the result',
    text: 'The owner did not have to ask anyone. Sales, cost, profit and stock are up to date.',
    value: 'Decisions come from today’s numbers.',
    page: () => '/dashboard/overview',
    isDone: ({ hasSeenResult }) => hasSeenResult
  }
];
