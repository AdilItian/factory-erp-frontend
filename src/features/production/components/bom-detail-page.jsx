'use client';

import { DetailPage } from '@/components/erp/detail-page';
import { FormSheetTrigger } from '@/components/erp/form-sheet-trigger';
import { Panel } from '@/components/erp/panel';
import { RecordLink } from '@/components/erp/record-link';
import { RecordTable } from '@/components/erp/record-table';
import { LinkButton } from '@/components/ui/link-button';
import { formatMoney, formatPercent, formatQuantity, formatUnitPrice } from '@/lib/format-values';
import { useBomDetailQuery } from '../api/queries';
import { BomFormSheet } from './bom-form-sheets';

const LINE_COLUMNS = [
  {
    key: 'item',
    header: 'Material',
    render: (line) => (
      <RecordLink entity='items' id={line.itemId}>
        {line.item?.name}
      </RecordLink>
    )
  },
  {
    key: 'quantity',
    header: 'Needed',
    align: 'right',
    render: (line) => formatQuantity(line.quantity, line.item?.uom)
  },
  {
    key: 'scrap',
    header: 'Wastage allowed',
    align: 'right',
    render: (line) => formatPercent(line.scrapPercent)
  }
];

function recipeFacts(bom) {
  const profit = bom.salesPrice - bom.unitCost;
  return [
    {
      label: 'Product',
      value: (
        <RecordLink entity='items' id={bom.itemId}>
          {bom.item?.name}
        </RecordLink>
      )
    },
    { label: 'Materials per piece', value: formatUnitPrice(bom.materialCost) },
    { label: 'Labour per piece', value: formatUnitPrice(bom.labourCost) },
    { label: 'Cost to make', value: formatUnitPrice(bom.unitCost) },
    { label: 'Sells for', value: formatMoney(bom.salesPrice) },
    { label: 'Profit per piece', value: formatMoney(profit), tone: profit < 0 ? 'bad' : 'good' }
  ];
}

export default function BomDetailPage({ id }) {
  const query = useBomDetailQuery(id);

  return (
    <DetailPage
      query={query}
      backHref='/dashboard/production/boms'
      backLabel='All recipes'
      facts={(bom) => recipeFacts(bom)}
      header={(bom) => ({
        title: bom.name,
        description: `${bom.code}, version ${bom.version ?? 1}`,
        actions: (
          <>
            <LinkButton
              variant='outline'
              href={`/dashboard/production/planning?item=${bom.itemId}`}
            >
              Can we make it?
            </LinkButton>
            <FormSheetTrigger label='Edit recipe' icon='edit'>
              {(sheet) => <BomFormSheet bom={bom} {...sheet} />}
            </FormSheetTrigger>
          </>
        )
      })}
    >
      {(bom) => (
        <>
          <div className='grid items-start gap-5 lg:grid-cols-3'>
            <Panel
              className='lg:col-span-2'
              title='Materials'
              description={`What goes into ${formatQuantity(bom.outputQty, bom.item?.uom)}.`}
            >
              <RecordTable
                columns={LINE_COLUMNS}
                rows={bom.lines}
                emptyMessage='No materials yet.'
              />
            </Panel>
            <Panel title='Route through the factory' padded>
              {bom.routing?.length ? (
                <ol className='space-y-2'>
                  {bom.routing.map((step, index) => (
                    <li key={step.workCenterId} className='flex gap-3 text-sm'>
                      <span className='text-muted-foreground w-4 text-right tabular-nums'>
                        {index + 1}
                      </span>
                      {step.workCenter?.name}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className='text-muted-foreground text-sm'>Uses every station, in order.</p>
              )}
            </Panel>
          </div>
        </>
      )}
    </DetailPage>
  );
}
