'use client';

import { createPortal } from 'react-dom';
import { Panel } from '@/components/erp/panel';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { plural } from '@/lib/format-values';
import { LabelSheet } from './label-sheet';

const SHOWN = 12;

export function PrintPageActions({ count }) {
  return (
    <>
      <LinkButton href='/dashboard/setup' variant='outline'>
        <Icons.chevronLeft className='size-4' />
        All setup
      </LinkButton>
      <Button disabled={!count} onClick={() => window.print()}>
        <Icons.print className='size-4' />
        {count ? `Print ${plural(count, 'label')}` : 'Print'}
      </Button>
    </>
  );
}

/** Sits beside the app on the page, so paper gets the labels and nothing else. */
const PRINT_RULES = `@media print {
  @page { margin: 5mm; }
  body { background: white; }
  body > :not([data-print-sheet]) { display: none !important; }
}`;

function PrintSheet({ children }) {
  return createPortal(
    <div data-print-sheet className='hidden print:block'>
      <style>{PRINT_RULES}</style>
      {children}
    </div>,
    document.body
  );
}

/** Choices beside a preview of the labels. Only the labels themselves are printed. */
export function PrintLayout({ labels, size, emptyMessage, children }) {
  return (
    <>
      <div className='grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]'>
        <Panel title='What to print' padded>
          <div className='space-y-5'>{children}</div>
        </Panel>
        <Panel
          title='Preview'
          description={
            labels.length > SHOWN
              ? `The first ${SHOWN} of ${labels.length} labels, at their real size.`
              : 'At their real size.'
          }
          padded
        >
          {labels.length ? (
            <div className='overflow-x-auto'>
              <LabelSheet labels={labels.slice(0, SHOWN)} size={size} />
            </div>
          ) : (
            <p className='text-muted-foreground py-6 text-sm'>{emptyMessage}</p>
          )}
        </Panel>
      </div>
      <PrintSheet>
        <LabelSheet labels={labels} size={size} />
      </PrintSheet>
    </>
  );
}
