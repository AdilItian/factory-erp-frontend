import { OrderBlockers } from '@/components/erp/order-blockers';
import { ProgressMeter } from '@/components/erp/progress-meter';
import { QueryState } from '@/components/erp/query-state';
import { useInvoiceQuery } from '@/features/finance/api/queries';
import { InvoiceActions } from '@/features/finance/components/invoice-actions';
import { invoiceFacts } from '@/features/finance/components/invoice-facts';
import { useWorkOrderQuery } from '@/features/production/api/queries';
import { WorkOrderActions } from '@/features/production/components/work-order-actions';
import { workOrderFacts } from '@/features/production/components/work-order-facts';
import { usePurchaseOrderDetailQuery } from '@/features/purchasing/api/queries';
import { PurchaseOrderActions } from '@/features/purchasing/components/purchase-order-actions';
import { purchaseOrderFacts } from '@/features/purchasing/components/purchase-order-facts';
import { useOrderTrackingQuery, useSalesOrderDetailQuery } from '@/features/sales/api/queries';
import { SalesOrderActions } from '@/features/sales/components/sales-order-actions';
import { salesOrderFacts } from '@/features/sales/components/sales-order-facts';
import { formatMoney, formatNumber, formatQuantity } from '@/lib/format-values';
import { QuickLines, QuickSection, QuickViewFrame } from './quick-view-frame';

function Stages({ steps }) {
  return (
    <ul className='space-y-2.5'>
      {steps.map((step) => (
        <li key={step.key} className='flex items-center justify-between gap-4 text-sm'>
          <span>{step.label}</span>
          <ProgressMeter value={step.percent} label={`${step.label} progress`} className='w-44' />
        </li>
      ))}
    </ul>
  );
}

function SalesOrderView({ id }) {
  const query = useSalesOrderDetailQuery(id);
  const { data: tracking } = useOrderTrackingQuery(id);
  const order = query.data;

  return (
    <QueryState query={query}>
      {order ? (
        <QuickViewFrame
          kind='Sales order'
          entity='salesOrders'
          record={order}
          facts={salesOrderFacts(order)}
          actions={<SalesOrderActions order={order} tracking={tracking} />}
          hasHistory
        >
          {tracking?.blockers.length ? (
            <QuickSection title='What is holding it up' icon='warning'>
              <div className='-mx-5 -mb-5'>
                <OrderBlockers blockers={tracking.blockers} />
              </div>
            </QuickSection>
          ) : null}
          {tracking ? (
            <QuickSection title='Progress' icon='trendingUp'>
              <Stages steps={tracking.milestones} />
            </QuickSection>
          ) : null}
          <QuickSection title='Products' icon='package'>
            <QuickLines
              emptyMessage='No products added yet.'
              rows={order.lines.map((line) => ({
                key: line.id,
                label: line.item?.name,
                hint: line.variant,
                value: `${formatNumber(line.quantity)} pcs`
              }))}
            />
          </QuickSection>
        </QuickViewFrame>
      ) : null}
    </QueryState>
  );
}

function WorkOrderView({ id }) {
  const query = useWorkOrderQuery(id);
  const order = query.data;

  return (
    <QueryState query={query}>
      {order ? (
        <QuickViewFrame
          kind='Work order'
          entity='workOrders'
          record={order}
          facts={workOrderFacts(order)}
          actions={<WorkOrderActions order={order} />}
          hasHistory
        >
          <QuickSection title='Stations' icon='production'>
            <QuickLines
              emptyMessage='No stations on this route.'
              rows={order.stages.map((stage, index) => ({
                key: stage.id ?? index,
                label: stage.workCenter?.name ?? stage.name,
                value: `${formatNumber(stage.goodQty)} of ${formatNumber(order.quantity)}`
              }))}
            />
          </QuickSection>
        </QuickViewFrame>
      ) : null}
    </QueryState>
  );
}

function PurchaseOrderView({ id }) {
  const query = usePurchaseOrderDetailQuery(id);
  const order = query.data;

  return (
    <QueryState query={query}>
      {order ? (
        <QuickViewFrame
          kind='Purchase order'
          entity='purchaseOrders'
          record={order}
          facts={purchaseOrderFacts(order)}
          actions={<PurchaseOrderActions order={order} />}
          hasHistory
        >
          <QuickSection title='Materials' icon='package'>
            <QuickLines
              emptyMessage='No materials added yet.'
              rows={order.lines.map((line) => ({
                key: line.id,
                label: line.item?.name,
                hint: `${formatQuantity(line.receivedQty, line.item?.uom)} received`,
                value: formatQuantity(line.quantity, line.item?.uom)
              }))}
            />
          </QuickSection>
        </QuickViewFrame>
      ) : null}
    </QueryState>
  );
}

function InvoiceView({ id }) {
  const query = useInvoiceQuery(id);
  const invoice = query.data;

  return (
    <QueryState query={query}>
      {invoice ? (
        <QuickViewFrame
          kind='Invoice'
          entity='invoices'
          record={invoice}
          facts={invoiceFacts(invoice)}
          actions={<InvoiceActions invoice={invoice} />}
        >
          <QuickSection title='Products' icon='package'>
            <QuickLines
              emptyMessage='No products on this invoice.'
              rows={(invoice.lines ?? []).map((line, index) => ({
                key: line.id ?? index,
                label: line.item?.name,
                hint: `${formatNumber(line.quantity)} pcs`,
                value: formatMoney(line.quantity * line.unitPrice)
              }))}
            />
          </QuickSection>
        </QuickViewFrame>
      ) : null}
    </QueryState>
  );
}

/** The drawer content for each kind of record listed in `lib/quick-view.js`. */
const QUICK_VIEWS = {
  salesOrders: SalesOrderView,
  workOrders: WorkOrderView,
  purchaseOrders: PurchaseOrderView,
  invoices: InvoiceView
};

export function RecordView({ entity, id }) {
  const View = QUICK_VIEWS[entity];
  return <View id={id} />;
}
