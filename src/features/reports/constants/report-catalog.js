import { CHART_COLORS } from '@/lib/chart-colors';

const MONEY = ['owner', 'accounts'];
const OFFICE = ['owner', 'manager'];
const ORDERS = ['owner', 'manager', 'sales'];
const STOCK = ['owner', 'manager', 'store', 'buyer', 'accounts'];
const BUYING = ['owner', 'manager', 'buyer', 'accounts'];

const money = (key, header, extra) => ({ key, header, kind: 'money', total: true, ...extra });
const count = (key, header, extra) => ({ key, header, kind: 'number', total: true, ...extra });
const percent = (key, header) => ({ key, header, kind: 'percent' });
const text = (key, header, entity) => ({ key, header, kind: 'text', entity });
const day = (key, header) => ({ key, header, kind: 'day' });
const amount = (key, header) => ({ key, header, kind: 'quantity' });

const PROFIT_COLUMNS = [
  money('revenue', 'Sales'),
  money('cost', 'Cost'),
  money('profit', 'Profit'),
  percent('margin', 'Margin')
];
const PROFIT_SERIES = [
  { key: 'revenue', label: 'Sales', color: CHART_COLORS.revenue },
  { key: 'profit', label: 'Profit', color: CHART_COLORS.profit }
];
const ranked = (key, nameKey, kind = 'money') => ({ type: 'ranked', key, nameKey, kind });

/**
 * Every report, described as data. `hasDates` shows the date filter. `entity` on a
 * column links the row's id. Add a report here and as a builder in the backend.
 */
