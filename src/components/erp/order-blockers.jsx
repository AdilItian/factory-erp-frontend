import { Icons } from '@/components/icons';
import { RecordLink } from '@/components/erp/record-link';

/** What is holding an order up, in words, with a way to go and fix it. */
export function OrderBlockers({ blockers }) {
  return (
    <ul className='space-y-3 px-5 pt-1 pb-5'>
      {blockers.map((blocker) => (
        <li key={`${blocker.kind}-${blocker.message}`} className='flex items-start gap-3'>
          <Icons.warning className='text-warning mt-0.5 size-4 shrink-0' />
          <p className='flex-1 text-sm'>{blocker.message}</p>
          {blocker.workOrderId ? (
            <RecordLink entity='workOrders' id={blocker.workOrderId} className='text-sm'>
              Open work order
            </RecordLink>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
