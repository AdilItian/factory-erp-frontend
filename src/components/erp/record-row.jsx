'use client';

import { TableRow } from '@/components/ui/table';
import { useOpenRecord } from '@/hooks/use-open-record';

const HAS_ITS_OWN_CLICK = 'a, button, input, label';

/**
 * A table row that opens its record wherever it is clicked. Links and buttons in it keep working,
 * and so do menus and dialogs opened from it.
 */
export function RecordRow({ entity, id, children, ...props }) {
  const { canOpen, open } = useOpenRecord();
  if (!canOpen(entity, id)) return <TableRow {...props}>{children}</TableRow>;

  function onClick({ currentTarget, target }) {
    if (!currentTarget.contains(target) || target.closest(HAS_ITS_OWN_CLICK)) return;
    if (window.getSelection()?.toString()) return;
    open(entity, id);
  }
  return (
    <TableRow {...props} className='cursor-pointer' onClick={onClick}>
      {children}
    </TableRow>
  );
}