export const REPORTS = [
  {
    key: 'profit-by-month',
    group: 'Sales and profit',
    title: 'Profit by month',
    description: 'Sales, what the goods cost, and what was left over.',
    roles: MONEY,
    hasDates: true,
    chart: { type: 'columns', xKey: 'month', xKind: 'month', kind: 'money', series: PROFIT_SERIES },
    columns: [{ key: 'month', header: 'Month', kind: 'month' }, ...PROFIT_COLUMNS]
  },
  {
    key: 'sales-by-product',
    group: 'Sales and profit',
    title: 'Sales by product',
    description: 'Which products sell most and which earn most.',
    roles: MONEY,
    hasDates: true,
    chart: ranked('revenue', 'product'),
    columns: [text('product', 'Product', 'items'), count('quantity', 'Pieces'), ...PROFIT_COLUMNS]
  },
  {
    key: 'sales-by-customer',
    group: 'Sales and profit',
    title: 'Sales by customer',
    description: 'Who buys most, and who still owes you.',
    roles: MONEY,
    hasDates: true,
    chart: ranked('revenue', 'customer'),
    columns: [
      text('customer', 'Customer', 'customers'),
      count('invoices', 'Invoices'),
      ...PROFIT_COLUMNS,
      money('due', 'Still due')
    ]
  },
  {
    key: 'order-status',
    group: 'Orders',
    title: 'All orders and progress',
    description: 'What was ordered, what has been delivered, and how far each order is.',
    roles: ORDERS,
    hasDates: true,
    columns: [
      text('code', 'Order', 'salesOrders'),
      text('customer', 'Customer'),
      day('orderDate', 'Ordered'),
      day('dueDate', 'Due'),
      { key: 'status', header: 'Status', kind: 'status' },
      count('ordered', 'Pieces ordered'),
      count('delivered', 'Delivered'),
      money('value', 'Value'),
      percent('progress', 'Progress')
    ]
  },
  {
    key: 'late-orders',
    group: 'Orders',
    title: 'Late orders',
    description: 'Orders past their promised date, and the step they are stuck at.',
    roles: ORDERS,
    columns: [
      text('code', 'Order', 'salesOrders'),
      text('customer', 'Customer'),
      day('dueDate', 'Due'),
      { key: 'daysLate', header: 'Days late', kind: 'number' },
      count('pending', 'Pieces left'),
      text('step', 'Now at'),
      percent('progress', 'Progress')
    ]
  },
  {
    key: 'production-output',
    group: 'Production and wastage',
    title: 'Pieces made',
    description: 'How many of each product were finished and rejected.',
    roles: OFFICE,
    hasDates: true,
    chart: ranked('finished', 'product', 'number'),
    columns: [
      text('product', 'Product', 'items'),
      count('finished', 'Finished'),
      count('rejected', 'Rejected'),
      percent('rejectRate', 'Rejected share')
    ]
  },
  {
    key: 'rejects-by-stage',
    group: 'Production and wastage',
    title: 'Rejects by station',
    description: 'Where in the factory pieces are being lost.',
    roles: OFFICE,
    hasDates: true,
    chart: ranked('rejected', 'station', 'number'),
    columns: [
      text('station', 'Station'),
      count('good', 'Good'),
      count('rejected', 'Rejected'),
      percent('rejectRate', 'Rejected share')
    ]
  },
  {
    key: 'material-usage',
    group: 'Production and wastage',
    title: 'Materials used',
    description: 'What production has used up, and what it cost.',
    roles: STOCK,
    hasDates: true,
    chart: ranked('cost', 'material'),
    columns: [
      text('material', 'Material', 'items'),
      amount('quantity', 'Used'),
      money('cost', 'Cost')
    ]
  },
  {
    key: 'item-codes',
    group: 'Stock and buying',
    title: 'Item code list',
    description: 'Every item with its code, category, unit, barcode and prices.',
    roles: STOCK,
    columns: [
      text('code', 'Code'),
      text('item', 'Item', 'items'),
      { key: 'type', header: 'Type', kind: 'label' },
      text('category', 'Category'),
      text('uom', 'Unit'),
      text('barcode', 'Barcode'),
      { key: 'purchasePrice', header: 'Buying price', kind: 'money' },
      { key: 'salesPrice', header: 'Wholesale price', kind: 'money' },
      { key: 'retailPrice', header: 'Outlet price', kind: 'money' },
      { key: 'status', header: 'Status', kind: 'status' }
    ]
  },
  {
    key: 'stock-valuation',
    group: 'Stock and buying',
    title: 'Stock value',
    description: 'Everything in stock and what it is worth at cost.',
    roles: STOCK,
    chart: ranked('value', 'item'),
    columns: [
      text('item', 'Item', 'items'),
      text('code', 'Code'),
      { key: 'type', header: 'Type', kind: 'label' },
      amount('quantity', 'In stock'),
      money('value', 'Value')
    ]
  },
  {
    key: 'reorder-list',
    group: 'Stock and buying',
    title: 'What to order',
    description: 'Materials that are short or running low, with a suggested quantity.',
    roles: STOCK,
    columns: [
      text('material', 'Material', 'items'),
      text('supplier', 'Supplier'),
      amount('onHand', 'In stock'),
      amount('reserved', 'Kept for jobs'),
      amount('onOrder', 'On its way'),
      { key: 'status', header: 'Status', kind: 'status' },
      amount('suggestedQty', 'Suggested order')
    ]
  },
  {
    key: 'purchases-by-supplier',
    group: 'Stock and buying',
    title: 'Purchases by supplier',
    description: 'How much you buy from each supplier and how often they deliver on time.',
    roles: BUYING,
    hasDates: true,
    chart: ranked('ordered', 'supplier'),
    columns: [
      text('supplier', 'Supplier', 'suppliers'),
      count('orders', 'Orders'),
      money('ordered', 'Ordered'),
      money('received', 'Received'),
      money('due', 'Still to pay'),
      percent('onTime', 'On time')
    ]
  },
  {
    key: 'receivables',
    group: 'Money owed',
    title: 'Money customers owe',
    description: 'Unpaid invoices, longest overdue first.',
    roles: MONEY,
    columns: [
      text('code', 'Invoice', 'invoices'),
      text('customer', 'Customer'),
      day('date', 'Date'),
      day('dueDate', 'Due by'),
      money('total', 'Total'),
      money('due', 'Still due'),
      { key: 'daysOverdue', header: 'Days overdue', kind: 'number' }
    ]
  },
  {
    key: 'payables',
    group: 'Money owed',
    title: 'Money you owe suppliers',
    description: 'Goods received and not fully paid for.',
    roles: MONEY,
    columns: [
      text('code', 'Purchase order', 'purchaseOrders'),
      text('supplier', 'Supplier'),
      day('date', 'Ordered'),
      money('received', 'Received'),
      money('paid', 'Paid'),
      money('due', 'Still to pay')
    ]
  }
];

export const findReport = (key) => REPORTS.find((report) => report.key === key);
