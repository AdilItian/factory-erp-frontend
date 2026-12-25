'use client';

import { useState } from 'react';
import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';

/** A button that asks before doing something that is hard to undo. */
export function ConfirmButton({
  title,
  description,
  confirmLabel,
  isPending,
  onConfirm,
  ...props
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          onConfirm();
          setOpen(false);
        }}
        loading={Boolean(isPending)}
        title={title}
        description={description}
        confirmLabel={confirmLabel}
      />
      <Button
        type='button'
        variant='outline'
        disabled={isPending}
        onClick={() => setOpen(true)}
        {...props}
      />
    </>
  );
}
