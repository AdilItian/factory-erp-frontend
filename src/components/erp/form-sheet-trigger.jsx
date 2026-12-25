'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/icons';

export function FormSheetTrigger({ label = 'Add', icon = 'add', variant, disabled, children }) {
  const [open, setOpen] = useState(false);
  const Icon = Icons[icon];

  return (
    <>
      <Button variant={variant} disabled={disabled} onClick={() => setOpen(true)}>
        {Icon ? <Icon className='size-4' /> : null}
        {label}
      </Button>
      {open ? children({ open, onOpenChange: setOpen }) : null}
    </>
  );
}
