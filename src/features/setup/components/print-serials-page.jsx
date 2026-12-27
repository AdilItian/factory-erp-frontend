'use client';

import { useState } from 'react';
import { RecordList } from '@/components/erp/record-list';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { useItemsOptionsQuery } from '@/features/items/api/queries';
import { formatNumber, formatTime, plural } from '@/lib/format-values';
import { toastResult } from '@/lib/toast-result';
import { useCreateSerialRunMutation } from '../api/mutations';
import { useSerialRunsQuery } from '../api/queries';
import { LABEL_SIZES } from '../constants/label-config';
import { serialLabels, serialText } from '../utils/serials';
import { ChoiceSelect } from './choice-select';
import { PrintLayout, PrintPageActions } from './print-layout';
import { PrintLineForm } from './print-line-form';

const NONE = [];
const START_SIZE = '70x40';

const runColumns = (onShow) => [
  {
    key: 'item',
    header: 'Item',
    className: 'font-medium',
    render: (row) => row.item?.name ?? row.prefix
  },
  {
    key: 'range',
    header: 'Numbers',
    render: (row) => `${serialText(row, row.from)} to ${serialText(row, row.to)}`
  },
  {
    key: 'quantity',
    header: 'Pieces',
    align: 'right',
    render: (row) => formatNumber(row.quantity)
  },
  { key: 'createdBy', header: 'Made by' },
  { key: 'createdAt', header: 'When', render: (row) => formatTime(row.createdAt) },
  {
    key: 'show',
    header: '',
    align: 'right',
    render: (row) => (
      <Button variant='outline' size='sm' onClick={() => onShow(row)}>
        Show again
      </Button>
    )
  }
];

export default function PrintSerialsPage() {
  const { data: items = NONE } = useItemsOptionsQuery();
  const [run, setRun] = useState(null);
  const [sizeValue, setSizeValue] = useState(START_SIZE);
  const { mutate: createRun, isPending } = useCreateSerialRunMutation(
    toastResult({
      success: (saved) => `${plural(saved.quantity, 'number')} ready to print`,
      error: 'The numbers could not be made',
      onDone: setRun
    })
  );
  const labels = run ? serialLabels(run) : NONE;

  function showRun(row) {
    setRun(row);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <PageContainer
      pageTitle='Print serials'
      pageDescription='A different number for every piece. A number is never given out twice.'
      pageHeaderAction={<PrintPageActions count={labels.length} />}
    >
      <PrintLayout
        labels={labels}
        size={LABEL_SIZES.find((entry) => entry.value === sizeValue)}
        emptyMessage='Choose an item and how many pieces to number.'
      >
        <PrintLineForm
          items={items}
          quantityLabel='How many pieces'
          submitLabel='Make numbers'
          isPending={isPending}
          onAdd={(line, reset) => createRun(line, { onSuccess: reset })}
        />
        <ChoiceSelect
          id='serial-size'
          label='Label size'
          options={LABEL_SIZES}
          value={sizeValue}
          onChange={setSizeValue}
        />
      </PrintLayout>
      <section className='mt-8'>
        <h2 className='mb-3 text-base font-semibold'>Numbers made so far</h2>
        <RecordList
          useRows={useSerialRunsQuery}
          columns={runColumns(showRun)}
          searchPlaceholder='Search by item…'
          emptyMessage='No numbers made yet.'
        />
      </section>
    </PageContainer>
  );
}
