'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { useItemsOptionsQuery } from '@/features/items/api/queries';
import { formatMoney, plural } from '@/lib/format-values';
import { sumBy } from '@/lib/collections';
import { LABEL_PRICES, LABEL_SIZES, MOST_LABELS } from '../constants/label-config';
import { ChoiceSelect } from './choice-select';
import { PrintLayout, PrintPageActions } from './print-layout';
import { PrintLineForm } from './print-line-form';

const NONE = [];

const labelsFor = (item, quantity, priceKey) =>
  Array.from({ length: quantity }, (_, index) => ({
    id: `${item.id}-${index}`,
    name: item.name,
    code: item.barcode || item.code,
    price: Number(item[priceKey]) > 0 ? formatMoney(item[priceKey]) : null
  }));

export default function PrintLabelsPage() {
  const { data: items = NONE } = useItemsOptionsQuery();
  const [lines, setLines] = useState([]);
  const [sizeValue, setSizeValue] = useState(LABEL_SIZES[0].value);
  const [priceKey, setPriceKey] = useState(LABEL_PRICES[0].value);
  const size = LABEL_SIZES.find((entry) => entry.value === sizeValue);
  const chosen = lines
    .map((line) => ({ ...line, item: items.find((item) => item.id === line.itemId) }))
    .filter((line) => line.item);
  const labels = chosen.flatMap((line) => labelsFor(line.item, line.quantity, priceKey));

  function add(line, reset) {
    const others = lines.filter((entry) => entry.itemId !== line.itemId);
    if (sumBy(others, 'quantity') + line.quantity > MOST_LABELS) {
      toast.error(`Print up to ${MOST_LABELS} labels at a time`);
      return;
    }
    setLines([...others, line]);
    reset();
  }

  return (
    <PageContainer
      pageTitle='Print labels'
      pageDescription='Barcode labels for your items, ready for a label printer or a normal one.'
      pageHeaderAction={<PrintPageActions count={labels.length} />}
    >
      <PrintLayout labels={labels} size={size} emptyMessage='Add an item to see its labels here.'>
        <PrintLineForm
          items={items}
          quantityLabel='How many labels'
          submitLabel='Add to print'
          onAdd={add}
        />
        {chosen.length ? (
          <ul className='space-y-2'>
            {chosen.map(({ item, quantity }) => (
              <li
                key={item.id}
                className='bg-muted/60 flex items-center gap-3 rounded-md py-1.5 pr-1.5 pl-3 text-sm'
              >
                <span className='min-w-0 flex-1'>
                  <span className='block truncate font-medium'>{item.name}</span>
                  <span className='text-muted-foreground'>{plural(quantity, 'label')}</span>
                </span>
                <Button
                  variant='ghost'
                  size='icon'
                  className='size-8'
                  aria-label={`Remove ${item.name}`}
                  onClick={() => setLines(lines.filter((line) => line.itemId !== item.id))}
                >
                  <Icons.close className='size-4' />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
        <ChoiceSelect
          id='label-size'
          label='Label size'
          options={LABEL_SIZES}
          value={sizeValue}
          onChange={setSizeValue}
        />
        <ChoiceSelect
          id='label-price'
          label='Price on the label'
          options={LABEL_PRICES}
          value={priceKey}
          onChange={setPriceKey}
        />
      </PrintLayout>
    </PageContainer>
  );
}
