import { Button } from '@/components/ui/button';
import { FactList } from '@/components/erp/fact-list';
import { formatMoney, formatPercent } from '@/lib/format-values';
import { useWalkthrough } from '../utils/use-walkthrough';

/** What the story proved, in the numbers of the order it followed. */
export function StoryResult({ story, steps }) {
  const { restart, close } = useWalkthrough();
  const { order, invoice } = story;
  const profit = invoice.total - invoice.cost;
  const people = new Set(steps.filter((step) => step.isNeeded).map((step) => step.personId)).size;

  return (
    <div className='space-y-4 px-5 pb-5'>
      <div>
        <h3 className='text-base font-bold'>From order to payment, finished</h3>
        <p className='mt-1 text-sm'>
          {people} people worked on {order.code}. Each was told when it was their turn, and every
          step left a record.
        </p>
      </div>
      <FactList
        facts={[
          { label: 'Customer paid', value: formatMoney(invoice.total) },
          { label: 'It cost to make', value: formatMoney(invoice.cost) },
          {
            label: 'Profit',
            value: formatMoney(profit),
            hint: `${formatPercent((profit / invoice.total) * 100)} of the sale`,
            tone: profit > 0 ? 'good' : 'bad'
          }
        ]}
      />
      <div className='flex gap-2'>
        <Button variant='outline' className='flex-1' onClick={restart}>
          Start a new order
        </Button>
        <Button className='flex-1' onClick={close}>
          Close
        </Button>
      </div>
    </div>
  );
}
